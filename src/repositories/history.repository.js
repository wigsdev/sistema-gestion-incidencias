import { crearRepositorioBase } from "./base.repository.js";

export function crearRepositorioHistorial(almacen) {
  const base = crearRepositorioBase(almacen, "history.json");

  return {
    ...base,

    async buscarPorIncidenciaId(incidenciaId) {
      const historial = await base.listarTodos();
      return historial.filter((h) => h.incidenciaId === incidenciaId);
    },
  };
}
