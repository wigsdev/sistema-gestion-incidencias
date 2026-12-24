import { crearRepositorioBase } from "./base.repository.js";

export function crearRepositorioCategorias(almacen) {
  const base = crearRepositorioBase(almacen, "categories.json");

  return {
    ...base,

    async buscarPorNombre(nombre) {
      const normalizado = nombre.trim().toLowerCase();
      const categorias = await base.listarTodos();
      return (
        categorias.find((c) => c.nombre.toLowerCase() === normalizado) ?? null
      );
    },
  };
}
