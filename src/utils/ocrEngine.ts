import { createWorker } from 'tesseract.js';
import { OcrProgress, OcrWord } from '../types';

export type OcrLanguage = 'eng' | 'chi_sim+eng';

/**
 * Runs 100% client-side WebAssembly OCR via Tesseract.js and extracts
 * word-level bounding boxes with line indices.
 */
export async function runLocalOcr(
  imageSrc: string,
  ocrLang: OcrLanguage,
  onProgress?: (p: OcrProgress) => void
): Promise<OcrWord[]> {
  onProgress?.({
    status: 'loading',
    progress: 10,
    message: 'Initializing local OCR engine...',
  });

  const worker = await createWorker(ocrLang, 1, {
    logger: (m) => {
      if (m.status === 'recognizing text') {
        onProgress?.({
          status: 'recognizing',
          progress: Math.min(99, Math.round(25 + m.progress * 74)),
          message: `Recognizing text (${Math.round(m.progress * 100)}%)`,
        });
      } else if (m.status === 'loading language traineddata') {
        onProgress?.({
          status: 'loading',
          progress: Math.min(24, Math.round(5 + m.progress * 19)),
          message: 'Loading local language model...',
        });
      }
    },
  });

  try {
    const result = await worker.recognize(imageSrc, {}, { blocks: true });
    const words: OcrWord[] = [];
    let lineCounter = 0;

    const blocks = result.data.blocks ?? [];
    for (const block of blocks) {
      for (const paragraph of block.paragraphs) {
        for (const line of paragraph.lines) {
          for (const word of line.words) {
            if (word.text && word.text.trim()) {
              words.push({
                text: word.text,
                bbox: {
                  x0: word.bbox.x0,
                  y0: word.bbox.y0,
                  x1: word.bbox.x1,
                  y1: word.bbox.y1,
                },
                lineIndex: lineCounter,
              });
            }
          }
          lineCounter++;
        }
      }
    }

    onProgress?.({
      status: 'done',
      progress: 100,
      message: 'Scan complete',
    });

    return words;
  } finally {
    await worker.terminate();
  }
}
