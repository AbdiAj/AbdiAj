import logging

from django.core.exceptions import ValidationError as DjangoValidationError
from django.http import Http404
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import exception_handler as drf_exception_handler

logger = logging.getLogger(__name__)


class StorefrontError(Exception):
    """Domain error carrying a stable machine code plus a human message."""

    status_code = status.HTTP_400_BAD_REQUEST
    code = "storefront_error"

    def __init__(self, message, code=None, status_code=None, details=None):
        super().__init__(message)
        self.message = message
        self.code = code or self.code
        self.status_code = status_code or self.status_code
        self.details = details or {}


def storefront_exception_handler(exc, context):
    if isinstance(exc, StorefrontError):
        return Response(
            {"error": {"code": exc.code, "message": exc.message, "details": exc.details}},
            status=exc.status_code,
        )
    if isinstance(exc, DjangoValidationError):
        return Response(
            {"error": {"code": "invalid", "message": "; ".join(exc.messages), "details": {}}},
            status=status.HTTP_400_BAD_REQUEST,
        )

    response = drf_exception_handler(exc, context)
    if response is None:
        logger.exception("Unhandled API error", exc_info=exc)
        return Response(
            {"error": {"code": "server_error", "message": "Something went wrong. Please try again."}},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    if isinstance(exc, Http404):
        response.data = {"error": {"code": "not_found", "message": "That page could not be found."}}
        return response

    data = response.data
    if isinstance(data, dict) and "error" in data and isinstance(data["error"], dict):
        return response
    if isinstance(data, dict):
        detail = data.get("detail")
        if detail is not None and len(data) == 1:
            response.data = {"error": {"code": getattr(detail, "code", "error"), "message": str(detail)}}
        else:
            first_key = next(iter(data), None)
            first_val = data.get(first_key)
            message = first_val[0] if isinstance(first_val, list) and first_val else str(first_val)
            response.data = {
                "error": {"code": "invalid", "message": str(message), "details": data},
            }
    elif isinstance(data, list):
        response.data = {"error": {"code": "invalid", "message": str(data[0]) if data else "Invalid request."}}
    return response
