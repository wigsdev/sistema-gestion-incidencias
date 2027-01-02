import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt);
const LONGITUD_CLAVE = 64;

export async function hashearPassword(passwordPlano) {
  const sal = randomBytes(16).toString("hex");
  const derivada = await scryptAsync(passwordPlano, sal, LONGITUD_CLAVE);
  return `${sal}:${derivada.toString("hex")}`;
}

export async function verificarPassword(passwordPlano, hashGuardado) {
  const [sal, claveHex] = hashGuardado.split(":");
  if (!sal || !claveHex) return false;

  const claveGuardada = Buffer.from(claveHex, "hex");
  const derivada = await scryptAsync(passwordPlano, sal, LONGITUD_CLAVE);

  if (claveGuardada.length !== derivada.length) return false;
  return timingSafeEqual(claveGuardada, derivada);
}
