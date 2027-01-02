# Sustentación Grupal y Evidencias — Expo 01 Ene 2027

**T-16 — Preparación de Sustentación Grupal y Evidencias**  
**Sistema de Gestión de Incidencias y Soporte Técnico**  
API REST con Node.js 24, Express 5, ESM, Archivos JSON, Zod 4 y JWT  
**Rol sugerido:** Arquitecto Backend Senior / DevOps  
**Desbloqueado por:** T-15 · **Desbloquea:** Ninguno (cierre para Expo 01 Ene 2027)

---

## 1. Objetivo y alcance

Este documento es el entregable **10** (Evidencia de funcionamiento de los principales endpoints en producción) y el **11** (Presentación y sustentación técnica) definidos en [docs/proyecto.md](../proyecto.md#8-entregables-obligatorios).

Su propósito es dejar listo al equipo para la **sustentación grupal del 1 de enero de 2027** con tres artefactos concretos:

1. **Guion de demostración en vivo**: flujo completo ejecutable con Postman/Bruno y `pnpm test`.
2. **Evidencias de producción**: capturas y registros reales de los principales endpoints contra la URL desplegada.
3. **Reparto de exposición grupal**: cada integrante del equipo debe poder responder sobre cualquier módulo (Condición 5).

Está alineado con las **Condiciones 1–5** de [docs/proyecto.md](../proyecto.md#10-condiciones-de-entrega-y-sustentacion) y con el **Criterio 9. Sustentación técnica (2.0 pts)** de la rúbrica.

---

## 2. Requisitos y criterios de aceptación

| # | Criterio de aceptación (T-16) | Estado |
|---|-------------------------------|--------|
| A1 | Guion de demostración en vivo (flujo completo con Postman/Bruno + `pnpm test`). | [ ] |
| A2 | Evidencias de funcionamiento de los principales endpoints en producción. | [ ] |
| A3 | Reparto de exposición grupal asegurando que cada integrante pueda responder sobre cualquier módulo (Condición 5). | [ ] |

**Condiciones de entrega verificadas en sustentación (Condiciones 1–5):**

- **Condición 1 (Funcionamiento real):** los endpoints modifican los archivos JSON (`storage/*.json`) y conservan los cambios tras reiniciar el servidor. No hay respuestas estáticas simuladas.
- **Condición 2 (Seguridad comprobable):** sin token → `401`; usuario normal no consulta incidencias ajenas → `403`; técnico no se asigna permisos de administrador → `403`; usuario no modifica su propio rol; sin contraseñas ni hashes en respuestas; token inválido/expirado → `401`.
- **Condición 3 (Pruebas reales):** se ejecuta `pnpm test` durante la sustentación y se demuestra que pasa al 100%.
- **Condición 4 (Despliegue):** el docente realiza peticiones a la API desplegada mediante Postman/Bruno. No basta con capturas de pantalla.
- **Condición 5 (Autoría):** cada integrante explica las partes principales del código; en proyectos grupales el docente puede formular preguntas individuales sobre cualquier módulo.

**Rúbrica — Criterio 9 (0–2 pts):** se espera que el equipo explique la arquitectura, justifique decisiones técnicas, demuestre los endpoints y responda preguntas técnicas con soltura.

---

## 3. Guion de demostración en vivo

El guion se ejecuta en **dos partes**: (A) prueba automatizada local con `pnpm test`, y (B) flujo completo manual contra la API desplegada con Postman/Bruno. Toda la demostración usa credenciales de prueba aisladas y la colección Postman/Bruno del repositorio (`postman/`).

> **Importante:** Nunca se muestran ni se ingresan secretos reales (`JWT_SECRET`, contraseñas de producción). Se usa `.env.example` para desarrollo y las variables configuradas en Railway para producción.

### Parte A — Ejecución de pruebas automatizadas (`pnpm test`)

Condición 3. Este paso se muestra primero para probar que el código está probado antes de tocar la API desplegada.

| Paso | Acción | Resultado esperado |
|------|--------|-------------------|
| A1 | Abrir la terminal en la raíz del repositorio. | — |
| A2 | Ejecutar `pnpm test` (equivale a `NODE_ENV=test node --test "tests/**/*.test.js"`). | Todas las suites pasan: `# tests N`, `# pass N`, `# fail 0`. |
| A3 | Mostrar el output de `pnpm test` en pantalla compartida. | 100% verde, sin depender de servidor desplegado ni de `storage/` de desarrollo. |

**Qué decir:** *"Las pruebas usan `node:test`, `assert` y Supertest con `fs.mkdtemp`, por lo que cada suite opera en un directorio temporal aislado. No tocan `storage/` de desarrollo ni requieren que la API esté desplegada. Cubre los 10 escenarios obligatorios de RF-11 y la Condición 2 de seguridad."*

### Parte B — Flujo completo con Postman/Bruno contra la producción

Condición 4. Se ejecuta contra la URL pública desplegada (Railway). Se recomienda preparar la colección con variables de entorno:

- `baseUrl`: `https://<servicio>.up.railway.app` (producción) o `http://localhost:3000` (local)
- `token`: se rellena tras el login (Bearer JWT)
- `usuarioId`, `categoriaId`, `incidenciaId`, `tecnicoId`: se rellenan a medida que se crean recursos

#### Escenario 1 — Autenticación (público)

| Paso | Método | Endpoint | Body | Resultado esperado |
|------|--------|----------|------|-------------------|
| B1.1 | `POST` | `/api/auth/register` | `{ "nombres": "Ana", "apellidos": "Pérez", "email": "ana@demo.local", "password": "DemoPass123!" }` | `201`, usuario creado con `rol: "usuario"`, sin campo `password`. |
| B1.2 | `POST` | `/api/auth/register` (mismo email) | idéntico a B1.1 | `409` correo duplicado. |
| B1.3 | `POST` | `/api/auth/login` | `{ "email": "ana@demo.local", "password": "DemoPass123!" }` | `200`, JWT con expiración + usuario sanitizado. Guardar `token`. |
| B1.4 | `POST` | `/api/auth/login` (contraseña errónea) | `{ "email": "ana@demo.local", "password": "mal" }` | `401` credenciales inválidas. |
| B1.5 | `GET` | `/api/incidents` (sin token) | — | `401` no autenticado. |

> **Condición 2:** verificar que no se devuelve `password` ni hash en ninguna respuesta.

#### Escenario 2 — Catálogo de categorías (autenticado)

| Paso | Método | Endpoint | Body / Query | Resultado esperado |
|------|--------|----------|--------------|-------------------|
| B2.1 | `GET` | `/api/categories` | — | `200`, lista de categorías (Hardware, Software, Redes, SO, Seguridad, Otros). Guardar `categoriaId`. |
| B2.2 | `POST` | `/api/categories` (admin) | `{ "nombre": "Impresoras", "descripcion": "..." }` | `201` si el token es de admin; `403` si es usuario/tecnico. |
| B2.3 | `GET` | `/api/categories/:id` | — | `200` detalle de la categoría. |

#### Escenario 3 — Incidencias: CRUD y visibilidad por rol

| Paso | Método | Endpoint | Body / Query | Resultado esperado |
|------|--------|----------|--------------|-------------------|
| B3.1 | `POST` | `/api/incidents` | `{ "titulo": "Sin internet", "descripcion": "No hay conectividad", "categoriaId": "<categoriaId>" }` | `201`, incidencia en estado `abierta`, `usuarioId` = quien autenticó. Guardar `incidenciaId`. |
| B3.2 | `GET` | `/api/incidents` | — | `200`, solo incidencias propias (usuario) o asignadas (tecnico) o todas (admin). Paginación `page`, `limit`, `total`, `totalPages`. |
| B3.3 | `GET` | `/api/incidents?estado=abierta&prioridad=alta&page=1&limit=10` | query | `200`, filtrado y paginado. |
| B3.4 | `GET` | `/api/incidents/:id` | — | `200` propia; `403` si intenta ver ajena (usuario/tecnico no asignado). |
| B3.5 | `PATCH` | `/api/incidents/:id` | `{ "titulo": "Sin conexión WiFi" }` | `200` propia si está `abierta`; `409` si está `cerrada`. |
| B3.6 | `POST` | `/api/incidents/:id/comments` | `{ "comentario": "Revisando cableado" }` | `201` comentario registrado. |

#### Escenario 4 — Asignación de técnicos y máquina de estados (admin)

| Paso | Método | Endpoint | Body | Resultado esperado |
|------|--------|----------|------|-------------------|
| B4.1 | `PATCH` | `/api/incidents/:id/assign` (admin) | `{ "tecnicoId": "<tecnicoId>" }` | `200`, técnica asignada; historial automático `asignacion_tecnico`. |
| B4.2 | `PATCH` | `/api/incidents/:id/status` (tecnico asignado) | `{ "estado": "en_progreso" }` | `200`, estado cambia; historial `cambio_estado`. |
| B4.3 | `PATCH` | `/api/incidents/:id/status` | `{ "estado": "resuelta" }` | `200`, `resolvedAt` se registra automáticamente. |
| B4.4 | `PATCH` | `/api/incidents/:id` | `{ "titulo": "..." }` sobre `cerrada` | `409` incidencia cerrada no se modifica. |

#### Escenario 5 — Historial automático

| Paso | Método | Endpoint | Resultado esperado |
|------|--------|----------|-------------------|
| B5.1 | `GET` | `/api/incidents/:id/history` | `200`, historial cronológico con `accion`, `comentario`, `usuarioId`, `createdAt`. |
| B5.2 | `GET` | `/api/incidents/:ajeno/history` (usuario normal) | `403` no se consulta historial ajeno. |

#### Escenario 6 — Estadísticas (solo admin)

| Paso | Método | Endpoint | Resultado esperado |
|------|--------|----------|-------------------|
| B6.1 | `GET` | `/api/statistics` (admin) | `200`, total, por estado, por prioridad, por categoría, asignadas por técnico, total resueltas. |
| B6.2 | `GET` | `/api/statistics` (usuario/tecnico) | `403` acceso denegado. |

#### Escenario 7 — Health y documentación

| Paso | Método | Endpoint | Resultado esperado |
|------|--------|----------|-------------------|
| B7.1 | `GET` | `/health` | `200`, `{ status: "ok", uptime, timestamp }`. |
| B7.2 | `GET` | `/api/docs` | `200`, Swagger UI con todos los endpoints, esquemas, autenticación Bearer JWT y códigos de error. |

---

## 4. Evidencias de funcionamiento de los principales endpoints en producción

Condición 4. Para cada endpoint principal se captura **una evidencia real** (captura de pantalla de Postman/Bruno o exportación de la colección con respuestas) contra la URL desplegada. A continuación se detalla la matriz de evidencia a recolectar antes de la expo.

| Módulo | Endpoint | Método | Acceso | Evidencia a capturar | Archivo sugerido |
|--------|----------|--------|--------|---------------------|------------------|
| Salud | `/health` | `GET` | Público | Respuesta `200` con `status: "ok"`, `uptime` y `timestamp`. | `evidencias/produccion/health.png` |
| Docs | `/api/docs` | `GET` | Público | Swagger UI cargado listando todos los endpoints. | `evidencias/produccion/swagger.png` |
| Auth | `/api/auth/register` | `POST` | Público | `201` usuario creado; `409` correo duplicado. | `evidencias/produccion/auth-register.png` |
| Auth | `/api/auth/login` | `POST` | Público | `200` JWT devuelto (token ofuscado en la captura). | `evidencias/produccion/auth-login.png` |
| Usuarios | `/api/users` | `GET` | Admin | Lista de usuarios sanitizados (sin `password`). | `evidencias/produccion/users.png` |
| Categorías | `/api/categories` | `GET` | Autenticado | Listado de categorías activas. | `evidencias/produccion/categories.png` |
| Incidencias | `/api/incidents` | `GET` | Según rol | Listado filtrado por rol con paginación. | `evidencias/produccion/incidents-list.png` |
| Incidencias | `/api/incidents` | `POST` | Autenticado | `201` incidencia creada. | `evidencias/produccion/incidents-create.png` |
| Incidencias | `/api/incidents/:id` | `GET`/`PATCH` | Según rol | Detalle y edición propia; `403` ajena. | `evidencias/produccion/incidents-detail.png` |
| Asignación | `/api/incidents/:id/assign` | `PATCH` | Admin | Técnico asignado. | `evidencias/produccion/assign.png` |
| Estado | `/api/incidents/:id/status` | `PATCH` | Según rol | Cambio a `resuelta` con `resolvedAt`. | `evidencias/produccion/status.png` |
| Historial | `/api/incidents/:id/history` | `GET` | Según rol | Historial cronológico. | `evidencias/produccion/history.png` |
| Comentarios | `/api/incidents/:id/comments` | `POST` | Según rol | Comentario registrado. | `evidencias/produccion/comments.png` |
| Estadísticas | `/api/statistics` | `GET` | Admin | Métricas agregadas. | `evidencias/produccion/statistics.png` |
| Seguridad | `/api/incidents` sin token | `GET` | Público | `401` no autenticado. | `evidencias/produccion/seguridad-401.png` |
| Seguridad | historial ajeno | `GET` | Usuario | `403` acceso denegado. | `evidencias/produccion/seguridad-403.png` |

**Cómo entregar las evidencias:**
1. Ejecutar cada petición con Postman/Bruno contra la URL de producción.
2. Capturar pantalla mostrando: URL, método, headers (Authorization: Bearer `<token ofuscado>`), body y código de estado + cuerpo de respuesta.
3. Guardar las capturas en `evidencias/produccion/` (carpeta no versionada con datos sensibles; incluir solo en el dossier de sustentación, no en el commit si contiene tokens reales).
4. Alternativa: exportar la colección de Postman con los ejemplos reales y adjuntarla al repositorio de evidencias.

> **Nota de despliegue:** la API debe estar desplegada en Railway con `STORAGE_DIR=/data/storage` (volumen persistente) y healthcheck en `/health`, tal como se valida en T-15. Los datos creados deben sobrevivir a un redeploy (Condición 1).

---

## 5. Reparto de exposición grupal (Condición 5)

El equipo tiene **3 a 4 integrantes** (según [docs/backlog.md](../backlog.md)). El reparto garantiza que **cada integrante pueda responder sobre cualquier módulo**, no solo sobre el que implementó. Para ello se usa una matriz de cobertura cruzada.

### 5.1 Módulos a defender

| Módulo | Endpoints principales | Archivos clave |
|--------|----------------------|----------------|
| Autenticación y seguridad | `/api/auth/register`, `/api/auth/login`, JWT, `scrypt` | `src/utils/password.js`, `src/utils/jwt.js`, `src/middlewares/auth.middleware.js`, `src/middlewares/role.middleware.js` |
| Usuarios | `/api/users`, `/api/users/:id`, `/api/users/:id/status` | `src/services/users.service.js`, `src/controllers/users.controller.js`, `src/routes/users.routes.js` |
| Categorías | `/api/categories` | `src/services/categories.service.js`, `src/controllers/categories.controller.js`, `src/routes/categories.routes.js` |
| Incidencias (CRUD) | `/api/incidents`, `/api/incidents/:id` | `src/services/incidents.service.js`, `src/controllers/incidents.controller.js`, `src/routes/incidents.routes.js` |
| Asignación y estados | `/api/incidents/:id/assign`, `/api/incidents/:id/status` | máquina de estados en `src/services/incidents.service.js` |
| Historial y comentarios | `/api/incidents/:id/history`, `/api/incidents/:id/comments` | `src/services/history.service.js`, `src/routes/incidents.routes.js` |
| Estadísticas | `/api/statistics` | `src/services/statistics.service.js` |
| Persistencia JSON | `storage/*.json`, escritura atómica, cola por archivo | `src/utils/json-store.js`, `src/repositories/*.repository.js` |
| Validación y errores | Zod 4, `AppError`, `400/401/403/404/409/422/500` | `src/utils/app-error.js`, `src/middlewares/validate.middleware.js`, `src/middlewares/error.middleware.js` |
| Pruebas | `pnpm test`, `node:test`, Supertest | `tests/` |

### 5.2 Matriz de cobertura por integrante

| Integrante | Módulo principal (implementó) | Módulos secundarios (debe saber responder) |
|------------|------------------------------|-------------------------------------------|
| Integrante 1 | Autenticación y seguridad | Persistencia JSON, Incidencias CRUD |
| Integrante 2 | Incidencias (CRUD + asignación + estados) | Usuarios, Historial |
| Integrante 3 | Usuarios, Categorías, Historial | Estadísticas, Autenticación |
| Integrante 4 (si aplica) | Estadísticas, Pruebas, Despliegue | Categorías, Incidencias, Documentación |

**Regla de cobertura cruzada:** antes de la expo, cada integrante repasa los archivos clave de **todos** los módulos (no solo el suyo) y ensaya responder al menos una pregunta técnica por módulo. Así se cumple la Condición 5: el docente podrá formular preguntas individuales sobre cualquier módulo a cualquier integrante.

### 5.3 Guion de participación por integrante (orden sugerido)

| Tiempo | Integrante | Contenido |
|--------|-----------|-----------|
| 0:00–0:05 | Integrante 1 | Arquitectura general, capas (`routes → controllers → services → repositories`), persistencia JSON concurrente. |
| 0:05–0:10 | Integrante 2 | Autenticación (registro, login, JWT, scrypt), matriz RBAC, Condición 2. |
| 0:10–0:15 | Integrante 3 | Incidencias: CRUD, asignación de técnicos, máquina de estados, `resolvedAt`. |
| 0:15–0:20 | Integrante 4 (o 1/2/3) | Historial, comentarios, estadísticas, despliegue en Railway, `/health`, `/api/docs`. |
| 0:20–0:25 | Todo el equipo | Ejecución de `pnpm test` y demostración en vivo con Postman/Bruno contra producción. |
| 0:25–0:30 | Todo el equipo | Preguntas y respuestas técnicas (defensa por módulo, Criterio 9). |

---

## 6. Defensa técnica por módulo (Criterio 9)

Preguntas técnicas probables y respuesta base que cada integrante debe dominar.

| Pregunta | Respuesta base |
|----------|----------------|
| **¿Por qué arquitectura usaron?** | Capas estrictas: `routes` → `controllers` → `services` → `repositories`. Los controladores nunca tocan archivos JSON; toda la persistencia pasa por `jsonStore` con escritura atómica y cola por archivo (`RF-08`). |
| **¿Cómo persisten sin base de datos?** | Archivos JSON en `storage/` con `node:fs/promises`, auto-inicialización (`[]`), escritura atómica (`.tmp` + `rename` dentro del mismo directorio) y cola de promesas por archivo para escrituras concurrentes (`RF-08.01–10`). |
| **¿Cómo manejan la autenticación?** | Registro solo con rol `usuario`; login verifica hash `scrypt` (sal aleatoria 16 bytes, `timingSafeEqual`) y emite JWT con `{ sub, rol }` y expiración. Middleware valida JWT y reconfirma `activo: true` en cada petición (`RF-02`, `RF-10`). |
| **¿Cómo controlan el acceso?** | Matriz RBAC + ownership: `admin` ve todo, `tecnico` solo asignadas, `usuario` solo propias; `403` para recurso ajeno; sin token `401`; sin contraseñas/hashes en respuestas (Condición 2). |
| **¿Cómo validan los datos?** | Zod 4 para `body`, `params` y `query`; resultado en `req.validated` (Express 5, sin reasignar `req.query`); `AppError` y middleware centralizado de errores con códigos consistentes (`RF-09`). |
| **¿Cómo prueban?** | `node:test`, `assert` y Supertest; cada suite usa `fs.mkdtemp` aislado; `pnpm test` pasa al 100% sin servidor desplegado (Condición 3, `RF-11`). |
| **¿Cómo despliegan?** | Railway con detección nativa de Node 24 + `pnpm`, volumen persistente en `/data` (`STORAGE_DIR=/data/storage`), healthcheck `/health`, datos sobreviven a redeploy (Condición 1 y 4, `RF-12`). |

---

## 7. Checklist de sustentación (antes del 01 Ene 2027)

- [ ] `pnpm test` pasa al 100% (Condición 3).
- [ ] API desplegada en Railway con volumen persistente y `/health` respondiendo (Condiciones 1 y 4).
- [ ] Colección Postman/Bruno lista con variables `baseUrl` y `token` (Entregable 7).
- [ ] Evidencias de producción capturadas para los 15 endpoints de la matriz (Entregable 10).
- [ ] Swagger UI accesible en `/api/docs` (Entregable 6).
- [ ] `README.md` completo con instalación, variables de entorno, scripts y endpoints (Entregable 5).
- [ ] Cada integrante revisó todos los módulos y puede responder sobre cualquiera (Condición 5).
- [ ] Guion de demostración ensayado (Partes A y B).
- [ ] No se exponen secretos (`JWT_SECRET`, contraseñas, tokens reales) en capturas ni commits.

---

## 8. Referencias

- [docs/proyecto.md](../proyecto.md) — Enunciado, requerimientos, entregables, condiciones y rúbrica.
- [docs/arquitectura.md](../arquitectura.md) — Arquitectura, matriz RBAC, máquina de estados, contratos HTTP.
- [docs/backlog.md](../backlog.md) — Catálogo de tareas T-01 a T-16 y cronograma.
- [docs/guia-desarrollo.md](../guia-desarrollo.md) — Convenciones de código, pruebas progresivas y aislamiento.
- [docs/workflow.md](../workflow.md) — Reglas de ramas, commits y Definition of Done.
- [README.md](../README.md) — Inicio rápido, scripts, variables de entorno y despliegue.

---

*Documento preparado para la sustentación grupal del 1 de enero de 2027 (Expo 01 Ene 2027). Equipo de 3 a 4 integrantes, asignación rotativa de tareas.*
