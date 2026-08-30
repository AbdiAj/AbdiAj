from decimal import Decimal

from orders.models import PaymentStatus
from payments.providers.base import PaymentProvider, PaymentResult


class CashOnDeliveryProvider(PaymentProvider):
    """Customer pays the courier. Nothing is captured online."""

    key = "cash_on_delivery"
    label = "Cash on delivery"
    settles_offline = True

    def initiate(self, order, amount: Decimal, currency: str, request=None) -> PaymentResult:
        return PaymentResult(
            status=PaymentStatus.PENDING,
            message="Payment will be collected on delivery.",
            payload={"method": self.key},
        )
