import { generarId } from "./id.js";
import { hashearPassword } from "./password.js";

export async function asegurarAdminInicial(repoUsuarios, env) {
  if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) {
    return null;
  }

  const usuarios = await repoUsuarios.listarTodos();
  const yaExisteAdmin = usuarios.some((u) => u.rol === "admin");
  if (yaExisteAdmin) {
    return null;
  }

  const ahora = new Date().toISOString();
  const passwordHash = await hashearPassword(env.ADMIN_PASSWORD);

  return repoUsuarios.crear({
    id: generarId("usr"),
    nombres: env.ADMIN_NOMBRES,
    apellidos: env.ADMIN_APELLIDOS,
    email: env.ADMIN_EMAIL.trim().toLowerCase(),
    password: passwordHash,
    rol: "admin",
    activo: true,
    createdAt: ahora,
    updatedAt: ahora,
  });
}
