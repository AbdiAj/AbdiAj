from django.contrib import admin
from django.utils.html import format_html

from content.models import Banner, HeroSlide, InstagramPost, JournalPost, MarqueeItem, Page, ServiceFeature


def thumb(obj, field="image"):
    image = getattr(obj, field, None)
    if image:
        return format_html(
            '<img src="{}" style="height:44px;width:78px;object-fit:cover;border-radius:2px" />',
            image.url,
        )
    return "-"


@admin.register(HeroSlide)
class HeroSlideAdmin(admin.ModelAdmin):
    list_display = ("preview", "heading", "heading_ur", "display_order", "is_active")
    list_display_links = ("preview", "heading")
    list_editable = ("display_order", "is_active")
    fieldsets = (
        ("English", {"fields": ("heading", "body", "cta_label", "cta_url",
                                "marker_label", "marker_sublabel", "image_alt")}),
        ("Urdu", {"fields": ("heading_ur", "body_ur", "cta_label_ur",
                             "marker_label_ur", "marker_sublabel_ur", "image_alt_ur")}),
        ("Media & order", {"fields": ("image", "display_order", "is_active")}),
    )

    @admin.display(description="")
    def preview(self, obj):
        return thumb(obj)


@admin.register(MarqueeItem)
class MarqueeItemAdmin(admin.ModelAdmin):
    list_display = ("label", "label_ur", "show_stars", "display_order", "is_active")
    list_editable = ("show_stars", "display_order", "is_active")


@admin.register(Banner)
class BannerAdmin(admin.ModelAdmin):
    list_display = ("preview", "title", "placement", "display_order", "is_active")
    list_display_links = ("preview", "title")
    list_editable = ("display_order", "is_active")
    list_filter = ("placement", "is_active")

    @admin.display(description="")
    def preview(self, obj):
        return thumb(obj)


@admin.register(ServiceFeature)
class ServiceFeatureAdmin(admin.ModelAdmin):
    list_display = ("title", "title_ur", "icon", "display_order", "is_active")
    list_editable = ("display_order", "is_active")


@admin.register(InstagramPost)
class InstagramPostAdmin(admin.ModelAdmin):
    list_display = ("preview", "caption", "display_order", "is_active")
    list_display_links = ("preview", "caption")
    list_editable = ("display_order", "is_active")

    @admin.display(description="")
    def preview(self, obj):
        return thumb(obj)


@admin.register(JournalPost)
class JournalPostAdmin(admin.ModelAdmin):
    list_display = ("preview", "title", "published_at", "is_published")
    list_display_links = ("preview", "title")
    list_filter = ("is_published",)
    search_fields = ("title", "title_ur", "excerpt", "body")
    prepopulated_fields = {"slug": ("title",)}

    @admin.display(description="")
    def preview(self, obj):
        return thumb(obj, "cover_image")


@admin.register(Page)
class PageAdmin(admin.ModelAdmin):
    list_display = ("title", "slug", "is_published")
    list_filter = ("is_published",)
    search_fields = ("title", "body")
    prepopulated_fields = {"slug": ("title",)}
