export type Language = 'zh' | 'en';

export type SensitiveCategory =
  | 'api_key'
  | 'email'
  | 'phone'
  | 'ip'
  | 'id_card'
  | 'custom'
  | 'manual';

export type RedactStyle = 'blur' | 'mosaic' | 'solid';

export type FrameStyle = 'none' | 'macos-dark' | 'macos-light' | 'glass';

export type AspectRatioPreset = 'auto' | '16:9' | '4:3' | '1:1' | '3:4';

export type ToolMode = 'select' | 'redact' | 'arrow' | 'rect' | 'step' | 'text';

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface RedactionItem {
  id: string;
  box: Box; // Coordinates in original image pixel space
  category: SensitiveCategory;
  label: string;
  matchedText?: string;
  enabled: boolean;
  style?: RedactStyle; // Optional per-item override
}

export interface AnnotationItem {
  id: string;
  type: 'arrow' | 'rect' | 'step' | 'text';
  x: number; // Image pixel space
  y: number;
  x2?: number;
  y2?: number;
  color: string;
  strokeWidth: number;
  text?: string;
  stepNumber?: number;
}

export interface BackgroundPreset {
  id: string;
  nameZh: string;
  nameEn: string;
  type: 'gradient' | 'solid' | 'transparent';
  colors: string[];
  angle?: number;
  cssPreview: string;
}

export interface StudioConfig {
  backgroundId: string;
  customColor1: string;
  customColor2: string;
  useCustomGradient: boolean;
  padding: number;
  borderRadius: number;
  shadow: number; // 0 to 100
  frame: FrameStyle;
  windowTitle: string;
  aspectRatio: AspectRatioPreset;
  insetBorder: boolean;
  redactStyle: RedactStyle;
  redactIntensity: number; // 4 to 24
  redactPadding: number; // 0 to 12
  watermark: boolean;
}

export interface OcrWord {
  text: string;
  bbox: {
    x0: number;
    y0: number;
    x1: number;
    y1: number;
  };
  lineIndex: number;
}

export interface OcrProgress {
  status: 'idle' | 'loading' | 'recognizing' | 'done' | 'error';
  progress: number; // 0 to 100
  message: string;
}
