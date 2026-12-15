import { PDFParse } from 'pdf-parse';

/** Tope de caracteres que acepta talentia-ai en `cv_text` (ver contrato: MAX_CV_TEXT_CHARS). */
const MAX_CV_TEXT_CHARS = 100_000;

/**
 * Extrae el texto plano de un PDF de CV para mandárselo a la IA. Hoy la IA recibe `cv_text`
 * (el parseo de PDF vive aquí, en el backend). Recorta al tope del contrato para no provocar un 422.
 */
export async function extractPdfText(buffer: Buffer): Promise<string> {
  const parser = new PDFParse({ data: buffer });
  try {
    const result = await parser.getText();
    return result.text.trim().slice(0, MAX_CV_TEXT_CHARS);
  } finally {
    await parser.destroy();
  }
}
