import cors from "cors";
import express from "express";

import { adminRouter } from "./routes/admin";
import { authRouter } from "./routes/auth";
import { publicRouter } from "./routes/public";
import { config, ensureRuntimeDirs } from "./config";
import { errorHandler, notFoundHandler } from "./middleware/error";

ensureRuntimeDirs();

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || config.corsAllowAllOrigins || config.corsAllowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error("CORS origin is not allowed"));
      },
      credentials: false,
    }),
  );

  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true }));
  app.use(config.mediaUrl, express.static(config.mediaDir));

  app.get("/health", (_request, response) => {
    response.json({ status: "ok" });
  });

  app.use("/api/auth", authRouter);
  app.use("/api/public", publicRouter);
  app.use("/api/admin", adminRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
