export interface CabinetStyle {
  slug: string;
  name: string;
  code?: string;
  collection?: string;
  finish?: string;
  finishes?: string[];
  image?: string;
  officialUrl?: string;
}
export interface CabinetBrand {
  slug: string;
  name: string;
  image?: string;
  guide?: string;
  collections?: string[];
  styles: CabinetStyle[];
}
// Style-image URLs reference manufacturer or dealer-managed assets; no dealer pricing or catalog PDFs are exposed.
// Images are intentionally omitted when an exact style or collection could not be verified.
export const cabinetBrands: CabinetBrand[] = [
  { slug: '21st-century', name: '21st Century Cabinetry', image: 'https://21stcenturycd.com/wp-content/uploads/2025/03/Aspen-door.webp', styles: [
    { slug: 'avalon', name: 'Avalon', code: 'AL', image: 'https://21stcenturycd.com/wp-content/uploads/2021/01/Avalon-x.jpg' },
    { slug: 'wild-wood', name: 'Wild Wood', code: 'WW', image: 'https://21stcenturycd.com/wp-content/uploads/2021/01/Wildwood-1.jpg' },
    { slug: 'aspen', name: 'Aspen', code: 'AN', image: 'https://21stcenturycd.com/wp-content/uploads/2025/03/Aspen-door.webp' },
    { slug: 'sedona', name: 'Sedona', code: 'SE', image: 'https://21stcenturycd.com/wp-content/uploads/2021/01/Sedona-x.jpg' },
    { slug: 'gray-stone', name: 'Gray Stone', code: 'GR', image: 'https://21stcenturycd.com/wp-content/uploads/2025/02/gray-stone.webp' },
    { slug: 'dove-white-shaker', name: 'Dove White Shaker', code: 'DS', image: 'https://21stcenturycd.com/wp-content/uploads/2021/01/Dover-White-Shaker-x.jpg' },
    { slug: 'charlton', name: 'Charlton', code: 'CT', image: 'https://21stcenturycd.com/wp-content/uploads/2021/01/Charlton-x2.jpg' },
    { slug: 'perla', name: 'Perla', code: 'PE', image: 'https://21stcenturycd.com/wp-content/uploads/2021/01/Perla-x2.jpg' },
    { slug: 'glacier', name: 'Glacier', code: 'GL', image: 'https://21stcenturycd.com/wp-content/uploads/2021/01/Glacier-x.jpg' },
    { slug: 'sterling', name: 'Sterling', code: 'SG', image: 'https://21stcenturycd.com/wp-content/uploads/2021/01/Sterling-x.jpg' },
    { slug: 'kingston', name: 'Kingston', code: 'KS', image: 'https://21stcenturycd.com/wp-content/uploads/2025/02/KINSGTON-.webp' },
    { slug: 'nova', name: 'Nova', code: 'NV', image: 'https://21stcenturycd.com/wp-content/uploads/2025/02/NOVA.webp' },
    { slug: 'white-stone', name: 'White Stone', code: 'WH', image: 'https://21stcenturycd.com/wp-content/uploads/2026/12/White-Stone-in-Dove-White-color.webp' },
    { slug: 'vista', name: 'Vista', code: 'VA', image: 'https://21stcenturycd.com/wp-content/uploads/2025/02/VISTA.webp' },
    { slug: 'barley', name: 'Barley', code: 'BA', image: 'https://21stcenturycd.com/wp-content/uploads/2025/02/Barley.webp' },
    { slug: 'willow', name: 'Willow', code: 'WO', image: 'https://21stcenturycd.com/wp-content/uploads/2026/06/WILLOW-SAMPLE-DOOR-copy.webp' },
    { slug: 'sierra', name: 'Sierra', code: 'SA', image: 'https://21stcenturycd.com/wp-content/uploads/2025/09/Sierra-2-1.webp' },
  ] },
  // Catalog-sourced Adornus collections; confirm current local availability before quoting.
  { slug: 'adornus', name: 'Adornus Cabinetry', image: '/images/cabinets/adornus/essential-series-fresno.webp', collections: ['Alusso Series', 'Designer Series', 'Essential Series', 'Metropolitan Series'], styles: [
    { slug: 'alusso-series-soho', name: 'SOHO', collection: 'Alusso Series', finishes: ["Walnut (Textured)","Java (Textured)","Sunset (Textured)","Ice (Textured)","Rift (Textured)","Pebble (Textured)","Marigold (Textured)","Noir (Textured)","Canella (Textured)","Realm (Textured)","Lofty (Textured)","Fad (Textured)","Flaxen (Textured)","Bruno (Textured)","Impulse (Textured)","Black (Gloss)","Cashmere (Gloss)","Sunny White (Gloss)","Tortora (Gloss)","Black (Matte)","Cashmere (Matte)","Sunny White (Matte)","Tortora (Matte)"] },
    { slug: 'designer-series-hampton', name: 'Hampton', collection: 'Designer Series' },
    { slug: 'designer-series-quincy', name: 'Quincy', collection: 'Designer Series' },
    { slug: 'designer-series-vail', name: 'Vail', collection: 'Designer Series' },
    { slug: 'designer-series-kingsley', name: 'Kingsley', collection: 'Designer Series' },
    { slug: 'designer-series-blakeney', name: 'Blakeney', collection: 'Designer Series' },
    { slug: 'designer-series-providence', name: 'Providence', collection: 'Designer Series' },
    { slug: 'designer-series-fresno', name: 'Fresno', collection: 'Designer Series' },
    { slug: 'designer-series-soho', name: 'SoHo', collection: 'Designer Series' },
    { slug: 'designer-series-manhattan', name: 'Manhattan', collection: 'Designer Series' },
    { slug: 'essential-series-hampton', name: 'Hampton', collection: 'Essential Series', image: '/images/cabinets/adornus/essential-series-hampton.webp' },
    { slug: 'essential-series-fresno', name: 'Fresno', collection: 'Essential Series', image: '/images/cabinets/adornus/essential-series-fresno.webp' },
    { slug: 'essential-series-vail', name: 'Vail', collection: 'Essential Series', image: '/images/cabinets/adornus/essential-series-vail.webp' },
    { slug: 'essential-series-providence', name: 'Providence', collection: 'Essential Series', image: '/images/cabinets/adornus/essential-series-providence.webp' },
    { slug: 'essential-series-artesia', name: 'Artesia', collection: 'Essential Series', image: '/images/cabinets/adornus/essential-series-artesia.webp' },
    { slug: 'essential-series-belmont', name: 'Belmont', collection: 'Essential Series', image: '/images/cabinets/adornus/essential-series-belmont.webp' },
    { slug: 'essential-series-chelsea', name: 'Chelsea', collection: 'Essential Series', image: '/images/cabinets/adornus/essential-series-chelsea.webp' },
    { slug: 'essential-series-empire', name: 'Empire', collection: 'Essential Series', image: '/images/cabinets/adornus/essential-series-empire.webp' },
    { slug: 'essential-series-soho', name: 'Soho', collection: 'Essential Series' },
    { slug: 'metropolitan-series-shaker', name: 'Shaker', collection: 'Metropolitan Series' },
  ] },
  { slug: 'bryce', name: 'Bryce Cabinetry', styles: [{ slug: 'white-shaker', name: 'White Shaker' }] },
  { slug: 'cabinetsall', name: 'Cabinetsall Cabinetry', styles: [] },
  { slug: 'cnc', name: 'CNC Cabinetry', styles: [] },
  { slug: 'craft', name: 'Craft Cabinetry', styles: [] },
  { slug: 'ecowood-usa', name: 'Ecowood USA INC', styles: [] },
  { slug: 'fabuwood', name: 'Fabuwood', image: '/images/cabinets/fabuwood/brand-hero.jpg', collections: ['Allure', 'Quest', 'Value Premium', 'Valencia Vanity', 'Frameless Illume', 'Frameless Ovela'], styles: [
    { slug: 'allure-fusion-frost', name: 'Fusion', collection: 'Allure', finish: 'Frost' },
    { slug: 'allure-galaxy-dove', name: 'Galaxy', collection: 'Allure', finish: 'Dove' },
    { slug: 'allure-lavari-indigo', name: 'Lavari', collection: 'Allure', finish: 'Indigo' },
    { slug: 'allure-luna-frost', name: 'Luna', collection: 'Allure', finish: 'Frost' },
    { slug: 'allure-luxe-frost', name: 'Luxe', collection: 'Allure', finish: 'Frost' },
    { slug: 'allure-nexus-frost', name: 'Nexus', collection: 'Allure', finish: 'Frost' },
    { slug: 'quest-imperio-frost', name: 'Imperio', collection: 'Quest', finish: 'Frost' },
    { slug: 'quest-galaxy-stone', name: 'Galaxy', collection: 'Quest', finish: 'Stone' },
    { slug: 'quest-fusion-linen', name: 'Fusion', collection: 'Quest', finish: 'Linen' },
    { slug: 'quest-luna-stone', name: 'Luna', collection: 'Quest', finish: 'Stone' },
  ] },
  { slug: 'forevermore', name: 'Forevermore Cabinetry', styles: [] },
  { slug: 'golden-home', name: 'Golden Home', styles: [] },
  { slug: 'jk', name: 'J&K Cabinetry', image: '/images/cabinets/jk/e-series-dove.jpg', collections: ['S-Series', 'B-Series', 'E-Series'], styles: [
    { slug: 's-series-white', name: 'White', code: 'S8', collection: 'S-Series', image: '/images/cabinets/jk/s-series-white.webp' },
    { slug: 'b-series-pure', name: 'Pure', code: 'B5', collection: 'B-Series', image: '/images/cabinets/jk/b-series-pure.webp' },
    { slug: 'b-series-pebble', name: 'Pebble', code: 'B6', collection: 'B-Series', image: '/images/cabinets/jk/b-series-pebble.webp' },
    { slug: 'b-series-naval', name: 'Naval', code: 'B7', collection: 'B-Series', image: '/images/cabinets/jk/b-series-naval.webp' },
    { slug: 'b-series-butterscotch', name: 'Butterscotch', code: 'B8', collection: 'B-Series', image: '/images/cabinets/jk/b-series-butterscotch.webp' },
    { slug: 'e-series-dove', name: 'Dove', code: 'E1', collection: 'E-Series', image: '/images/cabinets/jk/e-series-dove.webp' },
    { slug: 'e-series-charcoal', name: 'Charcoal', code: 'E2', collection: 'E-Series', image: '/images/cabinets/jk/e-series-charcoal.webp' },
    { slug: 'e-series-sage', name: 'Sage', code: 'E3', collection: 'E-Series', image: '/images/cabinets/jk/e-series-sage.webp' },
  ] },
  { slug: 'k2-kitchen', name: 'K2 Kitchen', styles: [] },
  { slug: 'vita', name: 'Vita Cabinetry', image: '/images/cabinets/vita/emerald-white.jpg', guide: 'https://www.vitacabinetry.com/product/', collections: ['Emerald', 'Trillion'], styles: [
    { slug: 'emerald-white', name: 'Emerald White', collection: 'Emerald', image: '/images/cabinets/vita/emerald-white.jpg' },
    { slug: 'emerald-dove', name: 'Emerald Dove', collection: 'Emerald', image: '/images/cabinets/vita/emerald-dove.jpg' },
    { slug: 'emerald-gray', name: 'Emerald Gray', collection: 'Emerald', image: '/images/cabinets/vita/emerald-gray.webp', officialUrl: 'https://www.vitacabinetry.com/product-detail/emerald-gray/121/' },
    { slug: 'emerald-blue', name: 'Emerald Blue', collection: 'Emerald', image: '/images/cabinets/vita/emerald-blue.jpg' },
    { slug: 'emerald-stone', name: 'Emerald Stone', collection: 'Emerald', image: '/images/cabinets/vita/emerald-stone.jpg' },
    { slug: 'emerald-natural', name: 'Emerald Natural', collection: 'Emerald', image: '/images/cabinets/vita/emerald-natural.webp', officialUrl: 'https://www.vitacabinetry.com/product-detail/emerald-natural-door-style/350/' },
    { slug: 'emerald-pebble', name: 'Emerald Pebble', collection: 'Emerald', image: '/images/cabinets/vita/emerald-pebble.jpg' },
    { slug: 'trillion-white', name: 'Trillion White', collection: 'Trillion', image: '/images/cabinets/vita/trillion-white.webp', officialUrl: 'https://www.vitacabinetry.com/trillion-white/' },
    { slug: 'trillion-gray', name: 'Trillion Gray', collection: 'Trillion', image: '/images/cabinets/vita/trillion-gray.jpg' },
  ] },
];
export function cabinetQuoteHref(brand: CabinetBrand, style?: CabinetStyle, finish?: string) {
  const params = new URLSearchParams({ cabinetBrand: brand.slug });
  if (style) params.set('cabinetStyle', style.slug);
  if (style && finish && style.finishes?.includes(finish)) params.set('cabinetFinish', finish);
  return '/quote?' + params.toString();
}
export function cabinetSelection(brandSlug: string | null, styleSlug: string | null, requestedFinish?: string | null) {
  const brand = cabinetBrands.find(b => b.slug === brandSlug);
  if (!brand) return undefined;
  const style = brand.styles.find(s => s.slug === styleSlug);
  const finish = style?.finishes?.includes(requestedFinish || '') ? requestedFinish : style?.finish;
  return { brand: brand.name, style: style?.name, styleCode: style?.code, collection: style?.collection, finish };
}
export function cabinetSelectionText(selection: NonNullable<ReturnType<typeof cabinetSelection>>) {
  return ['Cabinet brand: ' + selection.brand, selection.collection && 'Collection: ' + selection.collection, selection.style && 'Door style: ' + selection.style, selection.styleCode && 'Style code: ' + selection.styleCode, selection.finish && 'Finish: ' + selection.finish].filter(Boolean).join('\n');
}
