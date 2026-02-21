import { useState, useCallback } from 'react';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import { PDFFile } from '@/types/pdf';
import { v4 as uuidv4 } from 'uuid';

export const usePDFPicker = () => {
  const [files, setFiles] = useState<PDFFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pickPDF = useCallback(async (multiple: boolean = true) => {
    setLoading(true);
    setError(null);

    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        multiple,
        copyToCacheDirectory: true,
      });

      if (result.canceled) {
        setLoading(false);
        return [];
      }

      const newFiles: PDFFile[] = result.assets.map((asset) => ({
        id: uuidv4(),
        name: asset.name,
        uri: asset.uri,
        size: asset.size ?? 0,
        mimeType: asset.mimeType ?? 'application/pdf',
      }));

      if (multiple) {
        setFiles((prev) => [...prev, ...newFiles]);
      } else {
        setFiles(newFiles);
      }

      setLoading(false);
      return newFiles;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to pick PDF';
      setError(errorMessage);
      setLoading(false);
      return [];
    }
  }, []);

  const removeFile = useCallback((id: string) => {
    setFiles((prev) => prev.filter((file) => file.id !== id));
  }, []);

  const clearFiles = useCallback(() => {
    setFiles([]);
    setError(null);
  }, []);

  const reorderFiles = useCallback((fromIndex: number, toIndex: number) => {
    setFiles((prev) => {
      const newFiles = [...prev];
      const [removed] = newFiles.splice(fromIndex, 1);
      newFiles.splice(toIndex, 0, removed);
      return newFiles;
    });
  }, []);

  const setFilesDirect = useCallback((newFiles: PDFFile[]) => {
    setFiles(newFiles);
  }, []);

  return {
    files,
    loading,
    error,
    pickPDF,
    removeFile,
    clearFiles,
    reorderFiles,
    setFiles: setFilesDirect,
  };
};
