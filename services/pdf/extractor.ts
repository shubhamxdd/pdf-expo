import { PDFDocument, PDFName, PDFArray, PDFString, PDFRawStream } from 'pdf-lib';
import { File, Paths } from 'expo-file-system';
import { ProcessingResult } from '@/types/pdf';

interface TextContent {
  text: string;
  pageCount: number;
}

const decodePDFStream = (stream: PDFRawStream): string => {
  try {
    const bytes = stream.getContents();
    return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
  } catch {
    return '';
  }
};

const extractTextFromObject = (obj: unknown): string => {
  let text = '';
  
  if (obj instanceof PDFString) {
    try {
      text = obj.decodeText();
    } catch {
      text = obj.asString();
    }
  } else if (obj instanceof PDFArray) {
    for (let i = 0; i < obj.size(); i++) {
      text += extractTextFromObject(obj.get(i)) + ' ';
    }
  }
  
  return text;
};

export const extractTextFromPDF = async (uri: string): Promise<ProcessingResult & { text?: string; pageCount?: number }> => {
  try {
    const pdfFile = new File(uri);
    const pdfBytes = await pdfFile.base64();
    
    const pdfBuffer = Uint8Array.from(atob(pdfBytes), c => c.charCodeAt(0));
    const pdf = await PDFDocument.load(pdfBuffer, { 
      ignoreEncryption: true,
      updateMetadata: false,
    });
    
    const pageCount = pdf.getPageCount();
    let extractedText = '';
    
    const pages = pdf.getPages();
    for (let i = 0; i < pages.length; i++) {
      extractedText += `--- Page ${i + 1} ---\n`;
      
      const page = pages[i];
      const contents = page.node.lookup(PDFName.of('Contents'));
      
      if (contents instanceof PDFRawStream) {
        extractedText += decodePDFStream(contents) + '\n';
      } else if (contents instanceof PDFArray) {
        for (let j = 0; j < contents.size(); j++) {
          const stream = contents.get(j);
          if (stream instanceof PDFRawStream) {
            extractedText += decodePDFStream(stream);
          }
        }
        extractedText += '\n';
      }
    }
    
    const textContent = extractedText
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '')
      .replace(/BT/g, '')
      .replace(/ET/g, '')
      .replace(/T[jJm]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    
    if (!textContent || textContent.length < 10) {
      return {
        success: false,
        error: 'No extractable text found. This PDF may contain scanned images or encrypted content.',
        pageCount,
      };
    }
    
    return {
      success: true,
      text: textContent,
      pageCount,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to extract text from PDF',
    };
  }
};

export const saveTextToFile = async (text: string, originalName: string): Promise<ProcessingResult> => {
  try {
    const fileName = originalName.replace('.pdf', '_extracted.txt');
    const timestamp = Date.now();
    const outputFile = new File(Paths.document, `${fileName}_${timestamp}.txt`);
    
    await outputFile.write(text);

    return {
      success: true,
      uri: outputFile.uri,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to save text file',
    };
  }
};
