import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

import { config } from "../config";
import { prisma } from "../prisma";

type TokenPayload = {
  sub: number;
  username: string;
  role: string;
  type: "access" | "refresh";
};

function readBearerToken(request: Request): string | null {
  const header = request.header("Authorization");
  if (!header || !header.startsWith("Bearer ")) {
    return null;
  }
  return header.slice("Bearer ".length).trim();
}

function verifyToken(token: string, expectedType: TokenPayload["type"]): TokenPayload {
  const payload = jwt.verify(token, config.jwtSecret) as unknown as TokenPayload;
  if (payload.type !== expectedType) {
    throw new Error("Неверный тип токена.");
  }
  return payload;
}

export function createAccessToken(user: { id: number; username: string; role: string }): string {
  return jwt.sign(
    {
      sub: user.id,
      username: user.username,
      role: user.role,
      type: "access",
    },
    config.jwtSecret,
    { expiresIn: config.jwt.accessExpiresIn as jwt.SignOptions["expiresIn"] },
  );
}

export function createRefreshToken(user: { id: number; username: string; role: string }): string {
  return jwt.sign(
    {
      sub: user.id,
      username: user.username,
      role: user.role,
      type: "refresh",
    },
    config.jwtSecret,
    { expiresIn: config.jwt.refreshExpiresIn as jwt.SignOptions["expiresIn"] },
  );
}

export async function requireAuth(request: Request, response: Response, next: NextFunction) {
  try {
    const token = readBearerToken(request);
    if (!token) {
      return response.status(401).json({ detail: "Требуется авторизация." });
    }

    const payload = verifyToken(token, "access");
    const user = await prisma.user.findUnique({ where: { id: payload.sub } });

    if (!user || !user.isActive) {
      return response.status(401).json({ detail: "Пользователь недоступен." });
    }

    request.user = {
      id: user.id,
      username: user.username,
      role: user.role,
    };

    next();
  } catch {
    return response.status(401).json({ detail: "Недействительный токен." });
  }
}

export function requireContentAdmin(request: Request, response: Response, next: NextFunction) {
  if (!request.user || !["admin", "superadmin"].includes(request.user.role)) {
    return response.status(403).json({ detail: "Недостаточно прав." });
  }
  next();
}

export function requireSuperAdmin(request: Request, response: Response, next: NextFunction) {
  if (!request.user || request.user.role !== "superadmin") {
    return response.status(403).json({ detail: "Только для суперадмина." });
  }
  next();
}

export function parseRefreshToken(token: string): TokenPayload {
  return verifyToken(token, "refresh");
}
