from dataclasses import dataclass, field
from decimal import Decimal

from orders.models import PaymentStatus


@dataclass
class PaymentResult:
    """What a provider reports back after an attempt."""

    status: str = PaymentStatus.PENDING
    reference: str = ""
    redirect_url: str = ""
    message: str = ""
    is_sandbox: bool = False
    payload: dict = field(default_factory=dict)


class PaymentProvider:
    """Interface every payment provider implements.

    The checkout never talks to a gateway directly; it calls `initiate()` and
    stores whatever the provider reports. Swapping in Stripe, PayFast, JazzCash
    or anything else is a matter of adding a subclass and registering it.
    """

    key = ""
    label = ""
    #: Offline methods settle outside the site; the order stays payment-pending.
    settles_offline = True
    #: Sandbox providers are only selectable when PAYMENT_ALLOW_SANDBOX is on.
    requires_sandbox_flag = False

    def supports_currency(self, currency: str) -> bool:
        return True

    def initiate(self, order, amount: Decimal, currency: str, request=None) -> PaymentResult:
        raise NotImplementedError

    def handle_webhook(self, payload: dict) -> PaymentResult:
        raise NotImplementedError(f"{self.key} does not implement webhooks yet.")
