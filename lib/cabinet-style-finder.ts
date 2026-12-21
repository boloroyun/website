import { cabinetBrands } from './cabinet-brands';
import type { CabinetBrand, CabinetStyle } from './cabinet-brands';

export type ColorFamily = 'White' | 'Gray' | 'Black' | 'Blue' | 'Green' | 'Warm / wood tones' | 'Not specified';
export type CabinetSort = 'brand' | 'door' | 'color';
export type CabinetFinderFilters = {
  query?: string;
  brand?: string;
  collection?: string;
  door?: string;
  color?: string;
  finish?: string;
  photoOnly?: boolean;
  sort?: CabinetSort;
};
export type CabinetDoorOption = {
  id: string;
  brand: CabinetBrand;
  style: CabinetStyle;
  finish?: string;
  color: ColorFamily;
  href: string;
  helpHref: string;
};

// Classify only explicit color words in existing catalog labels. These are
// browsing groups, not verified paint matches; ambiguous names stay unclassified.
export function cabinetColorFamily(label: string): ColorFamily {
  const words = label.toLowerCase();
  if (/\bwhite\b/.test(words)) return 'White';
  if (/\b(gr[ae]y|charcoal)\b/.test(words)) return 'Gray';
  if (/\bblack\b/.test(words)) return 'Black';
  if (/\b(blue|navy|indigo)\b/.test(words)) return 'Blue';
  if (/\b(green|sage)\b/.test(words)) return 'Green';
  if (/\b(brown|beige|tan|walnut|butterscotch)\b/.test(words)) return 'Warm / wood tones';
  return 'Not specified';
}
export function cabinetFinderLinks(brand: CabinetBrand, style: CabinetStyle, finish?: string) {
  const params = new URLSearchParams({style:style.slug});
  const help = new URLSearchParams({help:'1',brand:brand.slug,style:style.slug});
  if (finish && style.finishes?.includes(finish)) {
    params.set('finish',finish);
    help.set('finish',finish);
  }
  return {href:'/cabinets/brands/'+encodeURIComponent(brand.slug)+'?'+params.toString()+'#cabinet-sizes',
    helpHref:'/cabinets/estimate-cart?'+help.toString()+'#cabinet-estimate-contact'};
}

// A public door can be published before its detailed SKU catalog is imported.
// Keep the chosen style in the clearly labeled manual estimate instead of
// silently switching the customer's selection to a different door or finish.
export function catalogHasFinderSelection(publicBrand:CabinetBrand, catalogBrand:CabinetBrand, styleSlug?:string, finish?:string) {
  const published=publicBrand.styles.find(s=>s.slug===styleSlug);
  if(!published)return true;
  const matching=catalogBrand.styles.find(s=>s.slug===published.slug);
  if(!matching)return false;
  if(finish && published.finishes?.includes(finish))return !!matching.finishes?.includes(finish);
  return true;
}
export function cabinetDoorOptions(brands: CabinetBrand[] = cabinetBrands): CabinetDoorOption[] {
  return brands.flatMap(brand => brand.styles.flatMap(style => {
    const finishes = style.finishes?.length ? style.finishes : [style.finish];
    return finishes.map(finish => ({
      id: JSON.stringify([brand.slug, style.slug, finish ?? null]),
      brand,
      style,
      finish,
      color: cabinetColorFamily(finish ?? style.name),
      ...cabinetFinderLinks(brand,style,finish),
    }));
  }));
}
const collator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });
export function uniqueCatalogLabels(values: (string | undefined)[]) {
  return Array.from(new Set(values.filter((value): value is string => !!value))).sort(collator.compare);
}
export function filterCabinetDoors(options: CabinetDoorOption[], filters: CabinetFinderFilters = {}) {
  const terms = filters.query?.trim().toLowerCase().split(/\s+/).filter(Boolean) ?? [];
  const matched = options.filter(option => {
    const {brand, style, finish, color} = option;
    const searchable = [brand.name, brand.slug, style.name, style.slug, style.code, style.collection, finish, color].filter(Boolean).join(' ').toLowerCase();
    return (!filters.brand || filters.brand === brand.slug)
      && (!filters.collection || filters.collection === style.collection)
      && (!filters.door || filters.door === style.name)
      && (!filters.color || filters.color === color)
      && (!filters.finish || filters.finish === finish)
      && (!filters.photoOnly || !!style.image)
      && terms.every(term => searchable.includes(term));
  });
  const brandSort = (a: CabinetDoorOption,b: CabinetDoorOption) => collator.compare(a.brand.name,b.brand.name)
    || collator.compare(a.style.name,b.style.name) || collator.compare(a.finish ?? '',b.finish ?? '') || collator.compare(a.style.slug,b.style.slug);
  return matched.sort((a,b) => {
    if (filters.sort === 'door') return collator.compare(a.style.name,b.style.name) || brandSort(a,b);
    if (filters.sort === 'color') {
      // Unclassified options remain visible but follow named colors.
      return Number(a.color === 'Not specified') - Number(b.color === 'Not specified')
        || collator.compare(a.color,b.color) || brandSort(a,b);
    }
    return brandSort(a,b);
  });
}
