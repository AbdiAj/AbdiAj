from django.urls import path

from reviews import views

urlpatterns = [
    path("products/<slug:slug>/reviews/", views.ProductReviewListView.as_view(), name="product-reviews"),
    path("reviews/<int:pk>/", views.ReviewDetailView.as_view(), name="review-detail"),
]
