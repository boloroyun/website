import manifest from '@/data/stone-supplier-catalog.json';
import photoManifest from '@/data/stone-supplier-photos.json';

export type StoneCatalogItem = {
  name: string;
  supplier: string;
  brand: string;
  material: string;
  source: string;
  location: string;
  locationStatus: string;
  image?: string;
};

export const stoneMaterials = manifest.categories;
export const stoneSuppliers = Array.from(new Set(manifest.groups.map(group => group.supplier))).sort();
const photoIndex = new Map<string, string>();
for (const group of photoManifest.groups) {
  for (const [name, image] of Object.entries(group.photos)) {
    if (typeof image === 'string') photoIndex.set(JSON.stringify([group.supplier, group.brand, group.material, name]), image);
  }
}

export const stoneCatalog: StoneCatalogItem[] = manifest.groups.flatMap(group =>
  group.names.map(name => ({
    name, supplier: group.supplier, brand: group.brand, material: group.material,
    source: group.source, location: group.location, locationStatus: group.locationStatus,
    image: photoIndex.get(JSON.stringify([group.supplier, group.brand, group.material, name])),
  }))
).sort((a, b) => a.name.localeCompare(b.name) || a.supplier.localeCompare(b.supplier) || a.brand.localeCompare(b.brand) || a.material.localeCompare(b.material));

export const stoneCatalogKey = (item: StoneCatalogItem) =>
  JSON.stringify([item.supplier, item.brand, item.material, item.name]);

const normalized = (value: string) => value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

export function filterStoneCatalog(query: string, supplier: string, material: string) {
  const terms = normalized(query).split(/\s+/).filter(Boolean);
  return stoneCatalog.filter(item => {
    if (supplier && item.supplier !== supplier) return false;
    if (material && item.material !== material) return false;
    const text = normalized([item.name, item.brand, item.material, item.supplier, item.location].join(' '));
    return terms.every(term => text.includes(term));
  });
}

export function stoneQuoteHref(item: StoneCatalogItem) {
  // Use the existing product-name prefill flow; do not invent a DB product ID.
  const selectedName = [item.name, item.material, item.supplier, item.brand].filter(Boolean).join(' — ');
  return '/quote?' + new URLSearchParams({ productName: selectedName }).toString();
}

