import React, { useEffect, useRef, useState } from 'react';
import { ClipboardPaste, ImagePlus, Shield, Sparkles } from 'lucide-react';
import {
  AnnotationItem,
  Box,
  Language,
  RedactionItem,
  StudioConfig,
  ToolMode,
} from '../types';
import { RenderLayout, renderStudioCanvas } from '../utils/renderCanvas';
import { t } from '../i18n';

interface CanvasStageProps {
  lang: Language;
  imageEl: HTMLImageElement | null;
  config: StudioConfig;
  redactions: RedactionItem[];
  annotations: AnnotationItem[];
  activeTool: ToolMode;
  activeColor: string;
  selectedRedactionId: string | null;
  selectedAnnotationId: string | null;
  onSelectRedaction: (id: string | null) => void;
  onSelectAnnotation: (id: string | null) => void;
  onAddManualRedaction: (box: Box) => void;
  onAddAnnotation: (ann: Omit<AnnotationItem, 'id'>) => void;
  onDropFile: (file: File) => void;
  onUploadClick: () => void;
  onLoadDemo: () => void;
}

export const CanvasStage: React.FC<CanvasStageProps> = ({
  lang,
  imageEl,
  config,
  redactions,
  annotations,
  activeTool,
  activeColor,
  selectedRedactionId,
  selectedAnnotationId,
  onSelectRedaction,
  onSelectAnnotation,
  onAddManualRedaction,
  onAddAnnotation,
  onDropFile,
  onUploadClick,
  onLoadDemo,
}) => {
  const copy = t(lang);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const layoutRef = useRef<RenderLayout | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);

  // Interactive drawing draft in image pixel coordinates
  const [draft, setDraft] = useState<{
    startX: number;
    startY: number;
    curX: number;
    curY: number;
  } | null>(null);

  // Render preview canvas whenever state changes
  useEffect(() => {
    if (!imageEl || !canvasRef.current) return;

    const previewRedactions = [...redactions];
    const previewAnnotations = [...annotations];

    if (draft) {
      if (activeTool === 'redact') {
        const x = Math.min(draft.startX, draft.curX);
        const y = Math.min(draft.startY, draft.curY);
        const w = Math.abs(draft.curX - draft.startX);
        const h = Math.abs(draft.curY - draft.startY);
        if (w > 4 && h > 4) {
          previewRedactions.push({
            id: '__draft__',
            box: { x, y, w, h },
            category: 'manual',
            label: 'Manual',
            enabled: true,
          });
        }
      } else if (activeTool === 'arrow' || activeTool === 'rect') {
        previewAnnotations.push({
          id: '__draft_ann__',
          type: activeTool,
          x: draft.startX,
          y: draft.startY,
          x2: draft.curX,
          y2: draft.curY,
          color: activeColor,
          strokeWidth: 4,
        });
      }
    }

    layoutRef.current = renderStudioCanvas(
      canvasRef.current,
      imageEl,
      config,
      previewRedactions,
      previewAnnotations,
      {
        scale: 1,
        selectedRedactionId,
        selectedAnnotationId,
        showOverlayGuides: true,
      }
    );
  }, [
    imageEl,
    config,
    redactions,
    annotations,
    draft,
    activeTool,
    activeColor,
    selectedRedactionId,
    selectedAnnotationId,
  ]);

  const toImageCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const layout = layoutRef.current;
    if (!canvas || !layout) return null;
    const rect = canvas.getBoundingClientRect();
    const scaleX = layout.canvasWidth / rect.width;
    const scaleY = layout.canvasHeight / rect.height;
    const canvasX = (e.clientX - rect.left) * scaleX;
    const canvasY = (e.clientY - rect.top) * scaleY;
    return {
      x: canvasX - layout.imgX,
      y: canvasY - layout.imgY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!imageEl) return;
    const pt = toImageCoords(e);
    if (!pt) return;

    if (activeTool === 'select') {
      // Hit-test annotations first (top layer)
      for (let i = annotations.length - 1; i >= 0; i--) {
        const ann = annotations[i];
        const minX = Math.min(ann.x, ann.x2 ?? ann.x) - 18;
        const maxX = Math.max(ann.x, ann.x2 ?? ann.x) + (ann.type === 'text' ? 140 : 18);
        const minY = Math.min(ann.y, ann.y2 ?? ann.y) - 18;
        const maxY = Math.max(ann.y, ann.y2 ?? ann.y) + 18;
        if (pt.x >= minX && pt.x <= maxX && pt.y >= minY && pt.y <= maxY) {
          onSelectAnnotation(ann.id);
          onSelectRedaction(null);
          return;
        }
      }

      // Hit-test redactions
      const pad = config.redactPadding + 4;
      for (let i = redactions.length - 1; i >= 0; i--) {
        const r = redactions[i];
        if (
          pt.x >= r.box.x - pad &&
          pt.x <= r.box.x + r.box.w + pad &&
          pt.y >= r.box.y - pad &&
          pt.y <= r.box.y + r.box.h + pad
        ) {
          onSelectRedaction(r.id);
          onSelectAnnotation(null);
          return;
        }
      }

      onSelectRedaction(null);
      onSelectAnnotation(null);
      return;
    }

    if (activeTool === 'step') {
      const nextStep =
        annotations.filter((a) => a.type === 'step').length + 1;
      onAddAnnotation({
        type: 'step',
        x: pt.x,
        y: pt.y,
        color: activeColor,
        strokeWidth: 3,
        stepNumber: nextStep,
      });
      return;
    }

    if (activeTool === 'text') {
      const text = window.prompt(copy.promptText);
      if (text && text.trim()) {
        onAddAnnotation({
          type: 'text',
          x: pt.x,
          y: pt.y,
          color: activeColor,
          strokeWidth: 3,
          text: text.trim(),
        });
      }
      return;
    }

    // Drag tools: redact, arrow, rect
    e.currentTarget.setPointerCapture(e.pointerId);
    setDraft({ startX: pt.x, startY: pt.y, curX: pt.x, curY: pt.y });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draft) return;
    const pt = toImageCoords(e);
    if (!pt) return;
    setDraft((prev) => (prev ? { ...prev, curX: pt.x, curY: pt.y } : null));
  };

  const handlePointerUp = () => {
    if (!draft) return;
    const dx = Math.abs(draft.curX - draft.startX);
    const dy = Math.abs(draft.curY - draft.startY);

    if (dx > 6 || dy > 6) {
      if (activeTool === 'redact') {
        onAddManualRedaction({
          x: Math.min(draft.startX, draft.curX),
          y: Math.min(draft.startY, draft.curY),
          w: Math.max(8, dx),
          h: Math.max(8, dy),
        });
      } else if (activeTool === 'arrow' || activeTool === 'rect') {
        onAddAnnotation({
          type: activeTool,
          x: draft.startX,
          y: draft.startY,
          x2: draft.curX,
          y2: draft.curY,
          color: activeColor,
          strokeWidth: 4,
        });
      }
    }
    setDraft(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(true);
  };

  const handleDragLeave = () => setIsDraggingFile(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onDropFile(file);
    }
  };

  const cursorClass =
    activeTool === 'select'
      ? 'cursor-default'
      : activeTool === 'text'
        ? 'cursor-text'
        : 'cursor-crosshair';

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`flex-1 relative flex items-center justify-center overflow-auto p-6 transition-colors ${
        isDraggingFile ? 'bg-indigo-500/10' : ''
      }`}
    >
      {!imageEl ? (
        <div
          className={`max-w-lg w-full rounded-3xl border-2 border-dashed p-10 text-center transition-all ${
            isDraggingFile
              ? 'border-indigo-400 bg-indigo-500/10 scale-[1.01]'
              : 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-700'
          }`}
        >
          <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-gradient-to-br from-indigo-500/20 via-purple-500/20 to-pink-500/20 border border-indigo-500/30 flex items-center justify-center">
            <ClipboardPaste className="w-8 h-8 text-indigo-400" />
          </div>
          <h2 className="text-lg font-semibold text-zinc-100 mb-2">
            {copy.dropTitle}
          </h2>
          <p className="text-xs text-zinc-400 leading-relaxed mb-7">
            {copy.dropSubtitle}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={onUploadClick}
              className="w-full sm:w-auto h-10 px-5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <ImagePlus className="w-4 h-4" />
              <span>{copy.dropActionUpload}</span>
            </button>
            <button
              onClick={onLoadDemo}
              className="w-full sm:w-auto h-10 px-4 rounded-xl text-xs font-medium text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/25 flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>{copy.dropActionDemo}</span>
            </button>
          </div>

          <div className="mt-8 pt-5 border-t border-zinc-800/80 flex items-center justify-center gap-2 text-[11px] text-zinc-500">
            <Shield className="w-3.5 h-3.5 text-emerald-500" />
            <span>{copy.privacyNote}</span>
          </div>
        </div>
      ) : (
        <div
          className={`relative rounded-xl overflow-hidden shadow-2xl ${
            config.backgroundId === 'transparent' && !config.useCustomGradient
              ? 'checkerboard'
              : ''
          }`}
        >
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className={`block max-w-full max-h-[calc(100vh-11rem)] w-auto h-auto select-none ${cursorClass}`}
          />
        </div>
      )}
    </div>
  );
};
