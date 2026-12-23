## Descripción del Cambio

<!-- Resume brevemente qué implementa o corrige este PR y su motivación técnica -->

## Tarea / Issue Vinculada

- **Issue:** Closes #<!-- Ej: Closes #1 -->
- **ID Tarea Backlog:** `[T-XX]` <!-- Ej: [T-01] -->
- **Sprint:** Sprint <!-- Ej: Sprint 1 -->
- **Requisitos cubiertos:** <!-- Ej: RF-01, RF-08, RNF-03 -->

## Tipo de Cambio

- [ ] `feat:` Nueva funcionalidad, módulo o endpoint
- [ ] `fix:` Corrección de error o regla de negocio
- [ ] `refactor:` Refactorización sin alterar contratos externos
- [ ] `test:` Pruebas automatizadas (`node:test` + Supertest)
- [ ] `docs:` Documentación técnica, OpenAPI o README
- [ ] `chore:` Configuración, dependencias o despliegue

## Criterios de Aceptación de la Tarea

<!-- Copia y marca los criterios específicos de docs/backlog.md -->

- [ ] Criterio 1
- [ ] Criterio 2

## Verificaciones Obligatorias (DoD Global)

- [ ] `pnpm test` ejecuta al 100% en verde con almacenamiento aislado.
- [ ] Separación por capas respetada (`routes` → `controllers` → `services` → `repositories`).
- [ ] Validaciones Zod 4 aplicadas y errores centralizados mediante `AppError`.
- [ ] Sin exposición de contraseñas, hashes ni secretos; `.env`, `storage/*.json` y `.reference/` fuera del diff.
- [ ] Issue vinculada con `Closes #XX` (los cortes de versión en `package.json` y `CHANGELOG.md` se consolidan en `main` por hito/sprint).
