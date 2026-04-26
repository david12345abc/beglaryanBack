import fs from "node:fs";
import path from "node:path";

type RawConfig = {
  secret_key?: string;
  debug?: boolean;
  cors_allowed_origins?: string[];
  cors_allow_all_origins?: boolean;
  languages?: {
    default?: string;
    available?: string[];
  };
  media_url?: string;
  port?: number;
  jwt?: {
    access_expires_in?: string;
    refresh_expires_in?: string;
  };
  superadmin?: {
    username?: string;
    password?: string;
    email?: string;
    first_name?: string;
    last_name?: string;
  };
};

const ROOT_DIR = process.cwd();
const CONFIG_PATH = path.join(ROOT_DIR, "config.json");
const EXAMPLE_CONFIG_PATH = path.join(ROOT_DIR, "example.config");

function readJsonConfig(filePath: string): RawConfig {
  return JSON.parse(fs.readFileSync(filePath, "utf8")) as RawConfig;
}

function loadRawConfig(): RawConfig {
  if (fs.existsSync(CONFIG_PATH)) {
    return readJsonConfig(CONFIG_PATH);
  }

  if (fs.existsSync(EXAMPLE_CONFIG_PATH)) {
    return readJsonConfig(EXAMPLE_CONFIG_PATH);
  }

  throw new Error("Не найден config.json или example.config.");
}

const rawConfig = loadRawConfig();

export const config = {
  rootDir: ROOT_DIR,
  port: Number(rawConfig.port ?? 8000),
  debug: Boolean(rawConfig.debug ?? false),
  jwtSecret: rawConfig.secret_key || "change-me-node-secret",
  corsAllowAllOrigins: Boolean(rawConfig.cors_allow_all_origins ?? false),
  corsAllowedOrigins: rawConfig.cors_allowed_origins ?? [],
  defaultLanguage: rawConfig.languages?.default || "hy",
  availableLanguages: rawConfig.languages?.available ?? ["hy", "en", "ru"],
  mediaUrl: rawConfig.media_url || "/media/",
  mediaDir: path.join(ROOT_DIR, "media"),
  uploadDirs: {
    blocks: path.join(ROOT_DIR, "media", "blocks"),
    services: path.join(ROOT_DIR, "media", "services"),
    news: path.join(ROOT_DIR, "media", "news"),
    reviews: path.join(ROOT_DIR, "media", "reviews"),
    site: path.join(ROOT_DIR, "media", "site"),
  },
  jwt: {
    accessExpiresIn: rawConfig.jwt?.access_expires_in || "8h",
    refreshExpiresIn: rawConfig.jwt?.refresh_expires_in || "7d",
  },
  superadmin: {
    username: rawConfig.superadmin?.username || "admin",
    password: rawConfig.superadmin?.password || "admin12345",
    email: rawConfig.superadmin?.email || "admin@example.com",
    firstName: rawConfig.superadmin?.first_name || "Super",
    lastName: rawConfig.superadmin?.last_name || "Admin",
  },
};

export function ensureRuntimeDirs(): void {
  fs.mkdirSync(config.mediaDir, { recursive: true });
  Object.values(config.uploadDirs).forEach((dirPath) => {
    fs.mkdirSync(dirPath, { recursive: true });
  });
}
