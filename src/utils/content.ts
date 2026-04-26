import type { Request } from "express";

const SUPPORTED_LANGUAGES = new Set(["hy", "en", "ru"]);

export function resolveLanguage(request: Request, fallback = "hy"): string {
  const queryLang = typeof request.query.lang === "string" ? request.query.lang : "";
  const headerLang = request.header("Accept-Language") || "";
  const lang = (queryLang || headerLang).split(",")[0].trim().toLowerCase().slice(0, 2);

  if (SUPPORTED_LANGUAGES.has(lang)) {
    return lang;
  }

  return fallback;
}

export function translateRecord(
  record: Record<string, unknown>,
  baseField: string,
  lang: string,
): string {
  const variants = [lang, "hy", "en", "ru"];

  for (const code of variants) {
    const value = record[`${baseField}_${code}`];
    if (typeof value === "string" && value.length > 0) {
      return value;
    }
  }

  return "";
}

export function parseJsonField(value: string | null | undefined): Record<string, unknown> {
  if (!value) {
    return {};
  }

  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

export function coerceBoolean(value: unknown, fallback = false): boolean {
  if (typeof value === "boolean") {
    return value;
  }
  if (typeof value === "string") {
    return value.toLowerCase() === "true";
  }
  return fallback;
}

export function coerceNumber(value: unknown, fallback = 0): number {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }
  return fallback;
}
