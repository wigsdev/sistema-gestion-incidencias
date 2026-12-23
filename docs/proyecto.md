# Sistema de gestión de incidencias y soporte técnico

**NÓMADA BOOTCAMP — PROYECTO FINAL**  
**API REST con Node.js 24 y Express 5**

- **Curso:** Backend con JavaScript
- **Modalidad:** Proyecto integrador de backend
- **Alcance:** API REST sin frontend y sin bases de datos

> **Propósito**  
> Desarrollar una API REST funcional, modular, segura, documentada, probada y desplegada, utilizando almacenamiento mediante archivos JSON.

*Documento de enunciado, requerimientos técnicos y rúbrica de evaluación (0–20)*

---

## 1. Enunciado del proyecto

Una empresa de servicios tecnológicos necesita implementar un sistema que permita registrar, administrar y dar seguimiento a las incidencias técnicas reportadas por sus usuarios. Actualmente, las solicitudes se reciben por diferentes medios, lo que dificulta conocer quién reportó cada incidencia, quién es responsable de atenderla, cuál es su estado y qué acciones se han realizado para solucionarla.

Para resolver este problema, se solicita desarrollar una API REST que centralice la gestión de incidencias y permita controlar el acceso a la información mediante autenticación y autorización. El sistema deberá permitir que los usuarios se registren, inicien sesión, reporten incidencias, consulten su historial y realicen seguimiento a sus solicitudes. Los administradores y técnicos podrán gestionar las incidencias de acuerdo con sus permisos.

La aplicación deberá construirse utilizando Node.js y Express 5, aplicar buenas prácticas de arquitectura backend, validar los datos recibidos, manejar errores de manera centralizada, proteger las rutas y almacenar la información sin utilizar una base de datos.

**Resultado esperado:** una API REST funcional, documentada, probada y desplegada en internet, que pueda ser consumida mediante Postman, Bruno o cualquier cliente HTTP.

---

## 2. Objetivos del proyecto

- Comprender y aplicar el modelo cliente-servidor y el protocolo HTTP.
- Construir un servidor utilizando Node.js y Express 5.
- Organizar una aplicación backend mediante módulos y capas.
- Diseñar endpoints siguiendo los principios REST e implementar operaciones CRUD.
- Gestionar información mediante archivos JSON utilizando operaciones asíncronas.
- Implementar validaciones de datos con Zod y middlewares propios.
- Implementar autenticación mediante JWT y hashing de contraseñas.
- Aplicar restricciones de acceso según roles y propiedad de los recursos.
- Desarrollar pruebas automatizadas para los endpoints.
- Documentar y desplegar una API REST.

---

## 3. Tecnologías y alcance

**Stack propuesto:** Node.js 24, JavaScript con ES Modules, Express 5, archivos JSON, Zod 4, JWT, bcrypt o scrypt, `node:test`, `assert`, Supertest, Helmet, Morgan, rate limiting, OpenAPI/Swagger, GitHub y Postman o Bruno.

**Restricción principal:** el proyecto se desarrollará exclusivamente en el backend. No se construirá frontend y no se utilizarán bases de datos ni ORM. La persistencia se realizará mediante archivos JSON.

---

## 4. Requerimientos funcionales

### RF-01. Gestión de usuarios

Cada usuario deberá contener: `id`, `nombres`, `apellidos`, `email`, `password` (hash), `rol`, `activo`, `createdAt` y `updatedAt`. Los roles serán `admin`, `tecnico` y `usuario`.

- **RF-01.01** Registrar usuarios.
- **RF-01.02** Listar usuarios (solo administrador).
- **RF-01.03** Consultar el detalle de un usuario.
- **RF-01.04** Actualizar datos personales.
- **RF-01.05** Desactivar una cuenta (solo administrador).
- **RF-01.06** Impedir correos electrónicos duplicados.
- **RF-01.07** Impedir que un usuario se asigne el rol administrador durante el registro.

### RF-02. Autenticación y autorización

- **RF-02.01** Permitir inicio de sesión mediante correo y contraseña.
- **RF-02.02** Verificar las credenciales del usuario.
- **RF-02.03** Generar un JWT cuando las credenciales sean correctas.
- **RF-02.04** Establecer fecha de expiración del token.
- **RF-02.05** Crear middleware de autenticación que verifique el JWT.
- **RF-02.06** Proteger los endpoints que requieran autenticación.
- **RF-02.07** Implementar middleware para verificar roles.
- **RF-02.08** Impedir el acceso a cuentas desactivadas.
- **RF-02.09** No devolver contraseñas ni hashes en respuestas HTTP.

Se deberá diferenciar autenticación (comprobar quién es el usuario) de autorización (comprobar qué acciones puede realizar).

### RF-03. Gestión de categorías

Cada categoría tendrá `id`, `nombre`, `descripcion`, `activo` y `createdAt`. Ejemplos: Hardware, Software, Redes e internet, Sistemas operativos, Seguridad informática y Otros.

- **RF-03.01** Registrar categorías (administrador).
- **RF-03.02** Listar categorías.
- **RF-03.03** Consultar una categoría por ID.
- **RF-03.04** Actualizar una categoría.
- **RF-03.05** Desactivar una categoría.
- **RF-03.06** Impedir categorías duplicadas.

### RF-04. Gestión de incidencias

Cada incidencia deberá contener `id`, `titulo`, `descripcion`, `categoriaId`, `usuarioId`, `tecnicoId` (puede ser nulo), `prioridad`, `estado`, `createdAt`, `updatedAt` y `resolvedAt` (inicialmente nulo).

Prioridades: `baja`, `media`, `alta` y `critica`. Estados: `abierta`, `en_progreso`, `en_espera`, `resuelta` y `cerrada`.

- **RF-04.01** Registrar una incidencia.
- **RF-04.02** Listar incidencias.
- **RF-04.03** Consultar una incidencia por ID.
- **RF-04.04** Actualizar título y descripción.
- **RF-04.05** Cambiar prioridad.
- **RF-04.06** Asignar un técnico.
- **RF-04.07** Cambiar estado.
- **RF-04.08** Marcar una incidencia como resuelta.
- **RF-04.09** Cerrar una incidencia.
- **RF-04.10** Eliminar lógicamente una incidencia o impedir su eliminación cuando tenga historial asociado.
- **RF-04.11** Registrar automáticamente la fecha de resolución.
- **RF-04.12** Verificar que la categoría y el técnico asignados existan.

#### Reglas de negocio de incidencias

1. Un usuario normal únicamente podrá registrar incidencias para sí mismo.
2. Un usuario normal solamente podrá consultar sus propias incidencias.
3. Un técnico podrá consultar las incidencias que tenga asignadas.
4. Un administrador podrá consultar todas las incidencias.
5. Solamente un administrador podrá asignar técnicos.
6. Una incidencia cerrada no podrá modificarse libremente.
7. Una incidencia resuelta deberá registrar su fecha de resolución.
8. No se permitirá asignar como técnico a un usuario que no tenga ese rol o esté desactivado.

### RF-05. Seguimiento e historial

Cada registro de historial tendrá `id`, `incidenciaId`, `usuarioId`, `accion`, `comentario` y `createdAt`.

- **RF-05.01** Registrar comentarios sobre una incidencia.
- **RF-05.02** Consultar el historial de una incidencia.
- **RF-05.03** Registrar automáticamente cambios importantes de estado.
- **RF-05.04** Registrar las asignaciones de técnicos.
- **RF-05.05** Identificar al usuario que realizó cada acción.
- **RF-05.06** Impedir que un usuario consulte el historial de incidencias ajenas.

Ejemplo de registro de historial:

```json
{
  "id": "hist_001",
  "incidenciaId": "inc_001",
  "usuarioId": "usr_002",
  "accion": "cambio_estado",
  "comentario": "La incidencia pasó a en progreso",
  "createdAt": "2026-12-14T10:00:00.000Z"
}
```

### RF-06. Búsqueda, filtros y paginación

- **RF-06.01** Filtrar por estado.
- **RF-06.02** Filtrar por prioridad.
- **RF-06.03** Filtrar por categoría.
- **RF-06.04** Filtrar por técnico asignado.
- **RF-06.05** Buscar palabras contenidas en el título.
- **RF-06.06** Ordenar por fecha de creación.
- **RF-06.07** Ordenar por prioridad.
- **RF-06.08** Implementar paginación mediante `page` y `limit`.

Ejemplo: `GET /api/incidents?estado=abierta&prioridad=alta&page=1&limit=10`. La respuesta deberá incluir `success`, `data` y `pagination` con `page`, `limit`, `total` y `totalPages`.

### RF-07. Estadísticas mediante endpoints

- **RF-07.01** Obtener total de incidencias registradas.
- **RF-07.02** Obtener cantidad de incidencias por estado.
- **RF-07.03** Obtener cantidad por prioridad.
- **RF-07.04** Obtener cantidad por categoría.
- **RF-07.05** Obtener cantidad asignada a cada técnico.
- **RF-07.06** Obtener total de incidencias resueltas.

Los endpoints estadísticos estarán disponibles únicamente para administradores.

### RF-08. Persistencia mediante archivos JSON

Se utilizarán los módulos nativos `node:fs/promises`, `node:path`, `node:url` y `node:crypto`. La estructura mínima sugerida es:

```text
storage/
├── users.json
├── categories.json
├── incidents.json
└── history.json
```

- **RF-08.01** Crear automáticamente los archivos JSON necesarios si no existen.
- **RF-08.02** Leer los datos mediante operaciones asíncronas.
- **RF-08.03** Guardar nuevos registros.
- **RF-08.04** Actualizar registros existentes.
- **RF-08.05** Eliminar o desactivar registros según las reglas de negocio.
- **RF-08.06** Mantener relaciones mediante identificadores.
- **RF-08.07** Evitar que los controladores accedan directamente a los archivos.
- **RF-08.08** Implementar repositorios responsables de la persistencia.
- **RF-08.09** Gestionar errores de lectura y escritura.
- **RF-08.10** Evitar que operaciones simultáneas sobrescriban accidentalmente los datos.

> **Consideración técnica:** no basta con guardar datos en un arreglo global que desaparezca al reiniciar el servidor. Se espera una solución apropiada para un proyecto introductorio, como una cola de escrituras por archivo o un mecanismo de serialización.

### RF-09. Validaciones y manejo de errores

- **RF-09.01** Implementar esquemas Zod 4.
- **RF-09.02** Validar `body`.
- **RF-09.03** Validar `params`.
- **RF-09.04** Validar `query`.
- **RF-09.05** Implementar middleware reutilizable de validación.
- **RF-09.06** Crear clase personalizada `AppError`.
- **RF-09.07** Implementar middleware centralizado de errores.
- **RF-09.08** Implementar respuesta consistente para rutas inexistentes.
- **RF-09.09** Diferenciar errores de validación, autenticación, autorización y errores internos.
- **RF-09.10** Evitar exponer información sensible en los errores.

| Código HTTP | Situación |
| --- | --- |
| `200` | Operación exitosa. |
| `201` | Recurso creado. |
| `204` | Eliminación exitosa sin contenido. |
| `400` | Petición incorrecta. |
| `401` | No autenticado. |
| `403` | Sin permisos. |
| `404` | Recurso inexistente. |
| `409` | Conflicto, por ejemplo correo duplicado. |
| `422` | Datos que no cumplen reglas de validación. |
| `500` | Error interno del servidor. |

### RF-10. Seguridad y configuración

- **RF-10.01** Utilizar Helmet.
- **RF-10.02** Configurar CORS.
- **RF-10.03** Implementar rate limiting, especialmente en login.
- **RF-10.04** Utilizar variables de entorno.
- **RF-10.05** Proteger secretos mediante `.env`.
- **RF-10.06** Incluir `.env` en `.gitignore`.
- **RF-10.07** Implementar hashing con bcrypt o scrypt.
- **RF-10.08** No almacenar contraseñas en texto plano.
- **RF-10.09** No devolver hashes de contraseñas.
- **RF-10.10** Validar y controlar los datos expuestos en respuestas.

### RF-11. Pruebas automatizadas

Se utilizarán `node:test`, `assert` y Supertest. Como mínimo se deberán probar:

1. Registro exitoso de un usuario.
2. Rechazo de registro con correo duplicado.
3. Inicio de sesión con credenciales válidas.
4. Rechazo de credenciales incorrectas.
5. Acceso a ruta protegida sin token.
6. Registro de una incidencia.
7. Rechazo de incidencia con datos inválidos.
8. Consulta de incidencias respetando permisos del usuario.
9. Asignación de un técnico.
10. Cambio de estado de una incidencia.

- Las pruebas se ejecutarán mediante `npm test`.
- Los datos de prueba estarán aislados de los datos normales.
- Cada prueba preparará los datos que necesita.
- Se probarán casos exitosos y fallidos.
- Las pruebas no dependerán de que el servidor esté desplegado en internet.

### RF-12. Documentación y despliegue

- **RF-12.01** Crear un repositorio público en GitHub.
- **RF-12.02** Elaborar `README.md`.
- **RF-12.03** Documentar requisitos de instalación.
- **RF-12.04** Documentar variables de entorno necesarias.
- **RF-12.05** Documentar endpoints y métodos HTTP.
- **RF-12.06** Implementar documentación OpenAPI y Swagger UI.
- **RF-12.07** Crear endpoint de salud `/health`.
- **RF-12.08** Configurar `NODE_ENV`.
- **RF-12.09** Configurar scripts de ejecución y pruebas en `package.json`.
- **RF-12.10** Desplegar en Render, Railway o Fly.io.
- **RF-12.11** Proporcionar URL pública funcional.
- **RF-12.12** Incluir colección Postman o Bruno.

> **Advertencia sobre despliegue:** algunos proveedores utilizan sistemas de archivos efímeros. El estudiante deberá configurar un volumen persistente compatible para que los archivos JSON no se pierdan al reiniciar o volver a desplegar. Sin persistencia, el almacenamiento no se considerará funcional en producción.

---

## 5. Requerimientos técnicos y estructura

No se aceptará desarrollar toda la aplicación en un único archivo `server.js` o `index.js`. La siguiente estructura es una referencia; puede adaptarse siempre que se mantenga la separación de responsabilidades.

```text
sistema-soporte/
├── src/
│   ├── config/env.js
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── users.controller.js
│   │   ├── categories.controller.js
│   │   ├── incidents.controller.js
│   │   └── history.controller.js
│   ├── middlewares/
│   │   ├── auth.middleware.js
│   │   ├── role.middleware.js
│   │   ├── validate.middleware.js
│   │   ├── error.middleware.js
│   │   └── not-found.middleware.js
│   ├── repositories/
│   │   ├── users.repository.js
│   │   ├── categories.repository.js
│   │   ├── incidents.repository.js
│   │   └── history.repository.js
│   ├── routes/
│   ├── services/
│   ├── schemas/
│   ├── utils/
│   ├── app.js
│   └── server.js
├── storage/
├── tests/
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

| Capa | Responsabilidad |
| --- | --- |
| Routes | Definir endpoints y asociar middlewares. |
| Controllers | Recibir solicitudes y construir respuestas HTTP. |
| Services | Implementar reglas de negocio. |
| Repositories | Leer y escribir archivos JSON. |
| Middlewares | Autenticación, autorización, validación y errores. |
| Schemas | Definir reglas de validación con Zod. |
| Config | Centralizar configuración de la aplicación. |
| Tests | Verificar el comportamiento de los endpoints. |

### Endpoints mínimos sugeridos

| Método | Endpoint | Acceso |
| --- | --- | --- |
| `GET` | `/health` | Público |
| `POST` | `/api/auth/register` | Público |
| `POST` | `/api/auth/login` | Público |
| `GET` | `/api/users` | Admin |
| `GET` | `/api/users/:id` | Según permisos |
| `PATCH` | `/api/users/:id` | Según permisos |
| `PATCH` | `/api/users/:id/status` | Admin |
| `GET` | `/api/categories` | Autenticado |
| `POST` | `/api/categories` | Admin |
| `GET` | `/api/categories/:id` | Autenticado |
| `PATCH` | `/api/categories/:id` | Admin |
| `DELETE` | `/api/categories/:id` | Admin |
| `GET` | `/api/incidents` | Según rol |
| `POST` | `/api/incidents` | Usuario autenticado |
| `GET` | `/api/incidents/:id` | Según permisos |
| `PATCH` | `/api/incidents/:id` | Según permisos |
| `PATCH` | `/api/incidents/:id/assign` | Admin |
| `PATCH` | `/api/incidents/:id/status` | Según permisos |
| `GET` | `/api/incidents/:id/history` | Según permisos |
| `POST` | `/api/incidents/:id/comments` | Según permisos |
| `GET` | `/api/statistics` | Admin |

Los estudiantes deberán definir y documentar las reglas de autorización específicas para cada operación.

---

## 6. Relación con los temas del sílabo

| Sesión | Contenido del sílabo | Aplicación en el proyecto |
| --- | --- | --- |
| 1 | Backend, cliente-servidor y HTTP | Servidor, rutas, métodos, códigos de estado y JSON. |
| 1 | Node.js, npm y módulos | ESM, `package.json`, dependencias y scripts. |
| 1 | `node:http` | Comprensión del servidor HTTP nativo y comparación con Express. |
| 2 | Módulos nativos | `fs/promises`, `path`, `os`, `url` y `crypto`. |
| 2 | Async/await y event loop | Lectura y escritura asíncrona. |
| 2 | Enrutamiento manual | Análisis de `req.method`, `req.url` y cuerpo. |
| 2 | Variables de entorno | `.env` y `process.env`. |
| 3 | Express 5 | Servidor, routers y controladores. |
| 3 | Middlewares | Autenticación, autorización, validación y errores. |
| 3 | Arquitectura | Rutas, controladores, servicios y repositorios. |
| 3 | CORS y archivos estáticos | Configuración de CORS; no se exige servir estáticos. |
| 4 | REST y CRUD | Operaciones sobre usuarios, categorías e incidencias. |
| 4 | Zod 4 | Validación de `params`, `query` y `body`. |
| 4 | `AppError` y errores | Manejo centralizado y respuestas consistentes. |
| 4 | Morgan y cliente HTTP | Registro de peticiones y colección de pruebas. |
| 5 | SQL y bases de datos | Se excluye SQL/SQLite; se conserva modelado y persistencia JSON. |
| 5 | Repositorios | Separación entre lógica y almacenamiento. |
| 6 | Relaciones uno a muchos | Relaciones mediante identificadores. |
| 6 | JOIN y N+1 | Se excluyen consultas SQL; se evalúa composición de datos. |
| 6 | Prisma y PostgreSQL | No se implementan por la restricción del proyecto. |
| 6 | Paginación y filtros | Query params, filtros y ordenamiento. |
| 7 | Autenticación y autorización | Registro, login, JWT, roles y propiedad. |
| 7 | Hashing | bcrypt o scrypt. |
| 7 | Seguridad | Helmet, rate limiting, CORS y secretos. |
| 8 | Pruebas | `node:test`, `assert` y Supertest. |
| 8 | Documentación | OpenAPI y Swagger UI. |
| 8 | Producción | `NODE_ENV`, logs y healthcheck. |
| 8 | Despliegue | API pública. |

---

## 7. Requerimientos no funcionales

| Código | Requerimiento |
| --- | --- |
| RNF-01 | Desarrollo exclusivamente con JavaScript. |
| RNF-02 | Utilizar Node.js y Express 5. |
| RNF-03 | Utilizar ESM (`import`/`export`). |
| RNF-04 | Código organizado en módulos. |
| RNF-05 | Utilizar `async`/`await` cuando corresponda. |
| RNF-06 | No utilizar bases de datos, ORM ni persistencia externa. |
| RNF-07 | Almacenar contraseñas mediante hashing. |
| RNF-08 | Respuestas JSON consistentes, salvo respuestas sin contenido. |
| RNF-09 | Respetar códigos de estado HTTP. |
| RNF-10 | No exponer información sensible. |
| RNF-11 | Ejecutar la aplicación mediante scripts npm. |
| RNF-12 | Contar con pruebas automatizadas. |
| RNF-13 | Contar con documentación técnica. |
| RNF-14 | Publicar el código en GitHub. |
| RNF-15 | Desplegar la API y mantenerla operativa. |

---

## 8. Entregables obligatorios

1. Repositorio público de GitHub con el código fuente completo.
2. API REST funcional con todos los módulos solicitados.
3. Archivos JSON utilizados para la persistencia.
4. Archivo `.env.example` sin secretos reales.
5. `README.md` con instalación, ejecución y descripción.
6. Documentación OpenAPI y Swagger UI.
7. Colección Postman o Bruno con endpoints y ejemplos.
8. Pruebas automatizadas ejecutables mediante `npm test`.
9. URL pública de la API desplegada.
10. Evidencia de funcionamiento de los principales endpoints.
11. Presentación y sustentación técnica.

---

## 9. Rúbrica de evaluación (0 a 20 puntos)

La evaluación no considera únicamente que los endpoints funcionen: también se valorarán la arquitectura, la seguridad, la calidad del código y la capacidad del estudiante para explicar sus decisiones técnicas.

| Criterio | Puntaje |
| --- | ---: |
| 1. Arquitectura y organización | 2.0 |
| 2. HTTP y diseño REST | 2.0 |
| 3. Persistencia y módulos nativos | 2.0 |
| 4. Funcionalidades y reglas de negocio | 3.0 |
| 5. Validaciones y manejo de errores | 2.0 |
| 6. Autenticación y seguridad | 3.0 |
| 7. Pruebas automatizadas | 2.0 |
| 8. Documentación y despliegue | 2.0 |
| 9. Sustentación técnica | 2.0 |
| **TOTAL** | **20.0** |

### Criterio 1. Arquitectura y organización (0–2 puntos)

| Puntaje | Descriptor |
| ---: | --- |
| 2.0 | Arquitectura modular con separación correcta entre rutas, controladores, servicios, repositorios y middlewares. |
| 1.5 | Buena organización, pero algunas responsabilidades están mezcladas. |
| 1.0 | Organización básica, con poca separación de responsabilidades. |
| 0.5 | La mayoría de la lógica está concentrada en pocos archivos. |
| 0 | No existe organización adecuada o el proyecto no funciona. |

### Criterio 2. HTTP y diseño REST (0–2 puntos)

| Puntaje | Descriptor |
| ---: | --- |
| 2.0 | Utiliza correctamente métodos HTTP, rutas REST, parámetros, query strings, cabeceras y códigos de estado. |
| 1.5 | Diseño REST adecuado con errores menores. |
| 1.0 | Endpoints funcionales, pero con uso incorrecto de algunos métodos o códigos HTTP. |
| 0.5 | Rutas desorganizadas y respuestas inconsistentes. |
| 0 | No implementa correctamente una API REST. |

### Criterio 3. Persistencia y módulos nativos (0–2 puntos)

| Puntaje | Descriptor |
| ---: | --- |
| 2.0 | Persistencia JSON con `fs/promises`, operaciones asíncronas, módulos nativos y repositorios separados. Gestiona escrituras concurrentes. |
| 1.5 | Persistencia correcta, con deficiencias menores en archivos o separación. |
| 1.0 | Persiste información, pero presenta problemas de consistencia o manejo de errores. |
| 0.5 | Almacenamiento en memoria o persistencia incompleta. |
| 0 | No existe persistencia funcional. |

### Criterio 4. Funcionalidades y reglas de negocio (0–3 puntos)

| Puntaje | Descriptor |
| ---: | --- |
| 3.0 | Implementa módulos, CRUD, relaciones, filtros, paginación, estadísticas y reglas de negocio. |
| 2.5 | Implementa casi todas las funcionalidades, con omisiones menores. |
| 2.0 | Módulos principales implementados, pero faltan varias operaciones o reglas. |
| 1.0 | CRUD básico con pocas reglas de negocio. |
| 0.5 | Funcionalidades incompletas y poco relacionadas. |
| 0 | No presenta funcionalidades operativas. |

### Criterio 5. Validaciones y manejo de errores (0–2 puntos)

| Puntaje | Descriptor |
| ---: | --- |
| 2.0 | Zod para `body`, `params` y `query`, middleware reutilizable, `AppError`, manejo centralizado y respuestas consistentes. |
| 1.5 | Validaciones y manejo de errores con algunas inconsistencias. |
| 1.0 | Valida algunos campos y utiliza manejo de errores básico. |
| 0.5 | Validaciones insuficientes y errores sin controlar. |
| 0 | No implementa validaciones ni manejo adecuado. |

### Criterio 6. Autenticación y seguridad (0–3 puntos)

| Puntaje | Descriptor |
| ---: | --- |
| 3.0 | Registro, login, hashing, JWT con expiración, middlewares, roles, propiedad de recursos y medidas básicas de seguridad. |
| 2.5 | Autenticación y autorización correctas, con alguna deficiencia menor. |
| 2.0 | Autenticación implementada, con limitaciones en autorización o seguridad. |
| 1.0 | Login y JWT, pero sin control adecuado de permisos. |
| 0.5 | Autenticación incompleta o insegura. |
| 0 | No implementa autenticación. |

### Criterio 7. Pruebas automatizadas (0–2 puntos)

| Puntaje | Descriptor |
| ---: | --- |
| 2.0 | `node:test`, `assert` y Supertest; casos exitosos y fallidos, con datos aislados. |
| 1.5 | Pruebas funcionales, pero con cobertura limitada. |
| 1.0 | Algunas pruebas básicas de endpoints. |
| 0.5 | Pruebas incompletas o que no se ejecutan correctamente. |
| 0 | No presenta pruebas automatizadas. |

### Criterio 8. Documentación y despliegue (0–2 puntos)

| Puntaje | Descriptor |
| ---: | --- |
| 2.0 | README completo, OpenAPI/Swagger, colección HTTP, repositorio organizado y API desplegada y funcional con persistencia. |
| 1.5 | Documentación y despliegue funcional, con omisiones. |
| 1.0 | Documentación básica y despliegue parcial. |
| 0.5 | Únicamente repositorio o documentación incompleta. |
| 0 | Sin documentación ni despliegue. |

### Criterio 9. Sustentación técnica (0–2 puntos)

| Puntaje | Descriptor |
| ---: | --- |
| 2.0 | Explica arquitectura, justifica decisiones, demuestra endpoints y responde preguntas técnicas. |
| 1.5 | Explica adecuadamente, con algunas dificultades técnicas. |
| 1.0 | Conoce las funcionalidades, pero tiene dificultades para explicar la implementación. |
| 0.5 | No justifica decisiones importantes o no demuestra comprensión. |
| 0 | No sustenta o no demuestra conocimiento del proyecto. |

---

## 10. Condiciones de entrega y sustentación

- **Condición 1. Funcionamiento real.** No se aceptarán endpoints que devuelvan información estática simulando operaciones CRUD. Las operaciones deberán modificar los archivos JSON y conservar los cambios después de reiniciar el servidor.
- **Condición 2. Seguridad comprobable.** Durante la sustentación se verificará que un usuario sin token no acceda a rutas protegidas; un usuario normal no consulte incidencias ajenas; un técnico no se asigne permisos de administrador; un usuario no modifique su propio rol; no se almacenen contraseñas en texto plano; y un token inválido o expirado no permita acceder.
- **Condición 3. Pruebas reales.** El estudiante ejecutará `npm test` durante la sustentación y demostrará que las pruebas funcionan.
- **Condición 4. Despliegue.** El docente realizará peticiones a la API desplegada mediante Postman o Bruno. No será suficiente presentar capturas de pantalla.
- **Condición 5. Autoría.** Cada estudiante explicará las partes principales del código. En proyectos grupales, el docente podrá formular preguntas individuales sobre cualquier módulo.

---

## 11. Distribución sugerida del trabajo

| Etapa | Trabajo | Entrega |
| --- | --- | --- |
| Semana 1 | Servidor Node.js, módulos y persistencia JSON. | Servidor funcional y repositorios. |
| Semana 2 | Express, rutas, CRUD, Zod y errores. | API de incidencias funcional. |
| Semana 3 | Relaciones, filtros, paginación y estadísticas. | Módulos completos. |
| Semana 4 | JWT, seguridad, pruebas y despliegue. | Proyecto terminado. |

Se realizarán dos revisiones de avance, en las clases 4 y 6, según el esquema de evaluación del sílabo.

---

## 12. Tecnologías permitidas y prohibidas

| Permitidas | Prohibidas |
| --- | --- |
| Node.js y Express 5 | React, Angular, Vue, Astro u otros frameworks frontend |
| JavaScript ES Modules | HTML, CSS y JavaScript para construir interfaces |
| Zod | MySQL, PostgreSQL, SQLite, MongoDB u otras bases de datos |
| bcrypt o scrypt; JWT | Prisma, Sequelize, Mongoose u otros ORM |
| Helmet, Morgan, rate limiting | Firebase, Supabase u otros servicios de persistencia |
| `node:test`, `assert` y Supertest | Servicios externos para almacenar los datos |
| Swagger / OpenAPI | TypeScript |
| Git, GitHub, Postman o Bruno | Copiar proyectos completos o plantillas sin desarrollar la solución |
