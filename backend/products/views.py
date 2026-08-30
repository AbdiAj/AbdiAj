from django.db.models import Case, Count, DecimalField, F, Q, When
from rest_framework import viewsets
from rest_framework.decorators import action, api_view, permission_classes, throttle_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle

from core.models import SiteSettings
from core.money import UnsupportedCurrency, exchange_rate, normalise_currency
from core.exceptions import StorefrontError
from products.filters import ProductFilter
from products.models import Category, Product
from products.serializers import (
    CategorySerializer,
    ProductCardSerializer,
    ProductDetailSerializer,
)

SORT_MAP = {
    "featured": ("display_order", "-created_at"),
    "newest": ("-created_at",),
    "price_asc": ("_effective_price", "id"),
    "price_desc": ("-_effective_price", "id"),
    "name_asc": ("name",),
    "name_desc": ("-name",),
    "rating": ("-rating_average", "-rating_count"),
    "popular": ("-rating_count", "-rating_average"),
}


class PricingContextMixin:
    """Resolves the currency for a request and hands it to the serializers."""

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context.update(pricing_context(self.request))
        context["favorite_ids"] = favorite_ids_for(self.request)
        return context


def pricing_context(request):
    site = SiteSettings.load()
    requested = request.query_params.get("currency") or request.headers.get("X-Currency")
    try:
        currency = normalise_currency(requested, site) if requested else site.default_currency
    except UnsupportedCurrency as exc:
        raise StorefrontError(str(exc), code="unsupported_currency")
    return {"currency": currency, "rate": exchange_rate(currency, site), "site_settings": site}


def favorite_ids_for(request):
    if not (request.user and request.user.is_authenticated):
        return set()
    from favorites.models import Favorite

    return set(Favorite.objects.filter(user=request.user).values_list("product_id", flat=True))


class SearchThrottle(ScopedRateThrottle):
    scope = "search"


class ProductViewSet(PricingContextMixin, viewsets.ReadOnlyModelViewSet):
    """Public read-only catalogue."""

    permission_classes = [AllowAny]
    lookup_field = "slug"
    filterset_class = ProductFilter
    search_fields = ("name", "name_ur", "sku", "subtitle", "description",
                     "category__name", "category__name_ur", "colors__name", "colors__slug")

    def get_queryset(self):
        queryset = Product.objects.storefront()
        queryset = queryset.annotate(
            _effective_price=Case(
                When(sale_price__isnull=False, sale_price__lt=F("price"), then=F("sale_price")),
                default=F("price"),
                output_field=DecimalField(max_digits=10, decimal_places=2),
            )
        )
        return queryset

    def get_serializer_class(self):
        return ProductDetailSerializer if self.action == "retrieve" else ProductCardSerializer

    def filter_queryset(self, queryset):
        queryset = super().filter_queryset(queryset)
        sort = self.request.query_params.get("sort", "featured")
        ordering = SORT_MAP.get(sort)
        if ordering:
            queryset = queryset.order_by(*ordering)
        return queryset.distinct()

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        related = list(
            Product.objects.storefront()
            .filter(category=instance.category)
            .exclude(pk=instance.pk)[:4]
        )
        context = self.get_serializer_context()
        context["related_products"] = related
        return Response(ProductDetailSerializer(instance, context=context).data)

    @action(detail=False, url_path="best-sellers")
    def best_sellers(self, request):
        return self._collection(request, Q(is_best_seller=True))

    @action(detail=False, url_path="regular-sellers")
    def regular_sellers(self, request):
        return self._collection(request, Q(is_regular_seller=True))

    @action(detail=False, url_path="new-arrivals")
    def new_arrivals(self, request):
        return self._collection(request, Q(is_new_arrival=True))

    @action(detail=False, url_path="featured")
    def featured(self, request):
        return self._collection(request, Q(is_featured=True))

    def _collection(self, request, condition):
        limit = min(int(request.query_params.get("limit", 12) or 12), 48)
        queryset = self.get_queryset().filter(condition).order_by("display_order", "-created_at")[:limit]
        serializer = ProductCardSerializer(queryset, many=True, context=self.get_serializer_context())
        return Response({"count": len(serializer.data), "results": serializer.data})

    @action(detail=False, url_path="search", throttle_classes=[SearchThrottle])
    def search(self, request):
        """Search across product name, SKU, category and colour."""
        term = (request.query_params.get("q") or "").strip()
        if len(term) < 2:
            return Response({"query": term, "count": 0, "results": []})
        queryset = self.get_queryset().filter(
            Q(name__icontains=term)
            | Q(name_ur__icontains=term)
            | Q(sku__icontains=term)
            | Q(subtitle__icontains=term)
            | Q(category__name__icontains=term)
            | Q(category__name_ur__icontains=term)
            | Q(colors__name__icontains=term)
            | Q(colors__name_ur__icontains=term)
            | Q(colors__slug__icontains=term)
        ).distinct()
        limit = min(int(request.query_params.get("limit", 8) or 8), 24)
        total = queryset.count()
        serializer = ProductCardSerializer(
            queryset[:limit], many=True, context=self.get_serializer_context()
        )
        return Response({"query": term, "count": total, "results": serializer.data})

    @action(detail=False, url_path="facets")
    def facets(self, request):
        """Filter options for the shop page, derived from live catalogue data."""
        from django.db.models import Max, Min

        from products.models import ProductColor

        products = Product.objects.active()
        bounds = products.annotate(
            _effective_price=Case(
                When(sale_price__isnull=False, sale_price__lt=F("price"), then=F("sale_price")),
                default=F("price"),
                output_field=DecimalField(max_digits=10, decimal_places=2),
            )
        ).aggregate(min_price=Min("_effective_price"), max_price=Max("_effective_price"))

        colors = (
            ProductColor.objects.filter(is_active=True, product__is_active=True)
            .values("slug", "name", "name_ur", "hex_code")
            .annotate(product_count=Count("product", distinct=True))
            .order_by("name")
        )
        seen, unique_colors = set(), []
        for color in colors:
            if color["slug"] in seen:
                continue
            seen.add(color["slug"])
            unique_colors.append(color)

        categories = (
            Category.objects.filter(is_active=True)
            .annotate(product_count=Count("products", filter=Q(products__is_active=True)))
            .filter(product_count__gt=0)
        )
        return Response({
            "categories": CategorySerializer(categories, many=True, context=self.get_serializer_context()).data,
            "colors": unique_colors,
            "price_usd": {
                "min": str(bounds["min_price"] or 0),
                "max": str(bounds["max_price"] or 0),
            },
            "sorts": list(SORT_MAP.keys()),
        })


class CategoryViewSet(PricingContextMixin, viewsets.ReadOnlyModelViewSet):
    permission_classes = [AllowAny]
    lookup_field = "slug"
    serializer_class = CategorySerializer
    pagination_class = None

    def get_queryset(self):
        return (
            Category.objects.filter(is_active=True)
            .annotate(product_count=Count("products", filter=Q(products__is_active=True)))
        )
