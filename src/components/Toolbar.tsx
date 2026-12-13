import React from 'react';
import {
  MousePointer2,
  EyeOff,
  ArrowUpRight,
  Square,
  CircleDot,
  Type,
  Undo2,
  Redo2,
  Trash2,
} from 'lucide-react';
import { Language, ToolMode } from '../types';
import { ANNOTATION_COLORS } from '../constants/presets';
import { t } from '../i18n';

interface ToolbarProps {
  lang: Language;
  activeTool: ToolMode;
  onSelectTool: (tool: ToolMode) => void;
  activeColor: string;
  onSelectColor: (color: string) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  hasSelection: boolean;
  onDeleteSelected: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  lang,
  activeTool,
  onSelectTool,
  activeColor,
  onSelectColor,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  hasSelection,
  onDeleteSelected,
}) => {
  const copy = t(lang);

  const tools: Array<{ id: ToolMode; label: string; icon: React.ReactNode }> = [
    { id: 'select', label: copy.toolSelect, icon: <MousePointer2 className="w-4 h-4" /> },
    { id: 'redact', label: copy.toolRedact, icon: <EyeOff className="w-4 h-4" /> },
    { id: 'arrow', label: copy.toolArrow, icon: <ArrowUpRight className="w-4 h-4" /> },
    { id: 'rect', label: copy.toolRect, icon: <Square className="w-4 h-4" /> },
    { id: 'step', label: copy.toolStep, icon: <CircleDot className="w-4 h-4" /> },
    { id: 'text', label: copy.toolText, icon: <Type className="w-4 h-4" /> },
  ];

  const showColors =
    activeTool === 'arrow' ||
    activeTool === 'rect' ||
    activeTool === 'step' ||
    activeTool === 'text';

  return (
    <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-2xl bg-zinc-900/90 backdrop-blur-md border border-zinc-800 shadow-2xl flex-wrap justify-center">
      {tools.map((tool) => {
        const active = activeTool === tool.id;
        return (
          <button
            key={tool.id}
            onClick={() => onSelectTool(tool.id)}
            title={tool.label}
            className={`h-8 px-2.5 rounded-xl text-xs font-medium flex items-center gap-1.5 transition cursor-pointer ${
              active
                ? tool.id === 'redact'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 border border-transparent'
            }`}
          >
            {tool.icon}
            <span className="hidden lg:inline">{tool.label}</span>
          </button>
        );
      })}

      {showColors && (
        <>
          <div className="w-px h-5 bg-zinc-800 mx-1" />
          <div className="flex items-center gap-1.5 px-1">
            {ANNOTATION_COLORS.map((col) => (
              <button
                key={col}
                onClick={() => onSelectColor(col)}
                className={`w-4.5 h-4.5 rounded-full transition cursor-pointer ${
                  activeColor === col
                    ? 'ring-2 ring-white ring-offset-2 ring-offset-zinc-900 scale-110'
                    : 'hover:scale-110 opacity-85 hover:opacity-100'
                }`}
                style={{
                  backgroundColor: col,
                  border: col === '#18181b' ? '1px solid #52525b' : 'none',
                }}
              />
            ))}
          </div>
        </>
      )}

      <div className="w-px h-5 bg-zinc-800 mx-1" />

      <button
        onClick={onUndo}
        disabled={!canUndo}
        title={`${copy.undo} (Ctrl+Z)`}
        className="w-8 h-8 rounded-xl flex items-center justify-center text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer"
      >
        <Undo2 className="w-4 h-4" />
      </button>

      <button
        onClick={onRedo}
        disabled={!canRedo}
        title={`${copy.redo} (Ctrl+Y)`}
        className="w-8 h-8 rounded-xl flex items-center justify-center text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer"
      >
        <Redo2 className="w-4 h-4" />
      </button>

      {hasSelection && (
        <button
          onClick={onDeleteSelected}
          title={`${copy.deleteSelected} (Delete)`}
          className="h-8 px-2.5 rounded-xl flex items-center gap-1 text-xs font-medium text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 transition cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{copy.deleteSelected}</span>
        </button>
      )}
    </div>
  );
};
