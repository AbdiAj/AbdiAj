"""Editorial content: everything on the homepage that is not a product."""
from django.db import models
from django.utils.text import slugify

from core.models import TimeStampedModel


class HeroSlide(TimeStampedModel):
    """Slides for the animated homepage hero carousel."""

    heading = models.CharField(max_length=120)
    heading_ur = models.CharField("heading (Urdu)", max_length=160, blank=True, default="")
    body = models.TextField(blank=True, default="")
    body_ur = models.TextField("body (Urdu)", blank=True, default="")
    cta_label = models.CharField(max_length=60, default="Shop now")
    cta_label_ur = models.CharField("CTA label (Urdu)", max_length=80, blank=True, default="")
    cta_url = models.CharField(max_length=200, default="/shop")
    marker_label = models.CharField(max_length=80, default="Limited Drops,")
    marker_label_ur = models.CharField("marker label (Urdu)", max_length=110, blank=True, default="")
    marker_sublabel = models.CharField(max_length=80, default="Maximum Impact")
    marker_sublabel_ur = models.CharField("marker sublabel (Urdu)", max_length=110, blank=True, default="")
    image = models.ImageField(upload_to="hero/")
    image_alt = models.CharField(max_length=200, blank=True, default="")
    image_alt_ur = models.CharField("image alt (Urdu)", max_length=240, blank=True, default="")
    display_order = models.PositiveIntegerField(default=0, db_index=True)
    is_active = models.BooleanField(default=True, db_index=True)

    class Meta:
        ordering = ("display_order", "id")

    def __str__(self):
        return self.heading


class MarqueeItem(TimeStampedModel):
    """The thin trust bar under the hero."""

    label = models.CharField(max_length=80)
    label_ur = models.CharField("label (Urdu)", max_length=110, blank=True, default="")
    show_stars = models.BooleanField(default=False)
    display_order = models.PositiveIntegerField(default=0, db_index=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ("display_order", "id")

    def __str__(self):
        return self.label


class Banner(TimeStampedModel):
    """Full-width editorial imagery and the 'Invite a friend' promo block."""

    EDITORIAL = "editorial"
    PROMO = "promo"
    PLACEMENTS = [(EDITORIAL, "Editorial strip"), (PROMO, "Promo block")]

    placement = models.CharField(max_length=20, choices=PLACEMENTS, default=EDITORIAL, db_index=True)
    title = models.CharField(max_length=140, blank=True, default="")
    title_ur = models.CharField("title (Urdu)", max_length=180, blank=True, default="")
    subtitle = models.CharField(max_length=200, blank=True, default="")
    subtitle_ur = models.CharField("subtitle (Urdu)", max_length=240, blank=True, default="")
    cta_label = models.CharField(max_length=60, blank=True, default="")
    cta_label_ur = models.CharField("CTA label (Urdu)", max_length=80, blank=True, default="")
    cta_url = models.CharField(max_length=200, blank=True, default="")
    image = models.ImageField(upload_to="banners/")
    image_alt = models.CharField(max_length=200, blank=True, default="")
    image_alt_ur = models.CharField("image alt (Urdu)", max_length=240, blank=True, default="")
    display_order = models.PositiveIntegerField(default=0, db_index=True)
    is_active = models.BooleanField(default=True, db_index=True)

    class Meta:
        ordering = ("display_order", "id")

    def __str__(self):
        return self.title or f"{self.get_placement_display()} #{self.pk}"


class ServiceFeature(TimeStampedModel):
    """The four service icons above the footer."""

    ICONS = [
        ("store", "Collect in store"),
        ("returns", "Free returns"),
        ("gift", "Gift wrapping"),
        ("secure", "Secure payment"),
        ("shipping", "Shipping"),
    ]

    icon = models.CharField(max_length=20, choices=ICONS, default="store")
    title = models.CharField(max_length=80)
    title_ur = models.CharField("title (Urdu)", max_length=110, blank=True, default="")
    description = models.CharField(max_length=140, blank=True, default="")
    description_ur = models.CharField("description (Urdu)", max_length=180, blank=True, default="")
    display_order = models.PositiveIntegerField(default=0, db_index=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ("display_order", "id")

    def __str__(self):
        return self.title


class InstagramPost(TimeStampedModel):
    """The @handle image strip above the footer."""

    image = models.ImageField(upload_to="instagram/")
    caption = models.CharField(max_length=200, blank=True, default="")
    caption_ur = models.CharField("caption (Urdu)", max_length=240, blank=True, default="")
    link = models.URLField(blank=True, default="")
    display_order = models.PositiveIntegerField(default=0, db_index=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ("display_order", "id")

    def __str__(self):
        return self.caption or f"Instagram post #{self.pk}"


class JournalPost(TimeStampedModel):
    """Articles behind the Journal navigation item."""

    title = models.CharField(max_length=200)
    title_ur = models.CharField("title (Urdu)", max_length=240, blank=True, default="")
    slug = models.SlugField(max_length=220, unique=True)
    excerpt = models.TextField(blank=True, default="")
    excerpt_ur = models.TextField("excerpt (Urdu)", blank=True, default="")
    body = models.TextField(blank=True, default="")
    body_ur = models.TextField("body (Urdu)", blank=True, default="")
    cover_image = models.ImageField(upload_to="journal/", blank=True, null=True)
    published_at = models.DateTimeField(null=True, blank=True, db_index=True)
    is_published = models.BooleanField(default=True, db_index=True)

    class Meta:
        ordering = ("-published_at", "-created_at")

    def __str__(self):
        return self.title

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title)[:220]
        super().save(*args, **kwargs)


class Page(TimeStampedModel):
    """Simple editorial pages: About, Contact, policies."""

    title = models.CharField(max_length=200)
    title_ur = models.CharField("title (Urdu)", max_length=240, blank=True, default="")
    slug = models.SlugField(max_length=220, unique=True)
    intro = models.TextField(blank=True, default="")
    intro_ur = models.TextField("intro (Urdu)", blank=True, default="")
    body = models.TextField(blank=True, default="", help_text="Plain paragraphs separated by a blank line.")
    body_ur = models.TextField("body (Urdu)", blank=True, default="")
    hero_image = models.ImageField(upload_to="pages/", blank=True, null=True)
    is_published = models.BooleanField(default=True, db_index=True)

    class Meta:
        ordering = ("title",)

    def __str__(self):
        return self.title
