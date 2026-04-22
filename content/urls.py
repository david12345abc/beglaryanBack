from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from . import views

admin_router = DefaultRouter()
admin_router.register(r"pages", views.AdminPageViewSet, basename="admin-pages")
admin_router.register(r"blocks", views.AdminBlockViewSet, basename="admin-blocks")
admin_router.register(r"menu", views.AdminMenuItemViewSet, basename="admin-menu")
admin_router.register(r"services", views.AdminServiceViewSet, basename="admin-services")
admin_router.register(r"news", views.AdminNewsViewSet, basename="admin-news")
admin_router.register(r"reviews", views.AdminReviewViewSet, basename="admin-reviews")
admin_router.register(r"users", views.AdminUserViewSet, basename="admin-users")

public_router = DefaultRouter()
public_router.register(r"pages", views.PublicPageViewSet, basename="public-pages")

urlpatterns = [
    # auth
    path("auth/login/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("auth/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("auth/me/", views.MeView.as_view(), name="auth_me"),

    # public
    path("public/", include(public_router.urls)),
    path("public/menu/", views.PublicMenuView.as_view()),
    path("public/services/", views.PublicServiceView.as_view()),
    path("public/news/", views.PublicNewsView.as_view()),
    path("public/reviews/", views.PublicReviewView.as_view()),
    path("public/settings/", views.PublicSiteSettingsView.as_view()),

    # admin
    path("admin/", include(admin_router.urls)),
    path("admin/settings/", views.AdminSiteSettingsView.as_view()),
]
