from django.conf import settings as dj_settings
from rest_framework import serializers

from orders.models import Order, OrderItem, OrderSource


class OrderItemSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = OrderItem
        fields = (
            "id", "product_name", "product_name_ur", "product_slug", "sku",
            "variant_name", "variant_name_ur", "color_name", "color_name_ur",
            "image_url", "quantity", "unit_price", "total_price",
            "unit_price_usd", "total_price_usd",
        )

    def get_image_url(self, obj):
        return obj.image_url or None


class PaymentSummarySerializer(serializers.Serializer):
    def to_representation(self, payment):
        return {
            "provider": payment.provider_key,
            "status": payment.status,
            "reference": payment.reference,
            "redirect_url": payment.redirect_url,
            "message": payment.message,
            "is_sandbox": payment.is_sandbox,
        }


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    status_display = serializers.CharField(source="get_status_display", read_only=True)
    payment_status_display = serializers.CharField(source="get_payment_status_display", read_only=True)
    source_display = serializers.CharField(source="get_source_display", read_only=True)
    payment = serializers.SerializerMethodField()
    item_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Order
        fields = (
            "order_number", "status", "status_display", "payment_status",
            "payment_status_display", "source", "source_display", "currency",
            "exchange_rate", "language", "full_name", "email", "phone",
            "address_line1", "address_line2", "city", "state", "postal_code",
            "country", "notes", "subtotal", "shipping_amount", "discount_amount",
            "total", "subtotal_usd", "total_usd", "items", "item_count",
            "payment", "created_at", "updated_at",
        )
        read_only_fields = fields

    def get_payment(self, obj):
        payment = obj.payments.first()
        return PaymentSummarySerializer().to_representation(payment) if payment else None


class CheckoutSerializer(serializers.Serializer):
    """Checkout input.

    Note what is absent: no prices, no totals, no discounts and no user id.
    Those all come from the database.
    """

    full_name = serializers.CharField(max_length=160)
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=40)
    address_line1 = serializers.CharField(max_length=255)
    address_line2 = serializers.CharField(max_length=255, required=False, allow_blank=True, default="")
    city = serializers.CharField(max_length=120)
    state = serializers.CharField(max_length=120, required=False, allow_blank=True, default="")
    postal_code = serializers.CharField(max_length=30, required=False, allow_blank=True, default="")
    country = serializers.CharField(max_length=120)
    notes = serializers.CharField(required=False, allow_blank=True, default="", max_length=2000)

    currency = serializers.ChoiceField(choices=["USD", "PKR"])
    language = serializers.ChoiceField(choices=["en", "ur"], required=False, default="en")
    payment_method = serializers.CharField(max_length=40, required=False, allow_blank=True, default="")
    source = serializers.ChoiceField(
        choices=[OrderSource.WEB, OrderSource.WHATSAPP], required=False, default=OrderSource.WEB
    )

    def validate_phone(self, value):
        digits = [c for c in value if c.isdigit()]
        if len(digits) < 7:
            raise serializers.ValidationError("Enter a valid phone number.")
        return value.strip()
