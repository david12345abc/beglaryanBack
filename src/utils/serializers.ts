import type { Request } from "express";

import { parseJsonField, translateRecord } from "./content";

function getBaseUrl(request: Request): string {
  return `${request.protocol}://${request.get("host")}`;
}

export function toMediaUrl(request: Request, filePath: string | null | undefined): string | null {
  if (!filePath) {
    return null;
  }

  if (filePath.startsWith("http://") || filePath.startsWith("https://")) {
    return filePath;
  }

  return `${getBaseUrl(request)}${filePath}`;
}

export function serializePublicBlock(
  request: Request,
  block: Record<string, unknown>,
  lang: string,
): Record<string, unknown> {
  return {
    id: block.id,
    type: block.type,
    order: block.order,
    title: translateRecord(block, "title", lang),
    subtitle: translateRecord(block, "subtitle", lang),
    text: translateRecord(block, "text", lang),
    button_text: translateRecord(block, "button_text", lang),
    button_link: block.button_link,
    image: toMediaUrl(request, block.image as string | null | undefined),
    extra: parseJsonField(block.extra as string | null | undefined),
  };
}

export function serializePublicPage(
  request: Request,
  page: Record<string, unknown>,
  blocks: Record<string, unknown>[],
  lang: string,
): Record<string, unknown> {
  return {
    id: page.id,
    slug: page.slug,
    title: translateRecord(page, "title", lang),
    order: page.order,
    blocks: blocks.map((block) => serializePublicBlock(request, block, lang)),
  };
}

export function serializePublicListItem(
  request: Request,
  item: Record<string, unknown>,
  lang: string,
  options: {
    titleField?: string;
    descriptionField?: string;
    contentField?: string;
    textField?: string;
    imageField?: string;
  } = {},
): Record<string, unknown> {
  const response: Record<string, unknown> = {
    id: item.id,
    order: item.order,
  };

  if (typeof item.author === "string") {
    response.author = item.author;
  }
  if (typeof item.link === "string") {
    response.link = item.link;
  }
  if (typeof item.published_at !== "undefined") {
    response.published_at = item.published_at;
  }

  if (options.titleField) {
    response.title = translateRecord(item, options.titleField, lang);
  }
  if (options.descriptionField) {
    response.description = translateRecord(item, options.descriptionField, lang);
  }
  if (options.contentField) {
    response.content = translateRecord(item, options.contentField, lang);
  }
  if (options.textField) {
    response.text = translateRecord(item, options.textField, lang);
  }
  if (options.imageField) {
    response.image = toMediaUrl(request, item[options.imageField] as string | null | undefined);
  }

  return response;
}

export function serializePublicMenuItem(
  item: Record<string, unknown>,
  lang: string,
): Record<string, unknown> {
  return {
    id: item.id,
    title: translateRecord(item, "title", lang),
    link: item.link,
    order: item.order,
  };
}

export function serializePublicSiteSettings(
  request: Request,
  settings: Record<string, unknown>,
  lang: string,
): Record<string, unknown> {
  return {
    logo: toMediaUrl(request, settings.logo as string | null | undefined),
    brand_name: translateRecord(settings, "brand_name", lang),
    brand_sub: translateRecord(settings, "brand_sub", lang),
    phone: settings.phone,
    email: settings.email,
    address: translateRecord(settings, "address", lang),
    facebook: settings.facebook,
    instagram: settings.instagram,
    copyright: translateRecord(settings, "copyright", lang),
  };
}
