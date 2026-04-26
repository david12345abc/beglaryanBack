import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";

import {
  createAccessToken,
  createRefreshToken,
  parseRefreshToken,
  requireAuth,
} from "../middleware/auth";
import { prisma } from "../prisma";

const router = Router();

function serializeUser(user: {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  isActive: boolean;
}) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    first_name: user.firstName,
    last_name: user.lastName,
    role: user.role,
    is_active: user.isActive,
  };
}

router.post("/login/", async (request, response) => {
  const body = z.object({
    username: z.string().min(1),
    password: z.string().min(1),
  }).parse(request.body);

  const user = await prisma.user.findUnique({ where: { username: body.username } });

  if (!user || !user.isActive) {
    return response.status(401).json({ detail: "No active account found with the given credentials" });
  }

  const passwordOk = await bcrypt.compare(body.password, user.passwordHash);
  if (!passwordOk) {
    return response.status(401).json({ detail: "No active account found with the given credentials" });
  }

  return response.json({
    access: createAccessToken(user),
    refresh: createRefreshToken(user),
  });
});

router.post("/refresh/", async (request, response) => {
  const body = z.object({
    refresh: z.string().min(1),
  }).parse(request.body);

  try {
    const payload = parseRefreshToken(body.refresh);
    const user = await prisma.user.findUnique({ where: { id: payload.sub } });

    if (!user || !user.isActive) {
      return response.status(401).json({ detail: "Пользователь недоступен." });
    }

    return response.json({
      access: createAccessToken(user),
    });
  } catch {
    return response.status(401).json({ detail: "Refresh token is invalid" });
  }
});

router.get("/me/", requireAuth, async (request, response) => {
  const user = await prisma.user.findUnique({
    where: { id: request.user!.id },
  });

  if (!user) {
    return response.status(404).json({ detail: "Пользователь не найден." });
  }

  return response.json(serializeUser(user));
});

export { router as authRouter, serializeUser };
