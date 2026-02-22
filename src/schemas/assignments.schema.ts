import { z } from 'zod';

export const assignmentSchema = z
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

    description: z
      .string()
      .max(1000, 'Descrição muito longa')
      .optional()
      .or(z.literal('')),

    due_date: z
      .string()
      .refine(
        (date) => {
          if (!date) return true;
          const parsed = new Date(date);
          return !isNaN(parsed.getTime());
        },
        'Data inválida'
      )
      .optional()
      .or(z.literal('')),

    priority: z.enum(['low', 'medium', 'high'], {
      errorMap: () => ({ message: 'Prioridade inválida' }),
    }),
  })
  .refine(
    (data) => {
      if (!data.due_date) return true;
      const dueDate = new Date(data.due_date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return dueDate >= today;
    },
    {
      message: 'Data de entrega deve ser hoje ou no futuro',
      path: ['due_date'],
    }
  );
