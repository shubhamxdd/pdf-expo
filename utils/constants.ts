import { CompressionLevel, CompressionPreset } from '@/types/pdf';

export const APP_NAME = 'Pocket PDF Toolkit';

export const COMPRESSION_PRESETS: Record<CompressionLevel, CompressionPreset> = {
  small: {
    label: 'Small',
    description: 'Best for email (72 DPI)',
    quality: 0.3,
    useFlate: true,
  },
  medium: {
    label: 'Medium',
    description: 'Balanced quality (150 DPI)',
    quality: 0.6,
    useFlate: true,
  },
  high: {
    label: 'High Quality',
    description: 'Best quality (300 DPI)',
    quality: 0.9,
    useFlate: false,
  },
};

export const COLORS = {
  primary: '#2563EB',
  secondary: '#64748B',
  success: '#22C55E',
  error: '#EF4444',
  warning: '#F59E0B',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  text: '#1E293B',
  textSecondary: '#64748B',
  border: '#E2E8F0',
};

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const generateFileName = (base: string, suffix: string): string => {
  const timestamp = Date.now();
  const cleanBase = base.replace('.pdf', '').replace(/[^a-zA-Z0-9]/g, '_');
  return `${cleanBase}_${suffix}_${timestamp}.pdf`;
};
