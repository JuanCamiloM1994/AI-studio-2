import type { CampaignPreset, MediumBlueprint } from '../types/brand';

export const DEFAULT_MEDIUMS: MediumBlueprint[] = [
  {
    id: 'billboard',
    name: 'Highway Billboard',
    category: 'Outdoor',
    aspectRatio: '16:9',
    description: 'Monumental roadside steel billboard above an empty coastal desert highway at dawn.',
    headline: 'Engineered for quiet mornings.',
    scenePrompt:
      'A monumental architectural roadside billboard mounted on clean brushed-steel columns overlooking an empty desert coastal highway at crisp golden hour. Completely empty road with zero cars and zero people. The billboard face presents a high-impact luxury print campaign displaying this exact product on the right side with clean editorial typography on the left, subtle sky gradient and natural sunlight hitting the billboard frame.',
  },
  {
    id: 'newspaper',
    name: 'Broadsheet Newspaper Ad',
    category: 'Print',
    aspectRatio: '3:4',
    description: 'Full-page editorial broadsheet advertisement resting flat on a warm oak architectural table.',
    headline: 'Form without excess.',
    scenePrompt:
      'Overhead documentary still-life photograph of an open broadsheet newspaper resting flat on a solid pale oak desk next to a matte ceramic cup and brass pen, bathed in soft morning window light. The full right-hand newspaper page is a crisp monochrome and spot-color editorial advertisement showcasing this exact product centered with classic serif newspaper headlines and structured Swiss column layout. Strictly zero hands and zero people.',
  },
  {
    id: 'social-square',
    name: 'Social Feed Post',
    category: 'Social',
    aspectRatio: '1:1',
    description: 'Square studio still-life post framed on honed travertine stone with sculpted daylight.',
    headline: 'Daily ritual, distilled.',
    scenePrompt:
      'Curated square social campaign still-life photograph of this exact product placed off-center on a stepped honed travertine stone block against a warm plaster architectural wall. Crisp diagonal window shadow play, subtle botanical shadow silhouette (no people), rich tactile material clarity, gallery-grade commercial lighting.',
  },
  {
    id: 'social-story',
    name: 'Vertical Story Frame',
    category: 'Social',
    aspectRatio: '9:16',
    description: 'Tall 9:16 mobile poster composition with dramatic architectural pedestal spotlighting.',
    headline: 'Crafted to endure.',
    scenePrompt:
      'Tall vertical 9:16 editorial product poster photograph featuring this exact product elevated on a cylindrical brushed aluminum plinth inside a quiet minimalist gallery space. Generous uncluttered upper negative space for brand typography, dramatic directional studio rim light, zero people.',
  },
  {
    id: 'subway-lightbox',
    name: 'Transit Station Lightbox',
    category: 'Outdoor',
    aspectRatio: '3:4',
    description: 'Recessed illuminated station poster framed in dark anodized steel on an empty platform.',
    headline: 'Presence in stillness.',
    scenePrompt:
      'Architectural photograph of an illuminated vertical backlit advertising lightbox recessed into a smooth charcoal concrete wall inside a completely empty, quiet modern metro station late at night. The glowing poster features this exact product in crisp dramatic studio lighting. Empty tiled platform, zero commuters, zero reflections of people.',
  },
  {
    id: 'packaging',
    name: 'Packaging & Unboxing',
    category: 'Retail',
    aspectRatio: '4:3',
    description: 'Rigid linen gift box and embossed paperboard sleeve beside the unboxed product.',
    headline: 'Edition 01.',
    scenePrompt:
      'Tactile studio still-life photograph of luxury packaging presentation on a matte stone surface: this exact product resting beside its open architectural rigid paperboard box, custom molded pulp insert, and embossed brand belly-band sleeve. Soft diffused overhead studio lighting, zero hands and zero people.',
  },
  {
    id: 'magazine-spread',
    name: 'Magazine Double Spread',
    category: 'Editorial',
    aspectRatio: '16:9',
    description: 'Open glossy design monograph spread photographed flat on a brushed concrete plinth.',
    headline: 'The Monolith Issue.',
    scenePrompt:
      'Three-quarter overhead editorial photograph of a thick open art-direction magazine resting on a smooth raw concrete plinth in soft gallery daylight. Across the open double-page spread, the product is showcased in crisp high-resolution print alongside clean Swiss typographic columns. Zero hands and zero people.',
  },
  {
    id: 'storefront-vitrine',
    name: 'Boutique Window Vitrine',
    category: 'Retail',
    aspectRatio: '4:3',
    description: 'Minimalist flagship store window display illuminated at blue hour on an empty street.',
    headline: 'Now at Flagship.',
    scenePrompt:
      'Architectural exterior photograph at quiet blue hour of a minimalist flagship boutique glass vitrine window on an empty cobblestone street. Inside the softly lit limestone window stage, this exact product sits prominently on tiered sculptural stone pedestals with subtle museum-grade spotlights. Completely empty sidewalk with zero pedestrians and zero reflections of people.',
  },
];

export const CAMPAIGN_PRESETS: CampaignPreset[] = [
  {
    id: 'krono-espresso',
    label: 'Krono 01 Espresso',
    brief: {
      brandName: 'KRONO',
      productName: 'Krono 01 Lever Espresso Machine',
      tagline: 'Pressure, sculpted.',
      productDescription:
        'A compact architectural countertop manual-lever espresso machine machined from solid brushed aluminum and matte obsidian ceramic.',
      visualTraits:
        'Cylindrical vertical boiler tower in satin anodized silver aluminum, matte black curved base plate, solid walnut cylindrical lever handle on top, circular pressure gauge inset at front upper face, minimalist wordmark "KRONO" laser-etched near base, stainless portafilter locked center.',
      palette: 'Brushed silver aluminum, matte obsidian black, warm oiled walnut',
      artDirection: 'Swiss industrial minimalism, crisp architectural daylight, travertine and raw concrete surfaces',
    },
  },
  {
    id: 'vesper-elixir',
    label: 'Vesper Botanical Glass',
    brief: {
      brandName: 'VESPER',
      productName: 'Vesper No. 04 Botanical Concentrate',
      tagline: 'Distilled after dusk.',
      productDescription:
        'A non-alcoholic small-batch bitter botanical aperitif bottled in heavy fluted smoked-amber apothecary glass with a weighted brass stopper.',
      visualTraits:
        'Square-shouldered heavy fluted amber glass bottle with vertical ribs, tall knurled solid brushed-brass cylindrical cap, crisp cream cotton-paper wrap label centered on front face with clean black serif typography reading "VESPER 04", warm golden-amber liquid visible through fluted glass.',
      palette: 'Smoked amber glass, brushed raw brass, archival warm cream paper',
      artDirection: 'Moody natural window shadows, travertine and dark oak surfaces, sculptural stillness',
    },
  },
  {
    id: 'aether-speaker',
    label: 'Aether Monolith Speaker',
    brief: {
      brandName: 'AETHER',
      productName: 'Aether M2 Acoustic Monolith',
      tagline: 'Pure spatial clarity.',
      productDescription:
        'A sculptural wireless tabletop reference speaker milled from mineral composite stone and wrapped in woven charcoal acoustic textile.',
      visualTraits:
        'Rounded rectangular monolithic upright slab with beveled mineral-chalk stone top cap, recessed tactile rotary brass volume dial flush on top edge, seamless slate-charcoal woven acoustic fabric body, subtle embossed "AETHER" badge at bottom front corner.',
      palette: 'Chalk limestone composite, deep slate charcoal textile, satin champagne brass',
      artDirection: 'Quiet Scandinavian gallery architecture, diffused overcast sky lighting, zero clutter',
    },
  },
];
