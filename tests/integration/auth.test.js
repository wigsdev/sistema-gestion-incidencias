import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import request from "supertest";
import { crearApp } from "../../src/app.js";
import { parseEnv } from "../../src/config/env.js";
import { asegurarAdminInicial } from "../../src/utils/seed.js";

describe("Autenticación, JWT y Seed Admin (T-05)", () => {
  let directorioTemporal;
  let app;
  let envPrueba;

  beforeEach(async () => {
    directorioTemporal = await mkdtemp(path.join(os.tmpdir(), "soporte-t05-"));
    envPrueba = parseEnv({
      NODE_ENV: "test",
      STORAGE_DIR: directorioTemporal,
      JWT_SECRET: "secreto_jwt_pruebas_muy_seguro_123",
      JWT_EXPIRES_IN: "1h",
      ADMIN_EMAIL: "admin@soporte.local",
      ADMIN_PASSWORD: "AdminPassword123!",
    });
    app = crearApp({ storageDir: directorioTemporal, env: envPrueba });
  });

  afterEach(async () => {
    await rm(directorioTemporal, { recursive: true, force: true });
  });

  it('registra un usuario con rol "usuario", ignora rol "admin" y no devuelve password', async () => {
    const res = await request(app).post("/api/auth/register").send({
      nombres: "Ana",
      apellidos: "Pérez",
      email: "Ana@Soporte.local",
      password: "Password123!",
      rol: "admin",
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.email, "ana@soporte.local");
    assert.equal(res.body.data.rol, "usuario");
    assert.equal("password" in res.body.data, false);
  });

  it("rechaza registro con correo duplicado (409 CONFLICT)", async () => {
    const datos = {
      nombres: "Ana",
      apellidos: "Pérez",
      email: "ana@soporte.local",
      password: "Password123!",
    };

    assert.equal(
      (await request(app).post("/api/auth/register").send(datos)).status,
      201,
    );

    const duplicado = await request(app).post("/api/auth/register").send(datos);
    assert.equal(duplicado.status, 409);
    assert.equal(duplicado.body.error.code, "CONFLICT");
  });

  it("inicia sesión con credenciales válidas y rechaza credenciales incorrectas", async () => {
    await request(app).post("/api/auth/register").send({
      nombres: "Luis",
      apellidos: "Gómez",
      email: "luis@soporte.local",
      password: "Password123!",
    });

    const fallo = await request(app).post("/api/auth/login").send({
      email: "luis@soporte.local",
      password: "ClaveIncorrecta",
    });
    assert.equal(fallo.status, 401);

    const ok = await request(app).post("/api/auth/login").send({
      email: "luis@soporte.local",
      password: "Password123!",
    });
    assert.equal(ok.status, 200);
    assert.ok(ok.body.data.token);
    assert.equal("password" in ok.body.data.usuario, false);
  });

  it("bloquea rutas protegidas sin token o con token inválido y permite con JWT válido", async () => {
    assert.equal((await request(app).get("/api/auth/me")).status, 401);

    const invalido = await request(app)
      .get("/api/auth/me")
      .set("Authorization", "Bearer token_falso");
    assert.equal(invalido.status, 401);

    await request(app).post("/api/auth/register").send({
      nombres: "Sofía",
      apellidos: "Ruiz",
      email: "sofia@soporte.local",
      password: "Password123!",
    });

    const login = await request(app).post("/api/auth/login").send({
      email: "sofia@soporte.local",
      password: "Password123!",
    });

    const me = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${login.body.data.token}`);
    assert.equal(me.status, 200);
    assert.equal(me.body.data.email, "sofia@soporte.local");
  });

  it("bloquea cuenta desactivada tanto en login como con JWT previamente emitido", async () => {
    const reg = await request(app).post("/api/auth/register").send({
      nombres: "Mario",
      apellidos: "Díaz",
      email: "mario@soporte.local",
      password: "Password123!",
    });

    const login = await request(app).post("/api/auth/login").send({
      email: "mario@soporte.local",
      password: "Password123!",
    });

    // Desactivamos la cuenta en el repositorio
    await app.locals.repositorios.usuarios.actualizar(reg.body.data.id, {
      activo: false,
    });

    const meConTokenViejo = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${login.body.data.token}`);
    assert.equal(meConTokenViejo.status, 401);

    const loginBloqueado = await request(app).post("/api/auth/login").send({
      email: "mario@soporte.local",
      password: "Password123!",
    });
    assert.equal(loginBloqueado.status, 403);
  });

  it("crea el primer admin de forma idempotente con asegurarAdminInicial", async () => {
    const primero = await asegurarAdminInicial(
      app.locals.repositorios.usuarios,
      envPrueba,
    );
    const segundo = await asegurarAdminInicial(
      app.locals.repositorios.usuarios,
      envPrueba,
    );

    assert.equal(primero.rol, "admin");
    assert.equal(segundo, null);
    assert.equal(
      (await app.locals.repositorios.usuarios.listarTodos()).length,
      1,
    );
  });
});
