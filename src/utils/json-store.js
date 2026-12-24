import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIRECTORIO_POR_DEFECTO = path.resolve(__dirname, "../../storage");

export function crearAlmacenJson(directorio = DIRECTORIO_POR_DEFECTO) {
  const colas = new Map();

  // Ejecuta una operación después de la anterior sobre el mismo archivo
  function encolar(nombreArchivo, tarea) {
    const anterior = colas.get(nombreArchivo) ?? Promise.resolve();
    const siguiente = anterior.catch(() => {}).then(tarea);
    colas.set(nombreArchivo, siguiente);
    return siguiente;
  }

  async function escribirAtomico(rutaArchivo, datos) {
    await mkdir(directorio, { recursive: true });
    const rutaTemporal = `${rutaArchivo}.${randomUUID()}.tmp`;
    await writeFile(
      rutaTemporal,
      `${JSON.stringify(datos, null, 2)}\n`,
      "utf8",
    );
    await rename(rutaTemporal, rutaArchivo);
  }

  async function leerArchivo(rutaArchivo) {
    await mkdir(directorio, { recursive: true });
    try {
      const contenido = await readFile(rutaArchivo, "utf8");
      return JSON.parse(contenido);
    } catch (error) {
      if (error.code === "ENOENT") {
        await escribirAtomico(rutaArchivo, []);
        return [];
      }
      throw error;
    }
  }

  return {
    leer(nombreArchivo) {
      const rutaArchivo = path.join(directorio, nombreArchivo);
      return encolar(nombreArchivo, () => leerArchivo(rutaArchivo));
    },

    actualizar(nombreArchivo, mutador) {
      const rutaArchivo = path.join(directorio, nombreArchivo);
      return encolar(nombreArchivo, async () => {
        const registros = await leerArchivo(rutaArchivo);
        const resultado = await mutador(registros);
        await escribirAtomico(rutaArchivo, registros);
        return resultado;
      });
    },
  };
}
