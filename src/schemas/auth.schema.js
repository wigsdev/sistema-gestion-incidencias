import { z } from "zod";

export const registroBodySchema = z.object({
  nombres: z.string().trim().min(2, "Mínimo 2 caracteres").max(80),
  apellidos: z.string().trim().min(2, "Mínimo 2 caracteres").max(80),
  email: z.email("Correo electrónico inválido"),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    .max(100),
});

export const loginBodySchema = z.object({
  email: z.email("Correo electrónico inválido"),
  password: z.string().min(1, "La contraseña es obligatoria"),
});
