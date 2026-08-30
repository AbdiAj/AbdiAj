from rest_framework import serializers

from core.money import money_payload
from products.serializers import ProductCardSerializer


class CartItemSerializer(serializers.Serializer):
    """Read-only projection built from the server-side cart summary."""

    def to_representation(self, entry):
        item = entry["item"]
        currency = self.context["currency"]
        rate = self.context["rate"]
        return {
            "id": item.pk,
            "quantity": item.quantity,
            "product": ProductCardSerializer(item.product, context=self.context).data,
            "variant": None if item.variant is None else {
                "id": item.variant.pk,
                "name": item.variant.name,
                "name_ur": item.variant.name_ur,
                "sku": item.variant.sku,
            },
            "color": None if item.color is None else {
                "id": item.color.pk,
                "name": item.color.name,
                "name_ur": item.color.name_ur,
                "slug": item.color.slug,
                "hex_code": item.color.hex_code,
            },
            "unit_price": money_payload(entry["unit_usd"], currency, rate),
            "line_total": money_payload(entry["line_total_usd"], currency, rate),
            "available_stock": item.available_stock,
            "issues": entry["issues"],
        }


class CartSerializer(serializers.Serializer):
    def to_representation(self, summary):
        items = CartItemSerializer(summary["items"], many=True, context=self.context).data
        return {
            "items": items,
            "item_count": sum(entry["item"].quantity for entry in summary["items"]),
            "line_count": len(items),
            "currency": self.context["currency"],
            "totals": summary["totals"],
            "has_issues": summary["has_issues"],
        }


class AddItemSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    variant_id = serializers.IntegerField(required=False, allow_null=True)
    color_id = serializers.IntegerField(required=False, allow_null=True)
    quantity = serializers.IntegerField(min_value=1, default=1)


class UpdateItemSerializer(serializers.Serializer):
    quantity = serializers.IntegerField(min_value=0)
