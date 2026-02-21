export type PDFFile = {
  id: string;
  name: string;
  uri: string;
  size: number;
  pageCount?: number;
  mimeType: string;
};

export type CompressionLevel = 'small' | 'medium' | 'high';

export type CompressionPreset = {
  label: string;
  description: string;
  quality: number;
  useFlate: boolean;
};

export type ProcessingStatus = 'idle' | 'processing' | 'success' | 'error';

export type ProcessingResult = {
  success: boolean;
  uri?: string;
  error?: string;
  originalSize?: number;
  compressedSize?: number;
};
