import { crearApp } from "./app.js";
import { getEnv } from "./config/env.js";
import { asegurarAdminInicial } from "./utils/seed.js";

const env = getEnv();
const app = crearApp({ storageDir: env.STORAGE_DIR, env });

await asegurarAdminInicial(app.locals.repositorios.usuarios, env);

app.listen(env.PORT, (error) => {
  if (error) {
    console.error("Error al iniciar el servidor:", error);
    process.exit(1);
  }
  console.log(
    `Servidor ejecutándose en http://localhost:${env.PORT} (${env.NODE_ENV})`,
  );
});
