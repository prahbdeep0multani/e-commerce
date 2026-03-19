import { z } from 'zod';

export const addItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.coerce.number().int().min(1),
});

export const updateItemSchema = z.object({
  quantity: z.coerce.number().int().min(1),
});
