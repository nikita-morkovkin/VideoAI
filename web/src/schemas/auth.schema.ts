import { z } from 'zod';

export const authFormSchema = z.object({
  email: z.string().trim().email('Введите корректный email'),
  password: z.string().min(6, 'Пароль должен содержать минимум 6 символов'),
  name: z.string().trim().max(80, 'Имя не должно превышать 80 символов').optional(),
});
