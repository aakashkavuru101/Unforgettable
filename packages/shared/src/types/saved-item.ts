// ─── Saved Item ───────────────────────────────────────────────────────────────

export type ItemType = 'text' | 'url' | 'image' | 'file' | 'voice';

export type ItemState = 'raw' | 'ocr_pending' | 'ocr_processing' | 'absorbed' | 'error';

export interface SavedItem {
  id: string;
  userId: string;
  type: ItemType;
  title: string | null;
  content: string | null; // plain text content / transcription / OCR result
  sourceUrl: string | null; // original URL for web saves
  filePath: string | null; // relative path in object storage
  mimeType: string | null;
  sizeBytes: number | null;
  state: ItemState;
  errorMessage: string | null;
  createdAt: Date;
  updatedAt: Date;
}

// ─── API Shapes ───────────────────────────────────────────────────────────────

export interface SaveItemInput {
  type: ItemType;
  title?: string;
  content?: string;
  sourceUrl?: string;
  filePath?: string;
  mimeType?: string;
  sizeBytes?: number;
}

export interface UpdateItemInput {
  title?: string;
  content?: string;
  state?: ItemState;
}

export interface SearchResult {
  item: SavedItem;
  rank: number;
  headline: string | null;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  error: string | null;
}
