import type { Annotation } from '../types';
import { drawScene } from './canvasRender';

export async function exportAnnotatedPng(
  image: HTMLImageElement,
  imageWidth: number,
  imageHeight: number,
  annotations: Annotation[],
): Promise<void> {
  const canvas = document.createElement('canvas');
  canvas.width = imageWidth;
  canvas.height = imageHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  drawScene(ctx, { image, imageWidth, imageHeight, annotations });

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/png'),
  );
  if (!blob) throw new Error('Failed to export PNG');

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  link.href = url;
  link.download = `sheet-music-annotated-${timestamp}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
