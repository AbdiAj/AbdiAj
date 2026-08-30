from rest_framework import serializers

from core.models import SiteSettings
from core.money import CURRENCY_META, exchange_rate


class StorefrontConfigSerializer(serializers.Serializer):
    """Everything the SPA needs to render prices, languages and WhatsApp."""

    def to_representation(self, instance: SiteSettings):
        currencies = []
        for code in instance.enabled_currencies:
            meta = dict(CURRENCY_META[code])
            meta["rate_from_usd"] = str(exchange_rate(code, instance))
            currencies.append(meta)
        return {
            "base_currency": "USD",
            "default_currency": instance.default_currency,
            "currencies": currencies,
            "languages": [
                {"code": "en", "label": "EN", "native_label": "English", "dir": "ltr"},
                {"code": "ur", "label": "اردو", "native_label": "اردو", "dir": "rtl"},
            ],
            "default_language": "en",
            "shipping": {
                "flat_usd": str(instance.shipping_flat_usd),
                "free_threshold_usd": str(instance.free_shipping_threshold_usd),
            },
            "whatsapp": {
                # Enabled only once the owner has supplied a real link.
                "enabled": bool(instance.whatsapp_ordering_enabled and instance.whatsapp_order_url),
                "url": instance.whatsapp_order_url if instance.whatsapp_ordering_enabled else "",
            },
            "contact": {
                "email": instance.contact_email,
                "phone": instance.contact_phone,
                "instagram": instance.instagram_handle,
            },
            "max_quantity_per_item": __import__("django.conf", fromlist=["settings"]).settings.STOREFRONT[
                "MAX_QUANTITY_PER_ITEM"
            ],
        }
