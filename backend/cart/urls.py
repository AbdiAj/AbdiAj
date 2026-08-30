from django.urls import path

from cart import views

urlpatterns = [
    path("", views.CartView.as_view(), name="cart"),
    path("items/", views.CartItemsView.as_view(), name="cart-items"),
    path("items/<int:pk>/", views.CartItemDetailView.as_view(), name="cart-item-detail"),
]
