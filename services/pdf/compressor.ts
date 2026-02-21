import { PDFDocument } from 'pdf-lib';
import { File, Paths } from 'expo-file-system';
import { PDFFile, CompressionLevel, ProcessingResult, CompressionPreset } from '@/types/pdf';
import { COMPRESSION_PRESETS, generateFileName } from '@/utils/constants';

export const compressPDF = async (
  file: PDFFile,
  level: CompressionLevel
): Promise<ProcessingResult> => {
  try {
    const preset: CompressionPreset = COMPRESSION_PRESETS[level];
    
    const pdfFile = new File(file.uri);
    const pdfBytes = await pdfFile.base64();
    
    const pdfBuffer = Uint8Array.from(atob(pdfBytes), c => c.charCodeAt(0));
    const pdf = await PDFDocument.load(pdfBuffer);
    
    const compressedPdf = await PDFDocument.create();
    const copiedPages = await compressedPdf.copyPages(pdf, pdf.getPageIndices());
    copiedPages.forEach((page) => compressedPdf.addPage(page));

    compressedPdf.setTitle(pdf.getTitle() || file.name);
    compressedPdf.setSubject(pdf.getSubject() || '');
    compressedPdf.setCreator('Pocket PDF Toolkit');
    
    const compressedBytes = await compressedPdf.save({
      useObjectStreams: true,
    });

    const originalSize = file.size;
    const compressedSize = compressedBytes.length;
    
    const base64 = btoa(String.fromCharCode(...compressedBytes));
    const fileName = generateFileName(file.name.replace('.pdf', ''), `compressed_${level}`);
    const outputFile = new File(Paths.document, fileName);
    await outputFile.write(base64);

    return {
      success: true,
      uri: outputFile.uri,
      originalSize,
      compressedSize,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to compress PDF',
    };
  }
};

export const estimateCompression = (
  originalSize: number,
  level: CompressionLevel
): { estimatedSize: number; reduction: number } => {
  const factors: Record<CompressionLevel, number> = {
    small: 0.3,
    medium: 0.5,
    high: 0.85,
  };
  
  const estimatedSize = Math.round(originalSize * factors[level]);
  const reduction = Math.round((1 - factors[level]) * 100);
  
  return { estimatedSize, reduction };
};
