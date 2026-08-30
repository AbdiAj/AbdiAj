from decimal import Decimal

from orders.models import PaymentStatus
from payments.providers.base import PaymentProvider, PaymentResult


class SandboxProvider(PaymentProvider):
    """Development-only provider.

    It records a clearly flagged sandbox payment so the checkout can be exercised
    end to end before a gateway is connected. It never claims a real transaction
    took place: `is_sandbox` is stored on the payment, surfaced through the API
    and shown on the confirmation screen.
    """

    key = "sandbox"
    label = "Test payment (development only)"
    settles_offline = False
    requires_sandbox_flag = True

    def initiate(self, order, amount: Decimal, currency: str, request=None) -> PaymentResult:
        return PaymentResult(
            status=PaymentStatus.PENDING,
            reference=f"SANDBOX-{order.order_number}",
            message="Recorded in development sandbox mode. No real payment was taken.",
            is_sandbox=True,
            payload={"method": self.key, "sandbox": True, "amount": str(amount), "currency": currency},
        )
