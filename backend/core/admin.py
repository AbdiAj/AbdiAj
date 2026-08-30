from django.contrib import admin

from core.models import SiteSettings


@admin.register(SiteSettings)
class SiteSettingsAdmin(admin.ModelAdmin):
    fieldsets = (
        ("Currency", {
            "fields": ("default_currency", "usd_enabled", "pkr_enabled", "usd_to_pkr_rate"),
            "description": "Prices are stored in USD. PKR is derived from the rate below.",
        }),
        ("Shipping", {"fields": ("shipping_flat_usd", "free_shipping_threshold_usd")}),
        ("WhatsApp ordering", {
            "fields": ("whatsapp_ordering_enabled", "whatsapp_order_url"),
            "description": "Paste the owner's wa.me link here, then tick the checkbox to show the button.",
        }),
        ("Contact", {"fields": ("contact_email", "contact_phone", "instagram_handle")}),
    )
    readonly_fields = ()

    def has_add_permission(self, request):
        return not SiteSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False

    def changelist_view(self, request, extra_context=None):
        from django.shortcuts import redirect
        from django.urls import reverse

        obj = SiteSettings.load()
        return redirect(reverse("admin:core_sitesettings_change", args=[obj.pk]))
