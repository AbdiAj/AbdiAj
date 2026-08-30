from decimal import Decimal

from django.core.exceptions import ValidationError
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.utils.text import slugify

from core.models import TimeStampedModel


def product_image_path(instance, filename):
    return f"products/{instance.product.slug}/{filename}"


def category_image_path(instance, filename):
    return f"categories/{instance.slug}/{filename}"


class Category(TimeStampedModel):
    name = models.CharField(max_length=120, unique=True)
    name_ur = models.CharField("name (Urdu)", max_length=160, blank=True, default="")
    slug = models.SlugField(max_length=140, unique=True)
    description = models.TextField(blank=True, default="")
    description_ur = models.TextField("description (Urdu)", blank=True, default="")
    image = models.ImageField(upload_to=category_image_path, blank=True, null=True)
    display_order = models.PositiveIntegerField(default=0, db_index=True)
    is_active = models.BooleanField(default=True, db_index=True)

    class Meta:
        ordering = ("display_order", "name")
        verbose_name_plural = "categories"

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)[:140]
        super().save(*args, **kwargs)


class ProductQuerySet(models.QuerySet):
    def active(self):
        return self.filter(is_active=True, category__is_active=True)

    def storefront(self):
        return (
            self.active()
            .select_related("category")
            .prefetch_related("images", "colors", "variants")
        )


class Product(TimeStampedModel):
    name = models.CharField(max_length=200)
    name_ur = models.CharField("name (Urdu)", max_length=240, blank=True, default="")
    slug = models.SlugField(max_length=220, unique=True)
    sku = models.CharField(max_length=64, unique=True, db_index=True)
    category = models.ForeignKey(
        Category, related_name="products", on_delete=models.PROTECT, db_index=True
    )
    subtitle = models.CharField(
        max_length=160, blank=True, default="",
        help_text="Short line shown under the product name on a card, e.g. the colour family.",
    )
    subtitle_ur = models.CharField("subtitle (Urdu)", max_length=200, blank=True, default="")
    description = models.TextField(blank=True, default="")
    description_ur = models.TextField("description (Urdu)", blank=True, default="")
    materials = models.CharField(max_length=240, blank=True, default="")
    materials_ur = models.CharField("materials (Urdu)", max_length=280, blank=True, default="")

    price = models.DecimalField(
        "price (USD)", max_digits=10, decimal_places=2,
        validators=[MinValueValidator(Decimal("0.00"))],
        help_text="List price in USD. Every other currency is derived from this.",
    )
    sale_price = models.DecimalField(
        "sale price (USD)", max_digits=10, decimal_places=2, null=True, blank=True,
        validators=[MinValueValidator(Decimal("0.00"))],
        help_text="Optional discounted price in USD. Must be below the list price.",
    )

    stock_quantity = models.PositiveIntegerField(default=0)
    low_stock_threshold = models.PositiveIntegerField(default=3)

    is_active = models.BooleanField(default=True, db_index=True)
    is_featured = models.BooleanField(default=False, db_index=True)
    is_best_seller = models.BooleanField(default=False, db_index=True)
    is_regular_seller = models.BooleanField(default=False, db_index=True)
    is_new_arrival = models.BooleanField(default=False, db_index=True)

    display_order = models.PositiveIntegerField(default=0, db_index=True)

    # Denormalised review aggregates, refreshed by the reviews app.
    rating_average = models.DecimalField(max_digits=3, decimal_places=2, default=Decimal("0.00"))
    rating_count = models.PositiveIntegerField(default=0)

    objects = ProductQuerySet.as_manager()

    class Meta:
        ordering = ("display_order", "-created_at")
        indexes = [
            models.Index(fields=["is_active", "is_best_seller"]),
            models.Index(fields=["is_active", "is_regular_seller"]),
            models.Index(fields=["is_active", "category"]),
            models.Index(fields=["price"]),
        ]
        constraints = [
            models.CheckConstraint(check=models.Q(price__gte=0), name="product_price_non_negative"),
            models.CheckConstraint(
                check=models.Q(sale_price__isnull=True) | models.Q(sale_price__gte=0),
                name="product_sale_price_non_negative",
            ),
            models.CheckConstraint(
                check=models.Q(sale_price__isnull=True) | models.Q(sale_price__lt=models.F("price")),
                name="product_sale_price_below_price",
            ),
        ]

    def __str__(self):
        return self.name

    def clean(self):
        if self.sale_price is not None and self.sale_price >= self.price:
            raise ValidationError({"sale_price": "The sale price must be lower than the list price."})

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)[:220]
        super().save(*args, **kwargs)

    @property
    def current_price(self) -> Decimal:
        """The price a customer actually pays, in USD. Source of truth."""
        if self.sale_price is not None and self.sale_price < self.price:
            return self.sale_price
        return self.price

    @property
    def is_on_sale(self) -> bool:
        return self.sale_price is not None and self.sale_price < self.price

    @property
    def discount_percent(self) -> int:
        if not self.is_on_sale or self.price <= 0:
            return 0
        return int(round((self.price - self.sale_price) / self.price * 100))

    @property
    def in_stock(self) -> bool:
        return self.stock_quantity > 0

    @property
    def primary_image(self):
        images = list(self.images.all())
        if not images:
            return None
        for image in images:
            if image.is_primary:
                return image
        return images[0]


class ProductColor(TimeStampedModel):
    """A colourway offered for a product (shown as swatch dots on the card)."""

    product = models.ForeignKey(Product, related_name="colors", on_delete=models.CASCADE)
    name = models.CharField(max_length=80)
    name_ur = models.CharField("name (Urdu)", max_length=120, blank=True, default="")
    slug = models.SlugField(max_length=90, help_text="Shared key used for colour filtering, e.g. 'clay'.")
    hex_code = models.CharField(max_length=7, default="#000000", help_text="Swatch colour, e.g. #8B5E3C")
    display_order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ("display_order", "id")
        constraints = [
            models.UniqueConstraint(fields=["product", "slug"], name="unique_color_slug_per_product"),
        ]
        indexes = [models.Index(fields=["slug"])]

    def __str__(self):
        return f"{self.product.name} - {self.name}"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)[:90]
        super().save(*args, **kwargs)


class ProductVariant(TimeStampedModel):
    """A purchasable variation, e.g. a size, with its own stock and price delta."""

    product = models.ForeignKey(Product, related_name="variants", on_delete=models.CASCADE)
    name = models.CharField(max_length=120)
    name_ur = models.CharField("name (Urdu)", max_length=160, blank=True, default="")
    sku = models.CharField(max_length=64, unique=True)
    color = models.ForeignKey(
        ProductColor, related_name="variants", on_delete=models.SET_NULL, null=True, blank=True
    )
    price_override = models.DecimalField(
        "price override (USD)", max_digits=10, decimal_places=2, null=True, blank=True,
        validators=[MinValueValidator(Decimal("0.00"))],
        help_text="Leave blank to use the product price.",
    )
    stock_quantity = models.PositiveIntegerField(default=0)
    display_order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ("display_order", "id")
        constraints = [
            models.CheckConstraint(
                check=models.Q(price_override__isnull=True) | models.Q(price_override__gte=0),
                name="variant_price_non_negative",
            ),
        ]

    def __str__(self):
        return f"{self.product.name} - {self.name}"

    @property
    def current_price(self) -> Decimal:
        if self.price_override is not None:
            return self.price_override
        return self.product.current_price


class ProductImage(TimeStampedModel):
    product = models.ForeignKey(Product, related_name="images", on_delete=models.CASCADE)
    image = models.ImageField(upload_to=product_image_path)
    alt_text = models.CharField(max_length=200, blank=True, default="")
    alt_text_ur = models.CharField("alt text (Urdu)", max_length=240, blank=True, default="")
    color = models.ForeignKey(
        ProductColor, related_name="images", on_delete=models.SET_NULL, null=True, blank=True
    )
    display_order = models.PositiveIntegerField(default=0)
    is_primary = models.BooleanField(default=False)

    class Meta:
        ordering = ("-is_primary", "display_order", "id")

    def __str__(self):
        return f"{self.product.name} image {self.pk}"

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        if self.is_primary:
            ProductImage.objects.filter(product=self.product).exclude(pk=self.pk).update(is_primary=False)
