export interface CabinetStyle {
  slug: string;
  name: string;
  code?: string;
  collection?: string;
  finish?: string;
  finishes?: string[];
  image?: string;
}
export interface CabinetBrand {
  slug: string;
  name: string;
  image?: string;
  guide?: string;
  collections?: string[];
  styles: CabinetStyle[];
}
// Only owner-confirmed offerings. Add approved images and guides here.
export const cabinetBrands: CabinetBrand[] = [
  // Catalog-sourced Adornus collections; confirm current local availability before quoting.
  { slug: 'adornus', name: 'Adornus Cabinetry', collections: ['Alusso Series', 'Designer Series', 'Essential Series', 'Metropolitan Series'], styles: [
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
    { slug: 'essential-series-hampton', name: 'Hampton', collection: 'Essential Series' },
    { slug: 'essential-series-fresno', name: 'Fresno', collection: 'Essential Series' },
    { slug: 'essential-series-vail', name: 'Vail', collection: 'Essential Series' },
    { slug: 'essential-series-providence', name: 'Providence', collection: 'Essential Series' },
    { slug: 'essential-series-artesia', name: 'Artesia', collection: 'Essential Series' },
    { slug: 'essential-series-belmont', name: 'Belmont', collection: 'Essential Series' },
    { slug: 'essential-series-chelsea', name: 'Chelsea', collection: 'Essential Series' },
    { slug: 'essential-series-empire', name: 'Empire', collection: 'Essential Series' },
    { slug: 'essential-series-soho', name: 'Soho', collection: 'Essential Series' },
    { slug: 'metropolitan-series-shaker', name: 'Shaker', collection: 'Metropolitan Series' },
  ] },
  { slug: '21st-century', name: '21st Century Cabinetry', styles: [
    { slug: 'avalon', name: 'Avalon', code: 'AL' },
    { slug: 'wild-wood', name: 'Wild Wood', code: 'WW' },
    { slug: 'aspen', name: 'Aspen', code: 'AN' },
    { slug: 'sedona', name: 'Sedona', code: 'SE' },
    { slug: 'gray-stone', name: 'Gray Stone', code: 'GR' },
    { slug: 'dove-white-shaker', name: 'Dove White Shaker', code: 'DS' },
    { slug: 'charlton', name: 'Charlton', code: 'CT' },
    { slug: 'perla', name: 'Perla', code: 'PE' },
    { slug: 'glacier', name: 'Glacier', code: 'GL' },
    { slug: 'sterling', name: 'Sterling', code: 'SG' },
    { slug: 'kingston', name: 'Kingston', code: 'KS' },
    { slug: 'nova', name: 'Nova', code: 'NV' },
    { slug: 'white-stone', name: 'White Stone', code: 'WH' },
    { slug: 'vista', name: 'Vista', code: 'VA' },
    { slug: 'barley', name: 'Barley', code: 'BA' },
    { slug: 'willow', name: 'Willow', code: 'WO' },
    { slug: 'sierra', name: 'Sierra', code: 'SA' },
  ] },
  { slug: 'bryce', name: 'Bryce Cabinetry', styles: [{ slug: 'white-shaker', name: 'White Shaker' }] },
  { slug: 'cabinetsall', name: 'Cabinetsall Cabinetry', styles: [] },
  { slug: 'cnc', name: 'CNC Cabinetry', styles: [] },
  { slug: 'craft', name: 'Craft Cabinetry', styles: [] },
  { slug: 'ecowood-usa', name: 'Ecowood USA INC', styles: [] },
  { slug: 'fabuwood', name: 'Fabuwood', collections: ['Valencia Vanity', 'Frameless Illume', 'Frameless Ovela'], styles: [] },
  { slug: 'forevermore', name: 'Forevermore Cabinetry', styles: [] },
  { slug: 'golden-home', name: 'Golden Home', styles: [] },
  { slug: 'jk', name: 'J&K Cabinetry', collections: ['S-Series', 'B-Series', 'E-Series'], styles: [
    { slug: 's-series-white', name: 'White', code: 'S8', collection: 'S-Series' },
    { slug: 'b-series-pure', name: 'Pure', code: 'B5', collection: 'B-Series' },
    { slug: 'b-series-pebble', name: 'Pebble', code: 'B6', collection: 'B-Series' },
    { slug: 'b-series-naval', name: 'Naval', code: 'B7', collection: 'B-Series' },
    { slug: 'b-series-butterscotch', name: 'Butterscotch', code: 'B8', collection: 'B-Series' },
    { slug: 'e-series-dove', name: 'Dove', code: 'E1', collection: 'E-Series' },
    { slug: 'e-series-charcoal', name: 'Charcoal', code: 'E2', collection: 'E-Series' },
    { slug: 'e-series-sage', name: 'Sage', code: 'E3', collection: 'E-Series' },
  ] },
  { slug: 'k2-kitchen', name: 'K2 Kitchen', styles: [] },
  { slug: 'vita', name: 'Vita Cabinetry', collections: ['Emerald', 'Trillion'], styles: [
    { slug: 'emerald-white', name: 'Emerald White', collection: 'Emerald' },
    { slug: 'emerald-dove', name: 'Emerald Dove', collection: 'Emerald' },
    { slug: 'emerald-gray', name: 'Emerald Gray', collection: 'Emerald' },
    { slug: 'emerald-blue', name: 'Emerald Blue', collection: 'Emerald' },
    { slug: 'emerald-stone', name: 'Emerald Stone', collection: 'Emerald' },
    { slug: 'emerald-natural', name: 'Emerald Natural', collection: 'Emerald' },
    { slug: 'emerald-pebble', name: 'Emerald Pebble', collection: 'Emerald' },
    { slug: 'trillion-white', name: 'Trillion White', collection: 'Trillion' },
    { slug: 'trillion-gray', name: 'Trillion Gray', collection: 'Trillion' },
  ] },
];
export function cabinetQuoteHref(brand: CabinetBrand, style?: CabinetStyle) {
  const params = new URLSearchParams({ cabinetBrand: brand.slug });
  if (style) params.set('cabinetStyle', style.slug);
  return '/quote?' + params.toString();
}
export function cabinetSelection(brandSlug: string | null, styleSlug: string | null) {
  const brand = cabinetBrands.find(b => b.slug === brandSlug);
  if (!brand) return undefined;
  const style = brand.styles.find(s => s.slug === styleSlug);
  return { brand: brand.name, style: style?.name, styleCode: style?.code, collection: style?.collection, finish: style?.finish };
}
export function cabinetSelectionText(selection: NonNullable<ReturnType<typeof cabinetSelection>>) {
  return ['Cabinet brand: ' + selection.brand, selection.collection && 'Collection: ' + selection.collection, selection.style && 'Door style: ' + selection.style, selection.styleCode && 'Style code: ' + selection.styleCode, selection.finish && 'Finish: ' + selection.finish].filter(Boolean).join('\n');
}
