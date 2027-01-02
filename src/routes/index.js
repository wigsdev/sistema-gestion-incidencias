import { Router } from "express";
import os from "node:os";
import { crearControladorAuth } from "../controllers/auth.controller.js";
import { crearMiddlewareAuth } from "../middlewares/auth.middleware.js";
import { crearServicioAuth } from "../services/auth.service.js";
import { crearRouterAuth } from "./auth.routes.js";

export function crearRouterRaiz({ repositorios, env, limitadorLogin }) {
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

  const autenticar = crearMiddlewareAuth({
    repoUsuarios: repositorios.usuarios,
    jwtSecret: env.JWT_SECRET,
  });

  const servicioAuth = crearServicioAuth({
    repoUsuarios: repositorios.usuarios,
    env,
  });
  const controladorAuth = crearControladorAuth(servicioAuth);

  router.use(
    "/api/auth",
    crearRouterAuth({ controladorAuth, autenticar, limitadorLogin }),
  );

  return router;
}
