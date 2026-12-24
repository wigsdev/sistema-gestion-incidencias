import { ZodError } from "zod";
import { AppError } from "../utils/app-error.js";

export function manejarErrores(err, _req, res, _next) {
  // 1. JSON malformado enviado por el cliente (express.json)
  if (err instanceof SyntaxError && "body" in err) {
    return res.status(400).json({
      success: false,
      error: {
        code: "BAD_REQUEST",
        message: "El cuerpo de la petición contiene JSON inválido",
        details: null,
      },
    });
  }

  // 2. Errores de validación de esquemas Zod 4
  if (err instanceof ZodError) {
    const detalles = err.issues.map((issue) => ({
      campo: issue.path.join(".") || "root",
      mensaje: issue.message,
    }));

    return res.status(422).json({
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Los datos enviados no cumplen las reglas de validación",
        details: detalles,
      },
    });
  }

  // 3. Errores de negocio controlado (AppError)
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        details: err.details,
      },
    });
  }

  // 4. Error inesperado (nunca exponer stack ni detalles internos al cliente)
  if (process.env.NODE_ENV !== "test") {
    console.error("Error no controlado", err);
  }

  return res.status(500).json({
    success: false,
    error: {
      code: "INTERNAL_ERROR",
      message: "Error interno del servidor",
      details: null,
    },
  });
}
