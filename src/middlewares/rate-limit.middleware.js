import { rateLimit } from "express-rate-limit";

export function crearLimitadores(env, opciones = {}) {
  const omitirEnTest = () =>
    env.MODE_ENV === "test" && !opciones.activarRateLimit;

  const limitadorGeneral = rateLimit({
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    limit: opciones.rateLimitMax ?? env.RATE_LIMIT_MAX,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    skip: omitirEnTest,
    message: {
      success: false,
      error: {
        code: "TOO_MANY_REQUESTS",
        message: "Demasiadas peticiones. Intenta nuevamente más tarde.",
        details: null,
      },
    },
  });

  const limitadorLogin = rateLimit({
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    limit: opciones.loginRateLimitMax ?? env.LOGIN_RATE_LIMIT_MAX,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    skip: omitirEnTest,
    message: {
      success: false,
      error: {
        code: "TOO_MANY_REQUESTS",
        message: "Demasiados intentos de inicio de sesión. Intenta más tarde.",
        details: null,
      },
    },
  });

  return { limitadorGeneral, limitadorLogin };
}
