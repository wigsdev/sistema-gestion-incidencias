# Product Backlog — Sistema de Gestión de Incidencias

> **Fuente principal:** [docs/proyecto.md](proyecto.md)  
> **Gobernanza y DoD:** [docs/workflow.md](workflow.md)  
> **Decisiones técnicas:** [docs/arquitectura.md](arquitectura.md)  
> **Guía práctica del equipo:** [docs/guia-desarrollo.md](guia-desarrollo.md)

---

## 1. Información del Proyecto

| Campo | Valor |
| --- | --- |
| **Proyecto** | Sistema de gestión de incidencias y soporte técnico (API REST) |
| **Modalidad** | Proyecto grupal (**3 a 4 integrantes**, asignación rotativa según disponibilidad) |
| **Cronograma real** | **2 semanas:** 22 de diciembre de 2026 – 31 de diciembre de 2026 (**Exposición: 1 de enero de 2027**) |
| **Stack** | Node.js 24 · JavaScript ESM · Express 5 · Archivos JSON · Zod 4 · JWT · `node:crypto` (`scrypt`) · Helmet · CORS · Morgan · Rate Limit · OpenAPI/Swagger · `node:test` + `assert` + Supertest |
| **Gestor de paquetes** | `pnpm` exclusivamente (`pnpm install`, `pnpm dev`, `pnpm start`, `pnpm test`) |
| **Despliegue** | **Railway** (deploy automático desde `main`, Railway Volume montado en `/data` con `STORAGE_DIR=/data/storage` y healthcheck `/health`) |
| **Restricciones** | Solo backend, sin frontend, sin bases de datos, sin ORM, sin TypeScript |

---

## 2. Sistema de Etiquetas y Asignación en Equipo

Las tareas se publican en GitHub **sin persona asignada por defecto**. Cada integrante toma la siguiente tarea desbloqueada según su disponibilidad, se autoasigna en GitHub, mueve la tarjeta a *En progreso* y trabaja en su rama `feat/T-XX-...`.

| Categoría | Labels |
| --- | --- |
| **Sprint** | `sprint:1`, `sprint:2` |
| **Prioridad** | `priority: critical`, `priority: high`, `priority: medium` |
| **Tipo** | `type: structure`, `type: feature`, `type: security`, `type: test`, `type: docs`, `type: deploy` |
| **Estado** | `status: backlog`, `status: in-progress`, `status: in-review` |

---

## 3. Cronograma de 2 Sprints y Cobertura de Rúbrica

| Sprint | Fechas Reales | Enfoque Principal | Hito | Requisitos Cubiertos | Criterios de Rúbrica |
| --- | --- | --- | --- | --- | --- |
| **Sprint 1 (Semana 1)** | 22 Dic – 26 Dic 2026 | Base Node 24/`pnpm`, Persistencia JSON concurrente, Core Express 5 + Zod 4, Seguridad HTTP, Auth (`scrypt`/JWT), Usuarios, Categorías e Incidencias CRUD | API núcleo funcional con autenticación y CRUD | `RF-01`, `RF-02`, `RF-03`, `RF-04`, `RF-08`, `RF-09`, `RF-10`, `RF-12.07–09`, `RNF-01–11` | Criterios 1, 2, 3, 4, 5, 6 |
| **Sprint 2 (Semana 2)** | 27 Dic – 31 Dic 2026 | Asignación y máquina de estados, Historial automático, Filtros/Paginación, Estadísticas, Pruebas automatizadas, OpenAPI/Swagger, Colección HTTP, Despliegue persistente y Sustentación | Release `1.0.0` desplegada y lista para **Expo 01 Ene 2027** | `RF-04`, `RF-05`, `RF-06`, `RF-07`, `RF-11`, `RF-12`, `RNF-12–15` | Criterios 4, 6, 7, 8, 9 |

---

## 4. Catálogo Granular de Tareas

---

### SPRINT 1 — Cimientos, Seguridad, Auth y Módulos Base (22 Dic – 26 Dic 2026)

> **Paralelismo sugerido para equipo de 3–4 personas:** tras completar `T-01`, se pueden ejecutar en paralelo `T-02` y `T-03`; tras `T-05`, se pueden trabajar en paralelo `T-06` y `T-07`.

#### T-01 — Configuración del Proyecto, Entorno (`pnpm`, ESM) y Variables de Entorno
- **Prioridad:** `priority: critical` · **Tipo:** `type: structure` · **Rol:** DevOps & Release Manager · **Dependencias:** Ninguna · **Estimación:** 0.5 días
- **Requisitos:** `RF-10.04–06`, `RF-12.08–09`, `RNF-01–04`, `RNF-11`
- **Archivos:** `package.json`, `.env.example`, `src/config/env.js`
- **Criterios de Aceptación:**
  - [x] `package.json` configurado con `"type": "module"`, `"engines": { "node": ">=24.0.0" }`, versión inicial `0.1.0` y scripts `dev`, `start`, `test`.
  - [x] Dependencias base instaladas exclusivamente con `pnpm`.
  - [x] `.env.example` documenta `PORT`, `NODE_ENV`, `STORAGE_DIR`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CORS_ORIGIN`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NOMBRES`, `ADMIN_APELLIDOS`.
  - [x] `src/config/env.js` valida las variables de entorno con Zod 4 al iniciar.

#### T-02 — Motor de Persistencia JSON Concurrente y Repositorios Base
- **Prioridad:** `priority: critical` · **Tipo:** `type: structure` · **Rol:** Arquitecto Backend Senior · **Dependencias:** T-01 · **Estimación:** 1 día
- **Requisitos:** `RF-08.01–10`, `RNF-05`, `RNF-06`
- **Archivos:** `src/utils/json-store.js`, `src/utils/id.js`, `src/repositories/{users,categories,incidents,history}.repository.js`
- **Criterios de Aceptación:**
  - [ ] Usa módulos nativos `node:fs/promises`, `node:path`, `node:url`, `node:crypto`.
  - [ ] Crea automáticamente `STORAGE_DIR` y los archivos JSON (`users.json`, `categories.json`, `incidents.json`, `history.json`) con `[]` si no existen.
  - [ ] Serializa escrituras por archivo con cola de promesas (aislando rechazos previos con `.catch(() => {})` para evitar *deadlocks*) y escritura atómica (`.tmp` dentro del mismo `STORAGE_DIR` + `rename`).
  - [ ] Exporta fábricas inyectables en español (`crearAlmacenJson(directorio)` y `crearRepositorios(almacen)`) con CRUD asíncrono (`listarTodos`, `buscarPorId`, `crear`, `actualizar`, `eliminar`) sin exponer acceso directo a archivos a los controladores.
  - [ ] Incluye pruebas unitarias progresivas (`tests/unit/json-store.test.js`) validando auto-creación y escrituras concurrentes con `Promise.all` en directorio temporal.

#### T-03 — Core Express 5, `AppError`, Validación Zod 4 y Endpoint `/health`
- **Prioridad:** `priority: critical` · **Tipo:** `type: structure` · **Rol:** Arquitecto Backend Senior / Security Engineer · **Dependencias:** T-01 · **Estimación:** 1 día
- **Requisitos:** `RF-09.01–10`, `RF-12.07`, `RNF-02`, `RNF-08`, `RNF-09`, `RNF-10`
- **Archivos:** `src/utils/app-error.js`, `src/middlewares/{validate,not-found,error}.middleware.js`, `src/routes/index.js`, `src/app.js`, `src/server.js`
- **Criterios de Aceptación:**
  - [ ] `AppError` soporta `statusCode`, `code` y `details`.
  - [ ] `validate.middleware.js` valida `body`, `params` y `query` con Zod 4 guardando el resultado en `req.validated` (compatible con Express 5).
  - [ ] `not-found.middleware.js` responde `404` JSON consistente para rutas inexistentes.
  - [ ] `error.middleware.js` diferencia `SyntaxError` de `express.json()` (`400`), `ZodError` (`422`), `AppError` y errores inesperados (`500` sin filtrar información sensible).
  - [ ] `GET /health` responde `200` con estado del servicio, `uptime` (`node:os`/`process`) y timestamp; `crearApp({ storageDir })` en `app.js` separado de `server.js` con `express.json({ limit: '100kb' })`.
  - [ ] Incluye prueba base (`tests/integration/health.test.js`) validando `/health` (`200`) y ruta inexistente (`404` JSON).

#### T-04 — Seguridad HTTP Base (Helmet, CORS, Morgan, Rate Limiting)
- **Prioridad:** `priority: high` · **Tipo:** `type: security` · **Rol:** Security & Validation Engineer · **Dependencias:** T-03 · **Estimación:** 0.5 días
- **Requisitos:** `RF-10.01–03`, `RNF-10`
- **Archivos:** `src/middlewares/rate-limit.middleware.js`, `src/app.js`
- **Criterios de Aceptación:**
  - [ ] `app.set('trust proxy', 1)` configurado en `app.js` para operar correctamente detrás del proxy de Railway.
  - [ ] Helmet y CORS configurados en `app.js`.
  - [ ] Morgan activo (silenciado en `NODE_ENV=test`).
  - [ ] Rate limiter general y rate limiter estricto en `/api/auth/login` (configurable en entorno de pruebas).

#### T-05 — Autenticación (Registro, Login, `scrypt`, JWT) y Seed de Administrador
- **Prioridad:** `priority: critical` · **Tipo:** `type: security` · **Rol:** Security & Validation Engineer · **Dependencias:** T-02, T-03, T-04 · **Estimación:** 1 día
- **Requisitos:** `RF-01.01`, `RF-01.06`, `RF-01.07`, `RF-02.01–09`, `RF-10.07–10`, `RNF-07`
- **Archivos:** `src/utils/{password,jwt,sanitize,seed}.js`, `src/schemas/auth.schema.js`, `src/services/auth.service.js`, `src/controllers/auth.controller.js`, `src/routes/auth.routes.js`, `src/middlewares/{auth,role}.middleware.js`
- **Criterios de Aceptación:**
  - [ ] `POST /api/auth/register` registra usuarios con `rol: "usuario"`, impide correos duplicados (`409`) y nunca permite autoasignar `admin`.
  - [ ] `POST /api/auth/login` verifica hash `scrypt`, bloquea cuentas desactivadas (`401`/`403`) y devuelve JWT con expiración + usuario sanitizado (sin `password`).
  - [ ] `auth.middleware.js` verifica JWT y reconfirma que el usuario exista y esté `activo: true` en `users.json`.
  - [ ] `role.middleware.js` valida roles permitidos (`403` si no corresponde).
  - [ ] `seed.js` crea el primer `admin` de forma idempotente desde `.env`.
  - [ ] Incluye pruebas progresivas (`tests/integration/auth.test.js`) para registro, correo duplicado (`409`), login válido/inválido, ruta sin token (`401`) y cuenta desactivada.

#### T-06 — Módulo de Gestión de Usuarios (`RF-01`)
- **Prioridad:** `priority: high` · **Tipo:** `type: feature` · **Rol:** Backend Engineer (Dominio) · **Dependencias:** T-05 · **Estimación:** 0.5 días
- **Requisitos:** `RF-01.02–06`, `RF-02.06–09`, `RF-10.09–10`
- **Archivos:** `src/schemas/users.schema.js`, `src/services/users.service.js`, `src/controllers/users.controller.js`, `src/routes/users.routes.js`
- **Criterios de Aceptación:**
  - [ ] `GET /api/users` (solo `admin`) lista usuarios sanitizados.
  - [ ] `POST /api/users` (solo `admin`) permite dar de alta técnicos o administradores.
  - [ ] `GET /api/users/:id` y `PATCH /api/users/:id` respetan propiedad (`admin` cualquiera; `tecnico`/`usuario` solo el propio, sin permitir cambiar `rol` ni `activo`), validando unicidad de `email` (`409`) al actualizarlo.
  - [ ] `PATCH /api/users/:id/status` (solo `admin`) activa/desactiva cuentas impidiendo autodesactivarse.
  - [ ] Incluye pruebas progresivas (`tests/integration/users.test.js`) verificando permisos `admin` vs propietario y bloqueo de cambio de rol propio.

#### T-07 — Módulo de Gestión de Categorías (`RF-03`)
- **Prioridad:** `priority: high` · **Tipo:** `type: feature` · **Rol:** Backend Engineer (Dominio) · **Dependencias:** T-05 · **Estimación:** 0.5 días
- **Requisitos:** `RF-03.01–06`
- **Archivos:** `src/schemas/categories.schema.js`, `src/services/categories.service.js`, `src/controllers/categories.controller.js`, `src/routes/categories.routes.js`
- **Criterios de Aceptación:**
  - [ ] `GET /api/categories` y `GET /api/categories/:id` accesibles a usuarios autenticados.
  - [ ] `POST /api/categories`, `PATCH /api/categories/:id` y `DELETE /api/categories/:id` restringidos a `admin`.
  - [ ] Impide nombres duplicados (`409`, case-insensitive).
  - [ ] `DELETE /api/categories/:id` desactiva lógicamente (`activo: false`).
  - [ ] Incluye pruebas progresivas (`tests/integration/categories.test.js`) cubriendo CRUD `admin`, duplicados (`409`) y rechazo `403` a no administradores.

#### T-08 — Módulo de Incidencias: CRUD Base y Validaciones de Relaciones (`RF-04`)
- **Prioridad:** `priority: critical` · **Tipo:** `type: feature` · **Rol:** Backend Engineer (Dominio) · **Dependencias:** `T-05`, `T-07` (**Desbloquea:** `T-09`, `T-11`) · **Estimación:** 1 día
- **Requisitos:** `RF-04.01–05`, `RF-04.10`, `RF-04.12`
- **Archivos:** `src/schemas/incidents.schema.js`, `src/services/incidents.service.js`, `src/controllers/incidents.controller.js`, `src/routes/incidents.routes.js`
- **Criterios de Aceptación:**
  - [ ] `POST /api/incidents` crea incidencia en estado `abierta` verificando que `categoriaId` exista y esté activa; asigna `usuarioId` desde `req.user.id`.
  - [ ] `GET /api/incidents` y `GET /api/incidents/:id` aplican visibilidad por rol (`admin` todas, `tecnico` asignadas, `usuario` propias) excluyendo incidencias con `activo: false`.
  - [ ] `PATCH /api/incidents/:id` permite a `usuario` editar `titulo`/`descripcion` si está `abierta`, y a `admin` editar `titulo`/`descripcion`/`prioridad` si no está `cerrada` (`409` en cerradas, `403` a `tecnico`).
  - [ ] `DELETE /api/incidents/:id` (solo `admin`) impide borrado si tiene historial asociado (`409`) o desactiva lógicamente (`activo: false`, `204`).
  - [ ] Incluye pruebas progresivas (`tests/integration/incidents.test.js`) para alta, datos inválidos (`422`) y visibilidad por permisos.

---

### SPRINT 2 — Reglas de Negocio, Pruebas, Docs, Despliegue y Sustentación (27 Dic – 31 Dic 2026 · Expo 01 Ene 2027)

> **Paralelismo sugerido para equipo de 3–4 personas:** tras `T-09`, se pueden avanzar en paralelo `T-10`, `T-11` y `T-12`; luego en paralelo `T-13` y `T-14`, cerrando con `T-15` y `T-16` el 30–31 Dic para llegar con margen a la expo del 1 de enero.

#### T-09 — Asignación de Técnicos, Máquina de Estados y Fecha de Resolución (`RF-04`)
- **Prioridad:** `priority: critical` · **Tipo:** `type: feature` · **Rol:** Backend Engineer (Dominio) · **Dependencias:** `T-06`, `T-08` (**Desbloquea:** `T-10`, `T-12`) · **Estimación:** 0.5 días
- **Nota de coordinación:** ejecutar antes de `T-10` y coordinar con `T-11` porque comparten `incidents.service.js` e `incidents.schema.js`.
- **Requisitos:** `RF-04.06–09`, `RF-04.11`, `RF-04.12`, Reglas de negocio 1–8
- **Archivos:** `src/services/incidents.service.js`, `src/controllers/incidents.controller.js`, `src/routes/incidents.routes.js`, `src/schemas/incidents.schema.js`
- **Criterios de Aceptación:**
  - [ ] `PATCH /api/incidents/:id/assign` (solo `admin`) valida que el técnico exista, tenga `rol: "tecnico"` y `activo: true`.
  - [ ] `PATCH /api/incidents/:id/status` valida transiciones permitidas y permisos por rol.
  - [ ] Al pasar a `resuelta`, registra automáticamente `resolvedAt`.
  - [ ] Bloquea modificaciones sobre incidencias en estado `cerrada` (`409`).
  - [ ] Amplía `tests/integration/incidents.test.js` con asignación de técnico, cambio de estado y `resolvedAt`.

#### T-10 — Seguimiento, Comentarios e Historial Automático (`RF-05`)
- **Prioridad:** `priority: high` · **Tipo:** `type: feature` · **Rol:** Backend Engineer (Dominio) · **Dependencias:** T-09 · **Estimación:** 0.5 días
- **Requisitos:** `RF-05.01–06`
- **Archivos:** `src/schemas/history.schema.js`, `src/services/history.service.js`, `src/controllers/history.controller.js`, `src/routes/incidents.routes.js`
- **Criterios de Aceptación:**
  - [ ] `POST /api/incidents/:id/comments` registra comentarios validando permisos sobre la incidencia y rechazando incidencias cerradas.
  - [ ] `GET /api/incidents/:id/history` devuelve el historial cronológico impidiendo acceso a incidencias ajenas (`403`).
  - [ ] Asignaciones de técnicos y cambios de estado generan registros automáticos en `history.json` identificando al usuario actor.
  - [ ] Incluye pruebas progresivas (`tests/integration/history.test.js`) validando comentarios, auditoría automática y bloqueo `403` a historial ajeno.

#### T-11 — Búsqueda, Filtros, Ordenamiento y Paginación (`RF-06`)
- **Prioridad:** `priority: high` · **Tipo:** `type: feature` · **Rol:** Backend Engineer (Dominio) · **Dependencias:** T-08 · **Estimación:** 0.5 días
- **Requisitos:** `RF-06.01–08`
- **Archivos:** `src/schemas/incidents.schema.js`, `src/services/incidents.service.js`, `src/controllers/incidents.controller.js`
- **Criterios de Aceptación:**
  - [ ] `GET /api/incidents` soporta query params validados con Zod: `estado`, `prioridad`, `categoriaId`, `tecnicoId`, `search` (palabras en título), `sortBy` (`createdAt` | `prioridad` por peso `baja:1..critica:4`), `order` (`asc` | `desc`), `page`, `limit`.
  - [ ] Respuesta incluye `success`, `data` y `pagination: { page, limit, total, totalPages }`.
  - [ ] Mantiene siempre el filtro de visibilidad según rol.
  - [ ] Amplía `tests/integration/incidents.test.js` cubriendo filtros, búsqueda, ordenamiento y metadatos de paginación.

#### T-12 — Módulo de Estadísticas para Administradores (`RF-07`)
- **Prioridad:** `priority: high` · **Tipo:** `type: feature` · **Rol:** Backend Engineer (Dominio) · **Dependencias:** T-09 · **Estimación:** 0.5 días
- **Requisitos:** `RF-07.01–06`
- **Archivos:** `src/services/statistics.service.js`, `src/controllers/statistics.controller.js`, `src/routes/statistics.routes.js`
- **Criterios de Aceptación:**
  - [ ] `GET /api/statistics` restringido exclusivamente a `admin` (`403` para otros roles).
  - [ ] Retorna (excluyendo incidencias con `activo: false`): total de incidencias, cantidad por estado, por prioridad, por categoría, asignadas a cada técnico y total de resueltas.
  - [ ] Incluye pruebas progresivas (`tests/integration/statistics.test.js`) validando acceso solo `admin` (`403` a otros roles) y cálculos agregados.

#### T-13 — Consolidación QA, Pruebas E2E de Integración y Auditoría `RF-11` + Condición 2
- **Prioridad:** `priority: critical` · **Tipo:** `type: test` · **Rol:** QA Engineer · **Dependencias:** `T-10`, `T-11`, `T-12` (**Desbloquea:** `T-15`) · **Estimación:** 1 día
- **Requisitos:** `RF-11` (auditoría de los 10 casos mínimos + aislamiento), `RNF-12`, Condiciones 2 y 3
- **Archivos:** `tests/helpers/test-app.js`, `tests/integration/e2e-flow.test.js`, `tests/integration/security.test.js` (y cierre de brechas en `tests/unit/` y `tests/integration/`)
- **Criterios de Aceptación:**
  - [ ] Consolida las pruebas progresivas de `T-02`–`T-12` garantizando aislamiento total (`fs.mkdtemp`) y cero dependencias de orden entre suites.
  - [ ] Agrega pruebas **E2E de flujo completo** entre módulos (*registro → login → categoría → incidencia → asignación → cambio de estado → historial automático → estadísticas*).
  - [ ] Audita y cubre al 100% los **10 escenarios obligatorios de `RF-11`** y la **Condición 2 de seguridad** (sin token, token inválido/expirado, cuenta desactivada con JWT vigente, incidencias ajenas, intento de escalación de rol y ausencia de contraseñas/hashes en respuestas).
  - [ ] Ejecuta al 100% en verde mediante `pnpm test` sin requerir servidor desplegado.

#### T-14 — Documentación OpenAPI 3 / Swagger UI, Colección Postman/Bruno y `README.md` (`RF-12`)
- **Prioridad:** `priority: high` · **Tipo:** `type: docs` · **Rol:** DevOps & Release Manager · **Dependencias:** T-12 · **Estimación:** 1 día
- **Requisitos:** `RF-12.02–06`, `RF-12.12`, `RNF-13`
- **Archivos:** `docs/openapi.yaml`, `src/app.js` (`/api/docs`), `postman/sistema-gestion.postman_collection.json`, `README.md`
- **Criterios de Aceptación:**
  - [ ] Swagger UI servido en `/api/docs` documentando todos los endpoints, esquemas, autenticación Bearer JWT y códigos de error.
  - [ ] Colección Postman (o Bruno) exportada con ejemplos reales y variables (`baseUrl`, `token`).
  - [ ] `README.md` completo: descripción, requisitos, instalación con `pnpm`, variables de entorno, scripts, reglas de autorización, endpoints y enlace a Swagger.

> **Recomendación de riesgo (feriados 24–25 Dic):** al cerrar `T-05` (26 Dic), realizar un *smoke deploy* temprano en Railway para validar `/health`, `trust proxy` y el volumen `/data`, dejando `T-15` solo para la verificación final y el release `1.0.0`.

#### T-15 — Despliegue en Railway con Volumen Persistente y Release `1.0.0` (`RF-12`)
- **Prioridad:** `priority: critical` · **Tipo:** `type: deploy` · **Rol:** DevOps & Release Manager · **Dependencias:** T-13, T-14 · **Estimación:** 0.5 días
- **Requisitos:** `RF-12.01`, `RF-12.10–11`, `RNF-14`, `RNF-15`, Condiciones 1 y 4
- **Archivos:** `railway.json`, `README.md` (URL pública), `package.json` (`1.0.0`), `CHANGELOG.md`
- **Criterios de Aceptación:**
  - [ ] Repositorio público en GitHub limpio (sin `.env`, sin `.reference/`).
  - [ ] Servicio desplegado en **Railway** con detección nativa de Node.js 24 + `pnpm`, healthcheck en `/health` y **Railway Volume** montado en `/data` (`STORAGE_DIR=/data/storage`).
  - [ ] Verificado que los datos creados por API sobreviven a un reinicio/redeploy del servicio en Railway.
  - [ ] Versión elevada a `1.0.0` en `package.json` y `CHANGELOG.md`.

#### T-16 — Preparación de Sustentación Grupal y Evidencias (`Expo 01 Ene 2027`)
- **Prioridad:** `priority: high` · **Tipo:** `type: docs` · **Rol:** Arquitecto Backend Senior / DevOps · **Dependencias:** T-15 · **Estimación:** 0.5 días
- **Requisitos:** Entregables 10 y 11, Condiciones 1–5, Criterio 9 (2.0 pts)
- **Archivos:** `docs/sustentacion.md` (guion de demo en vivo, evidencias de endpoints y defensa técnica por módulo)
- **Criterios de Aceptación:**
  - [ ] Guion de demostración en vivo (flujo completo con Postman/Bruno + `pnpm test`).
  - [ ] Evidencias de funcionamiento de los principales endpoints en producción.
  - [ ] Reparto de exposición grupal asegurando que cada integrante pueda responder sobre cualquier módulo (Condición 5).
