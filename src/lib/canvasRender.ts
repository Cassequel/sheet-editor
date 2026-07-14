import type { Annotation, CircleAnnotation, LabelAnnotation } from '../types';
import { labelText } from '../types';

const CIRCLE_LINE_WIDTH_RATIO = 0.006;
const FONT_SIZE_RATIO = 0.022;
const MIN_LINE_WIDTH = 2;
const MIN_FONT_SIZE = 14;

export function circleLineWidth(imageWidth: number): number {
  return Math.max(MIN_LINE_WIDTH, imageWidth * CIRCLE_LINE_WIDTH_RATIO);
}

export function labelFontSize(imageWidth: number): number {
  return Math.max(MIN_FONT_SIZE, imageWidth * FONT_SIZE_RATIO);
}

export function setLabelFont(ctx: CanvasRenderingContext2D, imageWidth: number): void {
  ctx.font = `700 ${labelFontSize(imageWidth)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
}

export function drawBaseImage(
  ctx: CanvasRenderingContext2D,
  image: CanvasImageSource,
  width: number,
  height: number,
): void {
  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(image, 0, 0, width, height);
}

export function drawCircle(
  ctx: CanvasRenderingContext2D,
  ann: CircleAnnotation,
  imageWidth: number,
): void {
  ctx.save();
  ctx.strokeStyle = ann.color;
  ctx.lineWidth = circleLineWidth(imageWidth);
  ctx.beginPath();
  ctx.ellipse(ann.cx, ann.cy, ann.rx, ann.ry, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function drawLabel(
  ctx: CanvasRenderingContext2D,
  ann: LabelAnnotation,
  imageWidth: number,
): void {
  ctx.save();
  setLabelFont(ctx, imageWidth);
  const text = labelText(ann);
  const fontSize = labelFontSize(imageWidth);
  const metrics = ctx.measureText(text);
  const pad = fontSize * 0.15;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.fillRect(
    ann.x - metrics.width / 2 - pad,
    ann.y - fontSize / 2 - pad,
    metrics.width + pad * 2,
    fontSize + pad * 2,
  );
  ctx.fillStyle = ann.color;
  ctx.fillText(text, ann.x, ann.y);
  ctx.restore();
}

export function drawSelectionHighlight(
  ctx: CanvasRenderingContext2D,
  ann: Annotation,
  imageWidth: number,
): void {
  ctx.save();
  ctx.strokeStyle = '#2f7bff';
  ctx.lineWidth = Math.max(1.5, imageWidth * 0.003);
  ctx.setLineDash([imageWidth * 0.01, imageWidth * 0.008]);
  if (ann.type === 'circle') {
    const pad = circleLineWidth(imageWidth) * 2;
    ctx.strokeRect(
      ann.cx - ann.rx - pad,
      ann.cy - ann.ry - pad,
      (ann.rx + pad) * 2,
      (ann.ry + pad) * 2,
    );
  } else {
    setLabelFont(ctx, imageWidth);
    const fontSize = labelFontSize(imageWidth);
    const metrics = ctx.measureText(labelText(ann));
    const pad = fontSize * 0.25;
    ctx.strokeRect(
      ann.x - metrics.width / 2 - pad,
      ann.y - fontSize / 2 - pad,
      metrics.width + pad * 2,
      fontSize + pad * 2,
    );
  }
  ctx.restore();
}

export interface ScenePreview {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  color: string;
}

export function drawScene(
  ctx: CanvasRenderingContext2D,
  params: {
    image: CanvasImageSource;
    imageWidth: number;
    imageHeight: number;
    annotations: Annotation[];
    selectedId?: string | null;
    preview?: ScenePreview | null;
  },
): void {
  const { image, imageWidth, imageHeight, annotations, selectedId, preview } = params;
  drawBaseImage(ctx, image, imageWidth, imageHeight);
  for (const ann of annotations) {
    if (ann.type === 'circle') {
      drawCircle(ctx, ann, imageWidth);
    } else {
      drawLabel(ctx, ann, imageWidth);
    }
  }
  if (preview) {
    ctx.save();
    ctx.strokeStyle = preview.color;
    ctx.lineWidth = circleLineWidth(imageWidth);
    ctx.setLineDash([imageWidth * 0.008, imageWidth * 0.006]);
    ctx.beginPath();
    ctx.ellipse(preview.cx, preview.cy, preview.rx, preview.ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  if (selectedId) {
    const selected = annotations.find((a) => a.id === selectedId);
    if (selected) drawSelectionHighlight(ctx, selected, imageWidth);
  }
}
