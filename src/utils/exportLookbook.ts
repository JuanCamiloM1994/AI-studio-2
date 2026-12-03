import type { AnchorShot, BrandBrief, GeneratedAsset } from '../types/brand';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function exportBrandLookbook(
  brief: BrandBrief,
  anchor: AnchorShot | null,
  assets: GeneratedAsset[]
): void {
  const safeBrand = escapeHtml(brief.brandName || 'Untitled Brand');
  const safeProduct = escapeHtml(brief.productName || 'Product Campaign');
  const safeTagline = escapeHtml(brief.tagline || '');
  const safeDescription = escapeHtml(brief.productDescription || '');
  const safeTraits = escapeHtml(brief.visualTraits || '');
  const safePalette = escapeHtml(brief.palette || '');

  const assetCards = assets
    .map(
      (asset) => `
      <figure class="card">
        <div class="meta">${escapeHtml(asset.category)} · ${escapeHtml(asset.aspectRatio)} · Nano-Banana</div>
        <h3>${escapeHtml(asset.mediumName)}</h3>
        ${asset.headline ? `<p class="headline">"${escapeHtml(asset.headline)}"</p>` : ''}
        <img src="${asset.imageDataUrl}" alt="${safeBrand} ${escapeHtml(asset.mediumName)}" />
      </figure>
    `
    )
    .join('\n');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${safeBrand} — Brand Lookbook</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #fafafa; color: #09090b; margin: 0; padding: 48px 32px; }
    .wrap { max-width: 1120px; margin: 0 auto; }
    header { border-bottom: 1px solid #e4e4e7; padding-bottom: 28px; margin-bottom: 36px; }
    .kicker { font-size: 12px; color: #52525b; margin-bottom: 8px; }
    h1 { font-size: 40px; margin: 0 0 8px; letter-spacing: -0.02em; }
    .tagline { font-size: 20px; color: #3f3f46; margin: 0 0 18px; }
    .specs { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; margin-top: 20px; }
    .spec { background: #fff; border: 1px solid #e4e4e7; border-radius: 10px; padding: 16px; }
    .spec h4 { margin: 0 0 6px; font-size: 12px; color: #71717a; font-weight: 600; }
    .spec p { margin: 0; font-size: 14px; line-height: 1.5; }
    .anchor { margin-bottom: 40px; display: grid; grid-template-columns: 280px 1fr; gap: 24px; align-items: center; background: #fff; border: 1px solid #e4e4e7; border-radius: 12px; padding: 20px; }
    .anchor img { width: 100%; border-radius: 8px; display: block; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap: 24px; }
    .card { margin: 0; background: #fff; border: 1px solid #e4e4e7; border-radius: 12px; padding: 20px; }
    .meta { font-size: 12px; color: #71717a; margin-bottom: 4px; }
    .card h3 { margin: 0 0 6px; font-size: 18px; }
    .headline { margin: 0 0 12px; font-size: 13px; color: #3f3f46; }
    .card img { width: 100%; border-radius: 8px; display: block; }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <div class="kicker">Brand Builder Lookbook · ${safeProduct}</div>
      <h1>${safeBrand}</h1>
      ${safeTagline ? `<p class="tagline">${safeTagline}</p>` : ''}
      <div class="specs">
        <div class="spec"><h4>Product Overview</h4><p>${safeDescription}</p></div>
        <div class="spec"><h4>Consistency Lock</h4><p>${safeTraits}</p></div>
        <div class="spec"><h4>Material &amp; Palette</h4><p>${safePalette}</p></div>
      </div>
    </header>
    ${
      anchor
        ? `<section class="anchor">
             <img src="${anchor.imageDataUrl}" alt="${safeProduct} Studio Anchor" />
             <div>
               <div class="meta">Canonical Studio Anchor · 1:1 Master Reference</div>
               <h2>Product Consistency Source</h2>
               <p>All campaign mediums below were conditioned on this canonical studio product photograph with zero people.</p>
             </div>
           </section>`
        : ''
    }
    <section class="grid">${assetCards}</section>
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${(brief.brandName || 'brand').toLowerCase().replace(/\s+/g, '-')}-lookbook.html`;
  a.click();
  URL.revokeObjectURL(url);
}
