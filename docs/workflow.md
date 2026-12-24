# Workflow de Desarrollo y Gobernanza

Este documento centraliza el marco operativo, las reglas técnicas innegociables y las convenciones de ingeniería de software para el proyecto **Sistema de gestión de incidencias y soporte técnico** (API REST con Node.js 24 y Express 5).

> **Fuente principal de verdad:** todos los requerimientos funcionales (`RF-01`–`RF-12`), no funcionales (`RNF-01`–`RNF-15`), entregables, condiciones de sustentación y criterios de evaluación (`0–20`) se rigen por [docs/proyecto.md](proyecto.md).

---

## 1. Reglas Técnicas y de Entorno (Innegociables)

1. **Runtime y Lenguaje:**
   - **Node.js 24** con JavaScript puro en **ES Modules** (`"type": "module"`, `import`/`export`).
   - **Prohibido:** TypeScript, frontend (React, Vue, Angular, Astro, HTML/CSS de interfaz), bases de datos (SQL/NoSQL), ORM (Prisma, Sequelize, Mongoose) y servicios externos de persistencia (Firebase, Supabase).
2. **Gestor de Paquetes (`pnpm`):**
   - Utilizar **`pnpm` exclusivamente** en todo el proceso (`pnpm install`, `pnpm add`, `pnpm dev`, `pnpm start`, `pnpm test`). No usar `npm` ni `yarn` para evitar lockfiles duplicados (`package-lock.json` / `yarn.lock`).
3. **Aislamiento estricto de `.reference/`:**
   - La carpeta `.reference/` existe únicamente para almacenar proyectos de muestra, archivos de referencia local y utilidades administrativas que no deben subirse al repositorio (como `.reference/scripts/create_github_issues.py`).
   - Está excluida en `.gitignore`. **Nunca** debe incluirse en commits ni almacenar código fuente o documentación oficial del proyecto.
4. **Arquitectura por Capas y Convención de Idioma:**
   - Prohibido concentrar la aplicación en un único `server.js` o `index.js`.
   - Mantener separación estricta: `routes` → `controllers` → `services` → `repositories` (+ `middlewares`, `schemas`, `config`, `utils`).
   - Los controladores nunca leen ni escriben archivos JSON directamente; toda persistencia pasa por `repositories` y el motor de almacenamiento concurrente (`crearAlmacenJson`).
   - **Código legible en español:** funciones, variables internas y métodos de repositorios/servicios se nombran en español (`generarId`, `crearAlmacenJson`, `listarTodos`, `buscarPorId`, `crear`, `actualizar`, `eliminar`, `crearApp`, `sanitizarUsuario`), manteniendo en inglés únicamente las rutas REST, nombres de archivos y campos definidos en [docs/proyecto.md](proyecto.md).
5. **Seguridad y Secretos:**
   - Variables sensibles únicamente en `.env` (ignorado en Git); toda variable requerida se documenta sin valores reales en `.env.example` y se valida al arrancar en `src/config/env.js`.
   - Nunca almacenar contraseñas en texto plano ni devolver hashes en respuestas HTTP.
6. **Pruebas Automatizadas Aisladas:**
   - Usar `node:test`, `node:assert/strict` y Supertest.
   - Las pruebas nunca deben leer ni modificar el directorio `storage/` de desarrollo ni depender del servidor desplegado en internet.

---

## 2. Modelo de Ramas (GitHub Flow Colaborativo — Equipo de 3 a 4 personas)

El proyecto se ejecuta en un equipo de **3 a 4 integrantes** con **asignación rotativa de tareas según disponibilidad de tiempo** (las issues se crean sin asignar para que cada integrante tome la siguiente tarea disponible de [docs/backlog.md](backlog.md)).

> **Autoría compartida (Condición 5 de [docs/proyecto.md](proyecto.md)):** en proyectos grupales, el docente podrá formular preguntas individuales sobre cualquier módulo. Todos los integrantes deben revisar los PRs del equipo y comprender la arquitectura completa.

```mermaid
gitGraph
   commit id: "chore: base documental"
   branch feat/T-01-base-proyecto
   checkout feat/T-01-base-proyecto
   commit id: "chore: package.json y env"
   commit id: "feat: jsonStore concurrente"
   checkout main
   merge feat/T-01-base-proyecto id: "Squash & Merge (T-01)"
   branch feat/T-02-core-express
   checkout feat/T-02-core-express
   commit id: "feat: app Express 5 y health"
   checkout main
   merge feat/T-02-core-express id: "Squash & Merge (T-02)"
```

### Reglas de Ramas
- **`main`:** siempre estable, ejecutable y con `pnpm test` pasando al 100%. **No se realizan commits directos en `main`.**
- **Ramas de funcionalidad:** `feat/T-XX-descripcion-corta` (una rama por cada tarea atómica de [docs/backlog.md](backlog.md)).
- **Ramas de corrección:** `fix/T-XX-descripcion-corta` para correcciones o hallazgos de QA/revisión.
- **Ramas de documentación/mantenimiento:** `docs/T-XX-descripcion-corta` o `chore/T-XX-descripcion-corta`.
- **Integración:** consolidación en `main` mediante Pull Request usando `.github/pull_request_template.md` y **Squash and Merge** vinculado al Issue (`Closes #XX`).

---

## 3. Convención de Commits (Conventional Commits)

Formato obligatorio:

```text
<tipo>(<alcance>): <descripción corta en imperativo> (<ID_Tarea>)
```

| Tipo | Cuándo usarlo | Ejemplo |
| --- | --- | --- |
| `feat` | Nueva funcionalidad, endpoint, middleware o módulo | `feat(auth): implementar login con JWT y scrypt (T-05)` |
| `fix` | Corrección de bug, validación o vulnerabilidad | `fix(incidents): impedir edición de incidencias cerradas (T-09)` |
| `refactor` | Mejora interna sin alterar contratos externos | `refactor(storage): extraer cola de escrituras por archivo (T-03)` |
| `test` | Adición o corrección de pruebas automatizadas | `test(incidents): cubrir filtros, paginación y permisos (T-13)` |
| `docs` | Documentación técnica, OpenAPI, README o workflow | `docs(openapi): documentar endpoints de incidencias e historial (T-14)` |
| `chore` | Configuración, dependencias, scripts o despliegue | `chore(repo): configurar pnpm, scripts y .env.example (T-01)` |

---

## 4. Roles de Ingeniería (Rotativos en Equipo)

Para cubrir los 9 criterios de la rúbrica (`0–20`) en **2 semanas (22 Dic 2026 – 01 Ene 2027)** sin dejar huecos en seguridad, pruebas ni despliegue, las tareas se organizan por especialidad y **los integrantes rotan de rol según su disponibilidad**:

| Rol | Responsabilidad principal | Criterios de rúbrica que protege |
| --- | --- | --- |
| **Arquitecto Backend Senior** | Estructura modular por capas, persistencia JSON concurrente, contratos REST y máquina de estados. | Criterios 1, 2 y 3 |
| **Backend Engineer (Dominio)** | Implementación de módulos (`users`, `categories`, `incidents`, `history`, `statistics`) y reglas de negocio. | Criterio 4 |
| **Security & Validation Engineer** | Esquemas Zod 4 (`body`, `params`, `query`), `AppError`, hashing, JWT, RBAC/ownership, Helmet, CORS y rate limiting. | Criterios 5 y 6 |
| **QA Engineer** | Pruebas automatizadas con `node:test`, `assert` y Supertest con aislamiento total de datos y casos exitosos/fallidos. | Criterio 7 |
| **DevOps & Release Manager** | Gobernanza Git, SemVer, `CHANGELOG.md`, OpenAPI/Swagger, colección Postman/Bruno, `README.md` y despliegue con volumen persistente. | Criterios 8 y 9 |

---

## 5. Versionado Semántico (SemVer 2.0.0) y Protocolo de Cierre

El proyecto sigue [SemVer 2.0.0](https://semver.org/lang/es/), iniciando en `0.1.0` y alcanzando `1.0.0` al completar el despliegue en producción con persistencia verificada.

### Evaluación de Impacto
- **`MINOR` (`0.X.0`):** nueva funcionalidad, módulo, capa estructural, endpoint o suite de pruebas principal.
- **`PATCH` (`0.X.Y`):** corrección de errores (`fix`), refactorización interna o actualización de documentación.
- **`MAJOR` (`1.0.0`):** API completa, probada, documentada (OpenAPI + colección HTTP) y desplegada en URL pública con persistencia real.

### Protocolo de Cierre de Tarea (Equipo Paralelo) y Regla de Commit
Para evitar conflictos de merge cuando 3–4 integrantes trabajan en ramas paralelas:
1. **En cada rama `feat/T-XX-...`:**
   - Implementar la tarea junto con sus pruebas progresivas y verificar `pnpm test` al 100% en verde.
   - **No modificar `"version"` en `package.json` ni `docs/backlog.md` dentro de ramas paralelas**; el avance diario se controla mediante GitHub Issues (`Closes #XX` en el PR).
   - **REGLA OBLIGATORIA:** **NUNCA ejecutar `git commit` ni `git push` de forma automática.** Presentar el resumen de cambios y el resultado de `pnpm test`, y esperar el visto bueno explícito del desarrollador antes de hacer commit.
2. **Cortes de integración en `main` (DevOps / Release Manager):**
   - Al cerrar cada hito/sprint (`0.5.0` cierre de Sprint 1, `0.9.0` cierre de `T-13`/`T-14`, `1.0.0` despliegue en Railway `T-15`), actualizar `"version"` en `package.json`, consolidar [CHANGELOG.md](../CHANGELOG.md) bajo *Keep a Changelog* y sincronizar los checks `[x]` en [docs/backlog.md](backlog.md).

---

## 6. Definition of Done (DoD)

Una tarea de [docs/backlog.md](backlog.md) se considera **Done** únicamente cuando cumple todo lo siguiente:

- [ ] Todos los criterios de aceptación específicos de la tarea están implementados y verificados.
- [ ] `pnpm test` pasa al 100% con datos de prueba aislados (sin tocar `storage/` de desarrollo).
- [ ] Validaciones Zod 4 aplicadas a `body`, `params` y `query` según corresponda, sin sobrescribir `req.query` directamente en Express 5.
- [ ] Reglas de autenticación, autorización (RBAC + propiedad) y sanitización de respuestas verificadas (sin exponer contraseñas ni hashes).
- [ ] Ningún archivo de `.reference/`, `.env`, `storage/*.json` ni archivos temporales incluidos en el estado de Git.
- [ ] Visto bueno explícito recibido antes del commit en la rama `feat/T-XX-...` y consolidación en `main` cerrando la Issue (`Closes #XX`).
