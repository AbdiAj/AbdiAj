from decimal import Decimal

from orders.models import PaymentStatus
from payments.providers.base import PaymentProvider, PaymentResult


class BankTransferProvider(PaymentProvider):
    """Customer transfers manually; the owner confirms it in Django Admin."""

    key = "bank_transfer"
    label = "Bank transfer"
    settles_offline = True

    def initiate(self, order, amount: Decimal, currency: str, request=None) -> PaymentResult:
        return PaymentResult(
            status=PaymentStatus.PENDING,
            message="Transfer the total using the details supplied, then we will confirm your order.",
            payload={"method": self.key},
        )
