import { AppError } from "../utils/app-error.js";
import { generarId } from "../utils/id.js";
import { firmarToken } from "../utils/jwt.js";
import { hashearPassword, verificarPassword } from "../utils/password.js";
import { sanitizarUsuario } from "../utils/sanitize.js";

export function crearServicioAuth({ repoUsuarios, env }) {
  return {
    async registrar({ nombres, apellidos, email, password }) {
      const emailNormalizado = email.trim().toLowerCase();
      const existente = await repoUsuarios.buscarPorEmail(emailNormalizado);
      if (existente) {
        throw new AppError(
          "El correo electrónico ya está registrado",
          409,
          "CONFLICT",
        );
      }

      const ahora = new Date().toISOString();
      const nuevoUsuario = await repoUsuarios.crear({
        id: generarId("usr"),
        nombres,
        apellidos,
        email: emailNormalizado,
        password: await hashearPassword(password),
        rol: "usuario",
        activo: true,
        createdAt: ahora,
        updatedAt: ahora,
      });

      return sanitizarUsuario(nuevoUsuario);
    },

    async iniciarSesion({ email, password }) {
      const emailNormalizado = email.trim().toLowerCase();
      const usuario = await repoUsuarios.buscarPorEmail(emailNormalizado);

      if (!usuario || !(await verificarPassword(password, usuario.password))) {
        throw new AppError("Credenciales inválidas", 401, "UNAUTHORIZED");
      }

      if (!usuario.activo) {
        throw new AppError("La cuenta está desactivada", 403, "FORBIDDEN");
      }

      const token = firmarToken(
        { sub: usuario.id, rol: usuario.rol },
        { secret: env.JWT_SECRET, expiresIn: env.JWT_EXPIRES_IN },
      );

      return {
        token,
        usuario: sanitizarUsuario(usuario),
      };
    },
  };
}
