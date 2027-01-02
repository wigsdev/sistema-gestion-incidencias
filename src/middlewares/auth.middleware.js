import { AppError } from "../utils/app-error.js";
import { verificarToken } from "../utils/jwt.js";
import { sanitizarUsuario } from "../utils/sanitize.js";

export function crearMiddlewareAuth({ repoUsuarios, jwtSecret }) {
  return async (req, _res, next) => {
    const cabecera = req.headers.authorization;
    if (!cabecera || !cabecera.startsWith("Bearer ")) {
      throw new AppError(
        "Token de autenticación requerido",
        401,
        "UNAUTHORIZED",
      );
    }

    const token = cabecera.slice(7).trim();
    let payload;
    try {
      payload = verificarToken(token, jwtSecret);
    } catch {
      throw new AppError("Token inválido o expirado", 401, "UNAUTHORIZED");
    }

    const usuario = await repoUsuarios.buscarPorId(payload.sub);
    if (!usuario || !usuario.activo) {
      throw new AppError(
        "Cuenta no disponible o desactivada",
        401,
        "UNAUTHORIZED",
      );
    }

    req.user = sanitizarUsuario(usuario);
    next();
  };
}
