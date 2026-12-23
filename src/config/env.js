import { existsSync } from 'node:fs';
import path from 'node:path';
import { z } from 'zod';

const envFilePath = path.resolve(process.cwd(), '.env');

if (process.env.NODE_ENV !== 'test' && existsSync(envFilePath)) {
  process.loadEnvFile(envFilePath);
}

const TEST_DEFAULT_JWT_SECRET = 'test_jwt_secret_key_min_32_characters_long';

export const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(3000),
    STORAGE_DIR: z.string().trim().min(1).default('./storage'),
    JWT_SECRET: z.string().trim().optional(),
    JWT_EXPIRES_IN: z.string().trim().min(1).default('2h'),
    CORS_ORIGIN: z.string().trim().min(1).default('*'),
    RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(900000),
    RATE_LIMIT_MAX: z.coerce.number().int().positive().default(100),
    LOGIN_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(10),
    ADMIN_NOMBRES: z.string().trim().min(1).default('Admin'),
    ADMIN_APELLIDOS: z.string().trim().min(1).default('Sistema'),
    ADMIN_EMAIL: z.email().optional(),
    ADMIN_PASSWORD: z.string().min(8).optional(),
  })
  .superRefine((data, ctx) => {
    const secret = data.JWT_SECRET || (data.NODE_ENV === 'test' ? TEST_DEFAULT_JWT_SECRET : '');
    if (secret.length < 16) {
      ctx.addIssue({
        code: 'custom',
        path: ['JWT_SECRET'],
        message: 'JWT_SECRET es obligatorio y debe tener al menos 16 caracteres',
      });
    }
  })
  .transform((data) => ({
    ...data,
    JWT_SECRET: data.JWT_SECRET || TEST_DEFAULT_JWT_SECRET,
  }));

/**
 * Valida y normaliza un objeto de variables de entorno.
 * Útil tanto para el arranque normal como para pruebas aisladas.
 */
export function parseEnv(rawEnv = process.env) {
  const result = envSchema.safeParse(rawEnv);

  if (!result.success) {
    const formatted = result.error.issues
      .map((issue) => `  - ${issue.path.join('.') || 'env'}: ${issue.message}`)
      .join('\n');

    throw new Error(`Error de configuración en variables de entorno:\n${formatted}`);
  }

  return {
    ...result.data,
    STORAGE_DIR: path.resolve(process.cwd(), result.data.STORAGE_DIR),
  };
}

let cachedEnv = null;

/**
 * Devuelve la configuración validada (lazy para facilitar pruebas y overrides).
 */
export function getEnv() {
  if (!cachedEnv) {
    cachedEnv = parseEnv(process.env);
  }
  return cachedEnv;
}

export function resetEnvCache() {
  cachedEnv = null;
}
