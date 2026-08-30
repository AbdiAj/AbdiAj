from django.contrib import admin

from cart.models import Cart, CartItem


class CartItemInline(admin.TabularInline):
    model = CartItem
    extra = 0
    autocomplete_fields = ("product", "variant", "color")
    readonly_fields = ("created_at",)


@admin.register(Cart)
class CartAdmin(admin.ModelAdmin):
    list_display = ("id", "owner", "line_count", "updated_at")
    search_fields = ("user__email", "session_key")
    inlines = [CartItemInline]
    readonly_fields = ("session_key", "created_at", "updated_at")

    @admin.display(description="Owner")
    def owner(self, obj):
        return obj.user.email if obj.user_id else f"guest:{obj.session_key[:10]}"

    @admin.display(description="Lines")
    def line_count(self, obj):
        return obj.items.count()
