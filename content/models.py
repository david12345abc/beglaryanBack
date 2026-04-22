"""Модели для сайта медцентра «Беглярян».

Весь текст хранится в трёх языках: hy (армянский — основной), en, ru.
Фотографии физически лежат в MEDIA_ROOT (см. settings.MEDIA_ROOT),
в базе хранится только путь (через ImageField).
"""

from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """Пользователь с ролевой моделью.

    - SUPERADMIN: может управлять админами + всем контентом.
    - ADMIN:       может управлять только контентом сайта.
    """

    class Role(models.TextChoices):
        SUPERADMIN = "superadmin", "Суперадмин"
        ADMIN = "admin", "Админ"

    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.ADMIN,
        verbose_name="Роль",
    )

    class Meta:
        verbose_name = "Пользователь"
        verbose_name_plural = "Пользователи"

    @property
    def is_superadmin(self) -> bool:
        return self.role == self.Role.SUPERADMIN or self.is_superuser

    @property
    def is_content_admin(self) -> bool:
        return self.role in {self.Role.ADMIN, self.Role.SUPERADMIN} or self.is_superuser


class TranslatableMixin(models.Model):
    """Миксин для полей с переводом на 3 языка."""

    class Meta:
        abstract = True

    @staticmethod
    def pick(value_hy: str, value_en: str, value_ru: str, lang: str) -> str:
        mapping = {"hy": value_hy, "en": value_en, "ru": value_ru}
        return mapping.get(lang) or value_hy or value_en or value_ru or ""


class Page(models.Model):
    """Страница сайта (например, home, about, services, …)."""

    slug = models.SlugField(max_length=100, unique=True, verbose_name="Идентификатор")
    title_hy = models.CharField(max_length=255, blank=True, verbose_name="Заголовок (HY)")
    title_en = models.CharField(max_length=255, blank=True, verbose_name="Заголовок (EN)")
    title_ru = models.CharField(max_length=255, blank=True, verbose_name="Заголовок (RU)")
    is_active = models.BooleanField(default=True, verbose_name="Активна")
    order = models.PositiveIntegerField(default=0, verbose_name="Порядок")

    class Meta:
        ordering = ("order", "id")
        verbose_name = "Страница"
        verbose_name_plural = "Страницы"

    def __str__(self) -> str:
        return self.title_hy or self.slug


class Block(TranslatableMixin):
    """Универсальный блок контента страницы.

    Тип блока задаёт фронт, какую разметку/стили применить. Стилизация
    универсальная — поля текст/картинка/кнопка/ссылка одни и те же.
    Админ может добавлять, удалять, менять порядок и редактировать текст.
    """

    class Type(models.TextChoices):
        HERO = "hero", "Hero — главный баннер"
        ABOUT = "about", "Текст с заголовком"
        SERVICES = "services", "Слайдер услуг"
        NEWS = "news", "Новости"
        REVIEWS = "reviews", "Отзывы"
        CONTACT_CTA = "contact_cta", "Призыв связаться"
        TEXT = "text", "Просто текст"
        IMAGE = "image", "Просто изображение"

    page = models.ForeignKey(
        Page, on_delete=models.CASCADE, related_name="blocks", verbose_name="Страница"
    )
    type = models.CharField(max_length=30, choices=Type.choices, verbose_name="Тип")
    order = models.PositiveIntegerField(default=0, verbose_name="Порядок")
    is_active = models.BooleanField(default=True, verbose_name="Активен")

    title_hy = models.CharField(max_length=500, blank=True, verbose_name="Заголовок (HY)")
    title_en = models.CharField(max_length=500, blank=True, verbose_name="Заголовок (EN)")
    title_ru = models.CharField(max_length=500, blank=True, verbose_name="Заголовок (RU)")

    subtitle_hy = models.CharField(max_length=500, blank=True, verbose_name="Подзаголовок (HY)")
    subtitle_en = models.CharField(max_length=500, blank=True, verbose_name="Подзаголовок (EN)")
    subtitle_ru = models.CharField(max_length=500, blank=True, verbose_name="Подзаголовок (RU)")

    text_hy = models.TextField(blank=True, verbose_name="Текст (HY)")
    text_en = models.TextField(blank=True, verbose_name="Текст (EN)")
    text_ru = models.TextField(blank=True, verbose_name="Текст (RU)")

    button_text_hy = models.CharField(max_length=100, blank=True, verbose_name="Кнопка (HY)")
    button_text_en = models.CharField(max_length=100, blank=True, verbose_name="Кнопка (EN)")
    button_text_ru = models.CharField(max_length=100, blank=True, verbose_name="Кнопка (RU)")
    button_link = models.CharField(max_length=500, blank=True, verbose_name="Ссылка кнопки")

    image = models.ImageField(
        upload_to="blocks/", blank=True, null=True, verbose_name="Изображение"
    )

    extra = models.JSONField(
        blank=True, default=dict, verbose_name="Доп. данные (JSON)"
    )

    class Meta:
        ordering = ("page", "order", "id")
        verbose_name = "Блок"
        verbose_name_plural = "Блоки"

    def __str__(self) -> str:
        return f"{self.page.slug} — {self.get_type_display()} ({self.order})"


class MenuItem(models.Model):
    """Пункт главного меню."""

    title_hy = models.CharField(max_length=150, verbose_name="Название (HY)")
    title_en = models.CharField(max_length=150, blank=True, verbose_name="Название (EN)")
    title_ru = models.CharField(max_length=150, blank=True, verbose_name="Название (RU)")
    link = models.CharField(max_length=500, verbose_name="Ссылка")
    order = models.PositiveIntegerField(default=0, verbose_name="Порядок")
    is_active = models.BooleanField(default=True, verbose_name="Активен")

    class Meta:
        ordering = ("order", "id")
        verbose_name = "Пункт меню"
        verbose_name_plural = "Меню"

    def __str__(self) -> str:
        return self.title_hy


class Service(models.Model):
    """Услуга (слайд карусели услуг — гинекология, педиатрия и т. п.)."""

    title_hy = models.CharField(max_length=255, verbose_name="Название (HY)")
    title_en = models.CharField(max_length=255, blank=True, verbose_name="Название (EN)")
    title_ru = models.CharField(max_length=255, blank=True, verbose_name="Название (RU)")

    description_hy = models.TextField(blank=True, verbose_name="Описание (HY)")
    description_en = models.TextField(blank=True, verbose_name="Описание (EN)")
    description_ru = models.TextField(blank=True, verbose_name="Описание (RU)")

    image = models.ImageField(upload_to="services/", blank=True, null=True, verbose_name="Изображение")
    link = models.CharField(max_length=500, blank=True, verbose_name="Ссылка")
    order = models.PositiveIntegerField(default=0, verbose_name="Порядок")
    is_active = models.BooleanField(default=True, verbose_name="Активна")

    class Meta:
        ordering = ("order", "id")
        verbose_name = "Услуга"
        verbose_name_plural = "Услуги"

    def __str__(self) -> str:
        return self.title_hy


class News(models.Model):
    """Новость."""

    title_hy = models.CharField(max_length=500, verbose_name="Заголовок (HY)")
    title_en = models.CharField(max_length=500, blank=True, verbose_name="Заголовок (EN)")
    title_ru = models.CharField(max_length=500, blank=True, verbose_name="Заголовок (RU)")

    content_hy = models.TextField(blank=True, verbose_name="Контент (HY)")
    content_en = models.TextField(blank=True, verbose_name="Контент (EN)")
    content_ru = models.TextField(blank=True, verbose_name="Контент (RU)")

    image = models.ImageField(upload_to="news/", blank=True, null=True, verbose_name="Изображение")
    published_at = models.DateTimeField(auto_now_add=True, verbose_name="Опубликовано")
    is_active = models.BooleanField(default=True, verbose_name="Опубликована")
    order = models.PositiveIntegerField(default=0, verbose_name="Порядок")

    class Meta:
        ordering = ("order", "-published_at")
        verbose_name = "Новость"
        verbose_name_plural = "Новости"

    def __str__(self) -> str:
        return self.title_hy


class Review(models.Model):
    """Отзыв пациента."""

    author = models.CharField(max_length=255, verbose_name="Автор")

    text_hy = models.TextField(verbose_name="Отзыв (HY)")
    text_en = models.TextField(blank=True, verbose_name="Отзыв (EN)")
    text_ru = models.TextField(blank=True, verbose_name="Отзыв (RU)")

    image = models.ImageField(upload_to="reviews/", blank=True, null=True, verbose_name="Фото")
    order = models.PositiveIntegerField(default=0, verbose_name="Порядок")
    is_active = models.BooleanField(default=True, verbose_name="Активен")

    class Meta:
        ordering = ("order", "id")
        verbose_name = "Отзыв"
        verbose_name_plural = "Отзывы"

    def __str__(self) -> str:
        return self.author


class SiteSettings(models.Model):
    """Одна запись — общие настройки сайта (логотип, контакты, копирайт, соцсети)."""

    logo = models.ImageField(upload_to="site/", blank=True, null=True, verbose_name="Логотип")

    brand_name_hy = models.CharField(max_length=200, blank=True, verbose_name="Название бренда (HY)", default="ԲԵԳԼԱՐՅԱՆ")
    brand_name_en = models.CharField(max_length=200, blank=True, verbose_name="Название бренда (EN)", default="BEGLARYAN")
    brand_name_ru = models.CharField(max_length=200, blank=True, verbose_name="Название бренда (RU)", default="БЕГЛАРЯН")

    brand_sub_hy = models.CharField(max_length=200, blank=True, verbose_name="Под-название (HY)", default="MEDICAL CENTER")
    brand_sub_en = models.CharField(max_length=200, blank=True, verbose_name="Под-название (EN)", default="MEDICAL CENTER")
    brand_sub_ru = models.CharField(max_length=200, blank=True, verbose_name="Под-название (RU)", default="МЕДИЦИНСКИЙ ЦЕНТР")

    phone = models.CharField(max_length=50, blank=True, verbose_name="Телефон")
    email = models.EmailField(blank=True, verbose_name="Email")
    address_hy = models.CharField(max_length=500, blank=True, verbose_name="Адрес (HY)")
    address_en = models.CharField(max_length=500, blank=True, verbose_name="Адрес (EN)")
    address_ru = models.CharField(max_length=500, blank=True, verbose_name="Адрес (RU)")

    facebook = models.URLField(blank=True, verbose_name="Facebook")
    instagram = models.URLField(blank=True, verbose_name="Instagram")

    copyright_hy = models.CharField(max_length=255, blank=True, default="© 2026 All rights reserved")
    copyright_en = models.CharField(max_length=255, blank=True, default="© 2026 All rights reserved")
    copyright_ru = models.CharField(max_length=255, blank=True, default="© 2026 Все права защищены")

    class Meta:
        verbose_name = "Настройки сайта"
        verbose_name_plural = "Настройки сайта"

    def __str__(self) -> str:
        return "Настройки сайта"

    def save(self, *args, **kwargs):
        # Всегда ровно одна запись настроек.
        self.pk = 1
        super().save(*args, **kwargs)

    @classmethod
    def load(cls) -> "SiteSettings":
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj
