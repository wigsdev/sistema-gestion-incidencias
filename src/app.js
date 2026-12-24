import express from "express";
import { getEnv } from "./config/env.js";
import { manejarErrores } from "./middlewares/error.middleware.js";
import { rutaNoEncontrada } from "./middlewares/not-found.middleware.js";
import { crearRepositorios } from "./repositories/index.js";
import { crearRouterRaiz } from "./routes/index.js";
import { crearAlmacenJson } from "./utils/json-store.js";

export function crearApp(opciones = {}) {
  const app = express();
  const directorio = opciones.storageDir ?? getEnv().STORAGE_DIR;

  const almacen = crearAlmacenJson(directorio);
  const repositorios = crearRepositorios(almacen);

  app.use(express.json({ limit: "100kb" }));

  app.use(crearRouterRaiz({ repositorios }));

  app.use(rutaNoEncontrada);
  app.use(manejarErrores);

  return app;
}
