from django.urls import path

from core import views

urlpatterns = [
    path("config/", views.storefront_config, name="storefront-config"),
    path("csrf/", views.csrf, name="csrf"),
    path("health/", views.health, name="health"),
]
