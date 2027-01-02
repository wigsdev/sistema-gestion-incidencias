import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import request from "supertest";
import { crearApp } from "../../src/app.js";

describe("Seguridad HTTP Base (T-04)", () => {
  let directorioTemporal;

  beforeEach(async () => {
    directorioTemporal = await mkdtemp(path.join(os.tmpdir(), "soporte-t04-"));
  });

  afterEach(async () => {
    await rm(directorioTemporal, { recursive: true, force: true });
  });

  it("aplica cabeceras de Helmet (oculta X-Powered-By) y CORS", async () => {
    const app = crearApp({ storageDir: directorioTemporal });
    const res = await request(app).get("/health");

    assert.equal(res.status, 200);
    assert.equal(res.headers["x-powered-by"], undefined);
    assert.equal(res.headers["x-content-type-options"], "nosniff");
    assert.equal(res.headers["access-control-allow-origin"], "*");
  });

  it("responde 429 TOO_MANY_REQUESTS cuando se supera el límite configurado", async () => {
    const app = crearApp({
      storageDir: directorioTemporal,
      activarRateLimit: true,
      rateLimitMax: 2,
    });

    assert.equal((await request(app).get("/health")).status, 200);
    assert.equal((await request(app).get("/health")).status, 200);

    const bloqueada = await request(app).get("/health");
    assert.equal(bloqueada.status, 429);
    assert.equal(bloqueada.body.success, false);
    assert.equal(bloqueada.body.error.code, "TOO_MANY_REQUESTS");
  });
});
