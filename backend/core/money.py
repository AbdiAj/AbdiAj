"""Currency helpers.

USD is the base currency: every price in the database is stored in USD.
Any other currency is derived from the owner-configured exchange rate, and
the derivation always happens on the server so the frontend can never
influence what a customer is charged.
"""
from decimal import Decimal, ROUND_HALF_UP

from django.conf import settings

BASE_CURRENCY = "USD"

CURRENCY_META = {
    "USD": {"code": "USD", "symbol": "$", "decimals": 2, "position": "before"},
    "PKR": {"code": "PKR", "symbol": "₨", "decimals": 0, "position": "before"},
}


class UnsupportedCurrency(ValueError):
    pass


def normalise_currency(code, settings_obj=None):
    code = (code or "").upper().strip()
    supported = settings.STOREFRONT["SUPPORTED_CURRENCIES"]
    if code not in supported:
        raise UnsupportedCurrency(f"Unsupported currency: {code or '(empty)'}")
    if settings_obj is not None and code not in settings_obj.enabled_currencies:
        raise UnsupportedCurrency(f"Currency {code} is not currently available.")
    return code


def exchange_rate(currency, settings_obj=None):
    """Rate that converts one unit of the base currency into `currency`."""
    if currency == BASE_CURRENCY:
        return Decimal("1.0000")
    if currency == "PKR":
        from core.models import SiteSettings

        settings_obj = settings_obj or SiteSettings.load()
        return Decimal(settings_obj.usd_to_pkr_rate)
    raise UnsupportedCurrency(f"No exchange rate configured for {currency}")


def quantize(amount, currency):
    decimals = CURRENCY_META[currency]["decimals"]
    exp = Decimal(1).scaleb(-decimals)
    return Decimal(amount).quantize(exp, rounding=ROUND_HALF_UP)


def convert(amount_usd, currency, rate=None, settings_obj=None):
    """Convert a USD amount into `currency` using the configured rate."""
    if amount_usd is None:
        return None
    rate = Decimal(rate) if rate is not None else exchange_rate(currency, settings_obj)
    return quantize(Decimal(amount_usd) * rate, currency)


def money_payload(amount_usd, currency, rate=None, settings_obj=None):
    """Serialise an amount in both the base and the display currency."""
    if amount_usd is None:
        return None
    rate = Decimal(rate) if rate is not None else exchange_rate(currency, settings_obj)
    return {
        "amount": str(convert(amount_usd, currency, rate)),
        "currency": currency,
        "amount_usd": str(quantize(amount_usd, BASE_CURRENCY)),
    }
