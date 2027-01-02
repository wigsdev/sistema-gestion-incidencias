import { Router } from "express";
import { validar } from "../middlewares/validate.middleware.js";
import { loginBodySchema, registroBodySchema } from "../schemas/auth.schema.js";

export function crearRouterAuth({
  controladorAuth,
  autenticar,
  limitadorLogin,
}) {
  const router = Router();

  router.post(
    "/register",
    validar({ body: registroBodySchema }),
    controladorAuth.registrar,
  );
  router.post(
    "/login",
    limitadorLogin,
    validar({ body: loginBodySchema }),
    controladorAuth.iniciarSesion,
  );
  router.get("/me", autenticar, controladorAuth.perfil);

  return router;
}
