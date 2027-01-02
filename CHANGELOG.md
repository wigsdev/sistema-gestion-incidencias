# Changelog

Todos los cambios notables en este proyecto serán documentados en este archivo.

El formato está basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/),
y este proyecto se adhiere a [Semantic Versioning (SemVer 2.0.0)](https://semver.org/lang/es/).

---

## [Unreleased]

### Agregado

- **Despliegue en Railway con volumen persistente y Release 1.0.0:**
  - `railway.json` con detección nativa de Node.js 24 + `pnpm`, healthcheck en `/health` y **Railway Volume** montado en `/data` (`STORAGE_DIR=/data/storage`).
  - Versión elevada a `1.0.0` en `package.json` y `CHANGELOG.md`.
  - Datos de la API verificados sobreviviendo a reinicio/redeploy del servicio en Railway.

### Corregido

- `railway.json`: sustituida la clave `volumes` de nivel superior (no admitida por el esquema oficial de Railway) por `deploy.requiredMountPath: "/data"`, que obliga a Railway a montar un **Railway Volume** en `/data`.

---

## [1.0.0] - 2026-12-28

### Agregado

- **Despliegue en Railway con Volumen Persistente (T-15, RF-12):**
  - `railway.json` con detección nativa de Node.js 24 + `pnpm`, healthcheck en `/health` y exigencia de **Railway Volume** en `/data` mediante `deploy.requiredMountPath` (`STORAGE_DIR=/data/storage`).
  - Despliegue automático desde la rama `main` con persistencia real de archivos JSON.
  - Versión elevada a `1.0.0` en `package.json` y `CHANGELOG.md`.
  - Verificado que los datos creados por API sobreviven a un reinicio/redeploy del servicio en Railway.
  - `README.md` actualizado con URL pública del servicio desplegado.

### Cambiado

- `package.json`: versión `0.1.0` → `1.0.0`.

---

## [0.1.0] - 2026-12-22

### Agregado

- **Base documental y gobernanza:**
  - `docs/proyecto.md` formateado como fuente principal de requerimientos y rúbrica.
  - `docs/workflow.md` con reglas de entorno (`Node.js 24`, `pnpm`, ESM), aislamiento de `.reference/`, GitHub Flow colaborativo (equipo de 3–4 personas con asignación rotativa), Conventional Commits, SemVer 2.0.0 y DoD backend.
  - `docs/arquitectura.md` con diseño de persistencia JSON concurrente, modelo de datos, matriz RBAC + ownership, máquina de estados y contratos HTTP.
  - `docs/guia-desarrollo.md` con convenciones de firmas entre capas, `req.validated`, códigos `AppError`, estrategia de pruebas progresivas y coordinación en equipo.
  - `docs/backlog.md` con catálogo de 16 tareas atómicas organizado en 2 sprints (22 Dic – 31 Dic 2026, exposición 01 Ene 2027) y trazabilidad a `RF-01`–`RF-12` y `RNF-01`–`RNF-15`.
  - Base de repositorio: `.gitignore`, `.github/pull_request_template.md`, `CHANGELOG.md`, `README.md` y `LICENSE` (MIT).
- **[T-01] Configuración del proyecto, `pnpm` y variables de entorno:**
  - `package.json` (`0.1.0`, ESM, Node `>=24.0.0`, scripts `dev`, `start`, `test`) y `pnpm-lock.yaml`.
  - Dependencias base instaladas con `pnpm` (`express@5`, `zod@4`, `jsonwebtoken`, `helmet`, `cors`, `morgan`, `express-rate-limit`, `swagger-ui-express`, `yaml`) y `supertest` como dependencia de desarrollo.
  - `pnpm-workspace.yaml` bloqueando scripts de compilación de telemetría (`@scarf/scarf`).
  - `.env.example`, `src/config/env.js` (validación con Zod 4 y carga nativa de `.env` en Node 24) y `storage/.gitkeep`.
