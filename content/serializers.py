"""Сериализаторы API.

Отдаём данные двумя способами:
  1. public=True  -> склеенные поля под текущий язык (title, text, …).
  2. public=False -> все языки + мета, для админки.
"""

from rest_framework import serializers

from .models import Block, MenuItem, News, Page, Review, Service, SiteSettings, User


# ---------- Пользователи ----------

class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = User
        fields = (
            "id", "username", "email", "first_name", "last_name",
            "role", "is_active", "password",
        )

    def create(self, validated_data):
        password = validated_data.pop("password", None)
        user = User(**validated_data)
        if password:
            user.set_password(password)
        if user.role == User.Role.SUPERADMIN:
            user.is_staff = True
            user.is_superuser = True
        else:
            user.is_staff = True
        user.save()
        return user

    def update(self, instance, validated_data):
        password = validated_data.pop("password", None)
        for k, v in validated_data.items():
            setattr(instance, k, v)
        if password:
            instance.set_password(password)
        if instance.role == User.Role.SUPERADMIN:
            instance.is_staff = True
            instance.is_superuser = True
        elif instance.role == User.Role.ADMIN:
            instance.is_staff = True
            instance.is_superuser = False
        instance.save()
        return instance


# ---------- Публичный API (i18n) ----------

def _t(obj, field: str, lang: str) -> str:
    """Берёт obj.<field>_<lang>, если пусто — fallback на hy, потом en, потом ru."""
    for code in (lang, "hy", "en", "ru"):
        value = getattr(obj, f"{field}_{code}", None)
        if value:
            return value
    return ""


class LangContextMixin:
    def _lang(self) -> str:
        request = self.context.get("request")
        if request is not None:
            lang = request.query_params.get("lang") or request.headers.get("Accept-Language", "")
            lang = (lang or "").split(",")[0].strip().lower()[:2]
            if lang in ("hy", "en", "ru"):
                return lang
        return "hy"


class PublicMenuItemSerializer(LangContextMixin, serializers.ModelSerializer):
    title = serializers.SerializerMethodField()

    class Meta:
        model = MenuItem
        fields = ("id", "title", "link", "order")

    def get_title(self, obj):
        return _t(obj, "title", self._lang())


class PublicServiceSerializer(LangContextMixin, serializers.ModelSerializer):
    title = serializers.SerializerMethodField()
    description = serializers.SerializerMethodField()
    image = serializers.ImageField(use_url=True)

    class Meta:
        model = Service
        fields = ("id", "title", "description", "image", "link", "order")

    def get_title(self, obj):
        return _t(obj, "title", self._lang())

    def get_description(self, obj):
        return _t(obj, "description", self._lang())


class PublicNewsSerializer(LangContextMixin, serializers.ModelSerializer):
    title = serializers.SerializerMethodField()
    content = serializers.SerializerMethodField()
    image = serializers.ImageField(use_url=True)

    class Meta:
        model = News
        fields = ("id", "title", "content", "image", "published_at", "order")

    def get_title(self, obj):
        return _t(obj, "title", self._lang())

    def get_content(self, obj):
        return _t(obj, "content", self._lang())


class PublicReviewSerializer(LangContextMixin, serializers.ModelSerializer):
    text = serializers.SerializerMethodField()
    image = serializers.ImageField(use_url=True)

    class Meta:
        model = Review
        fields = ("id", "author", "text", "image", "order")

    def get_text(self, obj):
        return _t(obj, "text", self._lang())


class PublicBlockSerializer(LangContextMixin, serializers.ModelSerializer):
    title = serializers.SerializerMethodField()
    subtitle = serializers.SerializerMethodField()
    text = serializers.SerializerMethodField()
    button_text = serializers.SerializerMethodField()
    image = serializers.ImageField(use_url=True)

    class Meta:
        model = Block
        fields = (
            "id", "type", "order", "title", "subtitle", "text",
            "button_text", "button_link", "image", "extra",
        )

    def get_title(self, obj):
        return _t(obj, "title", self._lang())

    def get_subtitle(self, obj):
        return _t(obj, "subtitle", self._lang())

    def get_text(self, obj):
        return _t(obj, "text", self._lang())

    def get_button_text(self, obj):
        return _t(obj, "button_text", self._lang())


class PublicPageSerializer(LangContextMixin, serializers.ModelSerializer):
    title = serializers.SerializerMethodField()
    blocks = serializers.SerializerMethodField()

    class Meta:
        model = Page
        fields = ("id", "slug", "title", "order", "blocks")

    def get_title(self, obj):
        return _t(obj, "title", self._lang())

    def get_blocks(self, obj):
        qs = obj.blocks.filter(is_active=True).order_by("order", "id")
        return PublicBlockSerializer(qs, many=True, context=self.context).data


class PublicSiteSettingsSerializer(LangContextMixin, serializers.ModelSerializer):
    brand_name = serializers.SerializerMethodField()
    brand_sub = serializers.SerializerMethodField()
    address = serializers.SerializerMethodField()
    copyright = serializers.SerializerMethodField()
    logo = serializers.ImageField(use_url=True)

    class Meta:
        model = SiteSettings
        fields = (
            "logo", "brand_name", "brand_sub", "phone", "email", "address",
            "facebook", "instagram", "copyright",
        )

    def get_brand_name(self, obj):
        return _t(obj, "brand_name", self._lang())

    def get_brand_sub(self, obj):
        return _t(obj, "brand_sub", self._lang())

    def get_address(self, obj):
        return _t(obj, "address", self._lang())

    def get_copyright(self, obj):
        return _t(obj, "copyright", self._lang())


# ---------- Админский (полный) API ----------

class AdminMenuItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = MenuItem
        fields = "__all__"


class AdminServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = "__all__"


class AdminNewsSerializer(serializers.ModelSerializer):
    class Meta:
        model = News
        fields = "__all__"


class AdminReviewSerializer(serializers.ModelSerializer):
    class Meta:
        model = Review
        fields = "__all__"


class AdminBlockSerializer(serializers.ModelSerializer):
    class Meta:
        model = Block
        fields = "__all__"


class AdminPageSerializer(serializers.ModelSerializer):
    blocks = AdminBlockSerializer(many=True, read_only=True)

    class Meta:
        model = Page
        fields = "__all__"


class AdminSiteSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteSettings
        fields = "__all__"
