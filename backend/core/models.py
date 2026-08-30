from decimal import Decimal

from django.core.exceptions import ValidationError
from django.core.validators import MinValueValidator
from django.db import models


class TimeStampedModel(models.Model):
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class SiteSettings(models.Model):
    """Singleton row holding owner-configurable storefront settings.

    Everything the owner may want to change after launch (exchange rate,
    WhatsApp ordering link, shipping) lives here so it can be edited from
    Django Admin without a frontend deploy.
    """

    singleton_id = models.PositiveSmallIntegerField(primary_key=True, default=1, editable=False)

    usd_to_pkr_rate = models.DecimalField(
        max_digits=12,
        decimal_places=4,
        default=Decimal("279.0000"),
        validators=[MinValueValidator(Decimal("0.0001"))],
        help_text="How many Pakistani Rupees one US Dollar buys. Used for every PKR price.",
    )
    usd_enabled = models.BooleanField(default=True, help_text="Offer USD to customers.")
    pkr_enabled = models.BooleanField(default=True, help_text="Offer PKR to customers.")
    default_currency = models.CharField(
        max_length=3,
        choices=[("USD", "USD"), ("PKR", "PKR")],
        default="USD",
    )

    shipping_flat_usd = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=Decimal("0.00"),
        validators=[MinValueValidator(Decimal("0"))],
        help_text="Flat shipping fee in USD. Converted for PKR orders.",
    )
    free_shipping_threshold_usd = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=Decimal("0.00"),
        validators=[MinValueValidator(Decimal("0"))],
        help_text="Order subtotal (USD) above which shipping is free. 0 disables the rule.",
    )

    whatsapp_ordering_enabled = models.BooleanField(
        default=False,
        help_text="Show the 'Order via WhatsApp' option. Requires a WhatsApp order URL.",
    )
    whatsapp_order_url = models.URLField(
        blank=True,
        default="",
        help_text=(
            "The owner's WhatsApp ordering link, e.g. https://wa.me/<number>. "
            "Leave blank until the owner provides it - never guess a number."
        ),
    )

    contact_email = models.EmailField(blank=True, default="")
    contact_phone = models.CharField(max_length=40, blank=True, default="")
    instagram_handle = models.CharField(max_length=60, blank=True, default="bogo")

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Site settings"
        verbose_name_plural = "Site settings"

    def __str__(self):
        return "Site settings"

    def clean(self):
        if self.whatsapp_ordering_enabled and not self.whatsapp_order_url:
            raise ValidationError(
                {"whatsapp_order_url": "Add the WhatsApp ordering link before enabling WhatsApp ordering."}
            )
        if not self.usd_enabled and not self.pkr_enabled:
            raise ValidationError("At least one currency must stay enabled.")
        if self.default_currency == "USD" and not self.usd_enabled:
            raise ValidationError({"default_currency": "The default currency must be enabled."})
        if self.default_currency == "PKR" and not self.pkr_enabled:
            raise ValidationError({"default_currency": "The default currency must be enabled."})

    def save(self, *args, **kwargs):
        self.singleton_id = 1
        super().save(*args, **kwargs)

    @classmethod
    def load(cls):
        from django.conf import settings as dj_settings

        defaults = dj_settings.STOREFRONT
        obj, _ = cls.objects.get_or_create(
            singleton_id=1,
            defaults={
                "usd_to_pkr_rate": Decimal(defaults["USD_TO_PKR_RATE"]),
                "default_currency": defaults["DEFAULT_CURRENCY"],
                "shipping_flat_usd": Decimal(defaults["SHIPPING_FLAT_USD"]),
                "free_shipping_threshold_usd": Decimal(defaults["FREE_SHIPPING_THRESHOLD_USD"]),
                "whatsapp_order_url": defaults["WHATSAPP_ORDER_URL"],
                "whatsapp_ordering_enabled": bool(defaults["WHATSAPP_ORDER_URL"]),
            },
        )
        return obj

    @property
    def enabled_currencies(self):
        codes = []
        if self.usd_enabled:
            codes.append("USD")
        if self.pkr_enabled:
            codes.append("PKR")
        return codes
