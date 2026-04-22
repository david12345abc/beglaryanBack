"""Создание/обновление суперадмина.

Пример:
    python manage.py create_superadmin --username admin --password Admin12345! --email admin@example.com
"""

from django.core.management.base import BaseCommand

from content.models import User


class Command(BaseCommand):
    help = "Создаёт или обновляет пользователя с ролью SUPERADMIN."

    def add_arguments(self, parser):
        parser.add_argument("--username", required=True)
        parser.add_argument("--password", required=True)
        parser.add_argument("--email", default="")

    def handle(self, *args, **opts):
        user, created = User.objects.get_or_create(username=opts["username"])
        user.email = opts["email"]
        user.role = User.Role.SUPERADMIN
        user.is_staff = True
        user.is_superuser = True
        user.is_active = True
        user.set_password(opts["password"])
        user.save()
        self.stdout.write(self.style.SUCCESS(
            f"{'Создан' if created else 'Обновлён'} суперадмин: {user.username}"
        ))
