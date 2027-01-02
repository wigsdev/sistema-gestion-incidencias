# Sistema de Gestión de Incidencias y Soporte Técnico

[![Node.js](https://img.shields.io/badge/Node.js-24+-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![Zod](https://img.shields.io/badge/Zod-4-3E67B1?logo=zod&logoColor=white)](https://zod.dev/)
[![pnpm](https://img.shields.io/badge/pnpm-12-F69220?logo=pnpm&logoColor=white)](https://pnpm.io/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

API REST modular para registrar, asignar y dar seguimiento a incidencias técnicas con autenticación JWT, control de acceso por roles (`admin`, `tecnico`, `usuario`) y persistencia concurrente mediante archivos JSON (sin frontend ni bases de datos).

---

## Características

- **Autenticación y seguridad:** hashing nativo con `node:crypto` (`scrypt`), JWT con expiración, validación de cuenta activa, Helmet, CORS y rate limiting.
- **Autorización RBAC + Ownership:** permisos diferenciados para `admin`, `tecnico` y `usuario` sobre usuarios, categorías, incidencias, historial y estadísticas.
- **Persistencia JSON concurrente:** repositorios desacoplados sobre `node:fs/promises` con cola de escrituras por archivo, escritura atómica y auto-inicialización.
- **Validación y errores centralizados:** esquemas Zod 4 para `body`, `params` y `query`, clase `AppError` y respuestas HTTP consistentes.
- **Consultas y métricas:** filtros combinados, búsqueda por título, ordenamiento, paginación y estadísticas agregadas para administradores.
- **Calidad y documentación:** pruebas automatizadas aisladas (`node:test` + Supertest) y documentación OpenAPI 3 / Swagger UI en `/api/docs`.

---

## Stack Tecnológico

| Capa | Tecnología |
| --- | --- |
| Runtime y lenguaje | Node.js 24 · JavaScript (ES Modules) |
| Framework HTTP | Express 5 |
| Validación | Zod 4 |
| Seguridad y Auth | `jsonwebtoken`, `node:crypto` (`scrypt`), Helmet, CORS, `express-rate-limit`, Morgan |
| Persistencia | Archivos JSON (`node:fs/promises`, `node:path`, `node:url`, `node:crypto`) |
| Pruebas y Docs | `node:test`, `node:assert/strict`, Supertest, OpenAPI 3 / Swagger UI |
| Gestor y Deploy | `pnpm` · Railway (con Railway Volume persistente) |

---

## Estructura del Proyecto

```text
sistema-gestion/
├── docs/              # Enunciado, arquitectura, workflow, backlog y OpenAPI
├── src/
│   ├── config/        # Carga y validación de variables de entorno (Zod 4)
│   ├── controllers/   # Manejo de solicitudes y respuestas HTTP
│   ├── middlewares/   # Auth, roles, validación, rate limit y errores
│   ├── repositories/  # Persistencia desacoplada sobre archivos JSON
│   ├── routes/        # Definición de endpoints REST
│   ├── schemas/       # Esquemas de validación Zod 4
│   ├── services/      # Reglas de negocio y máquina de estados
│   ├── utils/         # jsonStore, AppError, scrypt, JWT, seed y helpers
│   ├── app.js         # Instancia Express 5 (testeable sin abrir puerto)
│   └── server.js      # Arranque HTTP y seed inicial
├── storage/           # Archivos JSON de persistencia
└── tests/             # Pruebas integradas aisladas
```

---

## Inicio Rápido

### Requisitos

- **Node.js** `>= 24.0.0`
- **pnpm** `>= 10.x`

### Instalación y ejecución

```bash
pnpm install
cp .env.example .env
pnpm dev
```

### Scripts

| Comando | Descripción |
| --- | --- |
| `pnpm dev` | Inicia el servidor en modo desarrollo con recarga automática (`node --watch`). |
| `pnpm start` | Inicia el servidor en modo producción. |
| `pnpm test` | Ejecuta la suite de pruebas automatizadas con almacenamiento temporal aislado. |

---

## Variables de Entorno

Configura `.env` a partir de [.env.example](.env.example):

| Variable | Descripción | Ejemplo |
| --- | --- | --- |
| `NODE_ENV` | Entorno (`development`, `test`, `production`) | `development` |
| `PORT` | Puerto HTTP del servidor | `3000` |
| `STORAGE_DIR` | Ruta de persistencia JSON | `./storage` (`/data/storage` en Railway) |
| `JWT_SECRET` | Clave secreta para firmar tokens (mín. 16 caracteres) | *(secreto)* |
| `JWT_EXPIRES_IN` | Tiempo de expiración del JWT | `2h` |
| `CORS_ORIGIN` | Orígenes permitidos | `*` |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Credenciales del seed inicial del administrador | `admin@soporte.local` |

---

## Endpoints Principales

| Módulo | Rutas base | Acceso |
| --- | --- | --- |
| **Salud y Docs** | `GET /health`, `GET /api/docs` | Público |
| **Autenticación** | `POST /api/auth/register`, `POST /api/auth/login` | Público |
| **Usuarios** | `GET/POST /api/users`, `GET/PATCH /api/users/:id`, `PATCH /api/users/:id/status` | Admin / Propietario |
| **Categorías** | `GET /api/categories`, `GET /api/categories/:id`, `POST/PATCH/DELETE /api/categories` | Autenticado / Admin |
| **Incidencias** | `GET/POST /api/incidents`, `GET/PATCH/DELETE /api/incidents/:id`, `.../assign`, `.../status` | Según rol y propiedad |
| **Historial** | `GET /api/incidents/:id/history`, `POST /api/incidents/:id/comments` | Según rol y propiedad |
| **Estadísticas** | `GET /api/statistics` | Solo Admin |

---

## Despliegue (Railway)

El servicio está desplegado en **Railway** con detección nativa de Node.js 24 y `pnpm`, y persiste sus datos en un **Railway Volume** real.

### Configuración de despliegue (`railway.json`)

- **Runtime:** Node.js 24 + `pnpm` (detección nativa de Railway).
- **Comando de arranque:** `pnpm start`.
- **Healthcheck:** `GET /health`.
- **Volumen persistente:** `railway.json` declara `deploy.requiredMountPath: "/data"`, de modo que Railway exige un **Railway Volume** montado en `/data` (crearlo y adjuntarlo en el dashboard, p. ej. volumen `storage` → `/data`). Junto con la variable de entorno `STORAGE_DIR=/data/storage`, los archivos JSON (`users.json`, `categories.json`, `incidents.json`, `history.json`) se guardan en el volumen y sobreviven a reinicios y redeploys del servicio.

### Persistencia

Gracias al volumen montado en `/data` y a `STORAGE_DIR=/data/storage`, los datos creados por la API (usuarios, categorías, incidencias e historial) se conservan después de un reinicio o redeploy del servicio en Railway.

### URL pública

El servicio está disponible públicamente en Railway. Consulta la URL asignada en el dashboard de Railway y úsala para consumir los endpoints (`GET /health`, `GET /api/docs`, etc.).


---

## Documentación Interna

- [Enunciado, Requerimientos y Rúbrica](docs/proyecto.md)
- [Arquitectura Técnica y Matriz RBAC](docs/arquitectura.md)
- [Guía de Desarrollo para el Equipo](docs/guia-desarrollo.md)
- [Workflow y Gobernanza del Equipo](docs/workflow.md)
- [Product Backlog](docs/backlog.md)
- [Historial de Cambios](CHANGELOG.md)

---

## Licencia

Este proyecto se distribuye bajo la licencia **MIT**. Consulta el archivo [LICENSE](LICENSE) para más detalles.
