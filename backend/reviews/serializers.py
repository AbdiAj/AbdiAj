from rest_framework import serializers

from reviews.models import ProductReview


class ReviewSerializer(serializers.ModelSerializer):
    author = serializers.SerializerMethodField()
    can_edit = serializers.SerializerMethodField()

    class Meta:
        model = ProductReview
        fields = ("id", "rating", "title", "body", "author", "is_verified_purchase",
                  "created_at", "can_edit")
        read_only_fields = ("id", "author", "is_verified_purchase", "created_at", "can_edit")

    def get_author(self, obj):
        # Display name only: never the customer's email address.
        name = obj.user.full_name or obj.user.email.split("@")[0]
        parts = name.split()
        if len(parts) > 1:
            return f"{parts[0]} {parts[-1][0]}."
        return parts[0] if parts else "Customer"

    def get_can_edit(self, obj):
        request = self.context.get("request")
        return bool(request and request.user.is_authenticated and obj.user_id == request.user.pk)


class ReviewWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductReview
        fields = ("rating", "title", "body")

    def validate_rating(self, value):
        if not 1 <= value <= 5:
            raise serializers.ValidationError("Choose a rating between 1 and 5 stars.")
        return value
