"""Payment provider registry.

Adding a real gateway later means writing one class here and registering it -
nothing in the checkout flow or the frontend needs to change.
"""
from django.conf import settings

from payments.providers.base import PaymentProvider, PaymentResult  # noqa: F401
from payments.providers.bank_transfer import BankTransferProvider
from payments.providers.cash_on_delivery import CashOnDeliveryProvider
from payments.providers.sandbox import SandboxProvider

_REGISTRY = {
    CashOnDeliveryProvider.key: CashOnDeliveryProvider,
    BankTransferProvider.key: BankTransferProvider,
    SandboxProvider.key: SandboxProvider,
}


class UnknownProvider(ValueError):
    pass


def register(provider_class):
    _REGISTRY[provider_class.key] = provider_class
    return provider_class


def available_keys():
    keys = []
    for key, cls in _REGISTRY.items():
        if cls.requires_sandbox_flag and not settings.PAYMENTS["ALLOW_SANDBOX"]:
            continue
        keys.append(key)
    return keys


def get_provider(key):
    cls = _REGISTRY.get(key)
    if cls is None:
        raise UnknownProvider(f"No payment provider registered for '{key}'.")
    if cls.requires_sandbox_flag and not settings.PAYMENTS["ALLOW_SANDBOX"]:
        raise UnknownProvider(
            "The sandbox payment provider is disabled. Configure a real payment provider."
        )
    return cls()
