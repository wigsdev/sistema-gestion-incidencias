import { AppError } from "../utils/app-error.js";

export function rutaNoEncontrada(req, _res, next) {
  next(
    new AppError(
      `La ruta ${req.method} ${req.originalUrl} no existe`,
      404,
      "NOT_FOUND",
    ),
  );
}
