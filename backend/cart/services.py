"""Cart business rules. The server owns every price, total and stock check."""
from decimal import Decimal

from django.db import transaction
from django.conf import settings as dj_settings

from cart.models import Cart, CartItem
from core.exceptions import StorefrontError
from core.models import SiteSettings
from core.money import convert, money_payload, quantize
from products.models import Product, ProductColor, ProductVariant


def get_or_create_cart(request, create=True):
    if request.user.is_authenticated:
        cart = Cart.objects.filter(user=request.user).first()
        if cart is None and create:
            cart = Cart.objects.create(user=request.user)
        return cart

    if not request.session.session_key:
        if not create:
            return None
        request.session.create()
    session_key = request.session.session_key
    cart = Cart.objects.filter(user__isnull=True, session_key=session_key).first()
    if cart is None and create:
        cart = Cart.objects.create(session_key=session_key)
    return cart


def cart_queryset(cart):
    return cart.items.select_related(
        "product", "product__category", "variant", "color"
    ).prefetch_related("product__images", "product__colors")


def resolve_line(product_id, variant_id=None, color_id=None):
    """Validate a requested line against the catalogue. Raises StorefrontError."""
    product = (
        Product.objects.select_related("category")
        .filter(pk=product_id)
        .first()
    )
    if product is None:
        raise StorefrontError("That product could not be found.", code="product_not_found", status_code=404)
    if not product.is_active or not product.category.is_active:
        raise StorefrontError("That product is no longer available.", code="product_inactive")

    variant = None
    if variant_id:
        variant = ProductVariant.objects.filter(pk=variant_id, product=product).first()
        if variant is None:
            raise StorefrontError("That option is not available for this product.", code="invalid_variant")
        if not variant.is_active:
            raise StorefrontError("That option is no longer available.", code="variant_inactive")
    elif product.variants.filter(is_active=True).exists():
        raise StorefrontError("Please choose an option before adding this item.", code="variant_required")

    color = None
    if color_id:
        color = ProductColor.objects.filter(pk=color_id, product=product, is_active=True).first()
        if color is None:
            raise StorefrontError("That colour is not available for this product.", code="invalid_color")
    elif product.colors.filter(is_active=True).exists():
        color = product.colors.filter(is_active=True).first()

    return product, variant, color


def assert_quantity(product, variant, quantity):
    max_per_item = dj_settings.STOREFRONT["MAX_QUANTITY_PER_ITEM"]
    if quantity < 1:
        raise StorefrontError("Choose a quantity of at least one.", code="invalid_quantity")
    if quantity > max_per_item:
        raise StorefrontError(
            f"You can order up to {max_per_item} of this item.", code="quantity_limit",
            details={"max": max_per_item},
        )
    available = variant.stock_quantity if variant is not None else product.stock_quantity
    if available <= 0:
        raise StorefrontError("This item is out of stock.", code="out_of_stock")
    if quantity > available:
        raise StorefrontError(
            f"Only {available} left in stock.", code="insufficient_stock",
            details={"available": available},
        )


def add_item(request, product_id, variant_id=None, color_id=None, quantity=1):
    """Validate first, then write.

    The cart (and, for a guest, the session that owns it) is created before the
    transaction opens: a validation failure must not roll back the visitor's
    session row out from under the response.
    """
    product, variant, color = resolve_line(product_id, variant_id, color_id)
    cart = get_or_create_cart(request)

    with transaction.atomic():
        existing = (
            CartItem.objects.select_for_update()
            .filter(cart=cart, product=product, variant=variant, color=color)
            .first()
        )
        new_quantity = (existing.quantity if existing else 0) + quantity
        assert_quantity(product, variant, new_quantity)
        if existing:
            existing.quantity = new_quantity
            existing.save(update_fields=["quantity", "updated_at"])
            return existing
        return CartItem.objects.create(
            cart=cart, product=product, variant=variant, color=color, quantity=quantity
        )


def update_item(request, item_id, quantity):
    cart = get_or_create_cart(request, create=False)
    if cart is None:
        raise StorefrontError("Your bag is empty.", code="cart_empty", status_code=404)
    item = cart_queryset(cart).filter(pk=item_id).first()
    if item is None:
        raise StorefrontError("That item is not in your bag.", code="item_not_found", status_code=404)
    if quantity <= 0:
        item.delete()
        return None
    assert_quantity(item.product, item.variant, quantity)
    with transaction.atomic():
        item.quantity = quantity
        item.save(update_fields=["quantity", "updated_at"])
    return item


def remove_item(request, item_id):
    cart = get_or_create_cart(request, create=False)
    if cart is None:
        return
    cart.items.filter(pk=item_id).delete()


def clear_cart(request):
    cart = get_or_create_cart(request, create=False)
    if cart is not None:
        cart.items.all().delete()


def merge_session_cart_into_user_cart(request, user):
    """Called on login/registration so a guest keeps whatever they collected."""
    session_key = request.session.session_key
    if not session_key:
        return
    guest_cart = Cart.objects.filter(user__isnull=True, session_key=session_key).first()
    if guest_cart is None:
        return
    user_cart, _ = Cart.objects.get_or_create(user=user)
    with transaction.atomic():
        for item in guest_cart.items.select_related("product", "variant"):
            existing = CartItem.objects.filter(
                cart=user_cart, product=item.product, variant=item.variant, color=item.color
            ).first()
            available = item.available_stock
            if existing:
                existing.quantity = min(existing.quantity + item.quantity, max(available, 1))
                existing.save(update_fields=["quantity", "updated_at"])
            else:
                item.cart = user_cart
                item.quantity = min(item.quantity, max(available, 1))
                item.save(update_fields=["cart", "quantity", "updated_at"])
        guest_cart.delete()


def line_issues(item):
    """Non-fatal problems shown in the bag before the customer reaches checkout."""
    issues = []
    if not item.product.is_active or not item.product.category.is_active:
        issues.append({"code": "product_inactive", "message": "This item is no longer available."})
        return issues
    if item.variant is not None and not item.variant.is_active:
        issues.append({"code": "variant_inactive", "message": "This option is no longer available."})
        return issues
    available = item.available_stock
    if available <= 0:
        issues.append({"code": "out_of_stock", "message": "This item is out of stock."})
    elif item.quantity > available:
        issues.append({
            "code": "insufficient_stock",
            "message": f"Only {available} left in stock.",
            "available": available,
        })
    return issues


def shipping_for(subtotal_usd, site=None):
    site = site or SiteSettings.load()
    flat = Decimal(site.shipping_flat_usd)
    threshold = Decimal(site.free_shipping_threshold_usd)
    if flat <= 0:
        return Decimal("0.00")
    if threshold > 0 and subtotal_usd >= threshold:
        return Decimal("0.00")
    return flat


def summarise(cart, currency, rate, site=None):
    """Server-computed totals. This is the only place a total is produced."""
    site = site or SiteSettings.load()
    items, subtotal_usd, has_issue = [], Decimal("0.00"), False
    if cart is not None:
        for item in cart_queryset(cart):
            unit_usd = item.unit_price_usd
            line_total_usd = unit_usd * item.quantity
            subtotal_usd += line_total_usd
            issues = line_issues(item)
            has_issue = has_issue or bool(issues)
            items.append({"item": item, "unit_usd": unit_usd,
                          "line_total_usd": line_total_usd, "issues": issues})

    subtotal_usd = quantize(subtotal_usd, "USD")
    shipping_usd = shipping_for(subtotal_usd, site)
    total_usd = quantize(subtotal_usd + shipping_usd, "USD")
    return {
        "items": items,
        "subtotal_usd": subtotal_usd,
        "shipping_usd": shipping_usd,
        "total_usd": total_usd,
        "totals": {
            "subtotal": money_payload(subtotal_usd, currency, rate),
            "shipping": money_payload(shipping_usd, currency, rate),
            "total": money_payload(total_usd, currency, rate),
        },
        "has_issues": has_issue,
    }
