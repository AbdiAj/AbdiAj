from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.db.models import Avg, Count

from core.models import TimeStampedModel
from products.models import Product


class ProductReview(TimeStampedModel):
    product = models.ForeignKey(Product, related_name="reviews", on_delete=models.CASCADE)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, related_name="reviews", on_delete=models.CASCADE)
    order = models.ForeignKey(
        "orders.Order", related_name="reviews", on_delete=models.SET_NULL, null=True, blank=True,
        help_text="Set when the review came from a verified purchase.",
    )
    rating = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    title = models.CharField(max_length=140, blank=True, default="")
    body = models.TextField(blank=True, default="")
    is_verified_purchase = models.BooleanField(default=False)
    is_approved = models.BooleanField(default=True, db_index=True)

    class Meta:
        ordering = ("-created_at",)
        constraints = [
            models.CheckConstraint(
                check=models.Q(rating__gte=1) & models.Q(rating__lte=5),
                name="review_rating_between_1_and_5",
            ),
            # One review per customer per product: stops repeat spamming.
            models.UniqueConstraint(fields=["product", "user"], name="unique_review_per_user_product"),
        ]
        indexes = [models.Index(fields=["product", "is_approved", "-created_at"])]

    def __str__(self):
        return f"{self.product.name} - {self.rating}/5 by {self.user}"

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        refresh_product_rating(self.product_id)

    def delete(self, *args, **kwargs):
        product_id = self.product_id
        super().delete(*args, **kwargs)
        refresh_product_rating(product_id)


def refresh_product_rating(product_id):
    stats = ProductReview.objects.filter(product_id=product_id, is_approved=True).aggregate(
        average=Avg("rating"), total=Count("id")
    )
    Product.objects.filter(pk=product_id).update(
        rating_average=round(stats["average"] or 0, 2), rating_count=stats["total"] or 0
    )
