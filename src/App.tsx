import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AnnotationItem,
  Box,
  Language,
  OcrProgress,
  OcrWord,
  RedactionItem,
  StudioConfig,
  ToolMode,
} from './types';
import { DEFAULT_STUDIO_CONFIG } from './constants/presets';
import { OcrLanguage, runLocalOcr } from './utils/ocrEngine';
import { detectSensitiveItems } from './utils/sensitiveDetector';
import { generateDemoScreenshot } from './utils/demoGenerator';
import { renderStudioCanvas } from './utils/renderCanvas';
import { TopBar } from './components/TopBar';
import { Toolbar } from './components/Toolbar';
import { CanvasStage } from './components/CanvasStage';
import { Sidebar } from './components/Sidebar';
import { t } from './i18n';

interface HistorySnapshot {
  redactions: RedactionItem[];
  annotations: AnnotationItem[];
}

function uid(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

export default function App() {
  const [lang, setLang] = useState<Language>('zh');
  const copy = t(lang);

  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [imageEl, setImageEl] = useState<HTMLImageElement | null>(null);
  const [config, setConfig] = useState<StudioConfig>(DEFAULT_STUDIO_CONFIG);

  const [redactions, setRedactions] = useState<RedactionItem[]>([]);
  const [annotations, setAnnotations] = useState<AnnotationItem[]>([]);
  const [ocrWords, setOcrWords] = useState<OcrWord[]>([]);
  const [customKeywords, setCustomKeywords] = useState<string[]>([]);

  const [activeTool, setActiveTool] = useState<ToolMode>('redact');
  const [activeColor, setActiveColor] = useState<string>('#f43f5e');
  const [selectedRedactionId, setSelectedRedactionId] = useState<string | null>(null);
  const [selectedAnnotationId, setSelectedAnnotationId] = useState<string | null>(null);

  const [ocrLang, setOcrLang] = useState<OcrLanguage>('eng');
  const [ocrProgress, setOcrProgress] = useState<OcrProgress>({
    status: 'idle',
    progress: 0,
    message: '',
  });

  // Undo / Redo history
  const [history, setHistory] = useState<HistorySnapshot[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);

  const [toast, setToast] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2400);
  }, []);

  const pushHistory = useCallback(
    (nextRedactions: RedactionItem[], nextAnnotations: AnnotationItem[]) => {
      setHistory((prev) => {
        const sliced = prev.slice(0, historyIndex + 1);
        return [...sliced, { redactions: nextRedactions, annotations: nextAnnotations }];
      });
      setHistoryIndex((i) => i + 1);
    },
    [historyIndex]
  );

  const commitState = useCallback(
    (nextRedactions: RedactionItem[], nextAnnotations: AnnotationItem[]) => {
      setRedactions(nextRedactions);
      setAnnotations(nextAnnotations);
      pushHistory(nextRedactions, nextAnnotations);
    },
    [pushHistory]
  );

  const loadImageFromDataUrl = useCallback((dataUrl: string, title = '') => {
    const img = new Image();
    img.onload = () => {
      setImageSrc(dataUrl);
      setImageEl(img);
      setRedactions([]);
      setAnnotations([]);
      setOcrWords([]);
      setSelectedRedactionId(null);
      setSelectedAnnotationId(null);
      setOcrProgress({ status: 'idle', progress: 0, message: '' });
      setHistory([{ redactions: [], annotations: [] }]);
      setHistoryIndex(0);
      if (title) {
        setConfig((prev) => ({ ...prev, windowTitle: title }));
      }
    };
    img.src = dataUrl;
  }, []);

  const loadImageFile = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          loadImageFromDataUrl(reader.result, file.name);
        }
      };
      reader.readAsDataURL(file);
    },
    [loadImageFromDataUrl]
  );

  const handleLoadDemo = useCallback(() => {
    const demoUrl = generateDemoScreenshot();
    loadImageFromDataUrl(demoUrl, 'terminal — .env.local');
  }, [loadImageFromDataUrl]);

  // Global Ctrl+V clipboard paste support
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            loadImageFile(file);
            showToast(t(lang).toastPasted);
            return;
          }
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [loadImageFile, showToast, lang]);

  // Undo / Redo / Delete keyboard shortcuts
  const handleUndo = useCallback(() => {
    if (historyIndex <= 0) return;
    const prev = history[historyIndex - 1];
    setHistoryIndex(historyIndex - 1);
    setRedactions(prev.redactions);
    setAnnotations(prev.annotations);
    setSelectedRedactionId(null);
    setSelectedAnnotationId(null);
  }, [history, historyIndex]);

  const handleRedo = useCallback(() => {
    if (historyIndex >= history.length - 1) return;
    const next = history[historyIndex + 1];
    setHistoryIndex(historyIndex + 1);
    setRedactions(next.redactions);
    setAnnotations(next.annotations);
    setSelectedRedactionId(null);
    setSelectedAnnotationId(null);
  }, [history, historyIndex]);

  const handleDeleteSelected = useCallback(() => {
    if (selectedRedactionId) {
      const nextR = redactions.filter((r) => r.id !== selectedRedactionId);
      setSelectedRedactionId(null);
      commitState(nextR, annotations);
    } else if (selectedAnnotationId) {
      const nextA = annotations.filter((a) => a.id !== selectedAnnotationId);
      setSelectedAnnotationId(null);
      commitState(redactions, nextA);
    }
  }, [selectedRedactionId, selectedAnnotationId, redactions, annotations, commitState]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedRedactionId || selectedAnnotationId) {
          e.preventDefault();
          handleDeleteSelected();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleUndo, handleRedo, handleDeleteSelected, selectedRedactionId, selectedAnnotationId]);

  // Local OCR + Sensitive Info Auto-Scan
  const handleRunAutoScan = async () => {
    if (!imageSrc) return;
    try {
      const words = await runLocalOcr(imageSrc, ocrLang, setOcrProgress);
      setOcrWords(words);
      const detected = detectSensitiveItems(words, customKeywords);
      const manualItems = redactions.filter((r) => r.category === 'manual');
      const merged = [...detected, ...manualItems];
      commitState(merged, annotations);
      showToast(`${copy.scanComplete}: ${detected.length} ${copy.foundItems}`);
    } catch (err) {
      console.error(err);
      setOcrProgress({
        status: 'error',
        progress: 0,
        message: 'OCR failed',
      });
    }
  };

  // Re-run custom keyword matching instantly against cached OCR words
  const applyCustomKeywordsToCachedOcr = useCallback(
    (nextKeywords: string[]) => {
      if (ocrWords.length === 0) return;
      const detected = detectSensitiveItems(ocrWords, nextKeywords);
      const manualItems = redactions.filter((r) => r.category === 'manual');
      commitState([...detected, ...manualItems], annotations);
    },
    [ocrWords, redactions, annotations, commitState]
  );

  const handleAddCustomKeyword = (kw: string) => {
    if (customKeywords.includes(kw)) return;
    const next = [...customKeywords, kw];
    setCustomKeywords(next);
    applyCustomKeywordsToCachedOcr(next);
  };

  const handleRemoveCustomKeyword = (kw: string) => {
    const next = customKeywords.filter((k) => k !== kw);
    setCustomKeywords(next);
    applyCustomKeywordsToCachedOcr(next);
  };

  const handleAddManualRedaction = (box: Box) => {
    const item: RedactionItem = {
      id: uid('man'),
      box,
      category: 'manual',
      label: 'Manual',
      enabled: true,
    };
    commitState([...redactions, item], annotations);
  };

  const handleAddAnnotation = (ann: Omit<AnnotationItem, 'id'>) => {
    const item: AnnotationItem = { ...ann, id: uid('ann') };
    commitState(redactions, [...annotations, item]);
  };

  const handleToggleRedaction = (id: string) => {
    const next = redactions.map((r) =>
      r.id === id ? { ...r, enabled: !r.enabled } : r
    );
    commitState(next, annotations);
  };

  const handleDeleteRedaction = (id: string) => {
    const next = redactions.filter((r) => r.id !== id);
    if (selectedRedactionId === id) setSelectedRedactionId(null);
    commitState(next, annotations);
  };

  const handleSetAllRedactions = (enabled: boolean) => {
    const next = redactions.map((r) => ({ ...r, enabled }));
    commitState(next, annotations);
  };

  const handleClearRedactions = () => {
    setSelectedRedactionId(null);
    commitState([], annotations);
  };

  // High-DPI export helper
  const renderExportCanvas = (scale: number): HTMLCanvasElement | null => {
    if (!imageEl) return null;
    const off = document.createElement('canvas');
    renderStudioCanvas(off, imageEl, config, redactions, annotations, {
      scale,
      showOverlayGuides: false,
    });
    return off;
  };

  const handleCopyPng = async () => {
    const off = renderExportCanvas(2);
    if (!off) return;
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        off.toBlob(resolve, 'image/png')
      );
      if (!blob) throw new Error('Blob failed');
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob }),
      ]);
      showToast(copy.copied);
    } catch {
      showToast(copy.toastCopyFailed);
    }
  };

  const handleExport = (format: 'png' | 'webp', scale: number) => {
    const off = renderExportCanvas(scale);
    if (!off) return;
    const mime = format === 'webp' ? 'image/webp' : 'image/png';
    const url = off.toDataURL(mime, 0.95);
    const a = document.createElement('a');
    a.href = url;
    a.download = `snapshield-${Date.now()}.${format}`;
    a.click();
    showToast(copy.toastExported);
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-zinc-950 text-zinc-100 overflow-hidden">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) loadImageFile(f);
          e.target.value = '';
        }}
      />

      <TopBar
        lang={lang}
        onToggleLang={() => setLang((l) => (l === 'zh' ? 'en' : 'zh'))}
        hasImage={!!imageEl}
        onUploadClick={() => fileInputRef.current?.click()}
        onLoadDemo={handleLoadDemo}
        onCopyPng={handleCopyPng}
        onExport={handleExport}
      />

      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Main Workspace */}
        <main className="flex-1 flex flex-col min-w-0 bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.08),_transparent_50%)] relative">
          {imageEl && (
            <div className="pt-3 px-4 flex justify-center z-20 shrink-0">
              <Toolbar
                lang={lang}
                activeTool={activeTool}
                onSelectTool={setActiveTool}
                activeColor={activeColor}
                onSelectColor={setActiveColor}
                canUndo={historyIndex > 0}
                canRedo={historyIndex < history.length - 1}
                onUndo={handleUndo}
                onRedo={handleRedo}
                hasSelection={!!(selectedRedactionId || selectedAnnotationId)}
                onDeleteSelected={handleDeleteSelected}
              />
            </div>
          )}

          <CanvasStage
            lang={lang}
            imageEl={imageEl}
            config={config}
            redactions={redactions}
            annotations={annotations}
            activeTool={activeTool}
            activeColor={activeColor}
            selectedRedactionId={selectedRedactionId}
            selectedAnnotationId={selectedAnnotationId}
            onSelectRedaction={setSelectedRedactionId}
            onSelectAnnotation={setSelectedAnnotationId}
            onAddManualRedaction={handleAddManualRedaction}
            onAddAnnotation={handleAddAnnotation}
            onDropFile={loadImageFile}
            onUploadClick={() => fileInputRef.current?.click()}
            onLoadDemo={handleLoadDemo}
          />
        </main>

        {/* Right Inspector Sidebar */}
        <Sidebar
          lang={lang}
          hasImage={!!imageEl}
          config={config}
          onChangeConfig={(patch) =>
            setConfig((prev) => ({ ...prev, ...patch }))
          }
          redactions={redactions}
          selectedRedactionId={selectedRedactionId}
          onSelectRedaction={setSelectedRedactionId}
          onToggleRedaction={handleToggleRedaction}
          onDeleteRedaction={handleDeleteRedaction}
          onSetAllRedactions={handleSetAllRedactions}
          onClearRedactions={handleClearRedactions}
          ocrProgress={ocrProgress}
          ocrLang={ocrLang}
          onChangeOcrLang={setOcrLang}
          onRunAutoScan={handleRunAutoScan}
          customKeywords={customKeywords}
          onAddCustomKeyword={handleAddCustomKeyword}
          onRemoveCustomKeyword={handleRemoveCustomKeyword}
        />
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-zinc-900/95 border border-zinc-700 text-xs font-medium text-zinc-100 shadow-2xl z-50 backdrop-blur-md">
          {toast}
        </div>
      )}
    </div>
  );
}
