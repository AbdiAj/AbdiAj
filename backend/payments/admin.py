from django.contrib import admin
from django.utils.html import format_html

from payments.models import Payment, PaymentMethod


@admin.register(PaymentMethod)
class PaymentMethodAdmin(admin.ModelAdmin):
    list_display = ("label", "provider_key", "supported_currencies", "display_order", "is_active")
    list_editable = ("display_order", "is_active")
    search_fields = ("label", "provider_key")
    fieldsets = (
        (None, {"fields": ("provider_key", "is_active", "display_order")}),
        ("Customer-facing copy", {"fields": ("label", "label_ur", "description", "description_ur",
                                             "instructions", "instructions_ur")}),
        ("Availability", {"fields": ("supported_currencies",)}),
    )


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ("order", "provider_key", "status", "amount", "currency",
                    "sandbox_flag", "reference", "created_at")
    list_filter = ("status", "provider_key", "currency", "is_sandbox")
    search_fields = ("order__order_number", "reference")
    readonly_fields = ("order", "provider_key", "amount", "currency", "reference",
                       "redirect_url", "is_sandbox", "provider_payload", "created_at", "updated_at")

    @admin.display(description="Mode")
    def sandbox_flag(self, obj):
        if obj.is_sandbox:
            return format_html('<b style="color:#b3261e">SANDBOX</b>')
        return "Live"

    def has_add_permission(self, request):
        return False
