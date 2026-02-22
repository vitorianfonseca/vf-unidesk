import { z } from 'zod';

export const onboardingSchema = z.object({
  institutionId: z
    .string()
    .min(1, 'Seleciona uma instituição')
    .uuid('ID de instituição inválido'),

  institutionName: z
    .string()
    .min(1, 'Nome da instituição é obrigatório'),

  courseId: z
    .string()
    .uuid('ID de curso inválido')
    .optional()
    .or(z.literal('')),

  courseName: z
    .string()
    .optional()
    .or(z.literal('')),

  academicYear: z
    .string()
    .regex(/^[1-5]$/, 'Seleciona um ano válido (1-5)')
    .optional()
    .or(z.literal('')),

  currentSemester: z
    .string()
    .regex(/^[1-2]$/, 'Seleciona um semestre válido (1 ou 2)')
    .optional()
    .or(z.literal('')),
});

export const manualSubjectSchema = z.object({
  name: z
    .string()
    .min(3, 'Nome deve ter pelo menos 3 caracteres')
    .max(100, 'Nome muito longo')
    .refine((name) => name.trim().length >= 3, 'Nome não pode conter apenas espaços'),

  abbreviation: z
    .string()
    .min(2, 'Abreviação deve ter pelo menos 2 caracteres')
    .max(10, 'Abreviação muito longa')
    .regex(/^[A-Z0-9]+$/, 'Apenas letras maiúsculas e números')
    .optional()
    .or(z.literal('')),

  code: z
    .string()
    .regex(/^UC\d{4}$/, 'Código deve ter formato UC0000')
    .optional()
    .or(z.literal('')),
});
