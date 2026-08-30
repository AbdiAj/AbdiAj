import secrets
from decimal import Decimal

from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models
from django.utils import timezone

from core.models import TimeStampedModel
from products.models import Product


def generate_order_number():
    return f"BG-{timezone.now():%Y%m%d}-{secrets.token_hex(3).upper()}"


def generate_guest_token():
    return secrets.token_urlsafe(32)


class OrderStatus(models.TextChoices):
    PENDING = "pending", "Pending"
    CONFIRMED = "confirmed", "Confirmed"
    PROCESSING = "processing", "Processing"
    SHIPPED = "shipped", "Shipped"
    DELIVERED = "delivered", "Delivered"
    CANCELLED = "cancelled", "Cancelled"


class PaymentStatus(models.TextChoices):
    PENDING = "pending", "Pending"
    PAID = "paid", "Paid"
    FAILED = "failed", "Failed"
    REFUNDED = "refunded", "Refunded"
    CANCELLED = "cancelled", "Cancelled"


class OrderSource(models.TextChoices):
    WEB = "web", "Website checkout"
    WHATSAPP = "whatsapp", "WhatsApp"
    ADMIN = "admin", "Created in admin"


class Order(TimeStampedModel):
    order_number = models.CharField(max_length=32, unique=True, default=generate_order_number, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, related_name="orders", on_delete=models.SET_NULL,
        null=True, blank=True,
    )
    guest_token = models.CharField(
        max_length=64, default=generate_guest_token, editable=False,
        help_text="Lets a guest reopen their own confirmation without an account.",
    )

    full_name = models.CharField(max_length=160)
    email = models.EmailField()
    phone = models.CharField(max_length=40)
    address_line1 = models.CharField(max_length=255)
    address_line2 = models.CharField(max_length=255, blank=True, default="")
    city = models.CharField(max_length=120)
    state = models.CharField(max_length=120, blank=True, default="")
    postal_code = models.CharField(max_length=30, blank=True, default="")
    country = models.CharField(max_length=120)
    notes = models.TextField(blank=True, default="")

    status = models.CharField(max_length=20, choices=OrderStatus.choices,
                              default=OrderStatus.PENDING, db_index=True)
    payment_status = models.CharField(max_length=20, choices=PaymentStatus.choices,
                                      default=PaymentStatus.PENDING, db_index=True)
    source = models.CharField(max_length=20, choices=OrderSource.choices,
                              default=OrderSource.WEB, db_index=True)

    # The currency the customer saw and is charged in, plus the rate used that day.
    currency = models.CharField(max_length=3, default="USD")
    exchange_rate = models.DecimalField(
        max_digits=12, decimal_places=4, default=Decimal("1.0000"),
        help_text="USD to order currency rate captured when the order was placed.",
    )
    language = models.CharField(max_length=5, default="en")

    subtotal = models.DecimalField(max_digits=14, decimal_places=2, validators=[MinValueValidator(Decimal("0"))])
    shipping_amount = models.DecimalField(max_digits=14, decimal_places=2, default=Decimal("0"),
                                          validators=[MinValueValidator(Decimal("0"))])
    discount_amount = models.DecimalField(max_digits=14, decimal_places=2, default=Decimal("0"),
                                          validators=[MinValueValidator(Decimal("0"))])
    total = models.DecimalField(max_digits=14, decimal_places=2, validators=[MinValueValidator(Decimal("0"))])

    subtotal_usd = models.DecimalField(max_digits=14, decimal_places=2, default=Decimal("0"))
    total_usd = models.DecimalField(max_digits=14, decimal_places=2, default=Decimal("0"))

    stock_committed = models.BooleanField(default=False)

    class Meta:
        ordering = ("-created_at",)
        indexes = [
            models.Index(fields=["user", "-created_at"]),
            models.Index(fields=["status", "-created_at"]),
            models.Index(fields=["email"]),
        ]
        constraints = [
            models.CheckConstraint(check=models.Q(subtotal__gte=0), name="order_subtotal_non_negative"),
            models.CheckConstraint(check=models.Q(total__gte=0), name="order_total_non_negative"),
            models.CheckConstraint(check=models.Q(shipping_amount__gte=0), name="order_shipping_non_negative"),
        ]

    def __str__(self):
        return self.order_number

    @property
    def is_cancellable(self):
        return self.status in {OrderStatus.PENDING, OrderStatus.CONFIRMED}

    @property
    def item_count(self):
        return sum(item.quantity for item in self.items.all())


class OrderItem(TimeStampedModel):
    order = models.ForeignKey(Order, related_name="items", on_delete=models.CASCADE)
    product = models.ForeignKey(Product, related_name="order_items", on_delete=models.SET_NULL,
                                null=True, blank=True)
    variant_id_snapshot = models.PositiveIntegerField(null=True, blank=True)

    # Snapshots: an order must stay readable even if the catalogue changes later.
    product_name = models.CharField(max_length=200)
    product_name_ur = models.CharField(max_length=240, blank=True, default="")
    product_slug = models.CharField(max_length=220, blank=True, default="")
    sku = models.CharField(max_length=64, blank=True, default="")
    variant_name = models.CharField(max_length=120, blank=True, default="")
    variant_name_ur = models.CharField(max_length=160, blank=True, default="")
    color_name = models.CharField(max_length=80, blank=True, default="")
    color_name_ur = models.CharField(max_length=120, blank=True, default="")
    image_url = models.CharField(max_length=500, blank=True, default="")

    quantity = models.PositiveIntegerField()
    unit_price = models.DecimalField(max_digits=14, decimal_places=2,
                                     validators=[MinValueValidator(Decimal("0"))])
    total_price = models.DecimalField(max_digits=14, decimal_places=2,
                                      validators=[MinValueValidator(Decimal("0"))])
    unit_price_usd = models.DecimalField(max_digits=14, decimal_places=2, default=Decimal("0"))
    total_price_usd = models.DecimalField(max_digits=14, decimal_places=2, default=Decimal("0"))

    class Meta:
        ordering = ("id",)
        constraints = [
            models.CheckConstraint(check=models.Q(quantity__gte=1), name="order_item_quantity_positive"),
            models.CheckConstraint(check=models.Q(unit_price__gte=0), name="order_item_unit_price_non_negative"),
        ]

    def __str__(self):
        return f"{self.quantity} x {self.product_name}"


class OrderEvent(TimeStampedModel):
    """Audit trail for status changes, useful in admin."""

    order = models.ForeignKey(Order, related_name="events", on_delete=models.CASCADE)
    label = models.CharField(max_length=140)
    note = models.TextField(blank=True, default="")
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True,
                                   on_delete=models.SET_NULL)

    class Meta:
        ordering = ("-created_at",)

    def __str__(self):
        return f"{self.order.order_number}: {self.label}"
