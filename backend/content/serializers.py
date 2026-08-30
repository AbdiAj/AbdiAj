from rest_framework import serializers

from content.models import Banner, HeroSlide, InstagramPost, JournalPost, MarqueeItem, Page, ServiceFeature


def absolute(field_file, context):
    """Same-origin media URL (see products.serializers._absolute)."""
    if not field_file:
        return None
    return field_file.url


class ImageFieldMixin(serializers.ModelSerializer):
    def get_image_url(self, field_file):
        return absolute(field_file, self.context)


class HeroSlideSerializer(ImageFieldMixin):
    image = serializers.SerializerMethodField()

    class Meta:
        model = HeroSlide
        fields = ("id", "heading", "heading_ur", "body", "body_ur", "cta_label", "cta_label_ur",
                  "cta_url", "marker_label", "marker_label_ur", "marker_sublabel",
                  "marker_sublabel_ur", "image", "image_alt", "image_alt_ur")

    def get_image(self, obj):
        return self.get_image_url(obj.image)


class MarqueeItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = MarqueeItem
        fields = ("id", "label", "label_ur", "show_stars")


class BannerSerializer(ImageFieldMixin):
    image = serializers.SerializerMethodField()

    class Meta:
        model = Banner
        fields = ("id", "placement", "title", "title_ur", "subtitle", "subtitle_ur",
                  "cta_label", "cta_label_ur", "cta_url", "image", "image_alt", "image_alt_ur")

    def get_image(self, obj):
        return self.get_image_url(obj.image)


class ServiceFeatureSerializer(serializers.ModelSerializer):
    class Meta:
        model = ServiceFeature
        fields = ("id", "icon", "title", "title_ur", "description", "description_ur")


class InstagramPostSerializer(ImageFieldMixin):
    image = serializers.SerializerMethodField()

    class Meta:
        model = InstagramPost
        fields = ("id", "image", "caption", "caption_ur", "link")

    def get_image(self, obj):
        return self.get_image_url(obj.image)


class JournalPostSerializer(ImageFieldMixin):
    cover_image = serializers.SerializerMethodField()

    class Meta:
        model = JournalPost
        fields = ("id", "title", "title_ur", "slug", "excerpt", "excerpt_ur",
                  "cover_image", "published_at")

    def get_cover_image(self, obj):
        return self.get_image_url(obj.cover_image)


class JournalPostDetailSerializer(JournalPostSerializer):
    class Meta(JournalPostSerializer.Meta):
        fields = JournalPostSerializer.Meta.fields + ("body", "body_ur")


class PageSerializer(ImageFieldMixin):
    hero_image = serializers.SerializerMethodField()

    class Meta:
        model = Page
        fields = ("id", "title", "title_ur", "slug", "intro", "intro_ur",
                  "body", "body_ur", "hero_image")

    def get_hero_image(self, obj):
        return self.get_image_url(obj.hero_image)
