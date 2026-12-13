import { BACKGROUND_PRESETS } from '../constants/presets';
import { AnnotationItem, RedactionItem, StudioConfig } from '../types';

export interface RenderLayout {
  canvasWidth: number;
  canvasHeight: number;
  imgX: number;
  imgY: number;
  imgW: number;
  imgH: number;
  titleBarHeight: number;
  framePadding: number;
}

/**
 * Computes exact pixel geometry of the output canvas and the embedded screenshot,
 * so mouse interaction coordinates map 1:1 with the rendered image.
 */
export function computeRenderLayout(
  imgW: number,
  imgH: number,
  config: StudioConfig
): RenderLayout {
  const titleBarHeight =
    config.frame === 'macos-dark' || config.frame === 'macos-light' ? 38 : 0;
  const framePadding = config.frame === 'glass' ? 12 : 0;

  const cardW = imgW + framePadding * 2;
  const cardH = imgH + titleBarHeight + framePadding * 2;

  let canvasWidth = cardW + config.padding * 2;
  let canvasHeight = cardH + config.padding * 2;

  if (config.aspectRatio !== 'auto') {
    const [rw, rh] = config.aspectRatio.split(':').map(Number);
    const targetRatio = rw / rh;
    const currentRatio = canvasWidth / canvasHeight;
    if (currentRatio < targetRatio) {
      canvasWidth = Math.round(canvasHeight * targetRatio);
    } else {
      canvasHeight = Math.round(canvasWidth / targetRatio);
    }
  }

  const cardX = Math.round((canvasWidth - cardW) / 2);
  const cardY = Math.round((canvasHeight - cardH) / 2);

  return {
    canvasWidth,
    canvasHeight,
    imgX: cardX + framePadding,
    imgY: cardY + framePadding + titleBarHeight,
    imgW,
    imgH,
    titleBarHeight,
    framePadding,
  };
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  config: StudioConfig
) {
  if (config.useCustomGradient) {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, config.customColor1);
    grad.addColorStop(1, config.customColor2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
    return;
  }

  const preset =
    BACKGROUND_PRESETS.find((b) => b.id === config.backgroundId) ??
    BACKGROUND_PRESETS[0];

  if (preset.type === 'transparent') {
    ctx.clearRect(0, 0, width, height);
    return;
  }

  if (preset.type === 'solid') {
    ctx.fillStyle = preset.colors[0] ?? '#18181b';
    ctx.fillRect(0, 0, width, height);
    return;
  }

  const angleRad = ((preset.angle ?? 135) * Math.PI) / 180;
  const cx = width / 2;
  const cy = height / 2;
  const len = Math.sqrt(width * width + height * height) / 2;
  const x0 = cx - Math.cos(angleRad) * len;
  const y0 = cy - Math.sin(angleRad) * len;
  const x1 = cx + Math.cos(angleRad) * len;
  const y1 = cy + Math.sin(angleRad) * len;

  const grad = ctx.createLinearGradient(x0, y0, x1, y1);
  preset.colors.forEach((c, idx) => {
    grad.addColorStop(
      preset.colors.length === 1 ? 0 : idx / (preset.colors.length - 1),
      c
    );
  });
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle radial highlight sheen for studio polish
  const sheen = ctx.createRadialGradient(
    width * 0.25,
    height * 0.15,
    0,
    width * 0.25,
    height * 0.15,
    Math.max(width, height) * 0.75
  );
  sheen.addColorStop(0, 'rgba(255,255,255,0.12)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, width, height);
}

function applyRedactionsToImageCanvas(
  img: HTMLImageElement,
  redactions: RedactionItem[],
  config: StudioConfig
): HTMLCanvasElement {
  const off = document.createElement('canvas');
  off.width = img.naturalWidth;
  off.height = img.naturalHeight;
  const ctx = off.getContext('2d')!;
  ctx.drawImage(img, 0, 0);

  const active = redactions.filter((r) => r.enabled);
  if (active.length === 0) return off;

  const pad = config.redactPadding;
  const intensity = config.redactIntensity;

  for (const item of active) {
    const style = item.style ?? config.redactStyle;
    const rx = Math.max(0, Math.floor(item.box.x - pad));
    const ry = Math.max(0, Math.floor(item.box.y - pad));
    const rw = Math.min(off.width - rx, Math.ceil(item.box.w + pad * 2));
    const rh = Math.min(off.height - ry, Math.ceil(item.box.h + pad * 2));
    if (rw <= 1 || rh <= 1) continue;

    ctx.save();
    drawRoundedRectPath(ctx, rx, ry, rw, rh, 6);
    ctx.clip();

    if (style === 'blur') {
      ctx.filter = `blur(${Math.max(4, intensity)}px)`;
      // Draw slightly expanded source region so edges don't bleed transparent
      const margin = intensity * 2;
      ctx.drawImage(
        img,
        Math.max(0, rx - margin),
        Math.max(0, ry - margin),
        Math.min(img.naturalWidth - Math.max(0, rx - margin), rw + margin * 2),
        Math.min(img.naturalHeight - Math.max(0, ry - margin), rh + margin * 2),
        Math.max(0, rx - margin),
        Math.max(0, ry - margin),
        Math.min(img.naturalWidth - Math.max(0, rx - margin), rw + margin * 2),
        Math.min(img.naturalHeight - Math.max(0, ry - margin), rh + margin * 2)
      );
      ctx.filter = 'none';
      // Subtle frost tint so the blurred redaction looks crisp & intentional
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.fillRect(rx, ry, rw, rh);
    } else if (style === 'mosaic') {
      const pixelSize = Math.max(4, Math.round(intensity * 0.85));
      const sw = Math.max(1, Math.ceil(rw / pixelSize));
      const sh = Math.max(1, Math.ceil(rh / pixelSize));
      const tmp = document.createElement('canvas');
      tmp.width = sw;
      tmp.height = sh;
      const tctx = tmp.getContext('2d')!;
      tctx.imageSmoothingEnabled = true;
      tctx.drawImage(img, rx, ry, rw, rh, 0, 0, sw, sh);

      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(tmp, 0, 0, sw, sh, rx, ry, rw, rh);
      ctx.imageSmoothingEnabled = true;
    } else {
      // Solid sleek redacted bar
      ctx.fillStyle = '#09090b';
      ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 1;
      ctx.strokeRect(rx + 0.5, ry + 0.5, rw - 1, rh - 1);
    }

    ctx.restore();
  }

  return off;
}

function drawArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  strokeWidth: number
) {
  const headLen = Math.max(14, strokeWidth * 3.8);
  const angle = Math.atan2(y2 - y1, x2 - x1);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = strokeWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 2;

  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2 - Math.cos(angle) * (headLen * 0.45), y2 - Math.sin(angle) * (headLen * 0.45));
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(
    x2 - headLen * Math.cos(angle - Math.PI / 6),
    y2 - headLen * Math.sin(angle - Math.PI / 6)
  );
  ctx.lineTo(
    x2 - headLen * Math.cos(angle + Math.PI / 6),
    y2 - headLen * Math.sin(angle + Math.PI / 6)
  );
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawAnnotations(
  ctx: CanvasRenderingContext2D,
  annotations: AnnotationItem[],
  offsetX: number,
  offsetY: number,
  selectedId?: string | null
) {
  for (const ann of annotations) {
    const x1 = ann.x + offsetX;
    const y1 = ann.y + offsetY;
    const x2 = (ann.x2 ?? ann.x) + offsetX;
    const y2 = (ann.y2 ?? ann.y) + offsetY;

    ctx.save();
    if (ann.type === 'arrow') {
      drawArrow(ctx, x1, y1, x2, y2, ann.color, ann.strokeWidth);
    } else if (ann.type === 'rect') {
      const rx = Math.min(x1, x2);
      const ry = Math.min(y1, y2);
      const rw = Math.abs(x2 - x1);
      const rh = Math.abs(y2 - y1);
      ctx.strokeStyle = ann.color;
      ctx.lineWidth = ann.strokeWidth;
      ctx.shadowColor = 'rgba(0,0,0,0.35)';
      ctx.shadowBlur = 8;
      drawRoundedRectPath(ctx, rx, ry, rw, rh, 8);
      ctx.stroke();
    } else if (ann.type === 'step') {
      const r = 16;
      ctx.shadowColor = 'rgba(0,0,0,0.4)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 3;
      ctx.fillStyle = ann.color;
      ctx.beginPath();
      ctx.arc(x1, y1, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      ctx.fillStyle = ann.color === '#ffffff' ? '#18181b' : '#ffffff';
      ctx.font = '700 15px ui-sans-serif, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(ann.stepNumber ?? 1), x1, y1 + 1);
    } else if (ann.type === 'text' && ann.text) {
      ctx.font = '600 18px ui-sans-serif, system-ui, -apple-system, sans-serif';
      const metrics = ctx.measureText(ann.text);
      const padX = 12;
      const padY = 7;
      const bw = metrics.width + padX * 2;
      const bh = 26 + padY * 2;

      ctx.shadowColor = 'rgba(0,0,0,0.35)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 3;
      ctx.fillStyle = ann.color;
      drawRoundedRectPath(ctx, x1, y1 - bh / 2, bw, bh, 8);
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.fillStyle = ann.color === '#ffffff' || ann.color === '#eab308' ? '#09090b' : '#ffffff';
      ctx.textBaseline = 'middle';
      ctx.fillText(ann.text, x1 + padX, y1 + 1);
    }

    if (selectedId && ann.id === selectedId) {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      const bx = Math.min(x1, x2) - 8;
      const by = Math.min(y1, y2) - 8;
      const bw = Math.max(24, Math.abs(x2 - x1)) + 16;
      const bh = Math.max(24, Math.abs(y2 - y1)) + 16;
      ctx.strokeRect(bx, by, bw, bh);
    }

    ctx.restore();
  }
}

export function renderStudioCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  config: StudioConfig,
  redactions: RedactionItem[],
  annotations: AnnotationItem[],
  options?: {
    scale?: number;
    selectedRedactionId?: string | null;
    selectedAnnotationId?: string | null;
    showOverlayGuides?: boolean;
  }
): RenderLayout {
  const scale = options?.scale ?? 1;
  const layout = computeRenderLayout(img.naturalWidth, img.naturalHeight, config);

  canvas.width = Math.round(layout.canvasWidth * scale);
  canvas.height = Math.round(layout.canvasHeight * scale);
  const ctx = canvas.getContext('2d')!;
  ctx.save();
  ctx.scale(scale, scale);

  // 1. Background
  drawBackground(ctx, layout.canvasWidth, layout.canvasHeight, config);

  const cardX = layout.imgX - layout.framePadding;
  const cardY = layout.imgY - layout.framePadding - layout.titleBarHeight;
  const cardW = layout.imgW + layout.framePadding * 2;
  const cardH = layout.imgH + layout.titleBarHeight + layout.framePadding * 2;
  const outerRadius = config.borderRadius;

  // 2. Drop Shadow
  if (config.shadow > 0) {
    ctx.save();
    ctx.shadowColor = `rgba(0, 0, 0, ${(config.shadow / 100) * 0.58})`;
    ctx.shadowBlur = Math.round(config.shadow * 0.85);
    ctx.shadowOffsetY = Math.round(config.shadow * 0.32);
    ctx.fillStyle =
      config.frame === 'glass' ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,1)';
    drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, outerRadius);
    ctx.fill();
    ctx.restore();
  }

  // 3. Glass Frame Backdrop
  if (config.frame === 'glass') {
    ctx.save();
    drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, outerRadius);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  // 4. Redacted Image + Optional macOS Window Bar clipped inside rounded card
  const redactedImgCanvas = applyRedactionsToImageCanvas(img, redactions, config);

  ctx.save();
  const innerX = config.frame === 'glass' ? layout.imgX : cardX;
  const innerY = config.frame === 'glass' ? layout.imgY : cardY;
  const innerW = config.frame === 'glass' ? layout.imgW : cardW;
  const innerH = config.frame === 'glass' ? layout.imgH : cardH;
  const innerRadius =
    config.frame === 'glass' ? Math.max(4, outerRadius - 6) : outerRadius;

  drawRoundedRectPath(ctx, innerX, innerY, innerW, innerH, innerRadius);
  ctx.clip();

  // macOS Title Bar
  if (config.frame === 'macos-dark' || config.frame === 'macos-light') {
    const isDark = config.frame === 'macos-dark';
    ctx.fillStyle = isDark ? '#1e1e22' : '#f4f4f5';
    ctx.fillRect(cardX, cardY, cardW, layout.titleBarHeight);

    // Bottom hairline
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(cardX, cardY + layout.titleBarHeight - 1, cardW, 1);

    // Traffic lights
    const dotY = cardY + layout.titleBarHeight / 2;
    const dots = ['#ff5f56', '#ffbd2e', '#27c93f'];
    dots.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(cardX + 20 + i * 20, dotY, 6, 0, Math.PI * 2);
      ctx.fill();
    });

    if (config.windowTitle.trim()) {
      ctx.fillStyle = isDark ? 'rgba(255,255,255,0.55)' : 'rgba(0,0,0,0.55)';
      ctx.font = '500 13px ui-sans-serif, system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(config.windowTitle.trim(), cardX + cardW / 2, dotY + 0.5);
    }
  }

  // Draw the redacted screenshot
  ctx.drawImage(redactedImgCanvas, layout.imgX, layout.imgY);
  ctx.restore();

  // 5. Subtle Highlight Inset Ring
  if (config.insetBorder && config.frame !== 'glass') {
    ctx.save();
    drawRoundedRectPath(ctx, cardX + 0.5, cardY + 0.5, cardW - 1, cardH - 1, outerRadius);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  // 6. Annotations
  drawAnnotations(
    ctx,
    annotations,
    layout.imgX,
    layout.imgY,
    options?.showOverlayGuides ? options?.selectedAnnotationId : null
  );

  // 7. Interactive selection highlight on selected redaction (preview only, never exported)
  if (options?.showOverlayGuides && options?.selectedRedactionId) {
    const sel = redactions.find((r) => r.id === options.selectedRedactionId);
    if (sel) {
      const pad = config.redactPadding;
      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      drawRoundedRectPath(
        ctx,
        layout.imgX + sel.box.x - pad - 2,
        layout.imgY + sel.box.y - pad - 2,
        sel.box.w + pad * 2 + 4,
        sel.box.h + pad * 2 + 4,
        6
      );
      ctx.stroke();
      ctx.restore();
    }
  }

  ctx.restore();
  return layout;
}
