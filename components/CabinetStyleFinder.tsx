'use client';

import {useMemo,useState,useEffect} from 'react';
import Link from 'next/link';
import CabinetPhoto from '@/components/CabinetPhoto';
import {cabinetBrands} from '@/lib/cabinet-brands';
import {cabinetDoorOptions, filterCabinetDoors, uniqueCatalogLabels} from '@/lib/cabinet-style-finder';
import type {CabinetSort} from '@/lib/cabinet-style-finder';

const allOptions = cabinetDoorOptions();
const field = 'w-full min-w-0 rounded-md border border-gray-300 bg-white px-3 py-2.5 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500';
const labelClass = 'block text-sm font-medium text-gray-700 mb-1.5';

export default function CabinetStyleFinder() {
  const [query,setQuery] = useState('');
  const [brand,setBrand] = useState('');
  const [collection,setCollection] = useState('');
  const [door,setDoor] = useState('');
  const [color,setColor] = useState('');
  const [finish,setFinish] = useState('');
  const [sort,setSort] = useState<CabinetSort>('brand');
  const [photoOnly,setPhotoOnly] = useState(false);
  const [visibleCount,setVisibleCount]=useState(24);
  useEffect(()=>setVisibleCount(24),[query,brand,collection,door,color,finish,photoOnly,sort]);

  const brandOptions = allOptions.filter(o => !brand || o.brand.slug === brand);
  const collectionOptions = uniqueCatalogLabels(brandOptions.map(o => o.style.collection));
  const collectionDoors = brandOptions.filter(o => !collection || o.style.collection === collection);
  const doorOptions = uniqueCatalogLabels(collectionDoors.map(o => o.style.name));
  const finishOptions = uniqueCatalogLabels(collectionDoors.filter(o => !door || o.style.name === door).map(o => o.finish));
  const colors = uniqueCatalogLabels(allOptions.map(o => o.color));
  const results = useMemo(() => filterCabinetDoors(allOptions, {query,brand,collection,door,color,finish,photoOnly,sort}),
    [query,brand,collection,door,color,finish,photoOnly,sort]);
  const activeBrand = cabinetBrands.find(b => b.slug === brand);
  const hasFilters = !!(query || brand || collection || door || color || finish || photoOnly);
  const reset = () => {
    setQuery('');setBrand('');setCollection('');setDoor('');setColor('');setFinish('');setPhotoOnly(false);setSort('brand');
  };

  return <section aria-label="Cabinet door finder">
    <div className="bg-white border border-gray-200 rounded-xl p-4 sm:p-6 shadow-sm">
      <div className="mb-4">
        <label className={labelClass} htmlFor="cabinet-search">Search all cabinet doors</label>
        <input id="cabinet-search" type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Try white, shaker, Avalon or DS" className={field} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div><label className={labelClass} htmlFor="finder-brand">Manufacturer</label><select id="finder-brand" value={brand} className={field} onChange={e=>{setBrand(e.target.value);setCollection('');setDoor('');setFinish('');}}>
          <option value="">All manufacturers</option>
          {cabinetBrands.map(b=><option value={b.slug} key={b.slug}>{b.name}</option>)}
        </select></div>
        <div><label className={labelClass} htmlFor="finder-collection">Collection</label><select id="finder-collection" value={collection} className={field} onChange={e=>{setCollection(e.target.value);setDoor('');setFinish('');}}>
          <option value="">All collections</option>{collectionOptions.map(v=><option key={v}>{v}</option>)}
        </select></div>
        <div><label className={labelClass} htmlFor="finder-door">Door style / name</label><select id="finder-door" value={door} className={field} onChange={e=>{setDoor(e.target.value);setFinish('');}}>
          <option value="">All door styles</option>{doorOptions.map(v=><option key={v}>{v}</option>)}
        </select></div>
        <div><label className={labelClass} htmlFor="finder-color">Color family</label><select id="finder-color" value={color} className={field} onChange={e=>setColor(e.target.value)}>
          <option value="">All colors</option>{colors.map(v=><option key={v}>{v}</option>)}
        </select></div>
        <div><label className={labelClass} htmlFor="finder-finish">Named finish</label><select id="finder-finish" value={finish} className={field} onChange={e=>setFinish(e.target.value)}>
          <option value="">All named finishes</option>{finishOptions.map(v=><option key={v}>{v}</option>)}
        </select></div>
        <div><label className={labelClass} htmlFor="finder-sort">Sort by</label><select id="finder-sort" value={sort} className={field} onChange={e=>setSort(e.target.value as CabinetSort)}>
          <option value="brand">Manufacturer (A–Z)</option><option value="door">Door style (A–Z)</option><option value="color">Color family (A–Z)</option>
        </select></div>
      </div>
      <div className="flex items-center justify-between gap-4 flex-wrap mt-5">
        <label className="inline-flex gap-2 items-center text-sm text-gray-700"><input type="checkbox" checked={photoOnly} onChange={e=>setPhotoOnly(e.target.checked)} className="h-4 w-4 accent-blue-700" /> Only show styles with a catalog photo</label>
        <button type="button" onClick={reset} className="text-sm font-medium text-blue-700 underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-blue-500">Reset all filters</button>
      </div>
      <p className="mt-3 text-sm text-gray-500">Color families are based on explicit catalog names; confirm actual colors and finishes using a sample. Unclassified options remain in the catalog.</p>
    </div>
    <div className="flex flex-wrap justify-between items-center gap-2 mt-7 mb-4">
      <h2 className="text-xl font-semibold" role="status" aria-live="polite" aria-atomic="true" data-cabinet-result-count>{results.length} door {results.length === 1 ? 'option' : 'options'}</h2>
      {activeBrand && <Link href={'/cabinets/brands/'+activeBrand.slug} className="text-sm text-blue-700 underline">Visit {activeBrand.name}</Link>}
    </div>
    {results.length ? <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {results.slice(0,visibleCount).map(({id,brand:manufacturer,style,finish,color:family,href,helpHref})=><article key={id} data-cabinet-result className="flex flex-col bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
        <div className="aspect-square bg-gray-100 relative">
          <CabinetPhoto src={style.image} alt={manufacturer.name+' '+style.name+' cabinet door'} width={400} height={400} className="w-full h-full object-contain" fallback="Door photo pending verification" />
        </div>
        <div className="flex flex-1 flex-col p-4 gap-2">
          <Link href={'/cabinets/brands/'+manufacturer.slug} className="text-sm font-medium text-blue-700 underline">{manufacturer.name}</Link>
          <h3 className="text-lg font-semibold text-gray-900">{style.name}{finish ? <span className="block text-base font-normal text-gray-700">{finish}</span> : null}</h3>
          {(style.collection || style.code || family !== 'Not specified') && <p className="text-sm text-gray-600">{[style.collection,style.code && 'Code: '+style.code,family !== 'Not specified' && family].filter(Boolean).join(' · ')}</p>}
          <div className="mt-auto pt-3">
            {style.officialUrl && !style.image && <a href={style.officialUrl} target="_blank" rel="noopener noreferrer" className="block mb-3 text-sm text-blue-700 underline">View manufacturer photo</a>}
            <Link href={href} className="block text-center rounded-md bg-blue-600 hover:bg-blue-700 px-3 py-2.5 font-medium text-white focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2">Choose Cabinet Sizes</Link>
            <Link href={helpHref} className="mt-3 block text-center text-sm font-medium text-blue-700 underline">Don’t Know Your Sizes?</Link>
          </div>
        </div>
      </article>)}
    </div> : <div className="bg-white border rounded-xl p-8 text-center">
      <h3 className="text-xl font-semibold">No matching door options</h3>
      <p className="text-gray-600 mt-2">{activeBrand && !activeBrand.styles.length ? 'This manufacturer is listed but its door catalog is not yet available online.' : 'Try a different search or remove a filter to see more options.'}</p>
      <div className="flex items-center flex-wrap justify-center gap-4 mt-4">
        {hasFilters && <button type="button" onClick={reset} className="px-4 py-2 rounded-md bg-blue-600 text-white font-medium">Clear filters</button>}
        {activeBrand && <Link href={'/cabinets/brands/'+activeBrand.slug} className="text-blue-700 underline">Explore {activeBrand.name}</Link>}
      </div>
    </div>}
    {results.length>visibleCount&&<div className="mt-7 text-center"><button type="button" onClick={()=>setVisibleCount(n=>n+24)} className="rounded-md border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-800 hover:bg-slate-50">Show more styles ({results.length-visibleCount} remaining)</button></div>}
  </section>;
}
