"""Первичное наполнение сайта контентом на 3 языках (hy/en/ru).

Запуск:
    python manage.py seed_content
"""

from django.core.management.base import BaseCommand

from content.models import Block, MenuItem, News, Page, Review, Service, SiteSettings


class Command(BaseCommand):
    help = "Заполняет сайт демо-контентом на hy/en/ru (идемпотентно)."

    def handle(self, *args, **options):
        self._settings()
        self._menu()
        self._home()
        self._services()
        self._news()
        self._reviews()
        self.stdout.write(self.style.SUCCESS("Контент успешно создан/обновлён."))

    def _settings(self):
        s = SiteSettings.load()
        s.brand_name_hy = "ԲԵԳԼԱՐՅԱՆ"
        s.brand_name_en = "BEGLARYAN"
        s.brand_name_ru = "БЕГЛАРЯН"
        s.brand_sub_hy = "ԲԺՇԿԱԿԱՆ ԿԵՆՏՐՈՆ"
        s.brand_sub_en = "MEDICAL CENTER"
        s.brand_sub_ru = "МЕДИЦИНСКИЙ ЦЕНТР"
        s.copyright_hy = "© 2026 Բոլոր իրավունքները պաշտպանված են"
        s.copyright_en = "© 2026 All rights reserved"
        s.copyright_ru = "© 2026 Все права защищены"
        s.facebook = "https://facebook.com/"
        s.instagram = "https://instagram.com/"
        s.save()

    def _menu(self):
        items = [
            ("Գլխավոր", "Home", "Главная", "/", 1),
            ("Մեր մասին", "About", "О нас", "/about", 2),
            ("Ծառայություններ", "Services", "Услуги", "/services", 3),
            ("Նորություններ", "News", "Новости", "/news", 4),
            ("Կապ", "Contact", "Контакты", "/contact", 5),
        ]
        for hy, en, ru, link, order in items:
            MenuItem.objects.update_or_create(
                link=link,
                defaults={
                    "title_hy": hy, "title_en": en, "title_ru": ru,
                    "order": order, "is_active": True,
                },
            )

    def _home(self):
        page, _ = Page.objects.update_or_create(
            slug="home",
            defaults={
                "title_hy": "Գլխավոր", "title_en": "Home", "title_ru": "Главная",
                "is_active": True, "order": 0,
            },
        )
        blocks = [
            {
                "type": Block.Type.HERO, "order": 1,
                "title_hy": "ԱՎԵԼԻ ՔԱՆ 100 ՏԱՐՎԱ ՓՈՐՁ, ՆՈՐԱՐԱՐԱԿԱՆ ՏԵԽՆՈԼՈԳԻԱՆԵՐ, ՀՈԳԱՏԱՐ ՎԵՐԱԲԵՐՄՈՒՆՔ",
                "title_en": "MORE THAN 100 YEARS OF EXPERIENCE, INNOVATIVE TECHNOLOGIES, CARING ATTITUDE",
                "title_ru": "БОЛЕЕ 100 ЛЕТ ОПЫТА, ИННОВАЦИОННЫЕ ТЕХНОЛОГИИ, ЗАБОТЛИВОЕ ОТНОШЕНИЕ",
                "button_text_hy": "ԿԱՐԴԱԼ ԱՎԵԼԻՆ",
                "button_text_en": "READ MORE",
                "button_text_ru": "ЧИТАТЬ ДАЛЕЕ",
                "button_link": "/about",
            },
            {
                "type": Block.Type.ABOUT, "order": 2,
                "title_hy": "ԺԱՄԱՆԱԿԱԿԻՑ ԲԺՇԿՈՒԹՅՈՒՆ՝ ՎՍՏԱՀԵԼԻ ԵՎ ՀՈԳԱՏԱՐ ՁԵՌՔԵՐՈՒՄ",
                "title_en": "MODERN MEDICINE — IN RELIABLE AND CARING HANDS",
                "title_ru": "СОВРЕМЕННАЯ МЕДИЦИНА — В НАДЁЖНЫХ И ЗАБОТЛИВЫХ РУКАХ",
                "text_hy": "Առողջությունը կյանքի հիմքն է, իսկ բժշկությունը՝ կյանքի պահպանմանն ուղղված գիտելիքի, փորձի և մարդասիրության միավորում: Մեր բազմապրոֆիլ բժշկական կենտրոնը հենց այս հավատամքով է ստեղծվել: Այստեղ ամեն ինչ ստեղծված է մեկ նպատակի շուրջ՝ ապահովելու ձեզ ժամանակակից, որակյալ և վստահելի բժշկական ծառայություններով:",
                "text_en": "Health is the foundation of life, and medicine is the union of knowledge, experience and humanism aimed at preserving it. Our multi-profile medical center was built exactly on this belief. Everything here is created around one goal — to provide you with modern, high-quality and trustworthy medical services.",
                "text_ru": "Здоровье — это основа жизни, а медицина — союз знаний, опыта и человечности, направленный на её сохранение. Наш многопрофильный медицинский центр создан именно с этой верой. Здесь всё построено вокруг одной цели — обеспечить вас современными, качественными и надёжными медицинскими услугами.",
            },
            {
                "type": Block.Type.SERVICES, "order": 3,
                "title_hy": "ԾԱՌԱՅՈՒԹՅՈՒՆՆԵՐ",
                "title_en": "SERVICES",
                "title_ru": "УСЛУГИ",
            },
            {
                "type": Block.Type.NEWS, "order": 4,
                "title_hy": "ՆՈՐՈՒԹՅՈՒՆՆԵՐ",
                "title_en": "NEWS",
                "title_ru": "НОВОСТИ",
            },
            {
                "type": Block.Type.REVIEWS, "order": 5,
                "title_hy": "ԲՈՒԺԱՌՈՒՆԵՐԻ ԿԱՐԾԻՔՆԵՐ",
                "title_en": "PATIENT REVIEWS",
                "title_ru": "ОТЗЫВЫ ПАЦИЕНТОВ",
            },
            {
                "type": Block.Type.CONTACT_CTA, "order": 6,
                "title_hy": "Հարցեր ունեք, գրեք մեզ",
                "title_en": "Have questions? Write to us",
                "title_ru": "Есть вопросы? Напишите нам",
                "button_text_hy": "Ուղարկել նամակ",
                "button_text_en": "Send a message",
                "button_text_ru": "Отправить сообщение",
                "button_link": "/contact",
            },
        ]
        for b in blocks:
            Block.objects.update_or_create(
                page=page, type=b["type"], order=b["order"],
                defaults={**b, "is_active": True},
            )

    def _services(self):
        items = [
            ("Գինեկոլոգիա", "Gynecology", "Гинекология", 1),
            ("Մանկաբարձություն", "Obstetrics", "Акушерство", 2),
            ("Մանկաբուժություն", "Pediatrics", "Педиатрия", 3),
            ("Թերապիա", "Therapy", "Терапия", 4),
            ("Ուլտրաձայնային ախտորոշում", "Ultrasound", "УЗИ", 5),
        ]
        for hy, en, ru, order in items:
            Service.objects.update_or_create(
                title_hy=hy,
                defaults={
                    "title_en": en, "title_ru": ru,
                    "order": order, "is_active": True,
                },
            )

    def _news(self):
        items = [
            (
                "Մեծ քայլ՝ անպտղության դեմ պայքարում. նոր բաժանմունք է ստեղծվել «Բեգլարյան» ԲԿ-ում",
                "A big step against infertility: a new department has been opened at Beglaryan MC",
                "Большой шаг в борьбе с бесплодием: в МЦ «Беглярян» открыто новое отделение",
                1,
            ),
            (
                "«Ունեցեք շատ երեխաներ, որակը պահելով»՝ բժիշկ-գինեկոլոգ Արմինե Հարությունյան",
                "\"Have many children while keeping quality\" — gynecologist Armine Harutyunyan",
                "«Имейте много детей, сохраняя качество» — гинеколог Армине Арутюнян",
                2,
            ),
            (
                "Երկու օրգանիզմի շունչը տվողը. մանկաբարձ-գինեկոլոգ Արմինե Հարությունյանի «Հաջողության նոտան»",
                "The one who gives breath to two organisms — \"Success Note\" of Armine Harutyunyan",
                "Та, кто даёт дыхание двум организмам — «Нота успеха» Армине Арутюнян",
                3,
            ),
        ]
        for hy, en, ru, order in items:
            News.objects.update_or_create(
                title_hy=hy,
                defaults={
                    "title_en": en, "title_ru": ru,
                    "order": order, "is_active": True,
                },
            )

    def _reviews(self):
        items = [
            (
                "Սոնա Գասպարյան",
                "Հղիության ընթացքում շատ հարցեր ու վախեր ունեի, բայց այստեղ փորձառու և հոգատար բժիշկներն ինձ ուղեկցեցին քայլ առ քայլ, ամեն մի մանրուք բացատրեցին:",
                "During pregnancy I had many questions and fears, but the experienced and caring doctors here guided me step by step and explained every detail.",
                "Во время беременности у меня было много вопросов и страхов, но опытные и заботливые врачи провели меня шаг за шагом, объяснив каждую мелочь.",
                1,
            ),
            (
                "Նաիրա Շիքյան",
                "Բեգլարյան բժշկական կենտրոնում ծառայությունների որակը գերազանցեց իմ սպասելիքները: Անգամ վիրահատությունից հետո վերականգնման շրջանը անցավ հանգիստ ու արագ:",
                "At the Beglaryan medical center the quality of service exceeded my expectations. Even recovery after surgery was calm and fast.",
                "В медицинском центре «Беглярян» качество обслуживания превзошло мои ожидания. Даже восстановление после операции прошло спокойно и быстро.",
                2,
            ),
            (
                "Անահիտ Գաբրիելյան",
                "Շատ նուրբ և հարգալից վերաբերմունք էր դեռահաս աղջիկների գինեկոլոգիական հարցերում: Իմ աղջիկը վստահեց բժշկին՝ առանց ամաչելու:",
                "Very gentle and respectful attitude in gynecological matters of teenage girls. My daughter trusted the doctor without shyness.",
                "Очень бережное и уважительное отношение к гинекологическим вопросам девочек-подростков. Моя дочь доверилась врачу без стеснения.",
                3,
            ),
        ]
        for author, hy, en, ru, order in items:
            Review.objects.update_or_create(
                author=author,
                defaults={
                    "text_hy": hy, "text_en": en, "text_ru": ru,
                    "order": order, "is_active": True,
                },
            )
