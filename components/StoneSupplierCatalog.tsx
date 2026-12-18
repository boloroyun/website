'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { filterStoneCatalog, stoneCatalog, stoneCatalogKey, stoneMaterials, stoneQuoteHref, stoneSuppliers } from '@/lib/stone-catalog';

const PAGE_SIZE = 24;

function SupplierStonePhoto({ src, name, supplier, fullView = false }: { src?: string; name: string; supplier: string; fullView?: boolean }) {
  const [failed, setFailed] = useState(false);
  // Card images fill the frame; the details view preserves the entire original image.
  return (
    <span className="relative block w-full aspect-[4/3] overflow-hidden bg-gray-100">
      {src && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={name + ' — ' + supplier + ' catalog photo'} loading="lazy" decoding="async" className={`absolute inset-0 h-full w-full ${fullView ? 'object-contain' : 'object-cover'}`} onError={() => setFailed(true)} />
      ) : (
        <span className="absolute inset-0 flex items-center justify-center text-center text-xs sm:text-sm text-gray-500 px-3">Supplier photo not available</span>
      )}
    </span>
  );
}

export default function StoneSupplierCatalog() {
  const [query, setQuery] = useState('');
  const [supplier, setSupplier] = useState('');
  const [material, setMaterial] = useState('');
  const [page, setPage] = useState(1);
  const filtered = useMemo(() => filterStoneCatalog(query, supplier, material), [query, supplier, material]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visibleItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const field = 'w-full rounded-md bg-white border border-gray-300 px-3 py-3 text-sm text-gray-900 focus-visible:ring-2 focus-visible:ring-blue-600';
  const clearFilters = () => { setQuery(''); setSupplier(''); setMaterial(''); setPage(1); };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="border-b border-gray-200 pb-7 mb-6">
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-gray-900">Countertops &amp; Stone Catalog</h1>
        <p className="mt-3 max-w-3xl leading-relaxed text-gray-600">
          Explore {stoneCatalog.length.toLocaleString('en-US')} stone colors from four suppliers. Select a stone for its full image, supplier details and quote options. Confirm actual slab availability with our team.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-4 bg-white rounded-lg border p-4 mb-6">
        <div className="md:col-span-2">
          <label htmlFor="stone-search" className="block font-medium text-sm mb-2 text-gray-800">Search stone name or color</label>
          <input id="stone-search" type="search" className={field} placeholder="e.g. Taj Mahal, Calacatta Silver" value={query} onChange={event => { setQuery(event.target.value); setPage(1); }} />
        </div>
        <div>
          <label htmlFor="stone-material" className="block font-medium text-sm mb-2 text-gray-800">Material</label>
          <select id="stone-material" className={field} value={material} onChange={event => {setMaterial(event.target.value); setPage(1);}}>
            <option value="">All materials</option>
            {stoneMaterials.map(value => <option key={value} value={value}>{value}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="stone-supplier" className="block font-medium text-sm mb-2 text-gray-800">Supplier</label>
          <select id="stone-supplier" className={field} value={supplier} onChange={event => {setSupplier(event.target.value); setPage(1);}}>
            <option value="">All suppliers</option>
            {stoneSuppliers.map(value => <option key={value} value={value}>{value}</option>)}
          </select>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <p aria-live="polite" className="text-sm font-medium text-gray-600">
          {filtered.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length.toLocaleString('en-US')} listings
        </p>
        {(query || supplier || material) && <button type="button" onClick={clearFilters} className="text-sm text-blue-700 underline focus-visible:ring-2 focus-visible:ring-blue-600">Clear filters</button>}
      </div>
      {visibleItems.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
          {visibleItems.map(item => (
            <article key={stoneCatalogKey(item)} data-stone-card className="min-w-0 overflow-hidden rounded-lg border border-gray-200 bg-white">
              <Dialog>
                <DialogTrigger asChild>
                  <button type="button" aria-label={'View ' + item.name + ' from ' + item.supplier} className="block w-full text-left transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600">
                    <SupplierStonePhoto src={item.image} name={item.name} supplier={item.supplier} />
                    <span data-stone-name title={item.name} className="block h-11 truncate px-3 leading-[2.75rem] text-sm font-semibold text-gray-900">{item.name}</span>
                  </button>
                </DialogTrigger>
                <DialogContent className="w-[92vw] max-h-[90dvh] overflow-y-auto rounded-lg">
                  <DialogHeader className="pr-7">
                    <DialogTitle className="leading-snug">{item.name}</DialogTitle>
                    <DialogDescription>{item.material} · {item.supplier}{item.brand ? ' · ' + item.brand : ''}</DialogDescription>
                  </DialogHeader>
                  <SupplierStonePhoto src={item.image} name={item.name} supplier={item.supplier} fullView />
                  <p className="text-xs text-gray-600">Supplier catalog photo · actual slab may vary.</p>
                  <dl className="border-t pt-3 text-sm text-gray-600">
                    <dt className="font-medium text-gray-800">Supplier location</dt>
                    <dd className="mt-1">{item.location}</dd>
                    <dd className="mt-2 text-xs leading-relaxed">{item.locationStatus}</dd>
                  </dl>
                  <a href={item.source} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-700 underline">View original supplier collection</a>
                  <Link href={stoneQuoteHref(item)} aria-label={'Request a quote for ' + item.name + ' from ' + item.supplier} className="block w-full text-center rounded-md bg-blue-600 hover:bg-blue-700 text-white px-3 py-3 text-sm font-medium focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-600">Request a Quote</Link>
                </DialogContent>
              </Dialog>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-lg border bg-white text-center py-12 px-5">
          <h2 className="font-semibold text-lg text-gray-900">No matching stones</h2>
          <p className="text-gray-600 mt-2">Try another name or adjust the filters.</p>
          <button type="button" onClick={clearFilters} className="mt-4 underline text-blue-700">Reset filters</button>
        </div>
      )}
      {pageCount > 1 && <nav aria-label="Catalog pages" className="flex items-center justify-center gap-4 mt-8">
        <button type="button" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)} className="rounded-md border px-4 py-2 text-sm disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-blue-600">Previous</button>
        <span aria-live="polite" className="text-sm text-gray-600">Page {currentPage} of {pageCount}</span>
        <button type="button" disabled={currentPage >= pageCount} onClick={() => setPage(currentPage + 1)} className="rounded-md border px-4 py-2 text-sm disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-blue-600">Next</button>
      </nav>}
    </div>
  );
}

