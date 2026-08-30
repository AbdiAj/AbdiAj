from django.db.models import Count
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from core.exceptions import StorefrontError
from orders.models import Order, OrderStatus
from products.models import Product
from reviews.models import ProductReview
from reviews.serializers import ReviewSerializer, ReviewWriteSerializer


class ReviewThrottle(ScopedRateThrottle):
    scope = "reviews"


class ProductReviewListView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, slug):
        product = Product.objects.active().filter(slug=slug).first()
        if product is None:
            raise StorefrontError("That product could not be found.", code="not_found", status_code=404)
        reviews = product.reviews.filter(is_approved=True).select_related("user")
        breakdown = {row["rating"]: row["total"] for row in
                     reviews.values("rating").annotate(total=Count("id"))}
        mine = None
        if request.user.is_authenticated:
            existing = reviews.filter(user=request.user).first()
            mine = ReviewSerializer(existing, context={"request": request}).data if existing else None
        return Response({
            "count": product.rating_count,
            "average": str(product.rating_average),
            "breakdown": {str(star): breakdown.get(star, 0) for star in range(5, 0, -1)},
            "can_review": bool(request.user.is_authenticated and mine is None),
            "my_review": mine,
            "results": ReviewSerializer(reviews[:50], many=True, context={"request": request}).data,
        })

    def post(self, request, slug):
        if not request.user.is_authenticated:
            raise StorefrontError("Sign in to write a review.", code="authentication_required",
                                  status_code=401)
        product = Product.objects.active().filter(slug=slug).first()
        if product is None:
            raise StorefrontError("That product could not be found.", code="not_found", status_code=404)

        serializer = ReviewWriteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        existing = ProductReview.objects.filter(product=product, user=request.user).first()
        purchase = (
            Order.objects.filter(user=request.user, items__product=product)
            .exclude(status=OrderStatus.CANCELLED)
            .order_by("-created_at")
            .first()
        )
        if existing:
            # One review per product; a repeat submission updates the existing one.
            for field, value in serializer.validated_data.items():
                setattr(existing, field, value)
            existing.is_verified_purchase = bool(purchase)
            existing.order = purchase
            existing.save()
            review, http_status = existing, status.HTTP_200_OK
        else:
            review = ProductReview.objects.create(
                product=product, user=request.user, order=purchase,
                is_verified_purchase=bool(purchase), **serializer.validated_data
            )
            http_status = status.HTTP_201_CREATED
        return Response(ReviewSerializer(review, context={"request": request}).data, status=http_status)

    def get_throttles(self):
        return [ReviewThrottle()] if self.request.method == "POST" else []


class ReviewDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):
        review = ProductReview.objects.filter(pk=pk, user=request.user).first()
        if review is None:
            raise StorefrontError("We could not find that review.", code="not_found", status_code=404)
        review.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
