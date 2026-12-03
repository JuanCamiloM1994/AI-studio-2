import React, { useRef, useState } from 'react';
import { Download, Loader2, RefreshCw, Sparkles, Upload } from 'lucide-react';
import type { AnchorShot, BrandBrief } from '../types/brand';
import { CAMPAIGN_PRESETS } from '../data/mediums';

interface AnchorPanelProps {
  brief: BrandBrief;
  onBriefChange: (updated: BrandBrief) => void;
  anchor: AnchorShot | null;
  isGeneratingAnchor: boolean;
  anchorError: { error: string; hint?: string } | null;
  onGenerateAnchor: () => void;
  onUploadAnchor: (shot: AnchorShot) => void;
  onAutoFillBrief: (idea: string) => Promise<void>;
  isAssistingBrief: boolean;
}

export const AnchorPanel: React.FC<AnchorPanelProps> = ({
  brief,
  onBriefChange,
  anchor,
  isGeneratingAnchor,
  anchorError,
  onGenerateAnchor,
  onUploadAnchor,
  onAutoFillBrief,
  isAssistingBrief,
}) => {
  const [quickIdea, setQuickIdea] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const updateField = (key: keyof BrandBrief, value: string) => {
    onBriefChange({ ...brief, [key]: value });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const match = result.match(/^data:([^;]+);base64,(.+)$/);
      if (match) {
        onUploadAnchor({
          imageDataUrl: result,
          mimeType: match[1],
          base64Data: match[2],
          modelUsed: 'gemini-3.1-flash-lite-image',
          source: 'uploaded',
          createdAt: new Date().toISOString(),
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleDownloadAnchor = () => {
    if (!anchor) return;
    const link = document.createElement('a');
    link.href = anchor.imageDataUrl;
    link.download = `${(brief.brandName || 'brand').toLowerCase().replace(/\s+/g, '-')}-anchor.png`;
    link.click();
  };

  return (
    <aside className="space-y-6">
      {/* Presets & Idea Assist */}
      <section className="rounded-xl border border-zinc-200 bg-white p-5">
        <div className="flex items-center justify-between gap-3 mb-3">
          <h2 className="font-display text-base font-semibold text-zinc-950">
            01. Product Brief
          </h2>
          <span className="text-xs text-zinc-500">Zero-people lock active</span>
        </div>

        <div className="mb-4">
          <p className="text-xs font-medium text-zinc-500 mb-2">Starter presets</p>
          <div className="flex flex-wrap gap-1.5">
            {CAMPAIGN_PRESETS.map((preset) => {
              const isActive =
                brief.brandName === preset.brief.brandName &&
                brief.productName === preset.brief.productName;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onBriefChange(preset.brief)}
                  className={`cursor-pointer rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-zinc-950 text-white'
                      : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-t border-zinc-100 pt-4 mb-4">
          <label htmlFor="quick-idea" className="block text-xs font-medium text-zinc-700 mb-1.5">
            Describe a new product in one line
          </label>
          <div className="flex gap-2">
            <input
              id="quick-idea"
              type="text"
              value={quickIdea}
              onChange={(e) => setQuickIdea(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && quickIdea.trim() && !isAssistingBrief) {
                  void onAutoFillBrief(quickIdea);
                }
              }}
              placeholder="e.g. Matte sage ceramic pour-over kettle"
              className="min-w-0 flex-1 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-950 placeholder:text-zinc-400 focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
            />
            <button
              type="button"
              disabled={!quickIdea.trim() || isAssistingBrief}
              onClick={() => void onAutoFillBrief(quickIdea)}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-900 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              {isAssistingBrief ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              <span>Expand</span>
            </button>
          </div>
        </div>

        <div className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="brand-name" className="block text-xs font-medium text-zinc-700 mb-1">
                Brand Name
              </label>
              <input
                id="brand-name"
                type="text"
                value={brief.brandName}
                onChange={(e) => updateField('brandName', e.target.value)}
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 focus:border-[#1D4ED8] focus:outline-none"
                placeholder="KRONO"
              />
            </div>
            <div>
              <label htmlFor="tagline" className="block text-xs font-medium text-zinc-700 mb-1">
                Campaign Tagline
              </label>
              <input
                id="tagline"
                type="text"
                value={brief.tagline}
                onChange={(e) => updateField('tagline', e.target.value)}
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 focus:border-[#1D4ED8] focus:outline-none"
                placeholder="Pressure, sculpted."
              />
            </div>
          </div>

          <div>
            <label htmlFor="product-name" className="block text-xs font-medium text-zinc-700 mb-1">
              Product Name
            </label>
            <input
              id="product-name"
              type="text"
              value={brief.productName}
              onChange={(e) => updateField('productName', e.target.value)}
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 focus:border-[#1D4ED8] focus:outline-none"
              placeholder="Krono 01 Lever Espresso Machine"
            />
          </div>

          <div>
            <label htmlFor="product-desc" className="block text-xs font-medium text-zinc-700 mb-1">
              Product Description
            </label>
            <textarea
              id="product-desc"
              rows={2}
              value={brief.productDescription}
              onChange={(e) => updateField('productDescription', e.target.value)}
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 leading-relaxed focus:border-[#1D4ED8] focus:outline-none"
              placeholder="What the product is, its purpose, and category..."
            />
          </div>

          <div>
            <label htmlFor="visual-traits" className="block text-xs font-medium text-zinc-700 mb-1">
              Consistency Lock (Exact Geometry &amp; Details)
            </label>
            <textarea
              id="visual-traits"
              rows={3}
              value={brief.visualTraits}
              onChange={(e) => updateField('visualTraits', e.target.value)}
              className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 leading-relaxed focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
              placeholder="Exact silhouette, materials, cap, label placement, hardware..."
            />
          </div>

          <div className="grid grid-cols-1 gap-3">
            <div>
              <label htmlFor="palette" className="block text-xs font-medium text-zinc-700 mb-1">
                Material &amp; Color Palette
              </label>
              <input
                id="palette"
                type="text"
                value={brief.palette}
                onChange={(e) => updateField('palette', e.target.value)}
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-950 focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="art-direction" className="block text-xs font-medium text-zinc-700 mb-1">
                Art Direction &amp; Lighting Mood
              </label>
              <input
                id="art-direction"
                type="text"
                value={brief.artDirection}
                onChange={(e) => updateField('artDirection', e.target.value)}
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-950 focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Generation Model Spec */}
      <section className="rounded-xl border border-zinc-200 bg-white p-5">
        <div className="flex items-center justify-between gap-2 mb-2">
          <h2 className="font-display text-base font-semibold text-zinc-950">
            02. Studio Models
          </h2>
          <span className="font-mono text-[11px] text-zinc-500">Locked</span>
        </div>
        <div className="space-y-1.5 text-xs text-zinc-600">
          <div className="flex items-center justify-between">
            <span>All Images</span>
            <span className="font-medium text-zinc-950">Nano-Banana</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Brief Expansion</span>
            <span className="font-medium text-zinc-950">Gemini Flash</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Subject Rule</span>
            <span className="font-medium text-zinc-950">Zero People</span>
          </div>
        </div>
      </section>

      {/* Canonical Studio Anchor */}
      <section className="rounded-xl border border-zinc-200 bg-white p-5">
        <div className="flex items-center justify-between gap-2 mb-1">
          <h2 className="font-display text-base font-semibold text-zinc-950">
            03. Studio Anchor Reference
          </h2>
          <span className="font-mono text-[11px] text-zinc-500">1:1 Master</span>
        </div>
        <p className="text-xs text-zinc-600 leading-relaxed mb-4">
          Every medium shot conditions on this master product photograph to keep shape, finish, and branding identical.
        </p>

        <div className="relative aspect-square w-full overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100">
          {isGeneratingAnchor ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-zinc-100 p-6 text-center">
              <Loader2 className="h-6 w-6 animate-spin text-[#1D4ED8]" />
              <p className="text-xs font-medium text-zinc-700">
                Rendering master anchor via Nano-Banana...
              </p>
            </div>
          ) : anchor ? (
            <img
              src={anchor.imageDataUrl}
              alt={`${brief.productName} canonical studio anchor`}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center">
              <div className="h-14 w-14 rounded-lg border border-dashed border-zinc-300 bg-white/70 flex items-center justify-center">
                <span className="font-mono text-[11px] text-zinc-400">1:1</span>
              </div>
              <p className="text-xs font-medium text-zinc-700 mt-1">
                No anchor shot locked yet
              </p>
              <p className="text-[11px] text-zinc-500 max-w-[220px]">
                Generate a studio anchor with Nano-Banana or upload a product photo.
              </p>
            </div>
          )}
        </div>

        {anchorError && (
          <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-900">
            <p className="font-semibold">{anchorError.error}</p>
            {anchorError.hint && <p className="mt-1 text-red-700">{anchorError.hint}</p>}
          </div>
        )}

        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            disabled={isGeneratingAnchor}
            onClick={onGenerateAnchor}
            className="cursor-pointer flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-950 px-3.5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap"
          >
            {anchor ? (
              <RefreshCw className="h-3.5 w-3.5" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            <span>{anchor ? 'Regenerate Anchor' : 'Generate Anchor'}</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="cursor-pointer inline-flex items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-xs font-medium text-zinc-800 hover:bg-zinc-50 whitespace-nowrap shrink-0"
            title="Upload your own product photo as consistency anchor"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Upload</span>
          </button>

          {anchor && (
            <button
              type="button"
              onClick={handleDownloadAnchor}
              className="cursor-pointer inline-flex items-center justify-center rounded-lg border border-zinc-200 bg-white p-2.5 text-zinc-700 hover:bg-zinc-50 shrink-0"
              aria-label="Download anchor shot"
              title="Download anchor shot"
            >
              <Download className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </section>
    </aside>
  );
};
