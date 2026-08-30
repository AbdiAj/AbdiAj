from django.middleware.csrf import get_token
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from core.models import SiteSettings
from core.serializers import StorefrontConfigSerializer


@api_view(["GET"])
@permission_classes([AllowAny])
def storefront_config(request):
    """Public runtime configuration (currencies, languages, WhatsApp link)."""
    get_token(request)  # ensures the CSRF cookie is set for the SPA's first write
    settings_obj = SiteSettings.load()
    return Response(StorefrontConfigSerializer().to_representation(settings_obj))


@api_view(["GET"])
@permission_classes([AllowAny])
def csrf(request):
    return Response({"csrfToken": get_token(request)})


@api_view(["GET"])
@permission_classes([AllowAny])
def health(request):
    return Response({"status": "ok"})
