import bcrypt from "bcryptjs";

import { config } from "../src/config";
import { prisma } from "../src/prisma";

async function ensureSuperAdmin() {
  const passwordHash = await bcrypt.hash(config.superadmin.password, 10);

  await prisma.user.upsert({
    where: { username: config.superadmin.username },
    update: {
      email: config.superadmin.email,
      firstName: config.superadmin.firstName,
      lastName: config.superadmin.lastName,
      role: "superadmin",
      isActive: true,
      passwordHash,
    },
    create: {
      username: config.superadmin.username,
      email: config.superadmin.email,
      firstName: config.superadmin.firstName,
      lastName: config.superadmin.lastName,
      role: "superadmin",
      isActive: true,
      passwordHash,
    },
  });
}

async function seedSiteSettings() {
  await prisma.siteSettings.upsert({
    where: { id: 1 },
    update: {
      brandNameHy: "ԲԵԳԼԱՐՅԱՆ",
      brandNameEn: "BEGLARYAN",
      brandNameRu: "БЕГЛАРЯН",
      brandSubHy: "ԲԺՇԿԱԿԱՆ ԿԵՆՏՐՈՆ",
      brandSubEn: "MEDICAL CENTER",
      brandSubRu: "МЕДИЦИНСКИЙ ЦЕНТР",
      copyrightHy: "© 2026 Բոլոր իրավունքները պաշտպանված են",
      copyrightEn: "© 2026 All rights reserved",
      copyrightRu: "© 2026 Все права защищены",
      facebook: "https://facebook.com/",
      instagram: "https://instagram.com/",
    },
    create: {
      id: 1,
      brandNameHy: "ԲԵԳԼԱՐՅԱՆ",
      brandNameEn: "BEGLARYAN",
      brandNameRu: "БЕГЛАРЯН",
      brandSubHy: "ԲԺՇԿԱԿԱՆ ԿԵՆՏՐՈՆ",
      brandSubEn: "MEDICAL CENTER",
      brandSubRu: "МЕДИЦИНСКИЙ ЦЕНТР",
      copyrightHy: "© 2026 Բոլոր իրավունքները պաշտպանված են",
      copyrightEn: "© 2026 All rights reserved",
      copyrightRu: "© 2026 Все права защищены",
      facebook: "https://facebook.com/",
      instagram: "https://instagram.com/",
    },
  });
}

async function seedMenu() {
  const items = [
    ["Գլխավոր", "Home", "Главная", "/", 1],
    ["Մեր մասին", "About", "О нас", "/about", 2],
    ["Ծառայություններ", "Services", "Услуги", "/services", 3],
    ["Նորություններ", "News", "Новости", "/news", 4],
    ["Կապ", "Contact", "Контакты", "/contact", 5],
  ] as const;

  for (const [hy, en, ru, link, order] of items) {
    const existing = await prisma.menuItem.findFirst({ where: { link } });
    if (existing) {
      await prisma.menuItem.update({
        where: { id: existing.id },
        data: {
          titleHy: hy,
          titleEn: en,
          titleRu: ru,
          order,
          isActive: true,
        },
      });
    } else {
      await prisma.menuItem.create({
        data: {
          titleHy: hy,
          titleEn: en,
          titleRu: ru,
          link,
          order,
          isActive: true,
        },
      });
    }
  }
}

async function seedHomePage() {
  const page = await prisma.page.upsert({
    where: { slug: "home" },
    update: {
      titleHy: "Գլխավոր",
      titleEn: "Home",
      titleRu: "Главная",
      isActive: true,
      order: 0,
    },
    create: {
      slug: "home",
      titleHy: "Գլխավոր",
      titleEn: "Home",
      titleRu: "Главная",
      isActive: true,
      order: 0,
    },
  });

  const blocks = [
    {
      type: "hero",
      order: 1,
      titleHy: "ԱՎԵԼԻ ՔԱՆ 100 ՏԱՐՎԱ ՓՈՐՁ, ՆՈՐԱՐԱՐԱԿԱՆ ՏԵԽՆՈԼՈԳԻԱՆԵՐ, ՀՈԳԱՏԱՐ ՎԵՐԱԲԵՐՄՈՒՆՔ",
      titleEn: "MORE THAN 100 YEARS OF EXPERIENCE, INNOVATIVE TECHNOLOGIES, CARING ATTITUDE",
      titleRu: "БОЛЕЕ 100 ЛЕТ ОПЫТА, ИННОВАЦИОННЫЕ ТЕХНОЛОГИИ, ЗАБОТЛИВОЕ ОТНОШЕНИЕ",
      buttonTextHy: "ԿԱՐԴԱԼ ԱՎԵԼԻՆ",
      buttonTextEn: "READ MORE",
      buttonTextRu: "ЧИТАТЬ ДАЛЕЕ",
      buttonLink: "/about",
    },
    {
      type: "about",
      order: 2,
      titleHy: "ԺԱՄԱՆԱԿԱԿԻՑ ԲԺՇԿՈՒԹՅՈՒՆ՝ ՎՍՏԱՀԵԼԻ ԵՎ ՀՈԳԱՏԱՐ ՁԵՌՔԵՐՈՒՄ",
      titleEn: "MODERN MEDICINE - IN RELIABLE AND CARING HANDS",
      titleRu: "СОВРЕМЕННАЯ МЕДИЦИНА - В НАДЕЖНЫХ И ЗАБОТЛИВЫХ РУКАХ",
      textHy: "Առողջությունը կյանքի հիմքն է, իսկ բժշկությունը՝ կյանքի պահպանմանն ուղղված գիտելիքի, փորձի և մարդասիրության միավորում: Մեր բազմապրոֆիլ բժշկական կենտրոնը հենց այս հավատամքով է ստեղծվել: Այստեղ ամեն ինչ ստեղծված է մեկ նպատակի շուրջ՝ ապահովելու ձեզ ժամանակակից, որակյալ և վստահելի բժշկական ծառայություններով:",
      textEn: "Health is the foundation of life, and medicine is the union of knowledge, experience and humanism aimed at preserving it. Our multi-profile medical center was built exactly on this belief. Everything here is created around one goal - to provide you with modern, high-quality and trustworthy medical services.",
      textRu: "Здоровье - это основа жизни, а медицина - союз знаний, опыта и человечности, направленный на ее сохранение. Наш многопрофильный медицинский центр создан именно с этой верой. Здесь все построено вокруг одной цели - обеспечить вас современными, качественными и надежными медицинскими услугами.",
    },
    { type: "services", order: 3, titleHy: "ԾԱՌԱՅՈՒԹՅՈՒՆՆԵՐ", titleEn: "SERVICES", titleRu: "УСЛУГИ" },
    { type: "news", order: 4, titleHy: "ՆՈՐՈՒԹՅՈՒՆՆԵՐ", titleEn: "NEWS", titleRu: "НОВОСТИ" },
    { type: "reviews", order: 5, titleHy: "ԲՈՒԺԱՌՈՒՆԵՐԻ ԿԱՐԾԻՔՆԵՐ", titleEn: "PATIENT REVIEWS", titleRu: "ОТЗЫВЫ ПАЦИЕНТОВ" },
    {
      type: "contact_cta",
      order: 6,
      titleHy: "Հարցեր ունեք, գրեք մեզ",
      titleEn: "Have questions? Write to us",
      titleRu: "Есть вопросы? Напишите нам",
      buttonTextHy: "Ուղարկել նամակ",
      buttonTextEn: "Send a message",
      buttonTextRu: "Отправить сообщение",
      buttonLink: "/contact",
    },
  ];

  for (const block of blocks) {
    const existing = await prisma.block.findFirst({
      where: { pageId: page.id, type: block.type, order: block.order },
    });

    if (existing) {
      await prisma.block.update({
        where: { id: existing.id },
        data: {
          isActive: true,
          subtitleHy: "",
          subtitleEn: "",
          subtitleRu: "",
          textHy: "",
          textEn: "",
          textRu: "",
          buttonTextHy: "",
          buttonTextEn: "",
          buttonTextRu: "",
          buttonLink: "",
          extra: "{}",
          ...block,
        },
      });
    } else {
      await prisma.block.create({
        data: {
          pageId: page.id,
          isActive: true,
          subtitleHy: "",
          subtitleEn: "",
          subtitleRu: "",
          textHy: "",
          textEn: "",
          textRu: "",
          buttonTextHy: "",
          buttonTextEn: "",
          buttonTextRu: "",
          buttonLink: "",
          extra: "{}",
          ...block,
        },
      });
    }
  }
}

async function seedServices() {
  const items = [
    ["Գինեկոլոգիա", "Gynecology", "Гинекология", 1],
    ["Մանկաբարձություն", "Obstetrics", "Акушерство", 2],
    ["Մանկաբուժություն", "Pediatrics", "Педиатрия", 3],
    ["Թերապիա", "Therapy", "Терапия", 4],
    ["Ուլտրաձայնային ախտորոշում", "Ultrasound", "УЗИ", 5],
  ] as const;

  for (const [hy, en, ru, order] of items) {
    const existing = await prisma.service.findFirst({ where: { titleHy: hy } });
    if (existing) {
      await prisma.service.update({
        where: { id: existing.id },
        data: { titleHy: hy, titleEn: en, titleRu: ru, order, isActive: true },
      });
    } else {
      await prisma.service.create({
        data: { titleHy: hy, titleEn: en, titleRu: ru, order, isActive: true },
      });
    }
  }
}

async function seedNews() {
  const items = [
    [
      "Մեծ քայլ՝ անպտղության դեմ պայքարում. նոր բաժանմունք է ստեղծվել «Բեգլարյան» ԲԿ-ում",
      "A big step against infertility: a new department has been opened at Beglaryan MC",
      "Большой шаг в борьбе с бесплодием: в МЦ «Беглярян» открыто новое отделение",
      1,
    ],
    [
      "«Ունեցեք շատ երեխաներ, որակը պահելով»՝ բժիշկ-գինեկոլոգ Արմինե Հարությունյան",
      "\"Have many children while keeping quality\" - gynecologist Armine Harutyunyan",
      "«Имейте много детей, сохраняя качество» - гинеколог Армине Арутюнян",
      2,
    ],
    [
      "Երկու օրգանիզմի շունչը տվողը. մանկաբարձ-գինեկոլոգ Արմինե Հարությունյանի «Հաջողության նոտան»",
      "The one who gives breath to two organisms - \"Success Note\" of Armine Harutyunyan",
      "Та, кто дает дыхание двум организмам - «Нота успеха» Армине Арутюнян",
      3,
    ],
  ] as const;

  for (const [hy, en, ru, order] of items) {
    const existing = await prisma.news.findFirst({ where: { titleHy: hy } });
    if (existing) {
      await prisma.news.update({
        where: { id: existing.id },
        data: { titleHy: hy, titleEn: en, titleRu: ru, order, isActive: true },
      });
    } else {
      await prisma.news.create({
        data: { titleHy: hy, titleEn: en, titleRu: ru, order, isActive: true },
      });
    }
  }
}

async function seedReviews() {
  const items = [
    [
      "Սոնա Գասպարյան",
      "Հղիության ընթացքում շատ հարցեր ու վախեր ունեի, բայց այստեղ փորձառու և հոգատար բժիշկներն ինձ ուղեկցեցին քայլ առ քայլ, ամեն մի մանրուք բացատրեցին:",
      "During pregnancy I had many questions and fears, but the experienced and caring doctors here guided me step by step and explained every detail.",
      "Во время беременности у меня было много вопросов и страхов, но опытные и заботливые врачи провели меня шаг за шагом, объяснив каждую мелочь.",
      1,
    ],
    [
      "Նաիրա Շիքյան",
      "Բեգլարյան բժշկական կենտրոնում ծառայությունների որակը գերազանցեց իմ սպասելիքները: Անգամ վիրահատությունից հետո վերականգնման շրջանը անցավ հանգիստ ու արագ:",
      "At the Beglaryan medical center the quality of service exceeded my expectations. Even recovery after surgery was calm and fast.",
      "В медицинском центре «Беглярян» качество обслуживания превзошло мои ожидания. Даже восстановление после операции прошло спокойно и быстро.",
      2,
    ],
    [
      "Անահիտ Գաբրիելյան",
      "Շատ նուրբ և հարգալից վերաբերմունք էր դեռահաս աղջիկների գինեկոլոգիական հարցերում: Իմ աղջիկը վստահեց բժշկին՝ առանց ամաչելու:",
      "Very gentle and respectful attitude in gynecological matters of teenage girls. My daughter trusted the doctor without shyness.",
      "Очень бережное и уважительное отношение к гинекологическим вопросам девочек-подростков. Моя дочь доверилась врачу без стеснения.",
      3,
    ],
  ] as const;

  for (const [author, hy, en, ru, order] of items) {
    const existing = await prisma.review.findFirst({ where: { author } });
    if (existing) {
      await prisma.review.update({
        where: { id: existing.id },
        data: { textHy: hy, textEn: en, textRu: ru, order, isActive: true },
      });
    } else {
      await prisma.review.create({
        data: { author, textHy: hy, textEn: en, textRu: ru, order, isActive: true },
      });
    }
  }
}

async function main() {
  await ensureSuperAdmin();
  await seedSiteSettings();
  await seedMenu();
  await seedHomePage();
  await seedServices();
  await seedNews();
  await seedReviews();
  console.log(`Seed complete. Superadmin: ${config.superadmin.username}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
