import { useState, useCallback } from 'react';
import { mergePDFs } from '@/services/pdf';
import { PDFFile, ProcessingResult, ProcessingStatus } from '@/types/pdf';
import * as Sharing from 'expo-sharing';
import { File, Paths, Directory } from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';

export const usePDFMerger = () => {
  const [status, setStatus] = useState<ProcessingStatus>('idle');
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [progress, setProgress] = useState(0);

  const process = useCallback(async (files: PDFFile[]): Promise<ProcessingResult> => {
    setStatus('processing');
    setProgress(0);
    setResult(null);

    try {
      setProgress(25);
      const mergeResult = await mergePDFs(files);
      setProgress(100);

      if (mergeResult.success) {
        setStatus('success');
      } else {
        setStatus('error');
      }

      setResult(mergeResult);
      return mergeResult;
    } catch (error) {
      const errorResult: ProcessingResult = {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to merge PDFs',
      };
      setStatus('error');
      setResult(errorResult);
      return errorResult;
    }
  }, []);

  const share = useCallback(async () => {
    if (!result?.uri) return false;

    try {
      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        return false;
      }

      await Sharing.shareAsync(result.uri, {
        mimeType: 'application/pdf',
        dialogTitle: 'Share Merged PDF',
      });
      return true;
    } catch {
      return false;
    }
  }, [result]);

  const saveToGallery = useCallback(async (): Promise<boolean> => {
    if (!result?.uri) return false;

    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') return false;

      const asset = await MediaLibrary.createAssetAsync(result.uri);
      return !!asset;
    } catch {
      return false;
    }
  }, [result]);

  const saveToDownloads = useCallback(async (): Promise<boolean> => {
    if (!result?.uri) return false;

    try {
      const downloadsDir = new Directory(Paths.document, 'Downloads');
      
      if (!downloadsDir.exists) {
        downloadsDir.create({ intermediates: true, idempotent: true });
      }

      const fileName = result.uri.split('/').pop() || 'merged.pdf';
      const destFile = new File(downloadsDir, fileName);
      
      const sourceFile = new File(result.uri);
      const content = await sourceFile.base64();
      destFile.write(content, { encoding: 'base64' });
      
      return true;
    } catch {
      return false;
    }
  }, [result]);

  const reset = useCallback(() => {
    setStatus('idle');
    setResult(null);
    setProgress(0);
  }, []);

  return {
    status,
    result,
    progress,
    process,
    share,
    saveToGallery,
    saveToDownloads,
    reset,
  };
};
