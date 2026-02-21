import { useState, useCallback } from 'react';
import { extractTextFromPDF, saveTextToFile } from '@/services/pdf';
import { ProcessingResult, ProcessingStatus } from '@/types/pdf';
import * as Sharing from 'expo-sharing';
import * as Clipboard from 'expo-clipboard';

interface ExtractionResult extends ProcessingResult {
  text?: string;
  pageCount?: number;
}

export const usePDFExtractor = () => {
  const [status, setStatus] = useState<ProcessingStatus>('idle');
  const [result, setResult] = useState<ExtractionResult | null>(null);
  const [extractedText, setExtractedText] = useState<string>('');

  const extract = useCallback(async (uri: string): Promise<ExtractionResult> => {
    setStatus('processing');
    setResult(null);
    setExtractedText('');

    try {
      const extractResult = await extractTextFromPDF(uri);

      if (extractResult.success) {
        setStatus('success');
        setExtractedText(extractResult.text || '');
      } else {
        setStatus('error');
      }

      setResult(extractResult);
      return extractResult;
    } catch (error) {
      const errorResult: ExtractionResult = {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to extract text',
      };
      setStatus('error');
      setResult(errorResult);
      return errorResult;
    }
  }, []);

  const copyToClipboard = useCallback(async (): Promise<boolean> => {
    if (!extractedText) return false;
    
    try {
      await Clipboard.setStringAsync(extractedText);
      return true;
    } catch {
      return false;
    }
  }, [extractedText]);

  const exportAsTxt = useCallback(async (originalName: string): Promise<ProcessingResult> => {
    if (!extractedText) {
      return { success: false, error: 'No text to export' };
    }

    try {
      const saveResult = await saveTextToFile(extractedText, originalName);
      return saveResult;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to export text',
      };
    }
  }, [extractedText]);

  const shareText = useCallback(async (): Promise<boolean> => {
    if (!result?.uri) return false;

    try {
      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) return false;

      await Sharing.shareAsync(result.uri, {
        mimeType: 'text/plain',
        dialogTitle: 'Share Extracted Text',
      });
      return true;
    } catch {
      return false;
    }
  }, [result]);

  const reset = useCallback(() => {
    setStatus('idle');
    setResult(null);
    setExtractedText('');
  }, []);

  return {
    status,
    result,
    extractedText,
    extract,
    copyToClipboard,
    exportAsTxt,
    shareText,
    reset,
  };
};
