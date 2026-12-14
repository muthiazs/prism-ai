import mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export interface ExtractedDocument {
  fileName: string;
  fileSizeKb: number;
  text: string;
  charCount: number;
}

export async function extractTextFromFile(file: File): Promise<ExtractedDocument> {
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  let text = '';

  if (ext === 'txt' || ext === 'md' || ext === 'csv' || ext === 'json') {
    text = await file.text();
  } else if (ext === 'docx') {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    text = result.value || '';
  } else if (ext === 'pdf') {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const pages: string[] = [];
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const content = await page.getTextContent();
      const pageText = content.items
        .map((item) => ('str' in item ? item.str : ''))
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (pageText) {
        pages.push(`[Halaman ${pageNum}]\n${pageText}`);
      }
    }
    text = pages.join('\n\n');
  } else {
    throw new Error(
      `Format file .${ext} belum didukung. Gunakan file .pdf, .docx, .txt, atau .md.`
    );
  }

  const cleaned = text.trim();
  if (!cleaned) {
    throw new Error(
      'Tidak ditemukan teks yang dapat dibaca di dalam dokumen ini (pastikan PDF bukan hasil scan gambar kosong).'
    );
  }

  return {
    fileName: file.name,
    fileSizeKb: Math.max(1, Math.round(file.size / 1024)),
    text: cleaned,
    charCount: cleaned.length,
  };
}
