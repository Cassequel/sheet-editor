export interface ImagePoint {
  x: number;
  y: number;
}

/** Converts a pointer event's client coordinates into image-space pixels. */
export function screenToImage(
  clientX: number,
  clientY: number,
  canvas: HTMLCanvasElement,
  imageWidth: number,
  imageHeight: number,
): ImagePoint {
  const rect = canvas.getBoundingClientRect();
  const scaleX = imageWidth / rect.width;
  const scaleY = imageHeight / rect.height;
  return {
    x: (clientX - rect.left) * scaleX,
    y: (clientY - rect.top) * scaleY,
  };
}

/** Displayed CSS pixels per one image-space pixel, for sizing strokes/fonts on screen. */
export function displayScaleFactor(
  canvas: HTMLCanvasElement,
  imageWidth: number,
): number {
  const rect = canvas.getBoundingClientRect();
  return rect.width / imageWidth;
}
