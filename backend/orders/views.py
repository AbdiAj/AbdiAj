from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.generics import ListAPIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from core.exceptions import StorefrontError
from orders import services
from orders.models import Order, OrderSource
from orders.serializers import CheckoutSerializer, OrderSerializer, PaymentSummarySerializer


class CheckoutThrottle(ScopedRateThrottle):
    scope = "checkout"


class CheckoutView(APIView):
    """Creates a real order after re-validating everything server side."""

    permission_classes = [AllowAny]
    throttle_classes = [CheckoutThrottle]

    def post(self, request):
        serializer = CheckoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        contact = {key: data[key] for key in (
            "full_name", "email", "phone", "address_line1", "address_line2",
            "city", "state", "postal_code", "country",
        )}
        order, payment = services.create_order_from_cart(
            request,
            contact=contact,
            currency=data["currency"],
            language=data["language"],
            payment_provider_key=data.get("payment_method") or None,
            source=data.get("source") or OrderSource.WEB,
            notes=data.get("notes", ""),
        )
        if order.user_id is None:
            request.session.setdefault("guest_orders", [])
            request.session["guest_orders"] = list(
                {*request.session.get("guest_orders", []), order.order_number}
            )
            request.session.modified = True

        payload = OrderSerializer(order, context={"request": request}).data
        if order.user_id is None:
            payload["guest_token"] = order.guest_token
        if payment is not None:
            payload["payment"] = PaymentSummarySerializer().to_representation(payment)
        return Response(payload, status=status.HTTP_201_CREATED)


class OrderListView(ListAPIView):
    """A customer's own orders. Never returns anyone else's."""

    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return (
            Order.objects.filter(user=self.request.user)
            .prefetch_related("items", "payments")
        )


class OrderDetailView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, order_number):
        order = (
            Order.objects.filter(order_number=order_number)
            .prefetch_related("items", "payments")
            .first()
        )
        if order is None:
            raise StorefrontError("We could not find that order.", code="not_found", status_code=404)

        if not _may_view(request, order):
            # Same response as a missing order so numbers cannot be probed.
            raise StorefrontError("We could not find that order.", code="not_found", status_code=404)
        return Response(OrderSerializer(order, context={"request": request}).data)


class OrderCancelView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, order_number):
        order = Order.objects.filter(order_number=order_number, user=request.user).first()
        if order is None:
            raise StorefrontError("We could not find that order.", code="not_found", status_code=404)
        services.cancel_order(order, actor=request.user, note="Cancelled by the customer.")
        order.refresh_from_db()
        return Response(OrderSerializer(order, context={"request": request}).data)


def _may_view(request, order):
    """Authorisation for a single order.

    Signed-in owner, or a guest presenting the one-time token issued at
    checkout, or the same browser session that placed the order.
    """
    if request.user.is_authenticated and order.user_id == request.user.pk:
        return True
    token = request.query_params.get("token", "")
    if token and order.user_id is None:
        import hmac

        if hmac.compare_digest(token, order.guest_token):
            return True
    if order.order_number in request.session.get("guest_orders", []):
        return True
    return False


@api_view(["GET"])
@permission_classes([AllowAny])
def payment_methods(request):
    from payments.models import PaymentMethod
    from payments.providers import available_keys

    currency = (request.query_params.get("currency") or "USD").upper()
    keys = available_keys()
    methods = [
        {
            "key": method.provider_key,
            "label": method.label,
            "label_ur": method.label_ur,
            "description": method.description,
            "description_ur": method.description_ur,
            "instructions": method.instructions,
            "instructions_ur": method.instructions_ur,
            "is_sandbox": method.provider_key == "sandbox",
        }
        for method in PaymentMethod.objects.filter(is_active=True)
        if method.provider_key in keys and currency in method.currencies
    ]
    return Response({"currency": currency, "methods": methods})
