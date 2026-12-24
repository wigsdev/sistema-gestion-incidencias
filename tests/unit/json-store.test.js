import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import { crearRepositorios } from "../../src/repositories/index.js";
import { generarId } from "../../src/utils/id.js";
import { crearAlmacenJson } from "../../src/utils/json-store.js";

describe("Persistencia JSON y Repositorios (T-02)", () => {
  let directorioTemporal;
  let almacen;
  let repos;

  beforeEach(async () => {
    directorioTemporal = await mkdtemp(path.join(os.tmpdir(), "soporte-t02-"));
    almacen = crearAlmacenJson(directorioTemporal);
    repos = crearRepositorios(almacen);
  });

  afterEach(async () => {
    await rm(directorioTemporal, { recursive: true, force: true });
  });

  it("crea automáticamente el archivo JSON vacío si no existe", async () => {
    const usuarios = await almacen.leer("users.json");
    assert.deepEqual(usuarios, []);
  });

  it("serializa escrituras concurrentes sin perder registros", async () => {
    await Promise.all(
      Array.from({ length: 20 }, (_, indice) =>
        almacen.actualizar("incidents.json", (registros) => {
          registros.push({ id: generarId("inc"), orden: indice + 1 });
        }),
      ),
    );

    const guardados = await almacen.leer("incidents.json");
    assert.equal(guardados.length, 20);
  });

  it("mantiene la cola operativa si una actualización lanza un error", async () => {
    await assert.rejects(
      () =>
        almacen.actualizar("users.json", (registros) => {
          registros.push({ id: "usr_invalido" });
          throw new Error("Error simulado de negocio");
        }),
      /Error simulado de negocio/,
    );

    // No debió guardar el registro fallido
    assert.equal((await almacen.leer("users.json")).length, 0);

    // La siguiente escritura debe funcionar con normalidad
    await repos.usuarios.crear({
      id: generarId("usr"),
      email: "ok@soporte.local",
      nombres: "Ok",
    });

    assert.equal((await repos.usuarios.listarTodos()).length, 1);
  });

  it("ejecuta CRUD y búsquedas específicas en los 4 repositorios", async () => {
    const usuario = await repos.usuarios.crear({
      id: generarId("usr"),
      email: "Ana@Soporte.local",
      nombres: "Ana",
    });

    const categoria = await repos.categorias.crear({
      id: generarId("cat"),
      nombre: "Redes",
      activo: true,
    });

    const incidencia = await repos.incidencias.crear({
      id: generarId("inc"),
      titulo: "Sin internet",
      categoriaId: categoria.id,
      usuarioId: usuario.id,
    });

    await repos.historial.crear({
      id: generarId("hist"),
      incidenciaId: incidencia.id,
      usuarioId: usuario.id,
      accion: "comentario",
      comentario: "Revisando router",
    });

    assert.equal(
      (await repos.usuarios.buscarPorEmail("ana@soporte.local"))?.id,
      usuario.id,
    );
    assert.equal(
      (await repos.categorias.buscarPorNombre("REDES"))?.id,
      categoria.id,
    );
    assert.equal(
      (await repos.historial.buscarPorIncidenciaId(incidencia.id)).length,
      1,
    );

    const actualizada = await repos.incidencias.actualizar(incidencia.id, {
      titulo: "Sin conexión WiFi",
    });
    assert.equal(actualizada.titulo, "Sin conexión WiFi");

    const eliminada = await repos.incidencias.eliminar(incidencia.id);
    assert.equal(eliminada, true);
    assert.equal(await repos.incidencias.buscarPorId(incidencia.id), null);
  });
});
