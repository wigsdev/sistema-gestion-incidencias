import { crearApp } from "./app.js";
import { getEnv } from "./config/env.js";

const env = getEnv();
const app = crearApp({ storageDir: env.STORAGE_DIR });

app.listen(env.PORT, () => {
  console.log(
    `Servidor ejecutándose en http://localhost:${env.PORT} (${env.NODE_ENV})`,
  );
});
