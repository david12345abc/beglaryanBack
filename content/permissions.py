from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsContentAdmin(BasePermission):
    """Разрешает запись только админам/суперадминам. Чтение — всем."""

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        user = request.user
        return bool(user and user.is_authenticated and getattr(user, "is_content_admin", False))


class IsSuperAdmin(BasePermission):
    """Только суперадмин."""

    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and getattr(user, "is_superadmin", False))
