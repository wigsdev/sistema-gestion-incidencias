import { crearApp } from "./app.js";
import { getEnv } from "./config/env.js";

const env = getEnv();
const app = crearApp({ storageDir: env.STORAGE_DIR });

app.listen(env.PORT, (error) => {
  if (error) {
    console.error("Error al iniciar el servidor:", error);
    process.exit(1);
  }
  console.log(
    `Servidor ejecutándose en http://localhost:${env.PORT} (${env.NODE_ENV})`,
  );
});
