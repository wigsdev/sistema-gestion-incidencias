# Arquitectura Técnica — Sistema de Gestión de Incidencias

Este documento define las decisiones técnicas, contratos de datos, reglas de autorización y mecanismos de persistencia derivados de [docs/proyecto.md](proyecto.md). Sirve como referencia directa para la implementación con **Node.js 24**, **Express 5**, **ES Modules** y **Zod 4**.

---

## 1. Arquitectura en Capas y Estructura de Carpetas

La aplicación sigue una arquitectura modular en capas con separación estricta de responsabilidades (`RF-08.07`, `RF-08.08`, Sección 5 de [docs/proyecto.md](proyecto.md)):

```mermaid
flowchart LR
  Client["Cliente HTTP / Swagger / Supertest"] --> MW["Middlewares Globales (Helmet, CORS, Morgan, RateLimit)"]
  MW --> Routes["Routes (src/routes)"]
  Routes --> AuthMW["Middlewares de Ruta (auth, role, validate)"]
  AuthMW --> Controllers["Controllers (src/controllers)"]
  Controllers --> Services["Services (src/services)"]
  Services --> Repos["Repositories (src/repositories)"]
  Repos --> Store["JsonStore Concurrente (src/utils/json-store.js)"]
  Store --> JSON[("storage/*.json")]
  AuthMW -.->|Error| ErrMW["error.middleware.js (AppError / ZodError)"]
  Controllers -.->|Error| ErrMW
  Services -.->|Error| ErrMW
```

### Estructura de Directorios

```text
sistema-gestion/
├── docs/
│   ├── proyecto.md              # Fuente principal: enunciado, RF/RNF y rúbrica
│   ├── workflow.md              # Gobernanza, pnpm, Git Flow, SemVer y DoD
│   ├── arquitectura.md          # Este documento
│   ├── backlog.md               # Planificación por 2 sprints y tareas T-XX
│   ├── guia-desarrollo.md       # Convenciones de código, DI y pruebas progresivas
│   └── openapi.yaml             # Especificación OpenAPI 3.0 (Swagger UI)
├── src/
│   ├── config/
│   │   └── env.js               # Carga y validación de variables de entorno con Zod
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── users.controller.js
│   │   ├── categories.controller.js
│   │   ├── incidents.controller.js
│   │   ├── history.controller.js
│   │   └── statistics.controller.js
│   ├── middlewares/
│   │   ├── auth.middleware.js
│   │   ├── role.middleware.js
│   │   ├── validate.middleware.js
│   │   ├── rate-limit.middleware.js
│   │   ├── not-found.middleware.js
│   │   └── error.middleware.js
│   ├── repositories/
│   │   ├── users.repository.js
│   │   ├── categories.repository.js
│   │   ├── incidents.repository.js
│   │   └── history.repository.js
│   ├── routes/
│   │   ├── index.js
│   │   ├── auth.routes.js
│   │   ├── users.routes.js
│   │   ├── categories.routes.js
│   │   ├── incidents.routes.js
│   │   └── statistics.routes.js
│   ├── services/
│   │   ├── auth.service.js
│   │   ├── users.service.js
│   │   ├── categories.service.js
│   │   ├── incidents.service.js
│   │   ├── history.service.js
│   │   └── statistics.service.js
│   ├── schemas/
│   │   ├── auth.schema.js
│   │   ├── users.schema.js
│   │   ├── categories.schema.js
│   │   ├── incidents.schema.js
│   │   └── history.schema.js
│   ├── utils/
│   │   ├── app-error.js         # Clase personalizada AppError
│   │   ├── json-store.js        # Persistencia JSON concurrente y atómica
│   │   ├── password.js          # Hashing con node:crypto (scrypt)
│   │   ├── jwt.js               # Firma y verificación de JWT
│   │   ├── id.js                # Generación de IDs con node:crypto
│   │   ├── sanitize.js          # Eliminación de campos sensibles (password)
│   │   └── seed.js              # Bootstrap idempotente del admin inicial
│   ├── app.js                   # Factory/instancia Express 5 (sin listen, testeable)
│   └── server.js                # Arranque HTTP, seed inicial y apagado limpio
├── storage/                     # Archivos JSON de persistencia local
│   ├── users.json
│   ├── categories.json
│   ├── incidents.json
│   └── history.json
├── tests/                       # Pruebas automatizadas con node:test y Supertest
├── postman/                     # Colección Postman o Bruno exportada
├── .env.example
├── .gitignore
├── CHANGELOG.md
├── package.json
└── README.md
```

> **Separación `app.js` / `server.js`:** `app.js` exporta la fábrica `crearApp({ storageDir })` de Express sin ejecutar `app.listen()`. Esto permite que Supertest ejecute todas las pruebas en memoria sin abrir puertos ni depender de un servidor corriendo (`RF-11`).

---

## 2. Modelo de Datos y Relaciones (JSON)

Se usan identificadores únicos generados con `node:crypto` (`randomUUID` o prefijo + hex corto, ej. `usr_...`, `cat_...`, `inc_...`, `hist_...`) para mantener relaciones 1:N sin base de datos (`RF-08.06`).

```mermaid
erDiagram
  USERS ||--o{ INCIDENTS : "reporta (usuarioId)"
  USERS ||--o{ INCIDENTS : "atiende (tecnicoId)"
  CATEGORIES ||--o{ INCIDENTS : "clasifica (categoriaId)"
  INCIDENTS ||--o{ HISTORY : "registra (incidenciaId)"
  USERS ||--o{ HISTORY : "ejecuta (usuarioId)"
```

### Entidades y Campos Exactos

1. **`storage/users.json` (`RF-01`):**
   - `id` (`string`), `nombres` (`string`), `apellidos` (`string`), `email` (`string`, único, normalizado en minúsculas), `password` (`string`, hash `salt:derivedKey` con `scrypt`), `rol` (`"admin" | "tecnico" | "usuario"`), `activo` (`boolean`, default `true`), `createdAt` (`ISO 8601`), `updatedAt` (`ISO 8601`).
2. **`storage/categories.json` (`RF-03`):**
   - `id` (`string`), `nombre` (`string`, único case-insensitive), `descripcion` (`string`), `activo` (`boolean`, default `true`), `createdAt` (`ISO 8601`).
3. **`storage/incidents.json` (`RF-04`):**
   - `id` (`string`), `titulo` (`string`), `descripcion` (`string`), `categoriaId` (`string` → `categories.id`), `usuarioId` (`string` → `users.id`), `tecnicoId` (`string | null` → `users.id`), `prioridad` (`"baja" | "media" | "alta" | "critica"`), `estado` (`"abierta" | "en_progreso" | "en_espera" | "resuelta" | "cerrada"`), `activo` (`boolean`, default `true`, soporte para borrado lógico `RF-04.10`), `createdAt` (`ISO 8601`), `updatedAt` (`ISO 8601`), `resolvedAt` (`ISO 8601 | null`, inicialmente `null`).
4. **`storage/history.json` (`RF-05`):**
   - `id` (`string`), `incidenciaId` (`string` → `incidents.id`), `usuarioId` (`string` → `users.id`), `accion` (`"cambio_estado" | "asignacion_tecnico" | "comentario"`), `comentario` (`string`), `createdAt` (`ISO 8601`).
   - *Regla clave:* `POST /api/incidents` **no** genera entrada en `history.json`, garantizando que una incidencia recién creada sin actividad posterior pueda eliminarse lógicamente (`RF-04.10`).

### Integridad Referencial y Borrado Lógico
- **Categorías (`DELETE /api/categories/:id`):** aplica desactivación lógica (`activo: false`) para no romper incidencias existentes que referencien esa categoría. No se permite crear una nueva incidencia con una categoría inexistente o inactiva (`404` / `409`).
- **Técnicos (`PATCH /api/incidents/:id/assign`):** verifica que `tecnicoId` exista, tenga `rol === "tecnico"` y `activo === true`; de lo contrario responde `404` o `422`/`409`.
- **Incidencias (`DELETE /api/incidents/:id`, `RF-04.10`):** solo `admin`. Si la incidencia tiene registros en `history.json`, se rechaza con `409 Conflict`. Si no tiene historial asociado, aplica desactivación lógica (`activo: false`) devolviendo `204 No Content`. Toda incidencia con `activo: false` se excluye de `GET /api/incidents`, `GET /api/incidents/:id` (`404`) y `GET /api/statistics`.

---

## 3. Persistencia Concurrente en Archivos JSON (`RF-08`)

Para cumplir `RF-08.01`–`RF-08.10` y el **Criterio 3 (2.0 pts)** de la rúbrica:

- **Módulos nativos:** `node:fs/promises`, `node:path`, `node:url`, `node:crypto`.
- **Ruta configurable (`STORAGE_DIR`):** se lee desde `src/config/env.js` (por defecto `./storage`). Esto permite:
  - En **pruebas:** apuntar a un directorio temporal (`fs.mkdtemp`) aislado por suite/test.
  - En **producción (Railway):** apuntar al punto de montaje del **Railway Volume** (`/data/storage` con volumen montado en `/data`), configurando el healthcheck del servicio en `/health`.
- **Auto-inicialización (`RF-08.01`):** si el directorio o el archivo `.json` no existen, `jsonStore` crea el directorio recursivamente (`mkdir(..., { recursive: true })`) e inicializa el archivo con `[]`.
- **Control de concurrencia (`RF-08.10`):**
  - Cola de promesas por archivo (`Map<string, Promise>`) que serializa operaciones de escritura (`actualizar(nombreArchivo, mutador)`), aislando rechazos previos (`anterior.catch(() => {}).then(tarea)`) para evitar *deadlocks* tras un error de negocio.
  - **Escritura atómica:** serializar con `JSON.stringify(datos, null, 2)` en un archivo temporal dentro del **mismo `STORAGE_DIR`** (`<archivo>.<uuid>.tmp`, nunca en `os.tmpdir()` para evitar `EXDEV` en volúmenes de Railway) y reemplazar mediante `fs.rename`.
- **Inyección de `STORAGE_DIR` (sin singletons bloqueados):** `crearApp({ storageDir })` construye `crearAlmacenJson(storageDir)` y lo inyecta en `crearRepositorios(almacen)` y servicios para garantizar 100% de aislamiento entre suites de pruebas paralelas.

---

## 4. Seguridad, Autenticación y Matriz de Autorización (`RF-02`, `RF-10`)

### Mecanismos de Seguridad
- **Hashing de contraseñas (`RF-10.07`):** `node:crypto.scrypt` asíncrono con sal aleatoria de 16 bytes (`randomBytes(16)`) y comparación en tiempo constante (`timingSafeEqual`). Cero dependencias nativas C++ que fallen en despliegues Linux.
- **JWT con expiración (`RF-02.03`, `RF-02.04`):** payload mínimo `{ sub: user.id, rol: user.rol }` firmado con `JWT_SECRET` y expiración `JWT_EXPIRES_IN` (ej. `2h`).
- **Verificación de cuenta activa en cada petición (`RF-02.08`):** `auth.middleware.js` valida la firma/expiración del JWT y consulta `users.repository.js` para confirmar que el usuario existe y sigue con `activo === true`. Si fue desactivado tras emitir el token, responde `401 Unauthorized`.
- **Bootstrap del primer `admin`:** como `POST /api/auth/register` solo permite registrar rol `usuario` (`RF-01.07`), `src/utils/seed.js` verifica al arrancar si existe al menos un usuario `admin`; si no existe y están definidas `ADMIN_EMAIL` y `ADMIN_PASSWORD`, lo crea de forma idempotente.
- **Prevención de *Mass Assignment* y fugas:**
  - `sanitizarUsuario(usuario)` elimina `password` en toda respuesta HTTP (`RF-02.09`, `RF-10.09`).
  - Los esquemas Zod de registro y edición de perfil nunca aceptan `rol` ni `activo` para usuarios no administradores (`Condición 2`).
- **Cabeceras y abuso:** `app.set('trust proxy', 1)` (obligatorio detrás del proxy inverso de Railway), `helmet()`, `cors()` configurado por `CORS_ORIGIN`, `morgan()` para logs HTTP, `express.json({ limit: '100kb' })` y `express-rate-limit` (límite general + límite estricto en `/api/auth/login`).

### Matriz de Autorización (RBAC + Ownership)

| Método | Endpoint | `admin` | `tecnico` | `usuario` | Público |
| --- | --- | --- | --- | --- | --- |
| `GET` | `/health` | Sí | Sí | Sí | Sí |
| `GET` | `/api/docs` | Sí | Sí | Sí | Sí |
| `POST` | `/api/auth/register` | — | — | — | Sí (siempre crea `rol: "usuario"`) |
| `POST` | `/api/auth/login` | — | — | — | Sí (rechaza `activo: false`) |
| `GET` | `/api/users` | Sí | `403` | `403` | `401` |
| `POST` | `/api/users` | Sí (crear técnicos/admins) | `403` | `403` | `401` |
| `GET` | `/api/users/:id` | Cualquiera | Solo propio | Solo propio | `401` |
| `PATCH` | `/api/users/:id` | Cualquiera (puede cambiar `rol` de otros, no el propio) | Solo propio (`nombres`, `apellidos`, `email`) | Solo propio (`nombres`, `apellidos`, `email`) | `401` |
| `PATCH` | `/api/users/:id/status` | Sí (no puede autodesactivarse) | `403` | `403` | `401` |
| `GET` | `/api/categories` | Sí | Sí | Sí | `401` |
| `GET` | `/api/categories/:id` | Sí | Sí | Sí | `401` |
| `POST` | `/api/categories` | Sí | `403` | `403` | `401` |
| `PATCH` | `/api/categories/:id` | Sí | `403` | `403` | `401` |
| `DELETE` | `/api/categories/:id` | Sí (desactivación lógica) | `403` | `403` | `401` |
| `GET` | `/api/incidents` | Todas (con filtros/paginación) | Solo asignadas (`tecnicoId === me`) | Solo propias (`usuarioId === me`) | `401` |
| `POST` | `/api/incidents` | Sí | Sí (para sí mismo) | Sí (solo para sí mismo: `usuarioId = me`) | `401` |
| `GET` | `/api/incidents/:id` | Cualquiera | Solo asignada | Solo propia | `401` |
| `PATCH` | `/api/incidents/:id` | Cualquiera (`titulo`, `descripcion`, `prioridad` si no está `cerrada`) | `403` | Solo propia (`titulo`, `descripcion` si está `abierta`; sin cambiar `prioridad`) | `401` |
| `PATCH` | `/api/incidents/:id/assign` | Sí (si no está `cerrada`) | `403` | `403` | `401` |
| `PATCH` | `/api/incidents/:id/status` | Sí | Solo asignada (`en_progreso`, `en_espera`, `resuelta`) | Solo propia (opcional: `resuelta` → `cerrada`) | `401` |
| `DELETE` | `/api/incidents/:id` | Sí (bloquea si tiene historial o borrado lógico) | `403` | `403` | `401` |
| `GET` | `/api/incidents/:id/history` | Cualquiera | Solo asignada | Solo propia | `401` |
| `POST` | `/api/incidents/:id/comments` | Cualquiera (si no está `cerrada`) | Solo asignada (si no está `cerrada`) | Solo propia (si no está `cerrada`) | `401` |
| `GET` | `/api/statistics` | Sí | `403` | `403` | `401` |

---

## 5. Máquina de Estados e Historial Automático (`RF-04`, `RF-05`)

```mermaid
stateDiagram-v2
  [*] --> abierta
  abierta --> en_progreso
  abierta --> en_espera
  abierta --> resuelta
  en_progreso --> en_espera
  en_progreso --> resuelta
  en_espera --> en_progreso
  en_espera --> resuelta
  resuelta --> cerrada
  resuelta --> en_progreso: Reapertura (solo admin)
  cerrada --> [*]
```

- **Regla de cierre:** una incidencia en estado `cerrada` **no puede modificarse** (`PATCH`, `assign`, `status`, `comments`) y devuelve `409 Conflict`.
- **Fecha de resolución (`RF-04.11`):** al transicionar a `resuelta`, el servicio asigna automáticamente `resolvedAt = new Date().toISOString()`.
- **Auditoría automática en `history.json` (`RF-05.03`, `RF-05.04`):**
  - Al asignar un técnico → crea entrada con `accion: "asignacion_tecnico"`.
  - Al cambiar de estado → crea entrada con `accion: "cambio_estado"`.
  - Al agregar comentario → crea entrada con `accion: "comentario"`.
  - Cada entrada guarda `usuarioId` del actor autenticado y `createdAt`.

---

## 6. Validación con Zod 4, Express 5 y Contratos HTTP (`RF-09`)

### Nota Crítica de Express 5 y Filtros
- En Express 5, `req.query` es un *getter* de solo lectura. El middleware `validate.middleware.js` valida `body`, `params` y `query` con Zod 4 y deposita los valores parseados en `req.validated = { body, params, query }` sin reasignar `req.query`.
- Para ordenar por prioridad (`RF-06.07`), se utiliza un mapa de peso numérico (`{ baja: 1, media: 2, alta: 3, critica: 4 }`), nunca orden alfabético.
- `error.middleware.js` captura también `SyntaxError` de `express.json()` (JSON malformado) devolviendo `400 Bad Request`.

### Contratos de Respuesta Uniformes

- **Respuesta exitosa estándar:**
  ```json
  {
    "success": true,
    "data": {}
  }
  ```
- **Respuesta paginada (`GET /api/incidents`, `RF-06`):**
  ```json
  {
    "success": true,
    "data": [],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 25,
      "totalPages": 3
    }
  }
  ```
- **Respuesta de error centralizada (`error.middleware.js`):**
  ```json
  {
    "success": false,
    "error": {
      "code": "VALIDATION_ERROR",
      "message": "Los datos enviados no cumplen las reglas de validación",
      "details": []
    }
  }
  ```
- **Códigos HTTP:** `200`, `201`, `204`, `400`, `401`, `403`, `404`, `409`, `422`, `500` exactamente según la tabla de `RF-09` en [docs/proyecto.md](proyecto.md). En `NODE_ENV=production`, nunca se exponen `stack` ni mensajes internos de sistema en errores `500`.
