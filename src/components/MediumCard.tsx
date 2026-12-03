import React from 'react';
import { Check, Download, Expand, Loader2, RefreshCw, Sparkles, Trash2 } from 'lucide-react';
import type { GeneratedAsset, MediumBlueprint } from '../types/brand';

interface MediumCardProps {
  medium: MediumBlueprint;
  brandName: string;
  isSelected: boolean;
  onToggleSelect: (id: string) => void;
  onUpdateHeadline: (id: string, headline: string) => void;
  onUpdateScenePrompt: (id: string, prompt: string) => void;
  onRemoveCustom?: (id: string) => void;
  asset?: GeneratedAsset;
  isLoading: boolean;
  error?: { error: string; hint?: string };
  onRender: (medium: MediumBlueprint) => void;
  onInspect: (asset: GeneratedAsset) => void;
}

function getAspectClass(ratio: MediumBlueprint['aspectRatio']): string {
  switch (ratio) {
    case '16:9':
      return 'aspect-video';
    case '4:3':
      return 'aspect-[4/3]';
    case '3:4':
      return 'aspect-[3/4] max-h-[380px] mx-auto';
    case '9:16':
      return 'aspect-[9/16] max-h-[380px] mx-auto';
    case '1:1':
    default:
      return 'aspect-square max-h-[360px] mx-auto';
  }
}

const BlueprintSchematic: React.FC<{ medium: MediumBlueprint; brandName: string }> = ({
  medium,
  brandName,
}) => {
  return (
    <div className="relative flex h-full w-full flex-col justify-between bg-[#F4F4F2] p-5 text-zinc-600">
      <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
        <span>{medium.aspectRatio}</span>
        <span>NO PEOPLE</span>
      </div>

      {/* Architectural medium-specific schematic */}
      <div className="my-auto flex flex-col items-center justify-center py-4">
        {medium.id === 'billboard' && (
          <div className="w-4/5 max-w-[260px]">
            <div className="aspect-[16/7] w-full rounded border border-zinc-300 bg-white p-3 flex items-center justify-between shadow-2xs">
              <div className="space-y-1.5 text-left">
                <div className="text-[10px] font-display font-bold tracking-tight text-zinc-900 uppercase">
                  {brandName || 'BRAND'}
                </div>
                <div className="h-1.5 w-16 rounded-xs bg-zinc-300" />
                <div className="h-1 w-11 rounded-xs bg-zinc-200" />
              </div>
              <div className="h-10 w-10 rounded border border-dashed border-zinc-300 bg-zinc-50 flex items-center justify-center font-mono text-[9px] text-zinc-400">
                ITEM
              </div>
            </div>
            <div className="mx-auto flex w-2/5 justify-between">
              <div className="h-5 w-1.5 bg-zinc-300" />
              <div className="h-5 w-1.5 bg-zinc-300" />
            </div>
          </div>
        )}

        {medium.id === 'newspaper' && (
          <div className="w-36 rounded border border-zinc-300 bg-white p-3 shadow-2xs">
            <div className="border-b border-zinc-200 pb-1.5 mb-2 flex items-center justify-between">
              <span className="font-display text-[9px] font-bold tracking-wider text-zinc-900">
                {brandName || 'DAILY'}
              </span>
              <span className="font-mono text-[8px] text-zinc-400">PRINT</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <div className="col-span-2 aspect-square rounded-xs border border-dashed border-zinc-300 bg-zinc-50 flex items-center justify-center font-mono text-[8px] text-zinc-400">
                PRODUCT
              </div>
              <div className="space-y-1">
                <div className="h-1 w-full bg-zinc-300" />
                <div className="h-1 w-4/5 bg-zinc-200" />
                <div className="h-1 w-full bg-zinc-200" />
                <div className="h-1 w-3/4 bg-zinc-200" />
              </div>
            </div>
          </div>
        )}

        {medium.id !== 'billboard' && medium.id !== 'newspaper' && (
          <div className="flex flex-col items-center gap-2">
            <div className="h-16 w-16 rounded-lg border border-dashed border-zinc-300 bg-white flex items-center justify-center">
              <span className="font-mono text-[10px] text-zinc-400">{medium.aspectRatio}</span>
            </div>
            <span className="text-xs font-medium text-zinc-500">Artboard ready to render</span>
          </div>
        )}
      </div>

      <p className="line-clamp-2 text-[11px] leading-relaxed text-zinc-500">
        {medium.description}
      </p>
    </div>
  );
};

export const MediumCard: React.FC<MediumCardProps> = ({
  medium,
  brandName,
  isSelected,
  onToggleSelect,
  onUpdateHeadline,
  onUpdateScenePrompt,
  onRemoveCustom,
  asset,
  isLoading,
  error,
  onRender,
  onInspect,
}) => {
  const [editingPrompt, setEditingPrompt] = React.useState(false);

  const handleDownload = () => {
    if (!asset) return;
    const link = document.createElement('a');
    link.href = asset.imageDataUrl;
    link.download = `${(brandName || 'brand').toLowerCase().replace(/\s+/g, '-')}-${medium.id}.png`;
    link.click();
  };

  return (
    <article className="flex flex-col rounded-xl border border-zinc-200 bg-white overflow-hidden">
      {/* Header Row */}
      <div className="flex items-start justify-between gap-3 border-b border-zinc-100 px-5 py-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-xs text-zinc-500 mb-1">
            <span>{medium.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{medium.aspectRatio}</span>
            {asset && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-zinc-700 font-medium">Nano-Banana</span>
              </>
            )}
          </div>
          <h3 className="font-display text-base font-semibold text-zinc-950 truncate">
            {medium.name}
          </h3>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {medium.isCustom && onRemoveCustom && (
            <button
              type="button"
              onClick={() => onRemoveCustom(medium.id)}
              className="cursor-pointer rounded-md p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
              aria-label={`Remove ${medium.name}`}
              title="Remove custom medium"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onToggleSelect(medium.id)}
            aria-pressed={isSelected}
            className={`cursor-pointer inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              isSelected
                ? 'border-zinc-950 bg-zinc-950 text-white'
                : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-950'
            }`}
          >
            {isSelected && <Check className="h-3 w-3" />}
            <span>{isSelected ? 'In Batch' : 'Include'}</span>
          </button>
        </div>
      </div>

      {/* Media Viewport */}
      <div className="bg-zinc-50 p-4">
        <div
          className={`relative w-full overflow-hidden rounded-lg border border-zinc-200 bg-white ${getAspectClass(
            medium.aspectRatio
          )}`}
        >
          {isLoading ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2.5 bg-zinc-100 p-6 text-center">
              <Loader2 className="h-6 w-6 animate-spin text-[#1D4ED8]" />
              <p className="text-xs font-medium text-zinc-800">
                Rendering {medium.name}...
              </p>
              <p className="text-[11px] text-zinc-500">
                Preserving product geometry &amp; zero-people framing
              </p>
            </div>
          ) : asset ? (
            <div className="group relative h-full w-full">
              <img
                src={asset.imageDataUrl}
                alt={`${brandName} ${medium.name} campaign shot`}
                referrerPolicy="no-referrer"
                onClick={() => onInspect(asset)}
                className="h-full w-full cursor-pointer object-cover transition-transform duration-300 group-hover:scale-[1.015]"
              />
              <button
                type="button"
                onClick={() => onInspect(asset)}
                className="cursor-pointer absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-md bg-zinc-950/80 px-2.5 py-1.5 text-[11px] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
              >
                <Expand className="h-3 w-3" />
                <span>Inspect</span>
              </button>
            </div>
          ) : (
            <BlueprintSchematic medium={medium} brandName={brandName} />
          )}
        </div>

        {error && (
          <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-900">
            <p className="font-semibold">{error.error}</p>
            {error.hint && <p className="mt-1 text-red-700">{error.hint}</p>}
          </div>
        )}
      </div>

      {/* Controls & Copy Customization */}
      <div className="mt-auto border-t border-zinc-100 px-5 py-4 space-y-3">
        <div>
          <div className="flex items-center justify-between mb-1">
            <label
              htmlFor={`headline-${medium.id}`}
              className="text-[11px] font-medium text-zinc-500"
            >
              Medium Headline Copy
            </label>
            <button
              type="button"
              onClick={() => setEditingPrompt((prev) => !prev)}
              className="cursor-pointer text-[11px] font-medium text-[#1D4ED8] hover:underline"
            >
              {editingPrompt ? 'Hide scene direction' : 'Edit scene direction'}
            </button>
          </div>
          <input
            id={`headline-${medium.id}`}
            type="text"
            value={medium.headline}
            onChange={(e) => onUpdateHeadline(medium.id, e.target.value)}
            placeholder="Optional ad headline..."
            className="w-full rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs text-zinc-900 focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
          />
        </div>

        {editingPrompt && (
          <div>
            <label
              htmlFor={`scene-${medium.id}`}
              className="block text-[11px] font-medium text-zinc-500 mb-1"
            >
              Scene Direction (zero-people rule enforced automatically)
            </label>
            <textarea
              id={`scene-${medium.id}`}
              rows={3}
              value={medium.scenePrompt}
              onChange={(e) => onUpdateScenePrompt(medium.id, e.target.value)}
              className="w-full rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs text-zinc-800 leading-relaxed focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
            />
          </div>
        )}

        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            disabled={isLoading}
            onClick={() => onRender(medium)}
            className="cursor-pointer flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
          >
            {asset ? (
              <RefreshCw className="h-3.5 w-3.5" />
            ) : (
              <Sparkles className="h-3.5 w-3.5 text-[#1D4ED8]" />
            )}
            <span>{asset ? 'Regenerate Shot' : 'Render Shot'}</span>
          </button>

          {asset && (
            <button
              type="button"
              onClick={handleDownload}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Save</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
