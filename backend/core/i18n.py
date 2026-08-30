from django.conf import settings

DEFAULT_LANGUAGE = "en"


def request_language(request):
    """Resolve the requested storefront language (`?lang=` then Accept-Language)."""
    supported = settings.STOREFRONT["SUPPORTED_LANGUAGES"]
    candidate = (request.query_params.get("lang") if hasattr(request, "query_params") else None) or ""
    candidate = candidate.lower().strip()
    if candidate in supported:
        return candidate
    header = (request.headers.get("Accept-Language") or "").lower()
    for chunk in header.split(","):
        code = chunk.split(";")[0].strip().split("-")[0]
        if code in supported:
            return code
    return settings.STOREFRONT["DEFAULT_LANGUAGE"]


def translated(instance, field, language):
    """Return the Urdu value when asked for Urdu and one exists, else English."""
    if language == "ur":
        value = getattr(instance, f"{field}_ur", "") or ""
        if value.strip():
            return value
    return getattr(instance, field, "") or ""
