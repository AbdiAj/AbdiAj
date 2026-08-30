from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from cart import services
from cart.serializers import AddItemSerializer, CartSerializer, UpdateItemSerializer
from products.views import favorite_ids_for, pricing_context


class CartContextMixin:
    permission_classes = [AllowAny]

    def context_for(self, request):
        context = {"request": request}
        context.update(pricing_context(request))
        context["favorite_ids"] = favorite_ids_for(request)
        return context

    def cart_response(self, request, http_status=status.HTTP_200_OK):
        context = self.context_for(request)
        cart = services.get_or_create_cart(request, create=False)
        summary = services.summarise(cart, context["currency"], context["rate"], context["site_settings"])
        return Response(CartSerializer(context=context).to_representation(summary), status=http_status)


class CartView(CartContextMixin, APIView):
    def get(self, request):
        return self.cart_response(request)

    def delete(self, request):
        services.clear_cart(request)
        return self.cart_response(request)


class CartItemsView(CartContextMixin, APIView):
    def post(self, request):
        serializer = AddItemSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        services.add_item(
            request,
            product_id=data["product_id"],
            variant_id=data.get("variant_id"),
            color_id=data.get("color_id"),
            quantity=data["quantity"],
        )
        return self.cart_response(request, status.HTTP_201_CREATED)


class CartItemDetailView(CartContextMixin, APIView):
    def patch(self, request, pk):
        serializer = UpdateItemSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        services.update_item(request, pk, serializer.validated_data["quantity"])
        return self.cart_response(request)

    def delete(self, request, pk):
        services.remove_item(request, pk)
        return self.cart_response(request)
