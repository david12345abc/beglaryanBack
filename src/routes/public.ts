import { Router } from "express";

import { prisma } from "../prisma";
import { resolveLanguage } from "../utils/content";
import {
  serializePublicListItem,
  serializePublicMenuItem,
  serializePublicPage,
  serializePublicSiteSettings,
} from "../utils/serializers";

const router = Router();

function mapPage(page: {
  id: number;
  slug: string;
  titleHy: string;
  titleEn: string;
  titleRu: string;
  order: number;
}) {
  return {
    id: page.id,
    slug: page.slug,
    title_hy: page.titleHy,
    title_en: page.titleEn,
    title_ru: page.titleRu,
    order: page.order,
  };
}

function mapBlock(block: {
  id: number;
  type: string;
  order: number;
  titleHy: string;
  titleEn: string;
  titleRu: string;
  subtitleHy: string;
  subtitleEn: string;
  subtitleRu: string;
  textHy: string;
  textEn: string;
  textRu: string;
  buttonTextHy: string;
  buttonTextEn: string;
  buttonTextRu: string;
  buttonLink: string;
  imagePath: string | null;
  extra: string;
}) {
  return {
    id: block.id,
    type: block.type,
    order: block.order,
    title_hy: block.titleHy,
    title_en: block.titleEn,
    title_ru: block.titleRu,
    subtitle_hy: block.subtitleHy,
    subtitle_en: block.subtitleEn,
    subtitle_ru: block.subtitleRu,
    text_hy: block.textHy,
    text_en: block.textEn,
    text_ru: block.textRu,
    button_text_hy: block.buttonTextHy,
    button_text_en: block.buttonTextEn,
    button_text_ru: block.buttonTextRu,
    button_link: block.buttonLink,
    image: block.imagePath,
    extra: block.extra,
  };
}

router.get("/pages/", async (request, response) => {
  const lang = resolveLanguage(request);
  const pages = await prisma.page.findMany({
    where: { isActive: true },
    include: {
      blocks: {
        where: { isActive: true },
        orderBy: [{ order: "asc" }, { id: "asc" }],
      },
    },
    orderBy: [{ order: "asc" }, { id: "asc" }],
  });

  return response.json(
    pages.map((page: any) =>
      serializePublicPage(
        request,
        mapPage(page),
        page.blocks.map((block: any) => mapBlock(block)),
        lang,
      ),
    ),
  );
});

router.get("/pages/:slug/", async (request, response) => {
  const lang = resolveLanguage(request);
  const page = await prisma.page.findFirst({
    where: { slug: request.params.slug, isActive: true },
    include: {
      blocks: {
        where: { isActive: true },
        orderBy: [{ order: "asc" }, { id: "asc" }],
      },
    },
  });

  if (!page) {
    return response.status(404).json({ detail: "Страница не найдена." });
  }

  return response.json(
    serializePublicPage(
      request,
      mapPage(page),
      page.blocks.map((block: any) => mapBlock(block)),
      lang,
    ),
  );
});

router.get("/menu/", async (request, response) => {
  const lang = resolveLanguage(request);
  const items = await prisma.menuItem.findMany({
    where: { isActive: true },
    orderBy: [{ order: "asc" }, { id: "asc" }],
  });

  return response.json(
    items.map((item: any) =>
      serializePublicMenuItem(
        {
          id: item.id,
          title_hy: item.titleHy,
          title_en: item.titleEn,
          title_ru: item.titleRu,
          link: item.link,
          order: item.order,
        },
        lang,
      ),
    ),
  );
});

router.get("/services/", async (request, response) => {
  const lang = resolveLanguage(request);
  const items = await prisma.service.findMany({
    where: { isActive: true },
    orderBy: [{ order: "asc" }, { id: "asc" }],
  });

  return response.json(
    items.map((item: any) =>
      serializePublicListItem(
        request,
        {
          id: item.id,
          title_hy: item.titleHy,
          title_en: item.titleEn,
          title_ru: item.titleRu,
          description_hy: item.descriptionHy,
          description_en: item.descriptionEn,
          description_ru: item.descriptionRu,
          image_path: item.imagePath,
          link: item.link,
          order: item.order,
        },
        lang,
        { titleField: "title", descriptionField: "description", imageField: "image_path" },
      ),
    ),
  );
});

router.get("/news/", async (request, response) => {
  const lang = resolveLanguage(request);
  const items = await prisma.news.findMany({
    where: { isActive: true },
    orderBy: [{ order: "asc" }, { publishedAt: "desc" }],
  });

  return response.json(
    items.map((item: any) =>
      serializePublicListItem(
        request,
        {
          id: item.id,
          title_hy: item.titleHy,
          title_en: item.titleEn,
          title_ru: item.titleRu,
          content_hy: item.contentHy,
          content_en: item.contentEn,
          content_ru: item.contentRu,
          image_path: item.imagePath,
          published_at: item.publishedAt.toISOString(),
          order: item.order,
        },
        lang,
        { titleField: "title", contentField: "content", imageField: "image_path" },
      ),
    ),
  );
});

router.get("/reviews/", async (request, response) => {
  const lang = resolveLanguage(request);
  const items = await prisma.review.findMany({
    where: { isActive: true },
    orderBy: [{ order: "asc" }, { id: "asc" }],
  });

  return response.json(
    items.map((item: any) =>
      serializePublicListItem(
        request,
        {
          id: item.id,
          author: item.author,
          text_hy: item.textHy,
          text_en: item.textEn,
          text_ru: item.textRu,
          image_path: item.imagePath,
          order: item.order,
        },
        lang,
        { textField: "text", imageField: "image_path" },
      ),
    ),
  );
});

router.get("/settings/", async (request, response) => {
  const lang = resolveLanguage(request);
  const settings = await prisma.siteSettings.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1 },
  });

  return response.json(
    serializePublicSiteSettings(
      request,
      {
        logo: settings.logoPath,
        brand_name_hy: settings.brandNameHy,
        brand_name_en: settings.brandNameEn,
        brand_name_ru: settings.brandNameRu,
        brand_sub_hy: settings.brandSubHy,
        brand_sub_en: settings.brandSubEn,
        brand_sub_ru: settings.brandSubRu,
        phone: settings.phone,
        email: settings.email,
        address_hy: settings.addressHy,
        address_en: settings.addressEn,
        address_ru: settings.addressRu,
        facebook: settings.facebook,
        instagram: settings.instagram,
        copyright_hy: settings.copyrightHy,
        copyright_en: settings.copyrightEn,
        copyright_ru: settings.copyrightRu,
      },
      lang,
    ),
  );
});

export { router as publicRouter };
