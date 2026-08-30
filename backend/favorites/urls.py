from django.urls import path

from favorites import views

urlpatterns = [
    path("", views.FavoriteListView.as_view(), name="favorite-list"),
    path("<int:product_id>/", views.FavoriteToggleView.as_view(), name="favorite-toggle"),
]
