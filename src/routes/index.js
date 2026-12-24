import { Router } from "express";
import os from "node:os";

export function crearRouterRaiz(_dependencias = {}) {
  const router = Router();

  router.get("/health", (_req, res) => {
    res.status(200).json({
      success: true,
      data: {
        status: "ok",
        uptime: Math.floor(process.uptime()),
        uptimeSistema: Math.floor(os.uptime()),
        timestamp: new Date().toISOString(),
      },
    });
  });

  // Aquí montaremos /api/auth, /api/users, /api/categories, /api/incidents, /api/statistics

  return router;
}
