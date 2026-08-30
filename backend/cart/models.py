from django.conf import settings
from django.db import models

from core.models import TimeStampedModel
from products.models import Product, ProductColor, ProductVariant


class Cart(TimeStampedModel):
    """A cart belongs either to a signed-in user or to an anonymous session."""

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, related_name="cart", on_delete=models.CASCADE,
        null=True, blank=True,
    )
    session_key = models.CharField(max_length=64, blank=True, default="", db_index=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["session_key"], condition=models.Q(user__isnull=True),
                name="unique_guest_cart_per_session",
            ),
            models.CheckConstraint(
                check=models.Q(user__isnull=False) | ~models.Q(session_key=""),
                name="cart_has_owner_or_session",
            ),
        ]

    def __str__(self):
        return f"Cart {self.pk} ({self.user or self.session_key})"


class CartItem(TimeStampedModel):
    cart = models.ForeignKey(Cart, related_name="items", on_delete=models.CASCADE)
    product = models.ForeignKey(Product, related_name="cart_items", on_delete=models.CASCADE)
    variant = models.ForeignKey(
        ProductVariant, related_name="cart_items", on_delete=models.CASCADE, null=True, blank=True
    )
    color = models.ForeignKey(
        ProductColor, related_name="cart_items", on_delete=models.SET_NULL, null=True, blank=True
    )
    quantity = models.PositiveIntegerField(default=1)

    class Meta:
        ordering = ("created_at", "id")
        constraints = [
            models.CheckConstraint(check=models.Q(quantity__gte=1), name="cart_item_quantity_positive"),
            models.UniqueConstraint(
                fields=["cart", "product", "variant", "color"],
                name="unique_cart_line",
                nulls_distinct=False,
            ),
        ]

    def __str__(self):
        return f"{self.quantity} x {self.product.name}"

    @property
    def unit_price_usd(self):
        """Always taken from the database - a client-sent price is never used."""
        if self.variant is not None:
            return self.variant.current_price
        return self.product.current_price

    @property
    def available_stock(self):
        if self.variant is not None:
            return self.variant.stock_quantity
        return self.product.stock_quantity
