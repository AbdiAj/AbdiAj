from rest_framework import permissions


class IsOwner(permissions.BasePermission):
    """Object-level check: the requesting user must own the record."""

    message = "You do not have access to this record."

    def has_object_permission(self, request, view, obj):
        owner = getattr(obj, "user", None)
        return bool(request.user and request.user.is_authenticated and owner_id(owner) == request.user.pk)


def owner_id(owner):
    return getattr(owner, "pk", None)
