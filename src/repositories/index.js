import { crearRepositorioCategorias } from "./categories.repository.js";
import { crearRepositorioHistorial } from "./history.repository.js";
import { crearRepositorioIncidencias } from "./incidents.repository.js";
import { crearRepositorioUsuarios } from "./users.repository.js";

export function crearRepositorios(almacen) {
  return {
    usuarios: crearRepositorioUsuarios(almacen),
    categorias: crearRepositorioCategorias(almacen),
    incidencias: crearRepositorioIncidencias(almacen),
    historial: crearRepositorioHistorial(almacen),
  };
}
