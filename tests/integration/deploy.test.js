import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import path from "node:path";
import { describe, it } from "node:test";

const RAILWAY_JSON = path.join(process.cwd(), "railway.json");
const PACKAGE_JSON = path.join(process.cwd(), "package.json");

describe("Despliegue en Railway con Volumen Persistente (T-15, RF-12)", () => {
  it("existe railway.json en la raíz del repositorio", async () => {
    await assert.doesNotReject(access(RAILWAY_JSON));
  });

  it("railway.json exige un Railway Volume montado en /data", async () => {
    const contenido = JSON.parse(await readFile(RAILWAY_JSON, "utf8"));
    assert.equal(
      contenido.deploy.requiredMountPath,
      "/data",
      "el despliegue debe exigir un volumen montado en /data (deploy.requiredMountPath)",
    );
    assert.ok(
      !("volumes" in contenido),
      "el esquema oficial de railway.json no admite una clave `volumes` de nivel superior",
    );
  });

  it("railway.json configura el healthcheck en /health", async () => {
    const contenido = JSON.parse(await readFile(RAILWAY_JSON, "utf8"));
    assert.equal(
      contenido.deploy.healthcheckPath,
      "/health",
      "el healthcheck debe apuntar a /health",
    );
  });

  it("railway.json usa pnpm como comando de arranque", async () => {
    const contenido = JSON.parse(await readFile(RAILWAY_JSON, "utf8"));
    assert.ok(
      typeof contenido.deploy.startCommand === "string" &&
        contenido.deploy.startCommand.includes("pnpm"),
      "el comando de arranque debe usar pnpm",
    );
  });

  it("package.json tiene la versión elevada a 1.0.0", async () => {
    const contenido = JSON.parse(await readFile(PACKAGE_JSON, "utf8"));
    assert.equal(contenido.version, "1.0.0", "la versión debe ser 1.0.0");
  });
});
