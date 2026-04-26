import path from "node:path";

import multer from "multer";

import { config } from "../config";

function sanitizeFileName(originalName: string): string {
  const ext = path.extname(originalName);
  const base = path
    .basename(originalName, ext)
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return `${Date.now()}-${base || "file"}${ext}`;
}

function createUploader(targetDir: string) {
  return multer({
    storage: multer.diskStorage({
      destination: (_req, _file, cb) => cb(null, targetDir),
      filename: (_req, file, cb) => cb(null, sanitizeFileName(file.originalname)),
    }),
  });
}

export const uploadBlockImage = createUploader(config.uploadDirs.blocks).single("image");
export const uploadServiceImage = createUploader(config.uploadDirs.services).single("image");
export const uploadNewsImage = createUploader(config.uploadDirs.news).single("image");
export const uploadReviewImage = createUploader(config.uploadDirs.reviews).single("image");
export const uploadSiteLogo = createUploader(config.uploadDirs.site).single("logo");
