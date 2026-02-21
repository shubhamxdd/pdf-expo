import { PDFDocument } from 'pdf-lib';
import { File, Paths, Directory } from 'expo-file-system';
import { PDFFile, ProcessingResult } from '@/types/pdf';
import { generateFileName } from '@/utils/constants';

export const mergePDFs = async (files: PDFFile[]): Promise<ProcessingResult> => {
  try {
    if (files.length < 2) {
      return { success: false, error: 'At least 2 PDFs required for merging' };
    }

    const mergedPdf = await PDFDocument.create();
    let totalPages = 0;

    for (const file of files) {
      const pdfFile = new File(file.uri);
      const pdfBytes = await pdfFile.base64();
      
      const pdfBuffer = Uint8Array.from(atob(pdfBytes), c => c.charCodeAt(0));
      const pdf = await PDFDocument.load(pdfBuffer);
      
      const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
      copiedPages.forEach((page) => {
        mergedPdf.addPage(page);
        totalPages++;
      });
    }

    const mergedPdfBytes = await mergedPdf.save();
    const base64 = btoa(String.fromCharCode(...mergedPdfBytes));
    
    const fileName = generateFileName('merged', 'pdfs');
    const outputFile = new File(Paths.document, fileName);
    await outputFile.write(base64);

    return {
      success: true,
      uri: outputFile.uri,
      originalSize: files.reduce((sum, f) => sum + f.size, 0),
      compressedSize: mergedPdfBytes.length,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to merge PDFs',
    };
  }
};

export const getPageCount = async (uri: string): Promise<number> => {
  try {
    const pdfFile = new File(uri);
    const pdfBytes = await pdfFile.base64();
    
    const pdfBuffer = Uint8Array.from(atob(pdfBytes), c => c.charCodeAt(0));
    const pdf = await PDFDocument.load(pdfBuffer);
    return pdf.getPageCount();
  } catch {
    return 0;
  }
};
