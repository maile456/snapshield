import { BackgroundPreset, StudioConfig } from '../types';

export const BACKGROUND_PRESETS: BackgroundPreset[] = [
  {
    id: 'aurora',
    nameZh: '极光紫蓝',
    nameEn: 'Aurora',
    type: 'gradient',
    colors: ['#6366f1', '#a855f7', '#ec4899'],
    angle: 135,
    cssPreview: 'linear-gradient(135deg, #6366f1 0%, #a855f7 50%, #ec4899 100%)',
  },
  {
    id: 'sequoia',
    nameZh: '加州日落',
    nameEn: 'Sunset',
    type: 'gradient',
    colors: ['#f97316', '#f43f5e', '#9333ea'],
    angle: 135,
    cssPreview: 'linear-gradient(135deg, #f97316 0%, #f43f5e 52%, #9333ea 100%)',
  },
  {
    id: 'ocean',
    nameZh: '深海极蓝',
    nameEn: 'Ocean',
    type: 'gradient',
    colors: ['#0ea5e9', '#2563eb', '#1e1b4b'],
    angle: 135,
    cssPreview: 'linear-gradient(135deg, #0ea5e9 0%, #2563eb 50%, #1e1b4b 100%)',
  },
  {
    id: 'emerald',
    nameZh: '薄荷青翠',
    nameEn: 'Emerald',
    type: 'gradient',
    colors: ['#10b981', '#06b6d4', '#3b82f6'],
    angle: 135,
    cssPreview: 'linear-gradient(135deg, #10b981 0%, #06b6d4 50%, #3b82f6 100%)',
  },
  {
    id: 'peach',
    nameZh: '柔光蜜桃',
    nameEn: 'Soft Peach',
    type: 'gradient',
    colors: ['#fbc2eb', '#a6c1ee'],
    angle: 135,
    cssPreview: 'linear-gradient(135deg, #fbc2eb 0%, #a6c1ee 100%)',
  },
  {
    id: 'gold',
    nameZh: '暖阳琥珀',
    nameEn: 'Amber Glow',
    type: 'gradient',
    colors: ['#f59e0b', '#ef4444', '#db2777'],
    angle: 120,
    cssPreview: 'linear-gradient(120deg, #f59e0b 0%, #ef4444 50%, #db2777 100%)',
  },
  {
    id: 'obsidian',
    nameZh: '暗夜黑曜',
    nameEn: 'Obsidian',
    type: 'gradient',
    colors: ['#18181b', '#27272a', '#09090b'],
    angle: 145,
    cssPreview: 'linear-gradient(145deg, #18181b 0%, #27272a 50%, #09090b 100%)',
  },
  {
    id: 'silver',
    nameZh: '极简银灰',
    nameEn: 'Minimal Silver',
    type: 'gradient',
    colors: ['#e4e4e7', '#f4f4f5', '#d4d4d8'],
    angle: 135,
    cssPreview: 'linear-gradient(135deg, #e4e4e7 0%, #f4f4f5 50%, #d4d4d8 100%)',
  },
  {
    id: 'midnight',
    nameZh: '午夜蓝紫',
    nameEn: 'Midnight',
    type: 'gradient',
    colors: ['#0f172a', '#312e81', '#0f172a'],
    angle: 135,
    cssPreview: 'linear-gradient(135deg, #0f172a 0%, #312e81 50%, #0f172a 100%)',
  },
  {
    id: 'transparent',
    nameZh: '透明背景',
    nameEn: 'Transparent',
    type: 'transparent',
    colors: [],
    cssPreview: 'transparent',
  },
];

export const ANNOTATION_COLORS = [
  '#f43f5e', // Rose
  '#f97316', // Orange
  '#eab308', // Yellow
  '#10b981', // Emerald
  '#3b82f6', // Blue
  '#a855f7', // Purple
  '#ffffff', // White
  '#18181b', // Dark
];

export const DEFAULT_STUDIO_CONFIG: StudioConfig = {
  backgroundId: 'aurora',
  customColor1: '#6366f1',
  customColor2: '#06b6d4',
  useCustomGradient: false,
  padding: 56,
  borderRadius: 16,
  shadow: 65,
  frame: 'macos-dark',
  windowTitle: 'terminal — .env.local',
  aspectRatio: 'auto',
  insetBorder: true,
  redactStyle: 'blur',
  redactIntensity: 14,
  redactPadding: 4,
  watermark: false,
};
