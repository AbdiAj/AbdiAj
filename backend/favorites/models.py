from django.conf import settings
from django.db import models

from core.models import TimeStampedModel
from products.models import Product


class Favorite(TimeStampedModel):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, related_name="favorites", on_delete=models.CASCADE)
    product = models.ForeignKey(Product, related_name="favorited_by", on_delete=models.CASCADE)

    class Meta:
        ordering = ("-created_at",)
        constraints = [
            models.UniqueConstraint(fields=["user", "product"], name="unique_favorite_per_user_product"),
        ]

    def __str__(self):
        return f"{self.user} ♥ {self.product}"
