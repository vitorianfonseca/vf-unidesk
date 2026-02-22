import { z } from 'zod';

// Email validator (Portuguese messages)
export const emailField = z
  .string()
  .min(1, 'Email é obrigatório')
  .email('Email inválido');

// Password validator
export const passwordField = z
  .string()
  .min(6, 'Password deve ter pelo menos 6 caracteres')
  .max(100, 'Password muito longa');

// UUID validator
export const uuidField = z
  .string()
  .uuid('ID inválido');

// Optional UUID (can be empty string or valid UUID)
export const optionalUuidField = z
  .string()
  .uuid('ID inválido')
  .optional()
  .or(z.literal(''));

// Date validator (ISO string)
export const dateField = z
  .string()
  .min(1, 'Data é obrigatória')
  .refine((date) => {
    const parsed = new Date(date);
    return !isNaN(parsed.getTime());
  }, 'Data inválida');

// Optional date
export const optionalDateField = z
  .string()
  .refine((date) => {
    if (!date) return true;
    const parsed = new Date(date);
    return !isNaN(parsed.getTime());
  }, 'Data inválida')
  .optional()
  .or(z.literal(''));

// Time validator (HH:MM format)
export const timeField = z
  .string()
  .regex(/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/, 'Hora inválida (formato HH:MM)');

// Grade validator (0-20 with 1 decimal place)
export const gradeField = z
  .number()
  .min(0, 'Nota deve estar entre 0 e 20')
  .max(20, 'Nota deve estar entre 0 e 20')
  .refine((val) => (val * 10) % 1 === 0, 'Nota pode ter no máximo 1 casa decimal');

// Academic year validator (1-5)
export const academicYearField = z
  .string()
  .regex(/^[1-5]$/, 'Ano académico inválido (1-5)');

// Semester validator (1-2)
export const semesterField = z
  .string()
  .regex(/^[1-2]$/, 'Semestre inválido (1 ou 2)');

// Optional text field (can be empty)
export const optionalTextField = (maxLength = 500) =>
  z
    .string()
    .max(maxLength, `Texto muito longo (máximo ${maxLength} caracteres)`)
    .optional()
    .or(z.literal(''));

// Required text field
export const requiredTextField = (minLength = 1, maxLength = 500) =>
  z
    .string()
    .min(minLength, `Campo deve ter pelo menos ${minLength} caracteres`)
    .max(maxLength, `Campo muito longo (máximo ${maxLength} caracteres)`);
