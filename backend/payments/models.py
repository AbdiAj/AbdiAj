from decimal import Decimal

from django.db import models

from core.models import TimeStampedModel
from orders.models import Order, PaymentStatus


class PaymentMethod(TimeStampedModel):
    """An enabled payment option, configured by the owner in Django Admin."""

    provider_key = models.CharField(
        max_length=40, unique=True,
        help_text="Must match a registered provider, e.g. 'cash_on_delivery' or 'bank_transfer'.",
    )
    label = models.CharField(max_length=80)
    label_ur = models.CharField("label (Urdu)", max_length=110, blank=True, default="")
    description = models.CharField(max_length=200, blank=True, default="")
    description_ur = models.CharField("description (Urdu)", max_length=240, blank=True, default="")
    instructions = models.TextField(blank=True, default="")
    instructions_ur = models.TextField("instructions (Urdu)", blank=True, default="")
    supported_currencies = models.CharField(
        max_length=40, default="USD,PKR", help_text="Comma separated currency codes."
    )
    display_order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ("display_order", "id")

    def __str__(self):
        return self.label

    @property
    def currencies(self):
        return [c.strip().upper() for c in self.supported_currencies.split(",") if c.strip()]


class Payment(TimeStampedModel):
    """One payment attempt against an order."""

    order = models.ForeignKey(Order, related_name="payments", on_delete=models.CASCADE)
    provider_key = models.CharField(max_length=40)
    status = models.CharField(max_length=20, choices=PaymentStatus.choices,
                              default=PaymentStatus.PENDING, db_index=True)
    amount = models.DecimalField(max_digits=14, decimal_places=2, default=Decimal("0"))
    currency = models.CharField(max_length=3, default="USD")
    reference = models.CharField(max_length=140, blank=True, default="",
                                 help_text="Provider transaction reference, when there is one.")
    redirect_url = models.URLField(blank=True, default="")
    is_sandbox = models.BooleanField(
        default=False,
        help_text="True when this was recorded by the development sandbox provider, not a real gateway.",
    )
    message = models.CharField(max_length=255, blank=True, default="")
    provider_payload = models.JSONField(default=dict, blank=True)

    class Meta:
        ordering = ("-created_at",)

    def __str__(self):
        return f"{self.order.order_number} - {self.provider_key} ({self.status})"
