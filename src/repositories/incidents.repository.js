import { crearRepositorioBase } from "./base.repository.js";

export function crearRepositorioIncidencias(almacen) {
  return crearRepositorioBase(almacen, "incidents.json");
}
