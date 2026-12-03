import React, { useEffect, useState } from 'react';
import { Download, RefreshCw, X } from 'lucide-react';
import type { GeneratedAsset } from '../types/brand';

interface LightboxModalProps {
  asset: GeneratedAsset | null;
  brandName: string;
  onClose: () => void;
  onRegenerate: (mediumId: string) => void;
  isRegenerating: boolean;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({
  asset,
  brandName,
  onClose,
  onRegenerate,
  isRegenerating,
}) => {
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    if (!asset) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [asset, onClose]);

  if (!asset) return null;

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = asset.imageDataUrl;
    link.download = `${(brandName || 'brand').toLowerCase().replace(/\s+/g, '-')}-${asset.mediumId}.png`;
    link.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/90 p-4 md:p-8 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`${asset.mediumName} inspector`}
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-zinc-800 px-6 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-zinc-400 mb-0.5">
              <span>{asset.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{asset.aspectRatio}</span>
              <span aria-hidden="true">·</span>
              <span>Nano-Banana</span>
            </div>
            <h2 className="font-display text-lg font-semibold text-white truncate">
              {asset.mediumName}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowPrompt((v) => !v)}
              className="cursor-pointer rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:border-zinc-500 hover:text-white whitespace-nowrap"
            >
              {showPrompt ? 'Hide Prompt' : 'View Consistency Prompt'}
            </button>
            <button
              type="button"
              disabled={isRegenerating}
              onClick={() => onRegenerate(asset.mediumId)}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:border-zinc-500 hover:text-white disabled:opacity-50 whitespace-nowrap"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isRegenerating ? 'animate-spin' : ''}`} />
              <span>Regenerate</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-zinc-200 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close lightbox"
              className="cursor-pointer rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-[#070709] p-6 flex items-center justify-center">
          <img
            src={asset.imageDataUrl}
            alt={`${brandName} ${asset.mediumName}`}
            referrerPolicy="no-referrer"
            className="max-h-[70vh] w-auto rounded-lg object-contain"
          />
        </div>

        {showPrompt && (
          <div className="border-t border-zinc-800 bg-zinc-900/80 px-6 py-4 max-h-44 overflow-auto">
            <p className="text-[11px] font-medium text-zinc-400 mb-1.5">
              Consistency-Locked Nano-Banana Prompt
            </p>
            <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-zinc-300">
              {asset.promptSummary}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};
