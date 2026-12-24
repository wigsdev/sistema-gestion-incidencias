import { crearRepositorioBase } from "./base.repository.js";

export function crearRepositorioUsuarios(almacen) {
  const base = crearRepositorioBase(almacen, "users.json");

  return {
    ...base,

    async buscarPorEmail(email) {
      const normalizado = email.trim().toLowerCase();
      const usuarios = await base.listarTodos();
      return (
        usuarios.find((u) => u.email.toLowerCase() === normalizado) ?? null
      );
    },
  };
}
