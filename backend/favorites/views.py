from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from core.exceptions import StorefrontError
from favorites.models import Favorite
from products.models import Product
from products.serializers import ProductCardSerializer
from products.views import pricing_context


class FavoriteListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        context = {"request": request}
        context.update(pricing_context(request))
        favorites = (
            Favorite.objects.filter(user=request.user)
            .select_related("product", "product__category")
            .prefetch_related("product__images", "product__colors")
        )
        products = [favorite.product for favorite in favorites if favorite.product.is_active]
        context["favorite_ids"] = {p.pk for p in products}
        return Response({
            "count": len(products),
            "product_ids": [p.pk for p in products],
            "results": ProductCardSerializer(products, many=True, context=context).data,
        })


class FavoriteToggleView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, product_id):
        product = Product.objects.active().filter(pk=product_id).first()
        if product is None:
            raise StorefrontError("That product could not be found.", code="not_found", status_code=404)
        favorite, created = Favorite.objects.get_or_create(user=request.user, product=product)
        if not created:
            favorite.delete()
        return Response({"product_id": product.pk, "is_favorite": created},
                        status=status.HTTP_200_OK)

    def delete(self, request, product_id):
        Favorite.objects.filter(user=request.user, product_id=product_id).delete()
        return Response({"product_id": int(product_id), "is_favorite": False})
