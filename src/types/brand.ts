export type NanoBananaModel = 'gemini-3.1-flash-lite-image';

export type AspectRatio = '1:1' | '4:3' | '3:4' | '16:9' | '9:16';

export type MediumCategory = 'Outdoor' | 'Print' | 'Social' | 'Retail' | 'Editorial' | 'Custom';

export interface BrandBrief {
  brandName: string;
  productName: string;
  tagline: string;
  productDescription: string;
  visualTraits: string;
  palette: string;
  artDirection: string;
}

export interface AnchorShot {
  imageDataUrl: string;
  base64Data: string;
  mimeType: string;
  modelUsed: NanoBananaModel;
  source: 'generated' | 'uploaded';
  createdAt: string;
}

export interface MediumBlueprint {
  id: string;
  name: string;
  category: MediumCategory;
  aspectRatio: AspectRatio;
  description: string;
  scenePrompt: string;
  headline: string;
  isCustom?: boolean;
}

export interface GeneratedAsset {
  mediumId: string;
  mediumName: string;
  category: MediumCategory;
  aspectRatio: AspectRatio;
  imageDataUrl: string;
  base64Data: string;
  mimeType: string;
  modelUsed: NanoBananaModel;
  headline: string;
  promptSummary: string;
  generatedAt: string;
}

export interface CampaignPreset {
  id: string;
  label: string;
  brief: BrandBrief;
}
