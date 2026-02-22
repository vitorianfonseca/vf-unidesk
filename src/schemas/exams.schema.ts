import { z } from 'zod';

export const examSchema = z
  .object({
    title: z
      .string()
      .min(3, 'Título deve ter pelo menos 3 caracteres')
      .max(200, 'Título muito longo'),

    subject_id: z
      .string()
      .uuid('Seleciona uma cadeira válida')
      .optional()
      .or(z.literal('')),

    date: z
      .string()
      .min(1, 'Data é obrigatória')
      .refine((date) => {
        const parsed = new Date(date);
        return !isNaN(parsed.getTime());
      }, 'Data inválida'),

    time: z
      .string()
      .regex(/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/, 'Hora inválida (formato HH:MM)')
      .default('09:00'),

    room: z
      .string()
      .max(100, 'Nome da sala muito longo')
      .optional()
      .or(z.literal('')),

    type: z.enum(['normal', 'resit', 'special'], {
      errorMap: () => ({ message: 'Tipo de exame inválido' }),
    }),

    notes: z
      .string()
      .max(500, 'Notas muito longas')
      .optional()
      .or(z.literal('')),

    duration: z
      .number()
      .int('Duração deve ser um número inteiro')
      .min(15, 'Duração mínima: 15 minutos')
      .max(480, 'Duração máxima: 8 horas')
      .default(120),
  })
  .refine(
    (data) => {
      const examDateTime = new Date(`${data.date}T${data.time}`);
      const now = new Date();
      return examDateTime >= now;
    },
    {
      message: 'Data e hora do exame devem ser no futuro',
      path: ['date'],
    }
  );
