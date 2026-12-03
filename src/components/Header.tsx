import React from 'react';

interface HeaderProps {
  activeSection: 'studio' | 'mediums' | 'gallery';
  onNavigate: (section: 'studio' | 'mediums' | 'gallery') => void;
  onGenerateAll: () => void;
  isGeneratingBatch: boolean;
  hasAnchor: boolean;
  renderedCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeSection,
  onNavigate,
  onGenerateAll,
  isGeneratingBatch,
  hasAnchor,
  renderedCount,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200 bg-[#FAFAFA]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-6 py-3.5">
        <a
          href="#studio"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('studio');
          }}
          className="font-display text-lg font-bold tracking-tight text-zinc-950 whitespace-nowrap shrink-0"
        >
          Brand Builder
        </a>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-600">
          <button
            type="button"
            onClick={() => onNavigate('studio')}
            className={`cursor-pointer transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
              activeSection === 'studio'
                ? 'border-zinc-950 text-zinc-950'
                : 'border-transparent hover:text-zinc-950'
            }`}
          >
            Product Brief
          </button>
          <button
            type="button"
            onClick={() => onNavigate('mediums')}
            className={`cursor-pointer transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
              activeSection === 'mediums'
                ? 'border-zinc-950 text-zinc-950'
                : 'border-transparent hover:text-zinc-950'
            }`}
          >
            Medium Blueprints
          </button>
          <button
            type="button"
            onClick={() => onNavigate('gallery')}
            className={`cursor-pointer transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
              activeSection === 'gallery'
                ? 'border-zinc-950 text-zinc-950'
                : 'border-transparent hover:text-zinc-950'
            }`}
          >
            Campaign Board {renderedCount > 0 ? `(${renderedCount})` : ''}
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onGenerateAll}
            disabled={isGeneratingBatch}
            className="cursor-pointer rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            {isGeneratingBatch
              ? 'Rendering Campaign...'
              : hasAnchor
                ? 'Render Selected Mediums'
                : 'Build Anchor & Render'}
          </button>
        </div>
      </div>
    </header>
  );
};
