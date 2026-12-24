import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import express from "express";
import request from "supertest";
import { z } from "zod";
import { crearApp } from "../../src/app.js";
import { manejarErrores } from "../../src/middlewares/error.middleware.js";
import { validar } from "../../src/middlewares/validate.middleware.js";

describe("Core Express 5, Health y Errores (T-03)", () => {
  let directorioTemporal;
  let app;

  beforeEach(async () => {
    directorioTemporal = await mkdtemp(path.join(os.tmpdir(), "soporte-t03-"));
    app = crearApp({ storageDir: directorioTemporal });
  });

  afterEach(async () => {
    await rm(directorioTemporal, { recursive: true, force: true });
  });

  it("responde 200 en GET /health con estado y timestamp", async () => {
    const res = await request(app).get("/health");

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.status, "ok");
    assert.equal(typeof res.body.data.uptime, "number");
    assert.ok(res.body.data.timestamp);
  });

  it("responde 404 JSON consistente para rutas inexistentes", async () => {
    const res = await request(app).get("/api/ruta-que-no-existe");

    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error.code, "NOT_FOUND");
  });

  it("responde 400 cuando el body contiene JSON malformado", async () => {
    const res = await request(app)
      .post("/health")
      .set("Content-Type", "application/json")
      .send('{ "malformado": ');

    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error.code, "BAD_REQUEST");
  });

  it("valida query y body con Zod 4 guardando en req.validated y responde 422 si falla", async () => {
    const appPrueba = express();
    appPrueba.use(express.json());
    appPrueba.post(
      "/eco",
      validar({
        query: z.object({ page: z.coerce.number().int().min(1).default(1) }),
        body: z.object({ nombre: z.string().min(2) }),
      }),
      (req, res) =>
        res.status(200).json({ success: true, data: req.validated }),
    );
    appPrueba.use(manejarErrores);

    const ok = await request(appPrueba)
      .post("/eco?page=2")
      .send({ nombre: "Ana" });
    assert.equal(ok.status, 200);
    assert.equal(ok.body.data.query.page, 2);
    assert.equal(ok.body.data.body.nombre, "Ana");

    const fail = await request(appPrueba).post("/eco").send({ nombre: "A" });
    assert.equal(fail.status, 422);
    assert.equal(fail.body.success, false);
    assert.equal(fail.body.error.code, "VALIDATION_ERROR");
  });
});
