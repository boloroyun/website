export interface CabinetStyle {
  slug: string;
  name: string;
  collection?: string;
  finish?: string;
  image?: string;
}
export interface CabinetBrand {
  slug: string;
  name: string;
  image?: string;
  guide?: string;
  styles: CabinetStyle[];
}
// Only owner-confirmed offerings. Add approved images and guides here.
export const cabinetBrands: CabinetBrand[] = [
  { slug: '21st-century', name: '21st Century Cabinetry', styles: [] },
  { slug: 'bryce', name: 'Bryce Cabinetry', styles: [{ slug: 'white-shaker', name: 'White Shaker' }] },
  { slug: 'cabinetsall', name: 'Cabinetsall Cabinetry', styles: [] },
  { slug: 'cnc', name: 'CNC Cabinetry', styles: [] },
  { slug: 'craft', name: 'Craft Cabinetry', styles: [] },
  { slug: 'forevermore', name: 'Forevermore Cabinetry', styles: [] },
  { slug: 'jk', name: 'J&K Cabinetry', styles: [] },
  { slug: 'vita', name: 'Vita Cabinetry', styles: [] },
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
  return { brand: brand.name, style: style?.name, collection: style?.collection, finish: style?.finish };
}
export function cabinetSelectionText(selection: NonNullable<ReturnType<typeof cabinetSelection>>) {
  return ['Cabinet brand: ' + selection.brand, selection.collection && 'Collection: ' + selection.collection, selection.style && 'Door style: ' + selection.style, selection.finish && 'Finish: ' + selection.finish].filter(Boolean).join('\n');
}
