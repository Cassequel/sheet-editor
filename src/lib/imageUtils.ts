import type { CanonicalImage } from '../types';

const MAX_DIMENSION = 3500;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode image'));
    img.src = src;
  });
}

/** Loads a File into a canonical working image, downscaling oversized photos
 * so canvas rendering and localStorage stay within reasonable size/perf limits. */
export async function loadCanonicalImage(file: File): Promise<CanonicalImage> {
  const dataUrl = await readFileAsDataUrl(file);
  const img = await loadImageElement(dataUrl);
  const { naturalWidth: width, naturalHeight: height } = img;

  const largestDimension = Math.max(width, height);
  if (largestDimension <= MAX_DIMENSION) {
    return { dataUrl, width, height };
  }

  const scale = MAX_DIMENSION / largestDimension;
  const targetWidth = Math.round(width * scale);
  const targetHeight = Math.round(height * scale);

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: targetWidth,
    height: targetHeight,
  };
}

export function loadImage(dataUrl: string): Promise<HTMLImageElement> {
  return loadImageElement(dataUrl);
}
