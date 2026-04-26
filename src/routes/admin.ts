import type { Request, Response } from "express";
import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";

import { requireAuth, requireContentAdmin, requireSuperAdmin } from "../middleware/auth";
import {
  uploadBlockImage,
  uploadNewsImage,
  uploadReviewImage,
  uploadServiceImage,
  uploadSiteLogo,
} from "../middleware/upload";
import { prisma } from "../prisma";
import { coerceBoolean, coerceNumber, parseJsonField } from "../utils/content";
import { toMediaUrl } from "../utils/serializers";
import { serializeUser } from "./auth";

const router = Router();

function fileToMediaPath(file: Express.Multer.File | undefined): string | undefined {
  if (!file) {
    return undefined;
  }
  return `/media/${file.destination.split(/[\\/]/).pop()}/${file.filename}`;
}

function runUpload(
  handler: (request: Request, response: Response, next: (error?: unknown) => void) => void,
  request: Request,
  response: Response,
): Promise<void> {
  return new Promise((resolve, reject) => {
    handler(request, response, (error?: unknown) => {
      if (error) {
        reject(error);
      } else {
        resolve();
      }
    });
  });
}

function serializeAdminBlock(request: Request, block: {
  id: number;
  pageId: number;
  type: string;
  order: number;
  isActive: boolean;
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
    page: block.pageId,
    type: block.type,
    order: block.order,
    is_active: block.isActive,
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
    image: toMediaUrl(request, block.imagePath),
    extra: parseJsonField(block.extra),
  };
}

function serializeAdminPage(
  request: Request,
  page: {
    id: number;
    slug: string;
    titleHy: string;
    titleEn: string;
    titleRu: string;
    isActive: boolean;
    order: number;
    blocks?: Array<{
      id: number;
      pageId: number;
      type: string;
      order: number;
      isActive: boolean;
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
    }>;
  },
) {
  return {
    id: page.id,
    slug: page.slug,
    title_hy: page.titleHy,
    title_en: page.titleEn,
    title_ru: page.titleRu,
    is_active: page.isActive,
    order: page.order,
    blocks: (page.blocks || []).map((block) => serializeAdminBlock(request, block)),
  };
}

function serializeAdminMenuItem(item: {
  id: number;
  titleHy: string;
  titleEn: string;
  titleRu: string;
  link: string;
  order: number;
  isActive: boolean;
}) {
  return {
    id: item.id,
    title_hy: item.titleHy,
    title_en: item.titleEn,
    title_ru: item.titleRu,
    link: item.link,
    order: item.order,
    is_active: item.isActive,
  };
}

function serializeAdminService(request: Request, item: {
  id: number;
  titleHy: string;
  titleEn: string;
  titleRu: string;
  descriptionHy: string;
  descriptionEn: string;
  descriptionRu: string;
  imagePath: string | null;
  link: string;
  order: number;
  isActive: boolean;
}) {
  return {
    id: item.id,
    title_hy: item.titleHy,
    title_en: item.titleEn,
    title_ru: item.titleRu,
    description_hy: item.descriptionHy,
    description_en: item.descriptionEn,
    description_ru: item.descriptionRu,
    image: toMediaUrl(request, item.imagePath),
    link: item.link,
    order: item.order,
    is_active: item.isActive,
  };
}

function serializeAdminNews(request: Request, item: {
  id: number;
  titleHy: string;
  titleEn: string;
  titleRu: string;
  contentHy: string;
  contentEn: string;
  contentRu: string;
  imagePath: string | null;
  publishedAt: Date;
  order: number;
  isActive: boolean;
}) {
  return {
    id: item.id,
    title_hy: item.titleHy,
    title_en: item.titleEn,
    title_ru: item.titleRu,
    content_hy: item.contentHy,
    content_en: item.contentEn,
    content_ru: item.contentRu,
    image: toMediaUrl(request, item.imagePath),
    published_at: item.publishedAt.toISOString(),
    order: item.order,
    is_active: item.isActive,
  };
}

function serializeAdminReview(request: Request, item: {
  id: number;
  author: string;
  textHy: string;
  textEn: string;
  textRu: string;
  imagePath: string | null;
  order: number;
  isActive: boolean;
}) {
  return {
    id: item.id,
    author: item.author,
    text_hy: item.textHy,
    text_en: item.textEn,
    text_ru: item.textRu,
    image: toMediaUrl(request, item.imagePath),
    order: item.order,
    is_active: item.isActive,
  };
}

function serializeAdminSettings(request: Request, item: {
  id: number;
  logoPath: string | null;
  brandNameHy: string;
  brandNameEn: string;
  brandNameRu: string;
  brandSubHy: string;
  brandSubEn: string;
  brandSubRu: string;
  phone: string;
  email: string;
  addressHy: string;
  addressEn: string;
  addressRu: string;
  facebook: string;
  instagram: string;
  copyrightHy: string;
  copyrightEn: string;
  copyrightRu: string;
}) {
  return {
    id: item.id,
    logo: toMediaUrl(request, item.logoPath),
    brand_name_hy: item.brandNameHy,
    brand_name_en: item.brandNameEn,
    brand_name_ru: item.brandNameRu,
    brand_sub_hy: item.brandSubHy,
    brand_sub_en: item.brandSubEn,
    brand_sub_ru: item.brandSubRu,
    phone: item.phone,
    email: item.email,
    address_hy: item.addressHy,
    address_en: item.addressEn,
    address_ru: item.addressRu,
    facebook: item.facebook,
    instagram: item.instagram,
    copyright_hy: item.copyrightHy,
    copyright_en: item.copyrightEn,
    copyright_ru: item.copyrightRu,
  };
}

router.use(requireAuth, requireContentAdmin);

router.get("/pages/", async (request, response) => {
  const pages = await prisma.page.findMany({
    include: { blocks: { orderBy: [{ order: "asc" }, { id: "asc" }] } },
    orderBy: [{ order: "asc" }, { id: "asc" }],
  });

  response.json(pages.map((page: any) => serializeAdminPage(request, page)));
});

router.post("/pages/", async (request, response) => {
  const body = z.object({
    slug: z.string().min(1),
    title_hy: z.string().default(""),
    title_en: z.string().default(""),
    title_ru: z.string().default(""),
    order: z.coerce.number().default(0),
    is_active: z.coerce.boolean().default(true),
  }).parse(request.body);

  const page = await prisma.page.create({
    data: {
      slug: body.slug,
      titleHy: body.title_hy,
      titleEn: body.title_en,
      titleRu: body.title_ru,
      order: body.order,
      isActive: body.is_active,
    },
    include: { blocks: true },
  });

  response.status(201).json(serializeAdminPage(request, page));
});

router.patch("/pages/:id/", async (request, response) => {
  const body = z.object({
    slug: z.string().optional(),
    title_hy: z.string().optional(),
    title_en: z.string().optional(),
    title_ru: z.string().optional(),
    order: z.coerce.number().optional(),
    is_active: z.coerce.boolean().optional(),
  }).parse(request.body);

  const page = await prisma.page.update({
    where: { id: Number(request.params.id) },
    data: {
      ...(body.slug !== undefined ? { slug: body.slug } : {}),
      ...(body.title_hy !== undefined ? { titleHy: body.title_hy } : {}),
      ...(body.title_en !== undefined ? { titleEn: body.title_en } : {}),
      ...(body.title_ru !== undefined ? { titleRu: body.title_ru } : {}),
      ...(body.order !== undefined ? { order: body.order } : {}),
      ...(body.is_active !== undefined ? { isActive: body.is_active } : {}),
    },
    include: { blocks: true },
  });

  response.json(serializeAdminPage(request, page));
});

router.delete("/pages/:id/", async (request, response) => {
  await prisma.page.delete({ where: { id: Number(request.params.id) } });
  response.status(204).send();
});

router.get("/blocks/", async (request, response) => {
  const blocks = await prisma.block.findMany({
    orderBy: [{ pageId: "asc" }, { order: "asc" }, { id: "asc" }],
  });

  response.json(blocks.map((block: any) => serializeAdminBlock(request, block)));
});

router.post("/blocks/", async (request, response) => {
  await runUpload(uploadBlockImage, request, response);
  const body = request.body as Record<string, unknown>;

  const block = await prisma.block.create({
    data: {
      pageId: coerceNumber(body.page),
      type: String(body.type || ""),
      order: coerceNumber(body.order),
      isActive: coerceBoolean(body.is_active, true),
      titleHy: String(body.title_hy || ""),
      titleEn: String(body.title_en || ""),
      titleRu: String(body.title_ru || ""),
      subtitleHy: String(body.subtitle_hy || ""),
      subtitleEn: String(body.subtitle_en || ""),
      subtitleRu: String(body.subtitle_ru || ""),
      textHy: String(body.text_hy || ""),
      textEn: String(body.text_en || ""),
      textRu: String(body.text_ru || ""),
      buttonTextHy: String(body.button_text_hy || ""),
      buttonTextEn: String(body.button_text_en || ""),
      buttonTextRu: String(body.button_text_ru || ""),
      buttonLink: String(body.button_link || ""),
      imagePath: fileToMediaPath(request.file),
      extra: typeof body.extra === "string" ? body.extra : JSON.stringify(body.extra || {}),
    },
  });

  response.status(201).json(serializeAdminBlock(request, block));
});

router.patch("/blocks/:id/", async (request, response) => {
  await runUpload(uploadBlockImage, request, response);
  const body = request.body as Record<string, unknown>;

  const block = await prisma.block.update({
    where: { id: Number(request.params.id) },
    data: {
      ...(body.page !== undefined ? { pageId: coerceNumber(body.page) } : {}),
      ...(body.type !== undefined ? { type: String(body.type) } : {}),
      ...(body.order !== undefined ? { order: coerceNumber(body.order) } : {}),
      ...(body.is_active !== undefined ? { isActive: coerceBoolean(body.is_active) } : {}),
      ...(body.title_hy !== undefined ? { titleHy: String(body.title_hy) } : {}),
      ...(body.title_en !== undefined ? { titleEn: String(body.title_en) } : {}),
      ...(body.title_ru !== undefined ? { titleRu: String(body.title_ru) } : {}),
      ...(body.subtitle_hy !== undefined ? { subtitleHy: String(body.subtitle_hy) } : {}),
      ...(body.subtitle_en !== undefined ? { subtitleEn: String(body.subtitle_en) } : {}),
      ...(body.subtitle_ru !== undefined ? { subtitleRu: String(body.subtitle_ru) } : {}),
      ...(body.text_hy !== undefined ? { textHy: String(body.text_hy) } : {}),
      ...(body.text_en !== undefined ? { textEn: String(body.text_en) } : {}),
      ...(body.text_ru !== undefined ? { textRu: String(body.text_ru) } : {}),
      ...(body.button_text_hy !== undefined ? { buttonTextHy: String(body.button_text_hy) } : {}),
      ...(body.button_text_en !== undefined ? { buttonTextEn: String(body.button_text_en) } : {}),
      ...(body.button_text_ru !== undefined ? { buttonTextRu: String(body.button_text_ru) } : {}),
      ...(body.button_link !== undefined ? { buttonLink: String(body.button_link) } : {}),
      ...(body.extra !== undefined
        ? { extra: typeof body.extra === "string" ? body.extra : JSON.stringify(body.extra || {}) }
        : {}),
      ...(request.file ? { imagePath: fileToMediaPath(request.file) } : {}),
    },
  });

  response.json(serializeAdminBlock(request, block));
});

router.delete("/blocks/:id/", async (request, response) => {
  await prisma.block.delete({ where: { id: Number(request.params.id) } });
  response.status(204).send();
});

router.get("/menu/", async (_request, response) => {
  const items = await prisma.menuItem.findMany({
    orderBy: [{ order: "asc" }, { id: "asc" }],
  });
  response.json(items.map(serializeAdminMenuItem));
});

router.post("/menu/", async (request, response) => {
  const body = request.body as Record<string, unknown>;
  const item = await prisma.menuItem.create({
    data: {
      titleHy: String(body.title_hy || ""),
      titleEn: String(body.title_en || ""),
      titleRu: String(body.title_ru || ""),
      link: String(body.link || ""),
      order: coerceNumber(body.order),
      isActive: coerceBoolean(body.is_active, true),
    },
  });
  response.status(201).json(serializeAdminMenuItem(item));
});

router.patch("/menu/:id/", async (request, response) => {
  const body = request.body as Record<string, unknown>;
  const item = await prisma.menuItem.update({
    where: { id: Number(request.params.id) },
    data: {
      ...(body.title_hy !== undefined ? { titleHy: String(body.title_hy) } : {}),
      ...(body.title_en !== undefined ? { titleEn: String(body.title_en) } : {}),
      ...(body.title_ru !== undefined ? { titleRu: String(body.title_ru) } : {}),
      ...(body.link !== undefined ? { link: String(body.link) } : {}),
      ...(body.order !== undefined ? { order: coerceNumber(body.order) } : {}),
      ...(body.is_active !== undefined ? { isActive: coerceBoolean(body.is_active) } : {}),
    },
  });
  response.json(serializeAdminMenuItem(item));
});

router.delete("/menu/:id/", async (request, response) => {
  await prisma.menuItem.delete({ where: { id: Number(request.params.id) } });
  response.status(204).send();
});

router.get("/services/", async (request, response) => {
  const items = await prisma.service.findMany({
    orderBy: [{ order: "asc" }, { id: "asc" }],
  });
  response.json(items.map((item: any) => serializeAdminService(request, item)));
});

router.post("/services/", async (request, response) => {
  await runUpload(uploadServiceImage, request, response);
  const body = request.body as Record<string, unknown>;
  const item = await prisma.service.create({
    data: {
      titleHy: String(body.title_hy || ""),
      titleEn: String(body.title_en || ""),
      titleRu: String(body.title_ru || ""),
      descriptionHy: String(body.description_hy || ""),
      descriptionEn: String(body.description_en || ""),
      descriptionRu: String(body.description_ru || ""),
      imagePath: fileToMediaPath(request.file),
      link: String(body.link || ""),
      order: coerceNumber(body.order),
      isActive: coerceBoolean(body.is_active, true),
    },
  });
  response.status(201).json(serializeAdminService(request, item));
});

router.patch("/services/:id/", async (request, response) => {
  await runUpload(uploadServiceImage, request, response);
  const body = request.body as Record<string, unknown>;
  const item = await prisma.service.update({
    where: { id: Number(request.params.id) },
    data: {
      ...(body.title_hy !== undefined ? { titleHy: String(body.title_hy) } : {}),
      ...(body.title_en !== undefined ? { titleEn: String(body.title_en) } : {}),
      ...(body.title_ru !== undefined ? { titleRu: String(body.title_ru) } : {}),
      ...(body.description_hy !== undefined ? { descriptionHy: String(body.description_hy) } : {}),
      ...(body.description_en !== undefined ? { descriptionEn: String(body.description_en) } : {}),
      ...(body.description_ru !== undefined ? { descriptionRu: String(body.description_ru) } : {}),
      ...(body.link !== undefined ? { link: String(body.link) } : {}),
      ...(body.order !== undefined ? { order: coerceNumber(body.order) } : {}),
      ...(body.is_active !== undefined ? { isActive: coerceBoolean(body.is_active) } : {}),
      ...(request.file ? { imagePath: fileToMediaPath(request.file) } : {}),
    },
  });
  response.json(serializeAdminService(request, item));
});

router.delete("/services/:id/", async (request, response) => {
  await prisma.service.delete({ where: { id: Number(request.params.id) } });
  response.status(204).send();
});

router.get("/news/", async (request, response) => {
  const items = await prisma.news.findMany({
    orderBy: [{ order: "asc" }, { publishedAt: "desc" }],
  });
  response.json(items.map((item: any) => serializeAdminNews(request, item)));
});

router.post("/news/", async (request, response) => {
  await runUpload(uploadNewsImage, request, response);
  const body = request.body as Record<string, unknown>;
  const item = await prisma.news.create({
    data: {
      titleHy: String(body.title_hy || ""),
      titleEn: String(body.title_en || ""),
      titleRu: String(body.title_ru || ""),
      contentHy: String(body.content_hy || ""),
      contentEn: String(body.content_en || ""),
      contentRu: String(body.content_ru || ""),
      imagePath: fileToMediaPath(request.file),
      order: coerceNumber(body.order),
      isActive: coerceBoolean(body.is_active, true),
    },
  });
  response.status(201).json(serializeAdminNews(request, item));
});

router.patch("/news/:id/", async (request, response) => {
  await runUpload(uploadNewsImage, request, response);
  const body = request.body as Record<string, unknown>;
  const item = await prisma.news.update({
    where: { id: Number(request.params.id) },
    data: {
      ...(body.title_hy !== undefined ? { titleHy: String(body.title_hy) } : {}),
      ...(body.title_en !== undefined ? { titleEn: String(body.title_en) } : {}),
      ...(body.title_ru !== undefined ? { titleRu: String(body.title_ru) } : {}),
      ...(body.content_hy !== undefined ? { contentHy: String(body.content_hy) } : {}),
      ...(body.content_en !== undefined ? { contentEn: String(body.content_en) } : {}),
      ...(body.content_ru !== undefined ? { contentRu: String(body.content_ru) } : {}),
      ...(body.order !== undefined ? { order: coerceNumber(body.order) } : {}),
      ...(body.is_active !== undefined ? { isActive: coerceBoolean(body.is_active) } : {}),
      ...(request.file ? { imagePath: fileToMediaPath(request.file) } : {}),
    },
  });
  response.json(serializeAdminNews(request, item));
});

router.delete("/news/:id/", async (request, response) => {
  await prisma.news.delete({ where: { id: Number(request.params.id) } });
  response.status(204).send();
});

router.get("/reviews/", async (request, response) => {
  const items = await prisma.review.findMany({
    orderBy: [{ order: "asc" }, { id: "asc" }],
  });
  response.json(items.map((item: any) => serializeAdminReview(request, item)));
});

router.post("/reviews/", async (request, response) => {
  await runUpload(uploadReviewImage, request, response);
  const body = request.body as Record<string, unknown>;
  const item = await prisma.review.create({
    data: {
      author: String(body.author || ""),
      textHy: String(body.text_hy || ""),
      textEn: String(body.text_en || ""),
      textRu: String(body.text_ru || ""),
      imagePath: fileToMediaPath(request.file),
      order: coerceNumber(body.order),
      isActive: coerceBoolean(body.is_active, true),
    },
  });
  response.status(201).json(serializeAdminReview(request, item));
});

router.patch("/reviews/:id/", async (request, response) => {
  await runUpload(uploadReviewImage, request, response);
  const body = request.body as Record<string, unknown>;
  const item = await prisma.review.update({
    where: { id: Number(request.params.id) },
    data: {
      ...(body.author !== undefined ? { author: String(body.author) } : {}),
      ...(body.text_hy !== undefined ? { textHy: String(body.text_hy) } : {}),
      ...(body.text_en !== undefined ? { textEn: String(body.text_en) } : {}),
      ...(body.text_ru !== undefined ? { textRu: String(body.text_ru) } : {}),
      ...(body.order !== undefined ? { order: coerceNumber(body.order) } : {}),
      ...(body.is_active !== undefined ? { isActive: coerceBoolean(body.is_active) } : {}),
      ...(request.file ? { imagePath: fileToMediaPath(request.file) } : {}),
    },
  });
  response.json(serializeAdminReview(request, item));
});

router.delete("/reviews/:id/", async (request, response) => {
  await prisma.review.delete({ where: { id: Number(request.params.id) } });
  response.status(204).send();
});

router.get("/settings/", async (request, response) => {
  const item = await prisma.siteSettings.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1 },
  });

  response.json(serializeAdminSettings(request, item));
});

router.patch("/settings/", async (request, response) => {
  await runUpload(uploadSiteLogo, request, response);
  const body = request.body as Record<string, unknown>;
  const item = await prisma.siteSettings.upsert({
    where: { id: 1 },
    update: {
      ...(body.brand_name_hy !== undefined ? { brandNameHy: String(body.brand_name_hy) } : {}),
      ...(body.brand_name_en !== undefined ? { brandNameEn: String(body.brand_name_en) } : {}),
      ...(body.brand_name_ru !== undefined ? { brandNameRu: String(body.brand_name_ru) } : {}),
      ...(body.brand_sub_hy !== undefined ? { brandSubHy: String(body.brand_sub_hy) } : {}),
      ...(body.brand_sub_en !== undefined ? { brandSubEn: String(body.brand_sub_en) } : {}),
      ...(body.brand_sub_ru !== undefined ? { brandSubRu: String(body.brand_sub_ru) } : {}),
      ...(body.phone !== undefined ? { phone: String(body.phone) } : {}),
      ...(body.email !== undefined ? { email: String(body.email) } : {}),
      ...(body.address_hy !== undefined ? { addressHy: String(body.address_hy) } : {}),
      ...(body.address_en !== undefined ? { addressEn: String(body.address_en) } : {}),
      ...(body.address_ru !== undefined ? { addressRu: String(body.address_ru) } : {}),
      ...(body.facebook !== undefined ? { facebook: String(body.facebook) } : {}),
      ...(body.instagram !== undefined ? { instagram: String(body.instagram) } : {}),
      ...(body.copyright_hy !== undefined ? { copyrightHy: String(body.copyright_hy) } : {}),
      ...(body.copyright_en !== undefined ? { copyrightEn: String(body.copyright_en) } : {}),
      ...(body.copyright_ru !== undefined ? { copyrightRu: String(body.copyright_ru) } : {}),
      ...(request.file ? { logoPath: fileToMediaPath(request.file) } : {}),
    },
    create: {
      id: 1,
      brandNameHy: String(body.brand_name_hy || "ԲԵԳԼԱՐՅԱՆ"),
      brandNameEn: String(body.brand_name_en || "BEGLARYAN"),
      brandNameRu: String(body.brand_name_ru || "БЕГЛАРЯН"),
      brandSubHy: String(body.brand_sub_hy || "ԲԺՇԿԱԿԱՆ ԿԵՆՏՐՈՆ"),
      brandSubEn: String(body.brand_sub_en || "MEDICAL CENTER"),
      brandSubRu: String(body.brand_sub_ru || "МЕДИЦИНСКИЙ ЦЕНТР"),
      phone: String(body.phone || ""),
      email: String(body.email || ""),
      addressHy: String(body.address_hy || ""),
      addressEn: String(body.address_en || ""),
      addressRu: String(body.address_ru || ""),
      facebook: String(body.facebook || ""),
      instagram: String(body.instagram || ""),
      copyrightHy: String(body.copyright_hy || "© 2026 Բոլոր իրավունքները պաշտպանված են"),
      copyrightEn: String(body.copyright_en || "© 2026 All rights reserved"),
      copyrightRu: String(body.copyright_ru || "© 2026 Все права защищены"),
      logoPath: fileToMediaPath(request.file),
    },
  });

  response.json(serializeAdminSettings(request, item));
});

router.get("/users/", requireSuperAdmin, async (_request, response) => {
  const users = await prisma.user.findMany({ orderBy: { id: "asc" } });
  response.json(users.map(serializeUser));
});

router.post("/users/", requireSuperAdmin, async (request, response) => {
  const body = z.object({
    username: z.string().min(1),
    email: z.string().default(""),
    first_name: z.string().default(""),
    last_name: z.string().default(""),
    role: z.enum(["admin", "superadmin"]),
    password: z.string().min(1).optional(),
    is_active: z.coerce.boolean().default(true),
  }).parse(request.body);

  const passwordHash = await bcrypt.hash(body.password || "admin12345", 10);
  const user = await prisma.user.create({
    data: {
      username: body.username,
      email: body.email,
      firstName: body.first_name,
      lastName: body.last_name,
      role: body.role,
      isActive: body.is_active,
      passwordHash,
    },
  });

  response.status(201).json(serializeUser(user));
});

router.patch("/users/:id/", requireSuperAdmin, async (request, response) => {
  const body = z.object({
    username: z.string().optional(),
    email: z.string().optional(),
    first_name: z.string().optional(),
    last_name: z.string().optional(),
    role: z.enum(["admin", "superadmin"]).optional(),
    password: z.string().optional(),
    is_active: z.coerce.boolean().optional(),
  }).parse(request.body);

  const user = await prisma.user.update({
    where: { id: Number(request.params.id) },
    data: {
      ...(body.username !== undefined ? { username: body.username } : {}),
      ...(body.email !== undefined ? { email: body.email } : {}),
      ...(body.first_name !== undefined ? { firstName: body.first_name } : {}),
      ...(body.last_name !== undefined ? { lastName: body.last_name } : {}),
      ...(body.role !== undefined ? { role: body.role } : {}),
      ...(body.is_active !== undefined ? { isActive: body.is_active } : {}),
      ...(body.password ? { passwordHash: await bcrypt.hash(body.password, 10) } : {}),
    },
  });

  response.json(serializeUser(user));
});

router.delete("/users/:id/", requireSuperAdmin, async (request, response) => {
  await prisma.user.delete({ where: { id: Number(request.params.id) } });
  response.status(204).send();
});

export { router as adminRouter };
