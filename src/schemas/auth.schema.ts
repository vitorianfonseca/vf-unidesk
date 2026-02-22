import { z } from 'zod';

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email é obrigatório')
    .email('Email inválido'),
  password: z
    .string()
    .min(6, 'Password deve ter pelo menos 6 caracteres'),
});

export const signupSchema = z.object({
  firstName: z
    .string()
    .min(1, 'Nome é obrigatório')
    .max(50, 'Nome muito longo'),
  lastName: z
    .string()
    .min(1, 'Apelido é obrigatório')
    .max(50, 'Apelido muito longo'),
  email: z
    .string()
    .min(1, 'Email é obrigatório')
    .email('Email inválido'),
  password: z
    .string()
    .min(6, 'Password deve ter pelo menos 6 caracteres')
    .max(100, 'Password muito longa'),
});
