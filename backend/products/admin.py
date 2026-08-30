from django.contrib import admin
from django.db.models import Count
from django.utils.html import format_html

from products.models import Category, Product, ProductColor, ProductImage, ProductVariant


class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 1
    fields = ("preview", "image", "alt_text", "alt_text_ur", "color", "display_order", "is_primary")
    readonly_fields = ("preview",)

    @admin.display(description="Preview")
    def preview(self, obj):
        if obj.pk and obj.image:
            return format_html(
                '<img src="{}" style="height:64px;width:64px;object-fit:cover;border-radius:2px" />',
                obj.image.url,
            )
        return "-"


class ProductColorInline(admin.TabularInline):
    model = ProductColor
    extra = 1
    fields = ("swatch", "name", "name_ur", "slug", "hex_code", "display_order", "is_active")
    readonly_fields = ("swatch",)
    prepopulated_fields = {"slug": ("name",)}

    @admin.display(description="")
    def swatch(self, obj):
        if obj.pk:
            return format_html(
                '<span style="display:inline-block;width:20px;height:20px;border-radius:50%;'
                'border:1px solid #ddd;background:{}"></span>', obj.hex_code,
            )
        return "-"


class ProductVariantInline(admin.TabularInline):
    model = ProductVariant
    extra = 0
    fields = ("name", "name_ur", "sku", "color", "price_override", "stock_quantity",
              "display_order", "is_active")


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "name_ur", "slug", "product_total", "display_order", "is_active")
    list_editable = ("display_order", "is_active")
    list_filter = ("is_active",)
    search_fields = ("name", "name_ur", "slug")
    prepopulated_fields = {"slug": ("name",)}

    def get_queryset(self, request):
        return super().get_queryset(request).annotate(_total=Count("products"))

    @admin.display(description="Products", ordering="_total")
    def product_total(self, obj):
        return obj._total


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("thumbnail", "name", "sku", "category", "price", "sale_price",
                    "stock_badge", "rating_average", "rating_count",
                    "is_active", "is_best_seller", "is_regular_seller", "is_featured")
    list_display_links = ("thumbnail", "name")
    list_editable = ("is_active", "is_best_seller", "is_regular_seller", "is_featured")
    list_filter = ("is_active", "is_best_seller", "is_regular_seller", "is_featured",
                   "is_new_arrival", "category")
    search_fields = ("name", "name_ur", "sku", "slug", "description", "colors__name")
    prepopulated_fields = {"slug": ("name",)}
    inlines = [ProductImageInline, ProductColorInline, ProductVariantInline]
    readonly_fields = ("rating_average", "rating_count", "created_at", "updated_at")
    list_per_page = 25
    save_on_top = True
    actions = ("mark_best_seller", "unmark_best_seller", "mark_regular_seller",
               "activate", "deactivate", "clear_sale_price")
    fieldsets = (
        ("Identity", {"fields": ("name", "name_ur", "slug", "sku", "category",
                                 "subtitle", "subtitle_ur")}),
        ("Description", {"fields": ("description", "description_ur", "materials", "materials_ur")}),
        ("Pricing (USD)", {
            "fields": ("price", "sale_price"),
            "description": "Prices are stored in USD. PKR is derived from the rate in Site settings.",
        }),
        ("Inventory", {"fields": ("stock_quantity", "low_stock_threshold")}),
        ("Merchandising", {"fields": ("is_active", "is_featured", "is_best_seller",
                                      "is_regular_seller", "is_new_arrival", "display_order")}),
        ("Reviews", {"fields": ("rating_average", "rating_count")}),
        ("Timestamps", {"fields": ("created_at", "updated_at"), "classes": ("collapse",)}),
    )

    def get_queryset(self, request):
        return super().get_queryset(request).select_related("category").prefetch_related("images")

    @admin.display(description="")
    def thumbnail(self, obj):
        image = obj.primary_image
        if image and image.image:
            return format_html(
                '<img src="{}" style="height:44px;width:44px;object-fit:cover;border-radius:2px" />',
                image.image.url,
            )
        return "-"

    @admin.display(description="Stock", ordering="stock_quantity")
    def stock_badge(self, obj):
        if obj.stock_quantity == 0:
            color, label = "#b3261e", "Out of stock"
        elif obj.stock_quantity <= obj.low_stock_threshold:
            color, label = "#8a6d1f", f"Low ({obj.stock_quantity})"
        else:
            color, label = "#2c6e49", str(obj.stock_quantity)
        return format_html('<b style="color:{}">{}</b>', color, label)

    @admin.action(description="Mark as best seller")
    def mark_best_seller(self, request, queryset):
        self.message_user(request, f"{queryset.update(is_best_seller=True)} product(s) updated.")

    @admin.action(description="Remove best seller flag")
    def unmark_best_seller(self, request, queryset):
        self.message_user(request, f"{queryset.update(is_best_seller=False)} product(s) updated.")

    @admin.action(description="Mark as regular seller")
    def mark_regular_seller(self, request, queryset):
        self.message_user(request, f"{queryset.update(is_regular_seller=True)} product(s) updated.")

    @admin.action(description="Activate")
    def activate(self, request, queryset):
        self.message_user(request, f"{queryset.update(is_active=True)} product(s) activated.")

    @admin.action(description="Deactivate")
    def deactivate(self, request, queryset):
        self.message_user(request, f"{queryset.update(is_active=False)} product(s) deactivated.")

    @admin.action(description="Clear sale price")
    def clear_sale_price(self, request, queryset):
        self.message_user(request, f"{queryset.update(sale_price=None)} product(s) taken off sale.")


@admin.register(ProductVariant)
class ProductVariantAdmin(admin.ModelAdmin):
    list_display = ("name", "product", "sku", "color", "price_override", "stock_quantity", "is_active")
    list_filter = ("is_active", "product__category")
    search_fields = ("name", "sku", "product__name")
    autocomplete_fields = ("product", "color")


@admin.register(ProductColor)
class ProductColorAdmin(admin.ModelAdmin):
    list_display = ("swatch", "name", "name_ur", "slug", "product", "is_active")
    list_filter = ("is_active", "slug")
    search_fields = ("name", "name_ur", "slug", "product__name")
    autocomplete_fields = ("product",)

    @admin.display(description="")
    def swatch(self, obj):
        return format_html(
            '<span style="display:inline-block;width:20px;height:20px;border-radius:50%;'
            'border:1px solid #ddd;background:{}"></span>', obj.hex_code,
        )


@admin.register(ProductImage)
class ProductImageAdmin(admin.ModelAdmin):
    list_display = ("preview", "product", "alt_text", "is_primary", "display_order")
    list_filter = ("is_primary", "product__category")
    search_fields = ("product__name", "alt_text")
    autocomplete_fields = ("product", "color")

    @admin.display(description="Preview")
    def preview(self, obj):
        if obj.image:
            return format_html(
                '<img src="{}" style="height:44px;width:44px;object-fit:cover" />', obj.image.url
            )
        return "-"
