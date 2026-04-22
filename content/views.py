"""API views.

Два набора эндпоинтов:
  /api/public/...  — только чтение, возвращает один активный язык.
  /api/admin/...   — CRUD, только для аутентифицированных админов.
"""

from django.shortcuts import get_object_or_404
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Block, MenuItem, News, Page, Review, Service, SiteSettings, User
from .permissions import IsContentAdmin, IsSuperAdmin
from . import serializers as s


# ---------- ПУБЛИЧНЫЕ ----------

class PublicPageViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Page.objects.filter(is_active=True).prefetch_related("blocks")
    serializer_class = s.PublicPageSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"


class PublicMenuView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        qs = MenuItem.objects.filter(is_active=True).order_by("order", "id")
        data = s.PublicMenuItemSerializer(qs, many=True, context={"request": request}).data
        return Response(data)


class PublicServiceView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        qs = Service.objects.filter(is_active=True).order_by("order", "id")
        data = s.PublicServiceSerializer(qs, many=True, context={"request": request}).data
        return Response(data)


class PublicNewsView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        qs = News.objects.filter(is_active=True).order_by("order", "-published_at")
        data = s.PublicNewsSerializer(qs, many=True, context={"request": request}).data
        return Response(data)


class PublicReviewView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        qs = Review.objects.filter(is_active=True).order_by("order", "id")
        data = s.PublicReviewSerializer(qs, many=True, context={"request": request}).data
        return Response(data)


class PublicSiteSettingsView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        settings_obj = SiteSettings.load()
        data = s.PublicSiteSettingsSerializer(settings_obj, context={"request": request}).data
        return Response(data)


# ---------- АДМИНСКИЕ ----------

class AdminPageViewSet(viewsets.ModelViewSet):
    queryset = Page.objects.all().prefetch_related("blocks")
    serializer_class = s.AdminPageSerializer
    permission_classes = [IsContentAdmin]


class AdminBlockViewSet(viewsets.ModelViewSet):
    queryset = Block.objects.all()
    serializer_class = s.AdminBlockSerializer
    permission_classes = [IsContentAdmin]


class AdminMenuItemViewSet(viewsets.ModelViewSet):
    queryset = MenuItem.objects.all()
    serializer_class = s.AdminMenuItemSerializer
    permission_classes = [IsContentAdmin]


class AdminServiceViewSet(viewsets.ModelViewSet):
    queryset = Service.objects.all()
    serializer_class = s.AdminServiceSerializer
    permission_classes = [IsContentAdmin]


class AdminNewsViewSet(viewsets.ModelViewSet):
    queryset = News.objects.all()
    serializer_class = s.AdminNewsSerializer
    permission_classes = [IsContentAdmin]


class AdminReviewViewSet(viewsets.ModelViewSet):
    queryset = Review.objects.all()
    serializer_class = s.AdminReviewSerializer
    permission_classes = [IsContentAdmin]


class AdminSiteSettingsView(APIView):
    permission_classes = [IsContentAdmin]

    def get(self, request):
        obj = SiteSettings.load()
        return Response(s.AdminSiteSettingsSerializer(obj).data)

    def put(self, request):
        obj = SiteSettings.load()
        ser = s.AdminSiteSettingsSerializer(obj, data=request.data, partial=True)
        ser.is_valid(raise_exception=True)
        ser.save()
        return Response(ser.data)

    patch = put


class AdminUserViewSet(viewsets.ModelViewSet):
    """Управление админами/суперадминами. Доступно только суперадмину."""

    queryset = User.objects.all().order_by("id")
    serializer_class = s.UserSerializer
    permission_classes = [IsSuperAdmin]


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(s.UserSerializer(request.user).data)
