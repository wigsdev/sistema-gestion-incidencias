import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { getEnv } from "./config/env.js";
import { manejarErrores } from "./middlewares/error.middleware.js";
import { rutaNoEncontrada } from "./middlewares/not-found.middleware.js";
import { crearLimitadores } from "./middlewares/rate-limit.middleware.js";
import { crearRepositorios } from "./repositories/index.js";
import { crearRouterRaiz } from "./routes/index.js";
import { crearAlmacenJson } from "./utils/json-store.js";

function resolverOrigenCors(corsOrigin) {
  if (corsOrigin === "*") return "*";
  return corsOrigin.split(",").map((origen) => origen.trim());
}

export function crearApp(opciones = {}) {
  const app = express();
  const env = opciones.env ?? getEnv();
  const directorio = opciones.storageDir ?? env.STORAGE_DIR;

  // Necesario detrás del proxy inverso de Railway para identificar IPs reales
  app.set("trust proxy", 1);

  // 1. Seguridad HTTP y observabilidad
  app.use(helmet());
  app.use(cors({ origin: resolverOrigenCors(env.CORS_ORIGIN) }));
  if (env.NODE_ENV !== "test") {
    app.use(morgan("dev"));
  }

  const { limitadorGeneral, limitadorLogin } = crearLimitadores(env, opciones);
  app.use(limitadorGeneral);

  // 2. Parseo de body JSON
  app.use(express.json({ limit: "100kb" }));

  // 3. Capas de persistencia y rutas
  const almacen = crearAlmacenJson(directorio);
  const repositorios = crearRepositorios(almacen);
  app.locals.repositorios = repositorios;
  app.use(crearRouterRaiz({ repositorios, env, limitadorLogin }));

  // 4. 404 y manejo centralizado de errores
  app.use(rutaNoEncontrada);
  app.use(manejarErrores);

  return app;
}
