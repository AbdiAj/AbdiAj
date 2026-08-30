"""Order creation.

Everything financial is recalculated here from the database. Prices, totals,
discounts, stock levels and the exchange rate are never taken from the request
body - the client only says *what* it wants, never *what it costs*.
"""
from decimal import Decimal

from django.db import transaction
from django.db.models import F

from cart import services as cart_services
from core.exceptions import StorefrontError
from core.models import SiteSettings
from core.money import convert, exchange_rate, normalise_currency, quantize
from orders.models import Order, OrderEvent, OrderItem, OrderSource, OrderStatus, PaymentStatus
from products.models import Product, ProductVariant


class CheckoutError(StorefrontError):
    code = "checkout_failed"


@transaction.atomic
def create_order_from_cart(request, *, contact, currency, language="en",
                           payment_provider_key=None, source=OrderSource.WEB, notes=""):
    site = SiteSettings.load()
    currency = normalise_currency(currency, site)
    rate = exchange_rate(currency, site)

    cart = cart_services.get_or_create_cart(request, create=False)
    if cart is None or not cart.items.exists():
        raise CheckoutError("Your bag is empty.", code="cart_empty")

    # Lock every product and variant row for the duration of the transaction so
    # two simultaneous checkouts cannot oversell the same unit.
    items = list(
        cart.items.select_related("product", "product__category", "variant", "color")
        .prefetch_related("product__images")
    )
    product_ids = sorted({item.product_id for item in items})
    variant_ids = sorted({item.variant_id for item in items if item.variant_id})
    locked_products = {
        p.pk: p for p in Product.objects.select_for_update().filter(pk__in=product_ids)
    }
    locked_variants = {
        v.pk: v for v in ProductVariant.objects.select_for_update().filter(pk__in=variant_ids)
    }

    subtotal_usd = Decimal("0.00")
    validated = []
    for item in items:
        product = locked_products.get(item.product_id)
        if product is None:
            raise CheckoutError("An item in your bag no longer exists.", code="product_not_found")
        if not product.is_active or not product.category.is_active:
            raise CheckoutError(
                f"{product.name} is no longer available.", code="product_inactive",
                details={"product_id": product.pk},
            )

        variant = locked_variants.get(item.variant_id) if item.variant_id else None
        if item.variant_id and variant is None:
            raise CheckoutError("A selected option is no longer available.", code="invalid_variant")
        if variant is not None and not variant.is_active:
            raise CheckoutError(
                f"The selected option for {product.name} is no longer available.",
                code="variant_inactive", details={"product_id": product.pk},
            )

        if item.quantity < 1:
            raise CheckoutError("Invalid quantity.", code="invalid_quantity")

        available = variant.stock_quantity if variant is not None else product.stock_quantity
        if available <= 0:
            raise CheckoutError(
                f"{product.name} is out of stock.", code="out_of_stock",
                details={"product_id": product.pk},
            )
        if item.quantity > available:
            raise CheckoutError(
                f"Only {available} of {product.name} remain in stock.", code="insufficient_stock",
                details={"product_id": product.pk, "available": available},
            )

        # Re-read the current price from the locked row.
        unit_usd = variant.current_price if variant is not None else product.current_price
        if unit_usd is None or unit_usd < 0:
            raise CheckoutError("This item is not priced correctly.", code="invalid_price")
        line_total_usd = quantize(unit_usd * item.quantity, "USD")
        subtotal_usd += line_total_usd
        validated.append({
            "item": item, "product": product, "variant": variant,
            "unit_usd": unit_usd, "line_total_usd": line_total_usd,
        })

    subtotal_usd = quantize(subtotal_usd, "USD")
    shipping_usd = cart_services.shipping_for(subtotal_usd, site)
    total_usd = quantize(subtotal_usd + shipping_usd, "USD")
    if total_usd < 0:
        raise CheckoutError("Invalid order total.", code="invalid_total")

    order = Order.objects.create(
        user=request.user if request.user.is_authenticated else None,
        full_name=contact["full_name"],
        email=contact["email"],
        phone=contact["phone"],
        address_line1=contact["address_line1"],
        address_line2=contact.get("address_line2", ""),
        city=contact["city"],
        state=contact.get("state", ""),
        postal_code=contact.get("postal_code", ""),
        country=contact["country"],
        notes=notes or contact.get("notes", ""),
        currency=currency,
        exchange_rate=rate,
        language=language if language in ("en", "ur") else "en",
        subtotal=convert(subtotal_usd, currency, rate),
        shipping_amount=convert(shipping_usd, currency, rate),
        discount_amount=Decimal("0"),
        total=convert(total_usd, currency, rate),
        subtotal_usd=subtotal_usd,
        total_usd=total_usd,
        status=OrderStatus.PENDING,
        payment_status=PaymentStatus.PENDING,
        source=source,
        stock_committed=True,
    )

    order_items = []
    for entry in validated:
        item, product, variant = entry["item"], entry["product"], entry["variant"]
        primary = product.primary_image
        image_url = primary.image.url if primary and primary.image else ""
        order_items.append(OrderItem(
            order=order,
            product=product,
            variant_id_snapshot=variant.pk if variant else None,
            product_name=product.name,
            product_name_ur=product.name_ur,
            product_slug=product.slug,
            sku=(variant.sku if variant else product.sku),
            variant_name=variant.name if variant else "",
            variant_name_ur=variant.name_ur if variant else "",
            color_name=item.color.name if item.color else "",
            color_name_ur=item.color.name_ur if item.color else "",
            image_url=image_url,
            quantity=item.quantity,
            unit_price=convert(entry["unit_usd"], currency, rate),
            total_price=convert(entry["line_total_usd"], currency, rate),
            unit_price_usd=quantize(entry["unit_usd"], "USD"),
            total_price_usd=entry["line_total_usd"],
        ))
    OrderItem.objects.bulk_create(order_items)

    # Commit stock with a guarded update so a race can never drive it negative.
    for entry in validated:
        quantity = entry["item"].quantity
        if entry["variant"] is not None:
            updated = ProductVariant.objects.filter(
                pk=entry["variant"].pk, stock_quantity__gte=quantity
            ).update(stock_quantity=F("stock_quantity") - quantity)
            if not updated:
                raise CheckoutError(
                    f"{entry['product'].name} sold out while you were checking out.",
                    code="insufficient_stock",
                )
        updated = Product.objects.filter(
            pk=entry["product"].pk, stock_quantity__gte=quantity
        ).update(stock_quantity=F("stock_quantity") - quantity)
        if not updated:
            raise CheckoutError(
                f"{entry['product'].name} sold out while you were checking out.",
                code="insufficient_stock",
            )

    payment = None
    if payment_provider_key:
        payment = _start_payment(order, payment_provider_key, request)

    OrderEvent.objects.create(order=order, label="Order placed",
                              note=f"Source: {order.get_source_display()}")
    cart.items.all().delete()
    return order, payment


def _start_payment(order, provider_key, request):
    from payments.models import Payment, PaymentMethod
    from payments.providers import UnknownProvider, get_provider

    method = PaymentMethod.objects.filter(provider_key=provider_key, is_active=True).first()
    if method is None:
        raise CheckoutError("That payment method is not available.", code="invalid_payment_method")
    if order.currency not in method.currencies:
        raise CheckoutError(
            f"{method.label} cannot be used for {order.currency} orders.",
            code="payment_currency_unsupported",
        )
    try:
        provider = get_provider(provider_key)
    except UnknownProvider as exc:
        raise CheckoutError(str(exc), code="invalid_payment_method")

    result = provider.initiate(order, order.total, order.currency, request)
    payment = Payment.objects.create(
        order=order,
        provider_key=provider_key,
        status=result.status,
        amount=order.total,
        currency=order.currency,
        reference=result.reference,
        redirect_url=result.redirect_url,
        is_sandbox=result.is_sandbox,
        message=result.message,
        provider_payload=result.payload,
    )
    if result.status != order.payment_status:
        order.payment_status = result.status
        order.save(update_fields=["payment_status", "updated_at"])
    return payment


@transaction.atomic
def cancel_order(order, actor=None, restock=True, note=""):
    if order.status == OrderStatus.CANCELLED:
        return order
    if not order.is_cancellable:
        raise StorefrontError(
            "This order can no longer be cancelled. Please contact us.", code="not_cancellable"
        )
    if restock and order.stock_committed:
        _restock(order)
    order.status = OrderStatus.CANCELLED
    if order.payment_status == PaymentStatus.PENDING:
        order.payment_status = PaymentStatus.CANCELLED
    order.save(update_fields=["status", "payment_status", "updated_at"])
    OrderEvent.objects.create(order=order, label="Order cancelled", note=note, created_by=actor)
    return order


def _restock(order):
    for item in order.items.select_related("product"):
        if item.product_id:
            Product.objects.filter(pk=item.product_id).update(
                stock_quantity=F("stock_quantity") + item.quantity
            )
        if item.variant_id_snapshot:
            ProductVariant.objects.filter(pk=item.variant_id_snapshot).update(
                stock_quantity=F("stock_quantity") + item.quantity
            )
    order.stock_committed = False
    order.save(update_fields=["stock_committed", "updated_at"])
