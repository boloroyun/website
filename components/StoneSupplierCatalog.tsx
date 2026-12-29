'use client';

import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { countertopMaterial, STONE_CATALOG_HREF } from '@/lib/stone-materials';
import { MoreVertical } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { filterStoneCatalog, groupStoneCatalogByMaterial, stoneCatalog, stoneCatalogKey, stoneMaterials, stoneQuoteHref, stoneSuppliers, stonePhotoSources, type StonePhotoView, type StoneCatalogItem } from '@/lib/stone-catalog';

const PAGE_SIZE = 24;
const MATERIAL_PREVIEW_SIZE = 4;

function SupplierStonePhoto({ item, view = 'card' }: { item: StoneCatalogItem; view?: StonePhotoView }) {
  const sources = stonePhotoSources(item, view);
  const [index, setIndex] = useState(0);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const src = sources[index];
  const { name, supplier } = item;
  const nextSource = () => setIndex(current => current === index ? current + 1 : current);
  useEffect(() => {
    // Also recover from an image error that occurred before React hydrated.
    const image = imageRef.current;
    if (image?.complete && image.naturalWidth === 0) {
      setIndex(current => current === index ? current + 1 : current);
    }
  }, [src, index]);
  const large = view === 'viewer';
  // Only card thumbnails crop to fit. Both detail views preserve the supplied image.
  return (
    <span data-stone-photo-viewer={large ? true : undefined} className={large ? 'block w-full overflow-hidden rounded-md bg-gray-100' : 'relative block w-full aspect-[4/3] overflow-hidden bg-gray-100'}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={src} ref={imageRef} src={src} alt={name + ' — ' + supplier + ' catalog photo'} loading={large ? 'eager' : 'lazy'} decoding="async" className={large ? 'block w-full h-auto max-h-[74dvh] object-contain' : `absolute inset-0 h-full w-full ${view === 'details' ? 'object-contain' : 'object-cover'}`} onError={nextSource} />
      ) : (
        <span className={large ? 'flex min-h-[32vh] items-center justify-center text-center text-sm text-gray-500 px-4' : 'absolute inset-0 flex items-center justify-center text-center text-xs sm:text-sm text-gray-500 px-3'}>Supplier photo not available</span>
      )}
    </span>
  );
}

function StoneCatalogCard({ item }: { item: StoneCatalogItem }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [view, setView] = useState<'photo' | 'details'>('photo');
  const lastTrigger = useRef<HTMLButtonElement | null>(null);
  const openViewer = (event: MouseEvent<HTMLButtonElement>, nextView: 'photo' | 'details') => {
    lastTrigger.current = event.currentTarget;
    setView(nextView);
    setDialogOpen(true);
  };
  const quoteHref = stoneQuoteHref(item);
  const quoteLabel = 'Get quote for ' + item.name + ' from ' + item.supplier;

  return (
    <article data-stone-card data-stone-material={item.material} className="min-w-0 overflow-hidden rounded-lg border border-gray-200 bg-white">
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <button type="button" data-stone-photo aria-label={'View full image of ' + item.name + ' from ' + item.supplier} aria-haspopup="dialog" aria-expanded={dialogOpen && view === 'photo'} onClick={event => openViewer(event, 'photo')} className="block w-full cursor-zoom-in text-left transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600">
          <SupplierStonePhoto item={item} />
          <span data-stone-name title={item.name} className="block h-10 truncate px-3 leading-10 text-sm font-semibold text-gray-900">{item.name}</span>
        </button>
        <div className="flex items-center gap-2 px-2 pb-2 sm:px-3 sm:pb-3">
          <Link data-stone-quote href={quoteHref} prefetch={false} aria-label={quoteLabel} className="flex h-10 min-w-0 flex-1 items-center justify-center whitespace-nowrap rounded-md bg-blue-600 px-2 text-xs font-medium text-white hover:bg-blue-700 sm:text-sm focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2">Get Quote</Link>
          <button type="button" data-stone-more aria-label={'More details for ' + item.name + ' from ' + item.supplier} title="More details" aria-haspopup="dialog" aria-expanded={dialogOpen && view === 'details'} onClick={event => openViewer(event, 'details')} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-gray-300 text-gray-700 hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2">
            <MoreVertical className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <DialogContent className={view === 'photo' ? 'w-[96vw] max-w-6xl max-h-[94dvh] overflow-y-auto gap-3 rounded-lg p-3 sm:p-5' : 'w-[92vw] max-h-[90dvh] overflow-y-auto rounded-lg'} onCloseAutoFocus={event => {
          event.preventDefault();
          lastTrigger.current?.focus();
        }}>
          {view === 'photo' ? (
            <>
              <DialogHeader className="pr-9 text-left">
                <DialogTitle className="leading-snug">{item.name}</DialogTitle>
                <DialogDescription>Supplier image · full slab where available. Actual slab may vary.</DialogDescription>
              </DialogHeader>
              <SupplierStonePhoto key="viewer" item={item} view="viewer" />
              <Link href={quoteHref} prefetch={false} aria-label={quoteLabel} className="justify-self-end rounded-md bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 text-sm font-medium focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-600">Get Quote</Link>
            </>
          ) : (
            <>
              <DialogHeader className="pr-7">
                <DialogTitle className="leading-snug">{item.name}</DialogTitle>
                <DialogDescription>{item.material} · {item.supplier}{item.brand ? ' · ' + item.brand : ''}</DialogDescription>
              </DialogHeader>
              <SupplierStonePhoto key="details" item={item} view="details" />
              <p className="text-xs text-gray-600">Supplier catalog photo · actual slab may vary.</p>
              <dl className="border-t pt-3 text-sm text-gray-600">
                <dt className="font-medium text-gray-800">Supplier location</dt>
                <dd className="mt-1">{item.location}</dd>
                <dd className="mt-2 text-xs leading-relaxed">{item.locationStatus}</dd>
              </dl>
              <a href={item.source} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-700 underline">View original supplier collection</a>
              <Link href={quoteHref} prefetch={false} aria-label={quoteLabel} className="block w-full text-center rounded-md bg-blue-600 hover:bg-blue-700 text-white px-3 py-3 text-sm font-medium focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-600">Get Quote</Link>
            </>
          )}
        </DialogContent>
      </Dialog>
    </article>
  );
}

export default function StoneSupplierCatalog() {
  // The URL is the filter state, so menu links, refresh, and back/forward
  // always select the same collection. Keep changes client-side for fast search.
  const searchParams = useSearchParams();
  // Next updates useSearchParams in a transition. Controlled typing must update
  // synchronously or a later keystroke can overwrite the previous one.
  const urlQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(urlQuery);
  useEffect(() => {
    const current = new URLSearchParams(window.location.search).get('q') || '';
    if (current === urlQuery) setQuery(current);
  }, [urlQuery]);
  const supplierParam = searchParams.get('supplier') || '';
  const supplier = stoneSuppliers.includes(supplierParam) ? supplierParam : '';
  const material = countertopMaterial(searchParams.get('material'));
  const page = Math.max(1, Math.floor(Number(searchParams.get('page')) || 1));
  function updateFilters(changes: Record<string, string>, push = false) {
    if (changes.q !== undefined) setQuery(changes.q);
    const params = new URLSearchParams(window.location.search);
    params.delete('page');
    for (const [key, value] of Object.entries(changes)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    const url = STONE_CATALOG_HREF + (params.size ? '?' + params.toString() : '');
    if (push) window.history.pushState(null, '', url);
    else window.history.replaceState(null, '', url);
  }
  const setPage = (next: number) => updateFilters({ page: next > 1 ? String(next) : '' }, true);
  const filtered = useMemo(() => filterStoneCatalog(query, supplier, material), [query, supplier, material]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visibleItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const materialGroups = useMemo(() => groupStoneCatalogByMaterial(filtered), [filtered]);
  const grouped = !material;
  // Preserve a shopper's search and supplier choices when opening a category.
  function collectionHref(value: string) {
    const params = new URLSearchParams();
    params.set('material', value);
    if (query) params.set('q', query);
    if (supplier) params.set('supplier', supplier);
    return STONE_CATALOG_HREF + '?' + params.toString();
  }

  const field = 'w-full rounded-md bg-white border border-gray-300 px-3 py-3 text-sm text-gray-900 focus-visible:ring-2 focus-visible:ring-blue-600';
  const clearFilters = () => { setQuery(''); window.history.pushState(null, '', STONE_CATALOG_HREF); };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="border-b border-gray-200 pb-7 mb-6">
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-gray-900">{material ? material + ' Countertops' : 'Countertops'}</h1>
        <p className="mt-3 max-w-3xl leading-relaxed text-gray-600">
          Explore {(material ? filterStoneCatalog('', '', material).length : stoneCatalog.length).toLocaleString('en-US')} {material ? material.toLowerCase() + ' colors' : 'stone colors'} from our suppliers. Click a stone to see its full image, or use the three-dot button for supplier details. Confirm actual slab availability with our team.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-4 bg-white rounded-lg border p-4 mb-6">
        <div className="md:col-span-2">
          <label htmlFor="stone-search" className="block font-medium text-sm mb-2 text-gray-800">Search stone name or color</label>
          <input id="stone-search" type="search" className={field} placeholder="e.g. Taj Mahal, Calacatta Silver" value={query} onChange={event => updateFilters({ q: event.target.value })} />
        </div>
        <div>
          <label htmlFor="stone-material" className="block font-medium text-sm mb-2 text-gray-800">Material</label>
          <select id="stone-material" className={field} value={material} onChange={event => updateFilters({ material: event.target.value }, true)}>
            <option value="">All materials</option>
            {stoneMaterials.map(value => <option key={value} value={value}>{value}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="stone-supplier" className="block font-medium text-sm mb-2 text-gray-800">Supplier</label>
          <select id="stone-supplier" className={field} value={supplier} onChange={event => updateFilters({ supplier: event.target.value })}>
            <option value="">All suppliers</option>
            {stoneSuppliers.map(value => <option key={value} value={value}>{value}</option>)}
          </select>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <p aria-live="polite" className="text-sm font-medium text-gray-600">
          {grouped
            ? `${filtered.length.toLocaleString('en-US')} listings across ${materialGroups.length} ${materialGroups.length === 1 ? 'subcategory' : 'subcategories'}`
            : `${filtered.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0}–${Math.min(currentPage * PAGE_SIZE, filtered.length)} of ${filtered.length.toLocaleString('en-US')} listings`}
        </p>
        {(query || supplier || material) && <button type="button" onClick={clearFilters} className="text-sm text-blue-700 underline focus-visible:ring-2 focus-visible:ring-blue-600">Clear filters</button>}
      </div>
      {filtered.length > 0 ? (
        grouped ? (
          <div className="space-y-10" data-stone-material-groups>
            {materialGroups.map(group => (
              <section key={group.material} data-stone-subcategory={group.material} aria-label={group.material + ' countertops'} className="border-t border-gray-200 pt-5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 mb-4">
                  <div className="min-w-0">
                    <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-gray-900">{group.material}</h2>
                    <p className="mt-1 text-sm text-gray-600">{group.items.length.toLocaleString('en-US')} {group.items.length === 1 ? 'listing' : 'listings'}</p>
                  </div>
                  <Link href={collectionHref(group.material)} prefetch={false} data-stone-subcategory-link className="text-sm font-medium text-blue-700 hover:underline focus-visible:ring-2 focus-visible:ring-blue-600">View all {group.material}</Link>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
                  {group.items.slice(0, MATERIAL_PREVIEW_SIZE).map(item => <StoneCatalogCard key={stoneCatalogKey(item)} item={item} />)}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {visibleItems.map(item => <StoneCatalogCard key={stoneCatalogKey(item)} item={item} />)}
          </div>
        )
      ) : (
        <div className="rounded-lg border bg-white text-center py-12 px-5">
          <h2 className="font-semibold text-lg text-gray-900">No matching stones</h2>
          <p className="text-gray-600 mt-2">Try another name or adjust the filters.</p>
          <button type="button" onClick={clearFilters} className="mt-4 underline text-blue-700">Reset filters</button>
        </div>
      )}
      {!grouped && pageCount > 1 && <nav aria-label="Catalog pages" className="flex items-center justify-center gap-4 mt-8">
        <button type="button" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)} className="rounded-md border px-4 py-2 text-sm disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-blue-600">Previous</button>
        <span aria-live="polite" className="text-sm text-gray-600">Page {currentPage} of {pageCount}</span>
        <button type="button" disabled={currentPage >= pageCount} onClick={() => setPage(currentPage + 1)} className="rounded-md border px-4 py-2 text-sm disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-blue-600">Next</button>
      </nav>}
    </div>
  );
}

