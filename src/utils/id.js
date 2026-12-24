import { randomBytes } from "node:crypto";

/**
 * Genera un identificador único con prefijo semántico.
 * Ejemplo: generarId('inc') -> "inc_9f3a1c2b4e7d"
 */
export function generarId(prefijo) {
  if (!prefijo || typeof prefijo !== "string") {
    throw new Error("El prefijo del ID es obligatorio");
  }

  const aleatorio = randomBytes(6).toString("hex");
  return `${prefijo}_${aleatorio}`;
}
