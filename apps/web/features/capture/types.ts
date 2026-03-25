import { z } from 'zod';
import type { SavedItem } from '@unforgettable/shared';

export const saveItemSchema = z.object({
  type: z.enum(['text', 'url', 'image', 'file', 'voice']),
  title: z.string().max(500).optional(),
  content: z.string().max(100_000).optional(),
  sourceUrl: z.string().url().max(2_000).optional(),
  filePath: z.string().max(1_000).optional(),
  mimeType: z.string().max(100).optional(),
  sizeBytes: z.number().int().nonnegative().optional(),
});

export type SaveItemInput = z.infer<typeof saveItemSchema>;

export interface CreateItemResult {
  item: SavedItem;
}
