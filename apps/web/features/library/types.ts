import { z } from 'zod';

export const listItemsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  type: z.enum(['text', 'url', 'image', 'file', 'voice']).optional(),
  state: z.enum(['raw', 'ocr_pending', 'ocr_processing', 'absorbed', 'error']).optional(),
});

export type ListItemsQuery = z.infer<typeof listItemsQuerySchema>;

export const updateItemSchema = z.object({
  title: z.string().max(500).optional(),
  content: z.string().max(100_000).optional(),
  state: z.enum(['raw', 'ocr_pending', 'ocr_processing', 'absorbed', 'error']).optional(),
});

export type UpdateItemInput = z.infer<typeof updateItemSchema>;
