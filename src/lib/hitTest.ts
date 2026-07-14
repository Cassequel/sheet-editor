import type { Annotation } from '../types';
import { labelText } from '../types';
import { labelFontSize, setLabelFont } from './canvasRender';

const HIT_PADDING_RATIO = 0.012;
const MIN_HIT_PADDING = 10;

function hitPadding(imageWidth: number): number {
  return Math.max(MIN_HIT_PADDING, imageWidth * HIT_PADDING_RATIO);
}

function pointInEllipse(
  px: number,
  py: number,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
): boolean {
  if (rx <= 0 || ry <= 0) return false;
  const dx = (px - cx) / rx;
  const dy = (py - cy) / ry;
  return dx * dx + dy * dy <= 1;
}

/** Finds the topmost annotation under an image-space point, or null. */
export function hitTestAnnotations(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  annotations: Annotation[],
  imageWidth: number,
): Annotation | null {
  const pad = hitPadding(imageWidth);
  for (let i = annotations.length - 1; i >= 0; i--) {
    const ann = annotations[i];
    if (ann.type === 'circle') {
      if (pointInEllipse(px, py, ann.cx, ann.cy, ann.rx + pad, ann.ry + pad)) {
        return ann;
      }
    } else {
      setLabelFont(ctx, imageWidth);
      const fontSize = labelFontSize(imageWidth);
      const width = ctx.measureText(labelText(ann)).width;
      const halfW = width / 2 + pad;
      const halfH = fontSize / 2 + pad;
      if (
        px >= ann.x - halfW &&
        px <= ann.x + halfW &&
        py >= ann.y - halfH &&
        py <= ann.y + halfH
      ) {
        return ann;
      }
    }
  }
  return null;
}
