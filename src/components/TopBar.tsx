import React, { useState, useRef, useEffect } from 'react';
import {
  ShieldCheck,
  Copy,
  Check,
  Download,
  Upload,
  Sparkles,
  Lock,
  ChevronDown,
  Languages,
} from 'lucide-react';
import { Language } from '../types';
import { t } from '../i18n';

interface TopBarProps {
  lang: Language;
  onToggleLang: () => void;
  hasImage: boolean;
  onUploadClick: () => void;
  onLoadDemo: () => void;
  onCopyPng: () => Promise<void>;
  onExport: (format: 'png' | 'webp', scale: number) => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  lang,
  onToggleLang,
  hasImage,
  onUploadClick,
  onLoadDemo,
  onCopyPng,
  onExport,
}) => {
  const copy = t(lang);
  const [copied, setCopied] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setExportOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const handleCopy = async () => {
    await onCopyPng();
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <header className="h-14 border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur-md px-4 flex items-center justify-between shrink-0 z-30">
      {/* Brand + Privacy Pill */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <ShieldCheck className="w-4.5 h-4.5 text-white" />
          </div>
          <div className="leading-tight">
            <div className="font-semibold text-sm tracking-tight text-zinc-100 flex items-center gap-1.5">
              {copy.appName}
              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 border border-zinc-700/60">
                MIT
              </span>
            </div>
            <div className="text-[11px] text-zinc-500 hidden sm:block">
              {copy.tagline}
            </div>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
          <Lock className="w-3 h-3" />
          <span>{copy.localBadge}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <button
          onClick={onToggleLang}
          className="h-8 px-2.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/80 border border-transparent hover:border-zinc-700/60 flex items-center gap-1.5 transition cursor-pointer"
          title="Switch Language"
        >
          <Languages className="w-3.5 h-3.5" />
          <span>{lang === 'zh' ? 'EN' : '中文'}</span>
        </button>

        <button
          onClick={onLoadDemo}
          className="h-8 px-3 rounded-lg text-xs font-medium text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/25 flex items-center gap-1.5 transition cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{copy.loadDemo}</span>
        </button>

        <button
          onClick={onUploadClick}
          className="h-8 px-3 rounded-lg text-xs font-medium text-zinc-200 bg-zinc-800/90 hover:bg-zinc-700/90 border border-zinc-700/70 flex items-center gap-1.5 transition cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">
            {hasImage ? copy.replaceImage : copy.uploadImage}
          </span>
        </button>

        {hasImage && (
          <>
            <div className="w-px h-5 bg-zinc-800 mx-0.5" />
            <button
              onClick={handleCopy}
              className="h-8 px-3 rounded-lg text-xs font-medium text-zinc-100 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700/80 flex items-center gap-1.5 transition cursor-pointer"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copied ? copy.copied : copy.copyPng}</span>
            </button>

            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setExportOpen((v) => !v)}
                className="h-8 px-3.5 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 shadow-md shadow-indigo-500/20 flex items-center gap-1.5 transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{copy.exportPng}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-80" />
              </button>

              {exportOpen && (
                <div className="absolute right-0 mt-1.5 w-44 rounded-xl bg-zinc-900 border border-zinc-800 shadow-2xl p-1.5 z-50">
                  <button
                    onClick={() => {
                      onExport('png', 2);
                      setExportOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg text-xs text-zinc-200 hover:bg-zinc-800 flex items-center justify-between cursor-pointer"
                  >
                    <span>{copy.export2x}</span>
                    <span className="text-[10px] text-indigo-400 font-medium">HD</span>
                  </button>
                  <button
                    onClick={() => {
                      onExport('png', 1);
                      setExportOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg text-xs text-zinc-200 hover:bg-zinc-800 cursor-pointer"
                  >
                    {copy.export1x}
                  </button>
                  <button
                    onClick={() => {
                      onExport('webp', 2);
                      setExportOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg text-xs text-zinc-200 hover:bg-zinc-800 cursor-pointer"
                  >
                    {copy.exportWebp}
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </header>
  );
};
