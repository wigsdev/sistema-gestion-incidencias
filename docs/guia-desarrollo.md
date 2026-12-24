# Guía de Desarrollo para el Equipo

Manual operativo breve para que los **3 a 4 integrantes** trabajen en paralelo con el mismo estándar de código, contratos internos y pruebas progresivas.

> **Referencias obligatorias:** [docs/proyecto.md](proyecto.md) · [docs/arquitectura.md](arquitectura.md) · [docs/workflow.md](workflow.md) · [docs/backlog.md](backlog.md)

---

## 1. Flujo diario para tomar una tarea

1. Ve al tablero/Issues de GitHub y elige una tarea `status: backlog` cuyas **dependencias estén cerradas**.
2. Asígnate la issue, cambia su estado a `status: in-progress` y actualiza tu rama local:
   ```bash
   git checkout main
   git pull origin main
   git checkout -b feat/T-XX-descripcion-corta
   ```
3. Implementa el módulo **junto con sus pruebas progresivas** y valida todo con:
   ```bash
   pnpm test
   ```
4. Abre un Pull Request hacia `main` usando la plantilla (`.github/pull_request_template.md`) con `Closes #XX` para revisión del equipo y **Squash & Merge** *(no modifiques `"version"` en `package.json` ni `CHANGELOG.md` dentro de ramas paralelas; se consolidan por hito en `main`)*.

---

## 2. Convenciones de Código y Firmas entre Capas

### Regla de Oro por Capa
- **`routes/`:** solo declara rutas y encadena middlewares (`authMiddleware`, `roleMiddleware`, `validate`, `controller`). Cero lógica de negocio.
- **`controllers/`:** solo lee `req.validated` y `req.user`, llama al `service` y construye la respuesta HTTP (`res.status(...).json(...)`).
- **`services/`:** concentra 100% de las reglas de negocio, permisos de propiedad (*ownership*), integridad referencial y disparo de historial automático. Lanza `AppError`.
- **`repositories/`:** único punto que habla con `jsonStore` (`storage/*.json`). Nunca importar `node:fs` fuera de `src/utils/json-store.js`.

### Inyección de `STORAGE_DIR` (sin singletons globales en repositorios)
Para garantizar que cada prueba use su propio directorio temporal `fs.mkdtemp` sin tocar `./storage`:
- `src/utils/json-store.js` exporta una fábrica `crearAlmacenJson(directorio)` (nunca lee `STORAGE_DIR` una sola vez al importar).
- La cola de escrituras por archivo **debe aislar rechazos previos** (`anterior.catch(() => {}).then(tarea)`) para no bloquearse tras un error, y el archivo `.tmp` debe crearse dentro del mismo `directorio` (evita `EXDEV` en Railway).
- `crearApp({ storageDir })` en `src/app.js` construye el almacén (`crearAlmacenJson`), repositorios (`crearRepositorios`), servicios y rutas con ese `storageDir`.
- En `NODE_ENV=test`, `src/config/env.js` provee un `JWT_SECRET` por defecto para que `pnpm test` funcione sin `.env`.

### Convención de Idioma y Nombres Estándar en Repositorios (`src/repositories/*.repository.js`)
- **Idioma del código:** nombres de funciones, variables internas y métodos de repositorios/servicios se escriben en **español claro** para facilitar la comprensión y sustentación del equipo. Se conservan en inglés únicamente las rutas HTTP (`/api/users`, `/api/incidents`, `/health`), nombres de archivos y campos exigidos por [docs/proyecto.md](proyecto.md) (`id`, `email`, `password`, `createdAt`, `updatedAt`, `resolvedAt`, `page`, `limit`).
- Todos los repositorios exponen la misma convención base:
  - `listarTodos()` → `Promise<Array>`
  - `buscarPorId(id)` → `Promise<Object | null>`
  - `crear(registro)` → `Promise<Object>`
  - `actualizar(id, cambios)` → `Promise<Object | null>`
  - `eliminar(id)` → `Promise<boolean>`
  - Consultas específicas por dominio: `buscarPorEmail(email)`, `buscarPorNombre(nombre)`, `buscarPorIncidenciaId(incidenciaId)`, etc.

### Validación con Zod 4 en Express 5 (`req.validated`)
En Express 5, `req.query` es un *getter* de solo lectura. **Nunca** hagas `req.query = parsed`. El middleware `validate` deposita los datos validados en `req.validated`:

```js
// En routes:
router.get('/', authMiddleware, validate({ query: listIncidentsQuerySchema }), incidentsController.list);

// En controller:
const { query, params, body } = req.validated;
```

### Clase `AppError` y Códigos Estándar
Lanza `AppError` desde `services/` o `middlewares/` con códigos consistentes:

| HTTP | `code` sugerido | Cuándo usarlo |
| --- | --- | --- |
| `400` | `BAD_REQUEST` | JSON malformado (`SyntaxError` de `express.json()`) o petición inválida |
| `401` | `UNAUTHORIZED` | Sin token, token inválido/expirado o cuenta desactivada |
| `403` | `FORBIDDEN` | Rol insuficiente o intento de acceder a recurso ajeno |
| `404` | `NOT_FOUND` | Recurso inexistente (usuario, categoría, incidencia, ruta) |
| `409` | `CONFLICT` | Email/categoría duplicada, incidencia cerrada o con historial |
| `422` | `VALIDATION_ERROR` | Errores de esquemas Zod 4 (mapeado automáticamente en `error.middleware.js`) |

### Sobre de Respuesta HTTP
- **Éxito:** `res.status(200).json({ success: true, data })` (o `201` al crear, `204` sin cuerpo al eliminar).
- **Éxito paginado:** `res.status(200).json({ success: true, data, pagination: { page, limit, total, totalPages } })`.
- **Error (centralizado en `error.middleware.js`):** `{ success: false, error: { code, message, details } }`.
- **Sanitización:** pasar siempre todo usuario saliente por `sanitizarUsuario(usuario)` para eliminar `password`.

---

## 3. Estrategia de Pruebas Progresivas (`node:test` + Supertest)

No dejamos las pruebas para el final del Sprint 2:

1. **En cada tarea (`T-02` a `T-12`):** el responsable agrega las pruebas de su propio módulo:
   - **Unitarias (`tests/unit/`):** `jsonStore` concurrente (`T-02`), `password`/`jwt` (`T-05`), `env` (`T-01`).
   - **De módulo (`tests/integration/`):** casos feliz + error principal de cada endpoint creado (`auth.test.js`, `users.test.js`, `categories.test.js`, `incidents.test.js`, `statistics.test.js`).
2. **En `T-13` (Consolidación QA):** se cubren los **flujos end-to-end entre módulos**, casos borde de seguridad (**Condición 2**) y se audita el cumplimiento 100% de los **10 casos mínimos de `RF-11`**.

### Plantilla de Aislamiento (obligatoria en toda suite)
Cada suite debe crear su propio directorio temporal con `fs.mkdtemp` y eliminarlo en `afterEach`/`after`:

```js
import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { crearApp } from '../src/app.js';

describe('Ejemplo de suite aislada', () => {
  let tmpDir;
  let app;

  beforeEach(async () => {
    tmpDir = await mkdtemp(path.join(os.tmpdir(), 'soporte-test-'));
    app = crearApp({ storageDir: tmpDir });
  });

  afterEach(async () => {
    await rm(tmpDir, { recursive: true, force: true });
  });

  it('responde 200 en GET /health', async () => {
    const res = await request(app).get('/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
  });
});
```

---

## 4. Coordinación para Evitar Conflictos de Merge

- **Único punto compartido en rutas:** `src/routes/index.js` (cada módulo agrega una sola línea `router.use(...)`).
- **Módulo `incidents` (`T-08`, `T-09`, `T-10`, `T-11`):** ejecuten `T-08` → `T-09` en secuencia; luego `T-10` (historial), `T-11` (filtros/paginación) y `T-12` (estadísticas) pueden avanzar en paralelo avisando si tocan `incidents.service.js`.
- **Nunca versionar `storage/*.json` de pruebas locales:** `jsonStore` los crea automáticamente al ejecutar el servidor.
