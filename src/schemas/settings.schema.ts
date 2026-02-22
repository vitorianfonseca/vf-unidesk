import { z } from 'zod';

export const settingsSchema = z.object({
  firstName: z
    .string()
    .min(1, 'Nome é obrigatório')
    .max(50, 'Nome muito longo')
    .optional()
    .or(z.literal('')),

  lastName: z
    .string()
    .min(1, 'Apelido é obrigatório')
    .max(50, 'Apelido muito longo')
    .optional()
    .or(z.literal('')),

  university: z
    .string()
    .max(200, 'Nome da instituição muito longo')
    .optional()
    .or(z.literal('')),

  course: z
    .string()
    .max(200, 'Nome do curso muito longo')
    .optional()
    .or(z.literal('')),

  academicYear: z
    .string()
    .regex(/^[1-5]$/, 'Ano académico inválido')
    .optional()
    .or(z.literal('')),

  currentSemester: z
    .string()
    .regex(/^[1-2]$/, 'Semestre inválido')
    .optional()
    .or(z.literal('')),

  theme: z.enum(['light', 'dark', 'system'], {
    errorMap: () => ({ message: 'Tema inválido' }),
  }),

  language: z.enum(['pt', 'en'], {
    errorMap: () => ({ message: 'Idioma inválido' }),
  }),

  emailNotifications: z.boolean(),
  pushNotifications: z.boolean(),
});
