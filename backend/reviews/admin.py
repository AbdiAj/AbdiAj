from django.contrib import admin
from django.utils.html import format_html

from reviews.models import ProductReview, refresh_product_rating


@admin.register(ProductReview)
class ProductReviewAdmin(admin.ModelAdmin):
    list_display = ("product", "stars", "user", "title", "is_verified_purchase",
                    "is_approved", "created_at")
    list_filter = ("rating", "is_approved", "is_verified_purchase", "created_at")
    search_fields = ("product__name", "user__email", "title", "body")
    autocomplete_fields = ("product", "user")
    list_editable = ("is_approved",)
    date_hierarchy = "created_at"
    actions = ("approve", "unapprove")
    readonly_fields = ("created_at", "updated_at")

    @admin.display(description="Rating", ordering="rating")
    def stars(self, obj):
        return format_html('<span title="{}/5">{}</span>', obj.rating,
                           "★" * obj.rating + "☆" * (5 - obj.rating))

    @admin.action(description="Approve selected reviews")
    def approve(self, request, queryset):
        updated = queryset.update(is_approved=True)
        for product_id in set(queryset.values_list("product_id", flat=True)):
            refresh_product_rating(product_id)
        self.message_user(request, f"{updated} review(s) approved.")

    @admin.action(description="Hide selected reviews")
    def unapprove(self, request, queryset):
        product_ids = set(queryset.values_list("product_id", flat=True))
        updated = queryset.update(is_approved=False)
        for product_id in product_ids:
            refresh_product_rating(product_id)
        self.message_user(request, f"{updated} review(s) hidden.")
