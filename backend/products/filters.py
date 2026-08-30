import django_filters as filters
from django.db.models import Q

from products.models import Product


class ProductFilter(filters.FilterSet):
    """Catalogue filtering. Price bounds are always expressed in USD (the base)."""

    category = filters.CharFilter(field_name="category__slug", lookup_expr="iexact")
    categories = filters.CharFilter(method="filter_categories")
    color = filters.CharFilter(method="filter_color")
    min_price = filters.NumberFilter(method="filter_min_price")
    max_price = filters.NumberFilter(method="filter_max_price")
    on_sale = filters.BooleanFilter(method="filter_on_sale")
    in_stock = filters.BooleanFilter(method="filter_in_stock")
    best_seller = filters.BooleanFilter(field_name="is_best_seller")
    regular_seller = filters.BooleanFilter(field_name="is_regular_seller")
    new_arrival = filters.BooleanFilter(field_name="is_new_arrival")
    featured = filters.BooleanFilter(field_name="is_featured")
    min_rating = filters.NumberFilter(field_name="rating_average", lookup_expr="gte")

    class Meta:
        model = Product
        fields = []

    def filter_categories(self, queryset, name, value):
        slugs = [s.strip() for s in value.split(",") if s.strip()]
        return queryset.filter(category__slug__in=slugs) if slugs else queryset

    def filter_color(self, queryset, name, value):
        slugs = [s.strip().lower() for s in value.split(",") if s.strip()]
        if not slugs:
            return queryset
        return queryset.filter(colors__slug__in=slugs, colors__is_active=True).distinct()

    def _price_expr(self):
        from django.db.models import Case, DecimalField, F, When

        return Case(
            When(sale_price__isnull=False, sale_price__lt=F("price"), then=F("sale_price")),
            default=F("price"),
            output_field=DecimalField(max_digits=10, decimal_places=2),
        )

    def filter_min_price(self, queryset, name, value):
        return queryset.annotate(_effective_price=self._price_expr()).filter(_effective_price__gte=value)

    def filter_max_price(self, queryset, name, value):
        return queryset.annotate(_effective_price=self._price_expr()).filter(_effective_price__lte=value)

    def filter_on_sale(self, queryset, name, value):
        from django.db.models import F

        if value:
            return queryset.filter(sale_price__isnull=False, sale_price__lt=F("price"))
        return queryset.filter(Q(sale_price__isnull=True) | Q(sale_price__gte=F("price")))

    def filter_in_stock(self, queryset, name, value):
        return queryset.filter(stock_quantity__gt=0) if value else queryset.filter(stock_quantity=0)
