import manifest from '@/data/stone-supplier-catalog.json';

export type StoneCatalogItem = {
  name: string;
  supplier: string;
  brand: string;
  material: string;
  source: string;
  location: string;
  locationStatus: string;
};

export const stoneMaterials = manifest.categories;
export const stoneSuppliers = Array.from(new Set(manifest.groups.map(group => group.supplier))).sort();
export const stoneCatalog: StoneCatalogItem[] = manifest.groups.flatMap(group =>
  group.names.map(name => ({
    name, supplier: group.supplier, brand: group.brand, material: group.material,
    source: group.source, location: group.location, locationStatus: group.locationStatus,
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
