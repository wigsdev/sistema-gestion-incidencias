import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { readFile } from "node:fs/promises";
import path from "node:path";

describe("Entregable T-16: docs/sustentacion.md", () => {
  const rutaDoc = path.resolve(process.cwd(), "docs/sustentacion.md");

  it("existe el archivo de sustentacion grupal", async () => {
    await assert.doesNotReject(readFile(rutaDoc, "utf8"));
  });

  it("contiene el guion de demostracion en vivo (Postman/Bruno + pnpm test)", async () => {
    const contenido = await readFile(rutaDoc, "utf8");
    assert.ok(
      contenido.includes("Guion de demostración en vivo"),
      "debe incluir la sección de guion de demostración en vivo"
    );
    assert.ok(
      contenido.includes("Postman"),
      "debe referenciar Postman/Bruno en el guion"
    );
    assert.ok(
      contenido.includes("pnpm test"),
      "debe incluir la ejecución de pnpm test"
    );
  });

  it("contiene evidencias de funcionamiento en produccion", async () => {
    const contenido = await readFile(rutaDoc, "utf8");
    assert.ok(
      contenido.includes("Evidencias de funcionamiento"),
      "debe incluir la sección de evidencias de producción"
    );
    assert.ok(
      contenido.includes("/health"),
      "debe evidenciar el endpoint de salud en producción"
    );
    assert.ok(
      contenido.includes("/api/incidents"),
      "debe evidenciar el endpoint principal de incidencias"
    );
  });

  it("contiene el reparto de exposition grupal (Condicion 5)", async () => {
    const contenido = await readFile(rutaDoc, "utf8");
    assert.ok(
      contenido.includes("Reparto de exposición grupal"),
      "debe incluir la sección de reparto de exposición"
    );
    assert.ok(
      contenido.includes("Condición 5"),
      "debe referenciar la Condición 5 de autoría"
    );
    assert.ok(
      contenido.includes("cualquier módulo"),
      "debe garantizar que cada integrante responda sobre cualquier módulo"
    );
  });

  it("esta alineado con las Condiciones 1-5 y el Criterio 9", async () => {
    const contenido = await readFile(rutaDoc, "utf8");
    for (const condicion of ["Condición 1", "Condición 2", "Condición 3", "Condición 4", "Condición 5"]) {
      assert.ok(contenido.includes(condicion), `debe referenciar ${condicion}`);
    }
    assert.ok(
      contenido.includes("Criterio 9"),
      "debe referenciar el Criterio 9 de sustentación técnica"
    );
  });
});
