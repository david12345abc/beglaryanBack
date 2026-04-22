"""
Django settings for beglaryan project.

Все чувствительные/окружение-зависимые значения читаются из config.json
в корне проекта (рядом с manage.py). Пример — example.config.
"""

import json
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

CONFIG_PATH = BASE_DIR / "config.json"
EXAMPLE_CONFIG_PATH = BASE_DIR / "example.config"

if CONFIG_PATH.exists():
    with open(CONFIG_PATH, "r", encoding="utf-8") as f:
        CONFIG = json.load(f)
elif EXAMPLE_CONFIG_PATH.exists():
    with open(EXAMPLE_CONFIG_PATH, "r", encoding="utf-8") as f:
        CONFIG = json.load(f)
else:
    raise RuntimeError(
        "Не найден config.json. Скопируйте example.config -> config.json и заполните его."
    )


SECRET_KEY = CONFIG.get("secret_key", "insecure-default-key-change-me")
DEBUG = bool(CONFIG.get("debug", False))
ALLOWED_HOSTS = CONFIG.get("allowed_hosts", ["*"])


INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",

    "rest_framework",
    "rest_framework_simplejwt",
    "corsheaders",

    "content",
]

MIDDLEWARE = [
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "beglaryan.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "beglaryan.wsgi.application"


_db = CONFIG.get("database", {})
DATABASES = {
    "default": {
        "ENGINE": _db.get("engine", "django.db.backends.sqlite3"),
        "NAME": _db.get("name", str(BASE_DIR / "db.sqlite3")),
        "USER": _db.get("user", ""),
        "PASSWORD": _db.get("password", ""),
        "HOST": _db.get("host", ""),
        "PORT": _db.get("port", ""),
    }
}


AUTH_USER_MODEL = "content.User"


AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]


_lang = CONFIG.get("languages", {})
LANGUAGE_CODE = _lang.get("default", "hy")
AVAILABLE_LANGUAGES = _lang.get("available", ["hy", "en", "ru"])

TIME_ZONE = CONFIG.get("time_zone", "UTC")
USE_I18N = True
USE_TZ = True


STATIC_URL = CONFIG.get("static_url", "/static/")
STATIC_ROOT = BASE_DIR / "staticfiles"

MEDIA_URL = CONFIG.get("media_url", "/media/")
MEDIA_ROOT = BASE_DIR / "media"


DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"


REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": (
        "rest_framework_simplejwt.authentication.JWTAuthentication",
        "rest_framework.authentication.SessionAuthentication",
    ),
    "DEFAULT_PERMISSION_CLASSES": (
        "rest_framework.permissions.AllowAny",
    ),
}

from datetime import timedelta

SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(hours=8),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=7),
}


CORS_ALLOW_ALL_ORIGINS = bool(CONFIG.get("cors_allow_all_origins", False))
CORS_ALLOWED_ORIGINS = CONFIG.get("cors_allowed_origins", [])
CORS_ALLOW_CREDENTIALS = True
