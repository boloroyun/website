'use client';

import {useMemo,useState} from 'react';
import Link from 'next/link';
import {centuryCategories,centuryItems,centuryQuoteHref,type CenturyCategory} from '@/lib/21st-century-catalog';
import {cabinetBrands} from '@/lib/cabinet-brands';

const brand=cabinetBrands.find(item=>item.slug==='21st-century');
const options=brand?.styles ?? [];
const photoByStyle=Object.fromEntries(options.map(style=>[style.slug,style.image]));

export default function CenturyProductBrowser(){
  const [category,setCategory]=useState<CenturyCategory|'All'>('All');
  const [query,setQuery]=useState('');
  const [style,setStyle]=useState('');
  const [limit,setLimit]=useState(24);

  const matching=useMemo(()=>{
    const q=query.trim().toLowerCase();
    return centuryItems.filter(item=>
      (category==='All'||item.category===category)
      &&(!q||[item.sku,item.label,item.category].some(s=>s.toLowerCase().includes(q)))
    );
  },[category,query]);

  return <section aria-label="21st Century cabinet sizes and product codes" className="mt-14 scroll-mt-16" id="cabinet-sizes">
    <div className="mb-6">
      <p className="text-sm font-semibold tracking-wide uppercase text-blue-800">2026 manufacturer catalog</p>
      <h2 className="text-3xl font-bold mt-1">Cabinet sizes, codes & accessories</h2>
      <p className="text-gray-600 mt-2 max-w-3xl">Explore manufacturer SKU codes and request a quote. The selected door finish is a preference, not a guarantee that each cabinet code is offered in that finish. We confirm specifications and availability before quoting. Prices are never displayed on this page.</p>
    </div>
    <div className="bg-white rounded-xl border p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
      <label className="text-sm font-medium text-gray-800">
        Search by SKU or name
        <input type="search" value={query} onChange={e=>{setQuery(e.target.value);setLimit(24)}} placeholder="Try W3042, WP308424, crown" className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-3 focus:ring-2 focus:ring-blue-600" />
      </label>
      <label className="text-sm font-medium text-gray-800">
        Cabinet category
        <select value={category} onChange={e=>{setCategory(e.target.value as CenturyCategory|'All');setLimit(24)}} className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-3 bg-white">
          <option value="All">All categories</option>
          {centuryCategories.map(c=><option key={c} value={c}>{c}</option>)}
        </select>
      </label>
      <label className="text-sm font-medium text-gray-800">
        Preferred door style
        <select value={style} onChange={e=>setStyle(e.target.value)} className="mt-2 w-full border border-gray-300 rounded-lg px-3 py-3 bg-white">
          <option value="">Choose later</option>
          {options.map(s=><option key={s.slug} value={s.slug}>{s.name} ({s.code})</option>)}
        </select>
      </label>
    </div>
    {style && photoByStyle[style] && <div className="flex items-center gap-3 bg-white border rounded-lg mb-5 p-3">
      <img src={photoByStyle[style]} alt={options.find(s=>s.slug===style)?.name+' door sample'} className="h-16 w-16 object-contain bg-gray-100" />
      <div><p className="font-medium">{options.find(s=>s.slug===style)?.name} selected</p><p className="text-sm text-gray-600">Reference door photo only; confirm compatibility and availability with our team.</p></div>
    </div>}
    <p className="text-sm text-gray-600 mb-4" aria-live="polite">{matching.length} matching catalog codes</p>
    {matching.length ? <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {matching.slice(0,limit).map(item=><article key={item.category+'-'+item.sku} className="bg-white border rounded-xl p-5 flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <span className="font-mono font-semibold text-xl text-gray-900 break-all">{item.sku}</span>
          <span className="text-xs rounded-full bg-gray-100 text-gray-700 px-2 py-1 shrink-0">{item.category}</span>
        </div>
        <p className="text-sm text-gray-700 flex-1">{item.label}</p>
        <p className="text-xs text-gray-500">2026 catalog · PDF p. {item.catalogPage}</p>
        <Link href={centuryQuoteHref(item,style||undefined)} className="inline-flex justify-center text-sm font-semibold px-4 py-3 bg-blue-700 hover:bg-blue-800 text-white rounded-lg">Request a Quote</Link>
      </article>)}
    </div> : <p className="bg-white rounded-lg p-8 border text-gray-700">No matching catalog codes. Try another search or choose All categories.</p>}
    {matching.length>limit && <div className="text-center mt-7">
      <button type="button" onClick={()=>setLimit(v=>v+24)} className="rounded-lg border border-blue-700 text-blue-700 px-6 py-3 font-semibold hover:bg-blue-50">Show more codes ({matching.length-limit} remaining)</button>
    </div>}
    <p className="mt-7 text-sm text-gray-500">Catalog-derived selection only. Cabinet measurements, possible modifications, selected style and in-stock availability are verified with LUX before ordering. This is not live inventory, and no customer-facing prices are published.</p>
  </section>;
}
