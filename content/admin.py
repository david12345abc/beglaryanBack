from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as DjangoUserAdmin

from .models import Block, MenuItem, News, Page, Review, Service, SiteSettings, User


@admin.register(User)
class UserAdmin(DjangoUserAdmin):
    fieldsets = DjangoUserAdmin.fieldsets + (
        ("Роль", {"fields": ("role",)}),
    )
    add_fieldsets = DjangoUserAdmin.add_fieldsets + (
        ("Роль", {"fields": ("role",)}),
    )
    list_display = ("username", "email", "role", "is_staff", "is_superuser", "is_active")
    list_filter = ("role", "is_staff", "is_superuser", "is_active")

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        if getattr(request.user, "is_superadmin", False):
            return qs
        # обычные админы не управляют пользователями
        return qs.none()

    def has_module_permission(self, request):
        return bool(getattr(request.user, "is_superadmin", False))


class BlockInline(admin.StackedInline):
    model = Block
    extra = 0
    ordering = ("order",)
    fields = (
        "type", "order", "is_active",
        "title_hy", "title_en", "title_ru",
        "subtitle_hy", "subtitle_en", "subtitle_ru",
        "text_hy", "text_en", "text_ru",
        "button_text_hy", "button_text_en", "button_text_ru",
        "button_link", "image", "extra",
    )


@admin.register(Page)
class PageAdmin(admin.ModelAdmin):
    list_display = ("slug", "title_hy", "is_active", "order")
    list_editable = ("is_active", "order")
    search_fields = ("slug", "title_hy", "title_en", "title_ru")
    inlines = [BlockInline]


@admin.register(Block)
class BlockAdmin(admin.ModelAdmin):
    list_display = ("page", "type", "order", "is_active", "title_hy")
    list_editable = ("order", "is_active")
    list_filter = ("page", "type", "is_active")
    search_fields = ("title_hy", "title_en", "title_ru", "text_hy")


@admin.register(MenuItem)
class MenuItemAdmin(admin.ModelAdmin):
    list_display = ("title_hy", "link", "order", "is_active")
    list_editable = ("order", "is_active")


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = ("title_hy", "order", "is_active")
    list_editable = ("order", "is_active")


@admin.register(News)
class NewsAdmin(admin.ModelAdmin):
    list_display = ("title_hy", "published_at", "order", "is_active")
    list_editable = ("order", "is_active")


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ("author", "order", "is_active")
    list_editable = ("order", "is_active")


@admin.register(SiteSettings)
class SiteSettingsAdmin(admin.ModelAdmin):
    list_display = ("brand_name_hy", "phone", "email")

    def has_add_permission(self, request):
        return not SiteSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False
