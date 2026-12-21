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

import { countertopMaterials } from './stone-materials';
export { countertopMaterials as stoneMaterials } from './stone-materials';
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

/** Keep every supplier listing in exactly its verified material subcategory, in menu order. */
export function groupStoneCatalogByMaterial(items: StoneCatalogItem[]) {
  const groups = new Map<string, StoneCatalogItem[]>();
  for (const item of items) {
    const group = groups.get(item.material) ?? [];
    group.push(item);
    groups.set(item.material, group);
  }
  return countertopMaterials.flatMap(material => {
    const matching = groups.get(material);
    return matching?.length ? [{ material, items: matching }] : [];
  });
}

export function stoneQuoteHref(item: StoneCatalogItem) {
  // Use the existing product-name prefill flow; do not invent a DB product ID.
  const selectedName = [item.name, item.material, item.supplier, item.brand].filter(Boolean).join(' — ');
  return '/quote?' + new URLSearchParams({ productName: selectedName, category: 'Countertops', material: item.material, supplier: item.supplier, supplierLocation: item.location }).toString();
}


export type StonePhotoView = 'card' | 'details' | 'viewer';

/**
 * Supplier-published image variants, using the exact matched asset identifier.
 * The catalog thumbnail always remains the last fallback. A full-slab asset
 * is preferred for the viewer, but not all suppliers publish one for every color.
 */
export function stonePhotoSources(item: Pick<StoneCatalogItem, 'supplier' | 'image'>, view: StonePhotoView = 'card'): string[] {
  const image = item.image;
  if (!image) return [];
  const url = new URL(image);
  const path = url.pathname;
  const variants: string[] = [];
  const atPath = (pathname: string) => {
    const variant = new URL(url);
    variant.pathname = pathname;
    return variant.href;
  };

  if (item.supplier === 'East West Marble' && url.hostname === 'www.ewmarble.com' && path.startsWith('/components/com_jshopping/files/img_products/thumb_')) {
    variants.push(atPath(path.replace('/thumb_', '/full_')));
  } else if (item.supplier === 'MSI Surfaces' && url.hostname === 'cdn.msisurfaces.com') {
    if (path.startsWith('/images/colornames/thumbnails/')) {
      if (view !== 'card') variants.push(atPath(path.replace('/thumbnails/', '/fullslab/')));
      variants.push(atPath(path.replace('/thumbnails/', '/')));
    } else if (path.startsWith('/images/mineral-surfaces/products/thumbnails/')) {
      variants.push(atPath(path.replace('/thumbnails/', '/slab/large/')));
    }
  } else if (item.supplier === 'Cosentino' && url.hostname === 'assetstools.cosentino.com') {
    const match = path.match(/^\/api\/v1\/bynder\/color\/([A-Z0-9]+)\/detalle\/\1-thumb\.jpg$/);
    if (match) {
      if (view !== 'card') {
        const slab = new URL(atPath('/api/v1/bynder/color/' + match[1] + '/tablahd/' + match[1] + '-fullslab.jpg'));
        slab.search = 'auto=format&h=2200&q=75&w=2200';
        variants.push(slab.href);
      }
      const detail = new URL(url);
      detail.searchParams.set('w', view === 'card' ? '760' : '1200');
      detail.searchParams.set('h', view === 'card' ? '760' : '1200');
      variants.push(detail.href);
    }
  } else if (item.supplier === 'Cosmos Surfaces' && url.hostname === 'cosmosgranite.nyc3.cdn.digitaloceanspaces.com' && path.startsWith('/COSMOS/prod/img/productImages/media/thumb/')) {
    // The grid's 500px thumbnail is efficient; the original is often several
    // thousand pixels wide. Fetch it on demand instead of on every grid tile.
    if (view !== 'card') variants.push(atPath(path.replace('/media/thumb/', '/')));
  }
  return Array.from(new Set([...variants, image]));
}
