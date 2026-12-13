import React, { useState } from 'react';
import {
  ShieldAlert,
  Palette,
  ScanSearch,
  Eye,
  EyeOff,
  Trash2,
  Plus,
  X,
  Loader2,
  Sparkles,
} from 'lucide-react';
import {
  AspectRatioPreset,
  FrameStyle,
  Language,
  OcrProgress,
  RedactStyle,
  RedactionItem,
  SensitiveCategory,
  StudioConfig,
} from '../types';
import { BACKGROUND_PRESETS } from '../constants/presets';
import { OcrLanguage } from '../utils/ocrEngine';
import { t } from '../i18n';

interface SidebarProps {
  lang: Language;
  hasImage: boolean;
  config: StudioConfig;
  onChangeConfig: (patch: Partial<StudioConfig>) => void;
  redactions: RedactionItem[];
  selectedRedactionId: string | null;
  onSelectRedaction: (id: string | null) => void;
  onToggleRedaction: (id: string) => void;
  onDeleteRedaction: (id: string) => void;
  onSetAllRedactions: (enabled: boolean) => void;
  onClearRedactions: () => void;
  ocrProgress: OcrProgress;
  ocrLang: OcrLanguage;
  onChangeOcrLang: (l: OcrLanguage) => void;
  onRunAutoScan: () => void;
  customKeywords: string[];
  onAddCustomKeyword: (kw: string) => void;
  onRemoveCustomKeyword: (kw: string) => void;
}

const CATEGORY_COLORS: Record<SensitiveCategory, string> = {
  api_key: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  email: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  phone: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  ip: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
  id_card: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
  custom: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  manual: 'bg-zinc-700/50 text-zinc-300 border-zinc-600/50',
};

export const Sidebar: React.FC<SidebarProps> = ({
  lang,
  hasImage,
  config,
  onChangeConfig,
  redactions,
  selectedRedactionId,
  onSelectRedaction,
  onToggleRedaction,
  onDeleteRedaction,
  onSetAllRedactions,
  onClearRedactions,
  ocrProgress,
  ocrLang,
  onChangeOcrLang,
  onRunAutoScan,
  customKeywords,
  onAddCustomKeyword,
  onRemoveCustomKeyword,
}) => {
  const copy = t(lang);
  const [tab, setTab] = useState<'privacy' | 'beautify'>('privacy');
  const [kwInput, setKwInput] = useState('');

  const isScanning =
    ocrProgress.status === 'loading' || ocrProgress.status === 'recognizing';

  const handleAddKw = () => {
    if (!kwInput.trim()) return;
    onAddCustomKeyword(kwInput.trim());
    setKwInput('');
  };

  return (
    <aside className="w-80 xl:w-88 border-l border-zinc-800/80 bg-zinc-950/95 flex flex-col shrink-0 h-full overflow-hidden">
      {/* Tabs */}
      <div className="p-3 border-b border-zinc-800/80">
        <div className="grid grid-cols-2 p-1 rounded-xl bg-zinc-900 border border-zinc-800">
          <button
            onClick={() => setTab('privacy')}
            className={`h-8 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              tab === 'privacy'
                ? 'bg-zinc-800 text-white shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5 text-emerald-400" />
            <span>{copy.tabPrivacy}</span>
            {redactions.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px]">
                {redactions.filter((r) => r.enabled).length}
              </span>
            )}
          </button>
          <button
            onClick={() => setTab('beautify')}
            className={`h-8 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              tab === 'beautify'
                ? 'bg-zinc-800 text-white shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Palette className="w-3.5 h-3.5 text-indigo-400" />
            <span>{copy.tabBeautify}</span>
          </button>
        </div>
      </div>

      {/* Tab Body */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-5">
        {tab === 'privacy' ? (
          <>
            {/* Auto OCR Scan CTA */}
            <div className="rounded-2xl bg-gradient-to-b from-emerald-500/10 to-zinc-900/70 border border-emerald-500/25 p-3.5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-zinc-400">
                  {copy.ocrLang}
                </span>
                <select
                  value={ocrLang}
                  onChange={(e) => onChangeOcrLang(e.target.value as OcrLanguage)}
                  className="bg-zinc-900 border border-zinc-700/80 rounded-lg px-2 py-1 text-[11px] text-zinc-200 outline-none focus:border-emerald-500/60"
                >
                  <option value="eng">{copy.ocrEn}</option>
                  <option value="chi_sim+eng">{copy.ocrZhEn}</option>
                </select>
              </div>

              <button
                onClick={onRunAutoScan}
                disabled={!hasImage || isScanning}
                className="w-full h-10 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 disabled:opacity-40 disabled:pointer-events-none shadow-lg shadow-emerald-500/15 flex items-center justify-center gap-2 transition cursor-pointer"
              >
                {isScanning ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>
                      {ocrProgress.status === 'loading'
                        ? copy.loadingEngine
                        : `${copy.scanning} ${ocrProgress.progress}%`}
                    </span>
                  </>
                ) : (
                  <>
                    <ScanSearch className="w-4 h-4" />
                    <span>
                      {redactions.length > 0 ? copy.rescan : copy.autoScan}
                    </span>
                  </>
                )}
              </button>

              {isScanning && (
                <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-400 to-teal-400 transition-all duration-200"
                    style={{ width: `${ocrProgress.progress}%` }}
                  />
                </div>
              )}

              <p className="text-[11px] text-zinc-400 leading-relaxed">
                {copy.scanHint}
              </p>
            </div>

            {/* Redaction Style */}
            <div className="space-y-2.5">
              <label className="text-xs font-semibold text-zinc-300 block">
                {copy.redactStyle}
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'blur', label: copy.styleBlur },
                    { id: 'mosaic', label: copy.styleMosaic },
                    { id: 'solid', label: copy.styleSolid },
                  ] as Array<{ id: RedactStyle; label: string }>
                ).map((s) => (
                  <button
                    key={s.id}
                    onClick={() => onChangeConfig({ redactStyle: s.id })}
                    className={`h-8 rounded-lg text-[11px] font-medium border transition cursor-pointer ${
                      config.redactStyle === s.id
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                        : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:border-zinc-700'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Intensity & Padding */}
            <div className="space-y-3">
              {config.redactStyle !== 'solid' && (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-zinc-400">{copy.intensity}</span>
                    <span className="text-zinc-300 font-mono">
                      {config.redactIntensity}px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={4}
                    max={26}
                    value={config.redactIntensity}
                    onChange={(e) =>
                      onChangeConfig({ redactIntensity: Number(e.target.value) })
                    }
                    className="w-full accent-emerald-500"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-400">{copy.expandPadding}</span>
                  <span className="text-zinc-300 font-mono">
                    +{config.redactPadding}px
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={14}
                  value={config.redactPadding}
                  onChange={(e) =>
                    onChangeConfig({ redactPadding: Number(e.target.value) })
                  }
                  className="w-full accent-emerald-500"
                />
              </div>
            </div>

            {/* Custom Keywords */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-300 block">
                {copy.customKeywords}
              </label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={kwInput}
                  onChange={(e) => setKwInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddKw()}
                  placeholder={copy.customPlaceholder}
                  className="flex-1 h-8 px-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 placeholder:text-zinc-600 outline-none focus:border-emerald-500/50"
                />
                <button
                  onClick={handleAddKw}
                  className="h-8 px-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              {customKeywords.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {customKeywords.map((kw) => (
                    <span
                      key={kw}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-[11px]"
                    >
                      {kw}
                      <button
                        onClick={() => onRemoveCustomKeyword(kw)}
                        className="hover:text-white cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Detected List */}
            <div className="space-y-2.5 pt-1 border-t border-zinc-800/80">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-300">
                  {copy.detectedList} ({redactions.length})
                </span>
                {redactions.length > 0 && (
                  <div className="flex items-center gap-2 text-[11px]">
                    <button
                      onClick={() => onSetAllRedactions(true)}
                      className="text-emerald-400 hover:underline cursor-pointer"
                    >
                      {copy.enableAll}
                    </button>
                    <button
                      onClick={() => onSetAllRedactions(false)}
                      className="text-zinc-400 hover:underline cursor-pointer"
                    >
                      {copy.disableAll}
                    </button>
                    <button
                      onClick={onClearRedactions}
                      className="text-rose-400 hover:underline cursor-pointer"
                    >
                      {copy.clearManual}
                    </button>
                  </div>
                )}
              </div>

              {redactions.length === 0 ? (
                <div className="rounded-xl bg-zinc-900/60 border border-zinc-800/80 p-3 text-[11px] text-zinc-500 leading-relaxed">
                  {copy.noItemsFound}
                </div>
              ) : (
                <div className="space-y-1.5 max-h-60 overflow-y-auto custom-scrollbar pr-0.5">
                  {redactions.map((item) => {
                    const selected = selectedRedactionId === item.id;
                    return (
                      <div
                        key={item.id}
                        onClick={() => onSelectRedaction(item.id)}
                        className={`group flex items-center justify-between gap-2 p-2 rounded-xl border transition cursor-pointer ${
                          selected
                            ? 'bg-zinc-800/90 border-sky-500/60'
                            : 'bg-zinc-900/70 border-zinc-800/80 hover:border-zinc-700'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`text-[10px] font-medium px-1.5 py-0.5 rounded border ${
                                CATEGORY_COLORS[item.category]
                              }`}
                            >
                              {copy.categories[item.category]}
                            </span>
                            {!item.enabled && (
                              <span className="text-[10px] text-zinc-500">OFF</span>
                            )}
                          </div>
                          {item.matchedText && (
                            <div className="text-[11px] font-mono text-zinc-400 truncate mt-1">
                              {item.matchedText.slice(0, 6)}••••
                              {item.matchedText.length > 10
                                ? item.matchedText.slice(-3)
                                : ''}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleRedaction(item.id);
                            }}
                            className={`w-7 h-7 rounded-lg flex items-center justify-center transition cursor-pointer ${
                              item.enabled
                                ? 'text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20'
                                : 'text-zinc-500 bg-zinc-800 hover:text-zinc-200'
                            }`}
                          >
                            {item.enabled ? (
                              <EyeOff className="w-3.5 h-3.5" />
                            ) : (
                              <Eye className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteRedaction(item.id);
                            }}
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            {/* Background Presets */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-zinc-300">
                  {copy.background}
                </label>
                <button
                  onClick={() =>
                    onChangeConfig({
                      useCustomGradient: !config.useCustomGradient,
                    })
                  }
                  className={`text-[11px] font-medium flex items-center gap-1 cursor-pointer ${
                    config.useCustomGradient
                      ? 'text-indigo-400'
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  <Sparkles className="w-3 h-3" />
                  <span>{copy.customGradient}</span>
                </button>
              </div>

              <div className="grid grid-cols-5 gap-2">
                {BACKGROUND_PRESETS.map((bg) => {
                  const active =
                    !config.useCustomGradient && config.backgroundId === bg.id;
                  return (
                    <button
                      key={bg.id}
                      onClick={() =>
                        onChangeConfig({
                          backgroundId: bg.id,
                          useCustomGradient: false,
                        })
                      }
                      title={lang === 'zh' ? bg.nameZh : bg.nameEn}
                      className={`h-9 rounded-xl transition cursor-pointer ${
                        bg.type === 'transparent' ? 'checkerboard' : ''
                      } ${
                        active
                          ? 'ring-2 ring-indigo-400 ring-offset-2 ring-offset-zinc-950 scale-105'
                          : 'border border-white/10 hover:scale-105'
                      }`}
                      style={
                        bg.type === 'transparent'
                          ? undefined
                          : { background: bg.cssPreview }
                      }
                    />
                  );
                })}
              </div>

              {config.useCustomGradient && (
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="color"
                    value={config.customColor1}
                    onChange={(e) =>
                      onChangeConfig({ customColor1: e.target.value })
                    }
                    className="w-10 h-8 rounded-lg bg-transparent border border-zinc-700 cursor-pointer"
                  />
                  <span className="text-xs text-zinc-500">→</span>
                  <input
                    type="color"
                    value={config.customColor2}
                    onChange={(e) =>
                      onChangeConfig({ customColor2: e.target.value })
                    }
                    className="w-10 h-8 rounded-lg bg-transparent border border-zinc-700 cursor-pointer"
                  />
                </div>
              )}
            </div>

            {/* Frame Style */}
            <div className="space-y-2.5">
              <label className="text-xs font-semibold text-zinc-300 block">
                {copy.frameStyle}
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    { id: 'none', label: copy.frameNone },
                    { id: 'macos-dark', label: copy.frameMacDark },
                    { id: 'macos-light', label: copy.frameMacLight },
                    { id: 'glass', label: copy.frameGlass },
                  ] as Array<{ id: FrameStyle; label: string }>
                ).map((f) => (
                  <button
                    key={f.id}
                    onClick={() => onChangeConfig({ frame: f.id })}
                    className={`h-8 rounded-lg text-[11px] font-medium border transition cursor-pointer ${
                      config.frame === f.id
                        ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/40'
                        : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:border-zinc-700'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {(config.frame === 'macos-dark' ||
                config.frame === 'macos-light') && (
                <input
                  type="text"
                  value={config.windowTitle}
                  onChange={(e) =>
                    onChangeConfig({ windowTitle: e.target.value })
                  }
                  placeholder={copy.windowTitlePlaceholder}
                  className="w-full h-8 px-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 placeholder:text-zinc-600 outline-none focus:border-indigo-500/50"
                />
              )}
            </div>

            {/* Aspect Ratio */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-300 block">
                {copy.aspectRatio}
              </label>
              <div className="grid grid-cols-5 gap-1">
                {(
                  [
                    { id: 'auto', label: copy.ratioAuto },
                    { id: '16:9', label: '16:9' },
                    { id: '4:3', label: '4:3' },
                    { id: '1:1', label: '1:1' },
                    { id: '3:4', label: '3:4' },
                  ] as Array<{ id: AspectRatioPreset; label: string }>
                ).map((r) => (
                  <button
                    key={r.id}
                    onClick={() => onChangeConfig({ aspectRatio: r.id })}
                    className={`h-7 rounded-lg text-[11px] font-medium border transition cursor-pointer ${
                      config.aspectRatio === r.id
                        ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/40'
                        : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:border-zinc-700'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Sliders */}
            <div className="space-y-3.5 pt-1">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-400">{copy.padding}</span>
                  <span className="text-zinc-300 font-mono">
                    {config.padding}px
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={140}
                  value={config.padding}
                  onChange={(e) =>
                    onChangeConfig({ padding: Number(e.target.value) })
                  }
                  className="w-full accent-indigo-500"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-400">{copy.borderRadius}</span>
                  <span className="text-zinc-300 font-mono">
                    {config.borderRadius}px
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={36}
                  value={config.borderRadius}
                  onChange={(e) =>
                    onChangeConfig({ borderRadius: Number(e.target.value) })
                  }
                  className="w-full accent-indigo-500"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-400">{copy.shadow}</span>
                  <span className="text-zinc-300 font-mono">
                    {config.shadow}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={config.shadow}
                  onChange={(e) =>
                    onChangeConfig({ shadow: Number(e.target.value) })
                  }
                  className="w-full accent-indigo-500"
                />
              </div>

              <label className="flex items-center justify-between pt-1 cursor-pointer">
                <span className="text-xs text-zinc-300">{copy.insetBorder}</span>
                <input
                  type="checkbox"
                  checked={config.insetBorder}
                  onChange={(e) =>
                    onChangeConfig({ insetBorder: e.target.checked })
                  }
                  className="w-4 h-4 accent-indigo-500 rounded"
                />
              </label>
            </div>
          </>
        )}
      </div>
    </aside>
  );
};
