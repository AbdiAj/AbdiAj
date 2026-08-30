from rest_framework.decorators import api_view, permission_classes
from rest_framework.generics import ListAPIView, RetrieveAPIView
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from content.models import Banner, HeroSlide, InstagramPost, JournalPost, MarqueeItem, Page, ServiceFeature
from content.serializers import (
    BannerSerializer,
    HeroSlideSerializer,
    InstagramPostSerializer,
    JournalPostDetailSerializer,
    JournalPostSerializer,
    MarqueeItemSerializer,
    PageSerializer,
    ServiceFeatureSerializer,
)


@api_view(["GET"])
@permission_classes([AllowAny])
def homepage_content(request):
    """One request for every non-product block on the homepage."""
    context = {"request": request}
    banners = Banner.objects.filter(is_active=True)
    return Response({
        "hero_slides": HeroSlideSerializer(
            HeroSlide.objects.filter(is_active=True), many=True, context=context
        ).data,
        "marquee": MarqueeItemSerializer(
            MarqueeItem.objects.filter(is_active=True), many=True, context=context
        ).data,
        "editorial_banners": BannerSerializer(
            banners.filter(placement=Banner.EDITORIAL), many=True, context=context
        ).data,
        "promo_banners": BannerSerializer(
            banners.filter(placement=Banner.PROMO), many=True, context=context
        ).data,
        "service_features": ServiceFeatureSerializer(
            ServiceFeature.objects.filter(is_active=True), many=True, context=context
        ).data,
        "instagram": InstagramPostSerializer(
            InstagramPost.objects.filter(is_active=True), many=True, context=context
        ).data,
    })


class JournalListView(ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = JournalPostSerializer

    def get_queryset(self):
        return JournalPost.objects.filter(is_published=True)


class JournalDetailView(RetrieveAPIView):
    permission_classes = [AllowAny]
    serializer_class = JournalPostDetailSerializer
    lookup_field = "slug"

    def get_queryset(self):
        return JournalPost.objects.filter(is_published=True)


class PageDetailView(RetrieveAPIView):
    permission_classes = [AllowAny]
    serializer_class = PageSerializer
    lookup_field = "slug"

    def get_queryset(self):
        return Page.objects.filter(is_published=True)
