import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const NANO_BANANA_MODEL = 'gemini-3.1-flash-lite-image' as const;
const TEXT_BRIEF_MODEL = 'gemini-4-hydrogen' as const;

class ApiConfigError extends Error {
  status: number;
  code: string;
  constructor(message: string, status: number, code: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new ApiConfigError(
      'No Gemini API key is configured. Please set a billing-enabled key in Settings > Secrets.',
      403,
      'API_KEY_MISSING'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const ZERO_PEOPLE_CONSTRAINT =
  'STRICT VISUAL RULE — ZERO PEOPLE: Do NOT include any people, humans, faces, hands, fingers, arms, torsos, silhouettes, shadows of people, pedestrians, drivers, commuters, crowds, or mannequins anywhere in the scene. Every frame must be strictly architectural, environmental, or still-life object photography completely devoid of human presence.';

function normalizeAspectRatio(ratio: string | undefined): string {
  const supported = new Set(['1:1', '3:4', '4:3', '9:16', '16:9']);
  return ratio && supported.has(ratio) ? ratio : '1:1';
}

function isRetryableHighDemandError(err: unknown): boolean {
  const status = (err as { status?: number })?.status;
  if (status === 503) return true;
  const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
  return (
    msg.includes('503') ||
    msg.includes('unavailable') ||
    msg.includes('high demand') ||
    msg.includes('overloaded') ||
    msg.includes('temporarily')
  );
}

async function withRetry<T>(operation: () => Promise<T>, maxRetries = 3): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (err) {
      lastError = err;
      if (!isRetryableHighDemandError(err) || attempt === maxRetries) {
        throw err;
      }
      const delayMs = 1500 * Math.pow(2, attempt) + Math.floor(Math.random() * 500);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastError;
}

function extractImagePart(response: Awaited<ReturnType<GoogleGenAI['models']['generateContent']>>) {
  const parts = response.candidates?.[0]?.content?.parts ?? [];
  let textNote = '';
  for (const part of parts) {
    if (part.inlineData?.data) {
      const mimeType = part.inlineData.mimeType ?? 'image/png';
      const base64Data = part.inlineData.data;
      return {
        mimeType,
        base64Data,
        imageDataUrl: `data:${mimeType};base64,${base64Data}`,
        textNote,
      };
    }
    if (part.text) {
      textNote += part.text;
    }
  }
  return null;
}

function formatGeminiError(err: unknown): { status: number; code: string; error: string; hint: string } {
  if (err instanceof ApiConfigError) {
    return {
      status: err.status,
      code: err.code,
      error: err.message,
      hint: 'Open Settings > Secrets to attach a billing-enabled Gemini API key for Nano-Banana image generation.',
    };
  }

  const errStatus = (err as { status?: number })?.status;
  const rawMessage = err instanceof Error ? err.message : String(err);
  const lower = rawMessage.toLowerCase();

  if (
    errStatus === 503 ||
    lower.includes('503') ||
    lower.includes('unavailable') ||
    lower.includes('high demand') ||
    lower.includes('overloaded')
  ) {
    return {
      status: 503,
      code: 'UNAVAILABLE',
      error: 'The model is currently experiencing high demand (503 UNAVAILABLE).',
      hint: 'Automatic retries were attempted. Spikes in demand are temporary—please wait a few seconds and retry this shot.',
    };
  }

  if (
    errStatus === 403 ||
    lower.includes('403') ||
    lower.includes('permission_denied') ||
    lower.includes('api_key_invalid') ||
    lower.includes('api key')
  ) {
    return {
      status: 403,
      code: 'PERMISSION_DENIED',
      error: 'Gemini API key permission denied or invalid for Nano-Banana image generation.',
      hint: 'Please check or select a valid billing-enabled API key in Settings > Secrets.',
    };
  }

  if (
    errStatus === 429 ||
    lower.includes('429') ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota')
  ) {
    return {
      status: 429,
      code: 'RESOURCE_EXHAUSTED',
      error: 'Nano-Banana quota or rate limit exceeded on the current API key.',
      hint: 'Nano-Banana models require a billing-enabled paid API key. Check your key in Settings > Secrets.',
    };
  }

  if (errStatus === 404 || lower.includes('404') || lower.includes('not_found')) {
    return {
      status: 404,
      code: 'MODEL_NOT_FOUND',
      error: `Requested model was unavailable: ${rawMessage}`,
      hint: 'Verify the model identifier and API key permissions.',
    };
  }

  return {
    status: 500,
    code: 'GENERATION_FAILED',
    error: rawMessage || 'Unexpected error during Nano-Banana generation.',
    hint: 'Adjust your prompt or retry the request.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '25mb' }));

  // Assist endpoint: converts a rough product idea into a structured Brand Brief & visual traits using Gemini 2.5 Flash
  app.post('/api/brand/brief-assist', async (req: Request, res: Response) => {
    try {
      const { idea } = req.body as { idea?: string };
      if (!idea || typeof idea !== 'string' || !idea.trim()) {
        res.status(400).json({ error: 'Please provide a short product idea to expand.' });
        return;
      }

      const ai = getAiClient();
      const response = await withRetry(() =>
        ai.models.generateContent({
          model: TEXT_BRIEF_MODEL,
          contents: `Transform this product concept into a cohesive commercial brand brief engineered for visual product consistency across multiple advertising mediums (billboard, newspaper, social post, retail display). Never include people in visual descriptions. Concept: "${idea.trim()}"`,
          config: {
            systemInstruction:
              'You are a senior industrial brand director. Output concise, concrete physical product details (exact silhouette, materials, finishes, label graphics, color hex/names) so an image generator can keep the product identical across every shot. Never mention people or human models.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                brandName: { type: Type.STRING, description: 'Short distinctive brand name (1-2 words).' },
                productName: { type: Type.STRING, description: 'Specific product model or edition name.' },
                tagline: { type: Type.STRING, description: 'Punchy 3-6 word campaign tagline.' },
                productDescription: {
                  type: Type.STRING,
                  description: 'Clear 2-sentence commercial description of what the product is and does.',
                },
                visualTraits: {
                  type: Type.STRING,
                  description:
                    'Detailed invariant physical specification: exact shape, proportions, finish, materials, logo/label placement, and cap/hardware details.',
                },
                palette: {
                  type: Type.STRING,
                  description: 'Concise 3-color palette description (e.g., Brushed titanium, matte obsidian, signal amber).',
                },
                artDirection: {
                  type: Type.STRING,
                  description:
                    'Lighting and architectural mood without any people (e.g., Crisp directional daylight, travertine and concrete minimalism).',
                },
              },
              required: [
                'brandName',
                'productName',
                'tagline',
                'productDescription',
                'visualTraits',
                'palette',
                'artDirection',
              ],
            },
          },
        })
      );

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json(formatted);
    }
  });

  // Step 1: Generate the canonical Studio Anchor product shot using Nano-Banana exclusively
  app.post('/api/brand/anchor', async (req: Request, res: Response) => {
    try {
      const {
        brandName,
        productName,
        productDescription,
        visualTraits,
        palette,
        artDirection,
      } = req.body as {
        brandName?: string;
        productName?: string;
        productDescription?: string;
        visualTraits?: string;
        palette?: string;
        artDirection?: string;
      };

      if (!productDescription?.trim() && !productName?.trim()) {
        res.status(400).json({ error: 'Product name or description is required.' });
        return;
      }

      const ai = getAiClient();

      const prompt = [
        `Studio product anchor photograph of ${brandName ? `${brandName} ` : ''}${productName || 'the product'}.`,
        productDescription ? `Product overview: ${productDescription}.` : '',
        visualTraits ? `Exact physical design & consistency lock: ${visualTraits}.` : '',
        palette ? `Color palette & finishes: ${palette}.` : '',
        artDirection ? `Visual aesthetic: ${artDirection}.` : '',
        'Composition: Single hero product centered at a crisp three-quarter studio angle resting on a clean seamless light neutral architectural plinth. Soft diffused three-point commercial lighting, ultra-sharp surface texture, clean uncluttered background so this image serves as the canonical product reference across a multi-medium campaign.',
        brandName
          ? `Subtle, crisp minimal branding mark reading "${brandName}" integrated cleanly on the product body or label where natural.`
          : '',
        ZERO_PEOPLE_CONSTRAINT,
      ]
        .filter(Boolean)
        .join('\n\n');

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: NANO_BANANA_MODEL,
          contents: {
            parts: [{ text: prompt }],
          },
          config: {
            imageConfig: {
              aspectRatio: '1:1',
            },
          },
        })
      );

      const extracted = extractImagePart(response);
      if (!extracted) {
        res.status(502).json({
          code: 'NO_IMAGE_RETURNED',
          error: 'Nano-Banana returned a text response without an image.',
          hint: 'Try refining the product description to be strictly visual and object-focused.',
        });
        return;
      }

      res.json({
        imageDataUrl: extracted.imageDataUrl,
        base64Data: extracted.base64Data,
        mimeType: extracted.mimeType,
        modelUsed: NANO_BANANA_MODEL,
        promptSummary: prompt,
      });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json(formatted);
    }
  });

  // Step 2: Generate a medium shot conditioned on the canonical Studio Anchor image using Nano-Banana exclusively
  app.post('/api/brand/medium', async (req: Request, res: Response) => {
    try {
      const {
        brandName,
        productName,
        tagline,
        productDescription,
        visualTraits,
        palette,
        artDirection,
        mediumName,
        mediumPrompt,
        aspectRatio,
        headline,
        anchorBase64,
        anchorMimeType,
      } = req.body as {
        brandName?: string;
        productName?: string;
        tagline?: string;
        productDescription?: string;
        visualTraits?: string;
        palette?: string;
        artDirection?: string;
        mediumName?: string;
        mediumPrompt?: string;
        aspectRatio?: string;
        headline?: string;
        anchorBase64?: string;
        anchorMimeType?: string;
      };

      if (!mediumName || !mediumPrompt) {
        res.status(400).json({ error: 'Medium name and scene direction are required.' });
        return;
      }

      if (!anchorBase64) {
        res.status(400).json({
          error:
            'A canonical Studio Anchor product image is required before rendering mediums so product consistency is preserved.',
        });
        return;
      }

      const ai = getAiClient();
      const resolvedAspectRatio = normalizeAspectRatio(aspectRatio);

      const promptText = [
        `CAMPAIGN MEDIUM: ${mediumName}.`,
        `PRODUCT CONSISTENCY LOCK (CRITICAL): Look closely at the attached reference photograph of "${brandName ? `${brandName} ` : ''}${productName || 'the product'}". You MUST depict this EXACT same product with identical silhouette, proportions, materials, surface finishes, colorway, label/markings, and hardware details. Do NOT alter, morph, or redesign the product.`,
        visualTraits ? `Invariant product details to preserve: ${visualTraits}.` : '',
        productDescription ? `Product context: ${productDescription}.` : '',
        palette ? `Brand color palette: ${palette}.` : '',
        `SCENE & MEDIUM DIRECTION: ${mediumPrompt}`,
        artDirection ? `Art direction & lighting mood: ${artDirection}.` : '',
        headline || tagline || brandName
          ? `GRAPHIC TYPOGRAPHY ON MEDIUM (where the medium features an ad layout like a billboard, print page, or poster): Cleanly render minimal editorial typography reading "${brandName || ''}"${headline || tagline ? ` and "${headline || tagline}"` : ''} with sharp, legible graphic design.`
          : '',
        ZERO_PEOPLE_CONSTRAINT,
      ]
        .filter(Boolean)
        .join('\n\n');

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: NANO_BANANA_MODEL,
          contents: {
            parts: [
              {
                inlineData: {
                  data: anchorBase64,
                  mimeType: anchorMimeType || 'image/png',
                },
              },
              {
                text: promptText,
              },
            ],
          },
          config: {
            imageConfig: {
              aspectRatio: resolvedAspectRatio,
            },
          },
        })
      );

      const extracted = extractImagePart(response);
      if (!extracted) {
        res.status(502).json({
          code: 'NO_IMAGE_RETURNED',
          error: `Nano-Banana did not return an image for ${mediumName}.`,
          hint: 'Retry this shot or simplify the medium scene prompt.',
        });
        return;
      }

      res.json({
        imageDataUrl: extracted.imageDataUrl,
        base64Data: extracted.base64Data,
        mimeType: extracted.mimeType,
        aspectRatio: resolvedAspectRatio,
        modelUsed: NANO_BANANA_MODEL,
        promptSummary: promptText,
      });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json(formatted);
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Brand Builder server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Brand Builder server:', err);
  process.exit(1);
});
