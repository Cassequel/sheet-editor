import { useCallback, useEffect, useRef, useState } from 'react';
import type { Annotation, Tool } from '../types';
import { drawScene, type ScenePreview } from '../lib/canvasRender';
import { screenToImage } from '../lib/coords';
import { hitTestAnnotations } from '../lib/hitTest';

const MIN_CIRCLE_RADIUS = 6;
const TAP_MOVE_THRESHOLD = 8;

interface DragOverride {
  id: string;
  dx: number;
  dy: number;
}

interface CanvasStageProps {
  image: HTMLImageElement;
  imageWidth: number;
  imageHeight: number;
  annotations: Annotation[];
  tool: Tool;
  color: string;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onAddAnnotation: (annotation: Annotation) => void;
  onUpdateAnnotation: (id: string, patch: Partial<Annotation>) => void;
  onRequestLabel: (imagePoint: { x: number; y: number }, clientX: number, clientY: number) => void;
}

function withDragOverride(annotations: Annotation[], override: DragOverride | null): Annotation[] {
  if (!override) return annotations;
  return annotations.map((a) => {
    if (a.id !== override.id) return a;
    if (a.type === 'circle') {
      return { ...a, cx: a.cx + override.dx, cy: a.cy + override.dy };
    }
    return { ...a, x: a.x + override.dx, y: a.y + override.dy };
  });
}

export function CanvasStage({
  image,
  imageWidth,
  imageHeight,
  annotations,
  tool,
  color,
  selectedId,
  onSelect,
  onAddAnnotation,
  onUpdateAnnotation,
  onRequestLabel,
}: CanvasStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [preview, setPreview] = useState<ScenePreview | null>(null);
  const [dragOverride, setDragOverride] = useState<DragOverride | null>(null);

  const drawStateRef = useRef<
    | { mode: 'circle'; start: { x: number; y: number } }
    | { mode: 'tap'; startClient: { x: number; y: number } }
    | { mode: 'move'; id: string; start: { x: number; y: number } }
    | null
  >(null);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawScene(ctx, {
      image,
      imageWidth,
      imageHeight,
      annotations: withDragOverride(annotations, dragOverride),
      selectedId,
      preview,
    });
  }, [image, imageWidth, imageHeight, annotations, selectedId, preview, dragOverride]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas || !imageWidth || !imageHeight) return;

    const resize = () => {
      const displayWidth = container.clientWidth;
      const displayHeight = displayWidth * (imageHeight / imageWidth);
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.round(displayWidth * dpr));
      canvas.height = Math.max(1, Math.round(displayHeight * dpr));
      canvas.style.width = `${displayWidth}px`;
      canvas.style.height = `${displayHeight}px`;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const scaleFactor = displayWidth / imageWidth;
        ctx.setTransform(dpr * scaleFactor, 0, 0, dpr * scaleFactor, 0, 0);
      }
      draw();
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageWidth, imageHeight]);

  useEffect(() => {
    draw();
  }, [draw]);

  const getImagePoint = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return { x: 0, y: 0 };
      return screenToImage(clientX, clientY, canvas, imageWidth, imageHeight);
    },
    [imageWidth, imageHeight],
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.setPointerCapture(e.pointerId);
      const point = getImagePoint(e.clientX, e.clientY);

      if (tool === 'circle') {
        drawStateRef.current = { mode: 'circle', start: point };
        setPreview({ cx: point.x, cy: point.y, rx: 0, ry: 0, color });
      } else if (tool === 'label') {
        drawStateRef.current = { mode: 'tap', startClient: { x: e.clientX, y: e.clientY } };
      } else {
        const ctx = canvas.getContext('2d');
        const hit = ctx ? hitTestAnnotations(ctx, point.x, point.y, annotations, imageWidth) : null;
        onSelect(hit ? hit.id : null);
        if (hit) {
          drawStateRef.current = { mode: 'move', id: hit.id, start: point };
        }
      }
    },
    [tool, color, annotations, imageWidth, onSelect, getImagePoint],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const dragState = drawStateRef.current;
      if (!dragState) return;
      const point = getImagePoint(e.clientX, e.clientY);

      if (dragState.mode === 'circle') {
        const cx = (dragState.start.x + point.x) / 2;
        const cy = (dragState.start.y + point.y) / 2;
        const rx = Math.abs(point.x - dragState.start.x) / 2;
        const ry = Math.abs(point.y - dragState.start.y) / 2;
        setPreview({ cx, cy, rx, ry, color });
      } else if (dragState.mode === 'move') {
        setDragOverride({
          id: dragState.id,
          dx: point.x - dragState.start.x,
          dy: point.y - dragState.start.y,
        });
      }
    },
    [getImagePoint, color],
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const dragState = drawStateRef.current;
      drawStateRef.current = null;

      if (!dragState) return;

      if (dragState.mode === 'circle') {
        const point = getImagePoint(e.clientX, e.clientY);
        const cx = (dragState.start.x + point.x) / 2;
        const cy = (dragState.start.y + point.y) / 2;
        const rx = Math.abs(point.x - dragState.start.x) / 2;
        const ry = Math.abs(point.y - dragState.start.y) / 2;
        setPreview(null);
        if (rx >= MIN_CIRCLE_RADIUS && ry >= MIN_CIRCLE_RADIUS) {
          onAddAnnotation({
            id: crypto.randomUUID(),
            type: 'circle',
            color,
            cx,
            cy,
            rx,
            ry,
          });
        }
      } else if (dragState.mode === 'tap') {
        const dx = e.clientX - dragState.startClient.x;
        const dy = e.clientY - dragState.startClient.y;
        if (Math.hypot(dx, dy) < TAP_MOVE_THRESHOLD) {
          const point = getImagePoint(e.clientX, e.clientY);
          onRequestLabel(point, e.clientX, e.clientY);
        }
      } else if (dragState.mode === 'move') {
        if (dragOverride) {
          const target = annotations.find((a) => a.id === dragState.id);
          if (target) {
            if (target.type === 'circle') {
              onUpdateAnnotation(target.id, {
                cx: target.cx + dragOverride.dx,
                cy: target.cy + dragOverride.dy,
              });
            } else {
              onUpdateAnnotation(target.id, {
                x: target.x + dragOverride.dx,
                y: target.y + dragOverride.dy,
              });
            }
          }
        }
        setDragOverride(null);
      }
    },
    [getImagePoint, color, onAddAnnotation, onRequestLabel, dragOverride, annotations, onUpdateAnnotation],
  );

  return (
    <div className="canvas-stage" ref={containerRef}>
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{ touchAction: 'none' }}
      />
    </div>
  );
}
