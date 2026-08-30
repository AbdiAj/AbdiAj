from rest_framework import serializers

from core.money import money_payload
from products.models import Category, Product, ProductColor, ProductImage, ProductVariant


class PricingContextMixin:
    """Resolves the display currency once per request and reuses the rate."""

    @property
    def currency(self):
        return self.context.get("currency", "USD")

    @property
    def rate(self):
        return self.context.get("rate")

    def money(self, amount_usd):
        return money_payload(amount_usd, self.currency, self.rate)


class CategorySerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()
    product_count = serializers.IntegerField(read_only=True, required=False)

    class Meta:
        model = Category
        fields = ("id", "name", "name_ur", "slug", "description", "description_ur",
                  "image", "display_order", "product_count")

    def get_image(self, obj):
        return _absolute(obj.image, self.context)


class ProductColorSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductColor
        fields = ("id", "name", "name_ur", "slug", "hex_code")


class ProductImageSerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()

    class Meta:
        model = ProductImage
        fields = ("id", "image", "alt_text", "alt_text_ur", "color", "display_order", "is_primary")

    def get_image(self, obj):
        return _absolute(obj.image, self.context)


class ProductVariantSerializer(PricingContextMixin, serializers.ModelSerializer):
    price = serializers.SerializerMethodField()
    in_stock = serializers.SerializerMethodField()

    class Meta:
        model = ProductVariant
        fields = ("id", "name", "name_ur", "sku", "color", "price", "stock_quantity", "in_stock")

    def get_price(self, obj):
        return self.money(obj.current_price)

    def get_in_stock(self, obj):
        return obj.is_active and obj.stock_quantity > 0


class ProductCardSerializer(PricingContextMixin, serializers.ModelSerializer):
    """Compact shape used by grids and carousels."""

    category = serializers.SerializerMethodField()
    price = serializers.SerializerMethodField()
    sale_price = serializers.SerializerMethodField()
    current_price = serializers.SerializerMethodField()
    colors = ProductColorSerializer(many=True, read_only=True)
    image = serializers.SerializerMethodField()
    hover_image = serializers.SerializerMethodField()
    is_on_sale = serializers.BooleanField(read_only=True)
    discount_percent = serializers.IntegerField(read_only=True)
    in_stock = serializers.BooleanField(read_only=True)
    is_favorite = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = (
            "id", "name", "name_ur", "slug", "sku", "subtitle", "subtitle_ur", "category",
            "price", "sale_price", "current_price", "is_on_sale", "discount_percent",
            "colors", "image", "hover_image", "stock_quantity", "in_stock",
            "rating_average", "rating_count", "is_best_seller", "is_regular_seller",
            "is_new_arrival", "is_favorite",
        )

    def get_category(self, obj):
        return {"id": obj.category_id, "name": obj.category.name,
                "name_ur": obj.category.name_ur, "slug": obj.category.slug}

    def get_price(self, obj):
        return self.money(obj.price)

    def get_sale_price(self, obj):
        return self.money(obj.sale_price) if obj.sale_price is not None else None

    def get_current_price(self, obj):
        return self.money(obj.current_price)

    def get_image(self, obj):
        primary = obj.primary_image
        return _absolute(primary.image, self.context) if primary else None

    def get_hover_image(self, obj):
        images = list(obj.images.all())
        if len(images) < 2:
            return None
        primary = obj.primary_image
        for image in images:
            if image.pk != getattr(primary, "pk", None):
                return _absolute(image.image, self.context)
        return None

    def get_is_favorite(self, obj):
        favorites = self.context.get("favorite_ids")
        if favorites is None:
            return False
        return obj.pk in favorites


class ProductDetailSerializer(ProductCardSerializer):
    images = ProductImageSerializer(many=True, read_only=True)
    variants = serializers.SerializerMethodField()
    related = serializers.SerializerMethodField()

    class Meta(ProductCardSerializer.Meta):
        fields = ProductCardSerializer.Meta.fields + (
            "description", "description_ur", "materials", "materials_ur",
            "images", "variants", "low_stock_threshold", "related", "created_at",
        )

    def get_variants(self, obj):
        variants = [v for v in obj.variants.all() if v.is_active]
        return ProductVariantSerializer(variants, many=True, context=self.context).data

    def get_related(self, obj):
        related = self.context.get("related_products")
        if not related:
            return []
        return ProductCardSerializer(related, many=True, context=self.context).data


def _absolute(field_file, context):
    """Media URL as served to the browser.

    Relative by default so the asset is fetched from the same origin as the
    SPA; set MEDIA_URL to an absolute CDN base to serve from elsewhere.
    """
    if not field_file:
        return None
    return field_file.url
