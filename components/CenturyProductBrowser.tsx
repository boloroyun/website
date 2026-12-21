'use client';

import {useEffect,useMemo,useState} from 'react';
import {centuryCategories,centuryItems} from '@/lib/21st-century-catalog';
import type {CabinetCatalogItem,JkCatalog} from '@/lib/jk-catalog';
import {itemAvailableForStyle} from '@/lib/brand-catalog';
import {cabinetBrands} from '@/lib/cabinet-brands';
import {useCabinetBasket} from './useCabinetBasket';
import SharedCabinetEstimate from './SharedCabinetEstimate';

const brand=cabinetBrands.find(item=>item.slug==='21st-century')!;
export default function CenturyProductBrowser({initialStyle,initialFinish,jkCatalog,brandCatalog}: {initialStyle?:string;initialFinish?:string;jkCatalog?:JkCatalog;brandCatalog?:JkCatalog}){
  const loaded=brandCatalog??jkCatalog;
  const isJk=loaded?.brand.slug==='jk';
  const activeBrand=loaded?.brand??brand;
  const catalog:readonly CabinetCatalogItem[]=loaded?.items??centuryItems;
  const styles=activeBrand.styles;
  const categories=useMemo(()=>loaded?Array.from(new Set(catalog.map(item=>item.category))):centuryCategories,[loaded,catalog]);
  const brandName=activeBrand.name;
  const basket=useCabinetBasket();
  const [category,setCategory]=useState('All');
  const [search,setSearch]=useState('');
  const [style,setStyle]=useState(styles.some(s=>s.slug===initialStyle)?initialStyle??'':'');
  const [finish,setFinish]=useState(initialFinish??'');
  const [visible,setVisible]=useState(24);
  const [quantities,setQuantities]=useState<Record<string,number>>({});
  const [error,setError]=useState('');
  const [status,setStatus]=useState('');
  useEffect(()=>{
    if(initialStyle&&styles.some(s=>s.slug===initialStyle)){setStyle(initialStyle);setFinish(initialFinish??'');setCategory('All');setVisible(24);}
  },[initialStyle,initialFinish,activeBrand.slug]);
  const matching=useMemo(()=>{
    const q=search.trim().toLowerCase();
    const normalizedCode=q.replace(/\s/g,'');
    return catalog.filter(item=>itemAvailableForStyle(item,style||'')&&(category==='All'||category===item.category)
      &&(!q||item.sku.toLowerCase().replace(/\s/g,'').includes(normalizedCode)||[item.manufacturerSku||'',item.label,item.category,item.dimensions||''].some(v=>v.toLowerCase().includes(q))));
  },[category,search,catalog,style]);
  const total=basket.draft.items.reduce((sum,line)=>sum+line.quantity,0);
  const selected=styles.find(s=>s.slug===style);
  const selectedFinish=selected?.finishes?.includes(finish)?finish:selected?.finish;
  const ready=!!selected&&(!selected.finishes?.length||!!selectedFinish);
  const chooseStyle=(slug:string)=>{
    setStyle(slug);setFinish(styles.find(s=>s.slug===slug)?.finish??'');setCategory('All');setVisible(24);setError('');setStatus('');
  };
  const addToCart=(sku:string)=>{
    setError('');setStatus('');
    if(!ready||!selected){setError('Please select a door style and any required finish above.');document.getElementById('century-door-styles')?.scrollIntoView({behavior:'smooth'});return;}
    const item=catalog.find(i=>i.sku===sku&&itemAvailableForStyle(i,style||''));
    if(!item){setError('This cabinet is not listed for the selected door style.');return;}
    try{
      basket.add({kind:'catalog',brandSlug:activeBrand.slug,styleSlug:selected.slug,finish:selectedFinish,sku,quantity:quantities[sku]??1,display:{brandName,styleName:selected.name,image:selected.image,label:item.label,manufacturerSku:item.manufacturerSku,dimensions:item.dimensions}});
      setStatus('Added '+(item.manufacturerSku??sku)+' — '+selected.name+' to your cart.');
    }catch(e){setError(e instanceof Error?e.message:'Unable to add cabinet');}
  };
  const inputStyle='mt-2 w-full border border-gray-300 rounded-lg px-3 py-3 bg-white focus:ring-2 focus:ring-blue-600';
  return <section aria-label={'Build a '+brandName+' cabinet estimate cart'} id="cabinet-sizes" className="mt-14 scroll-mt-16">
    <p className="text-sm font-semibold tracking-wide text-blue-800 uppercase">{loaded?.source??'2026 manufacturer catalog'} · No online prices</p>
    <h2 className="text-3xl font-bold mt-1 mb-2">Build your cabinet estimate</h2>
    <p className="text-gray-600 max-w-3xl mb-7">Choose your door style, select cabinet sizes and quantities, then request a personalized estimate. Style compatibility and availability are confirmed before quoting.</p>
    <div id="century-door-styles" className="rounded-xl border bg-white p-5 mb-7 scroll-mt-24">
      <h3 className="font-semibold text-xl mb-3">1. Choose a door style</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {styles.map(option=><button key={option.slug} type="button" disabled={!basket.hydrated} onClick={()=>chooseStyle(option.slug)} aria-pressed={style===option.slug}
          className={'text-left border-2 rounded-lg overflow-hidden p-2 transition-colors '+(style===option.slug?'border-blue-700 bg-blue-50':'border-gray-200 hover:border-blue-300')}>
          {option.image&&<img src={option.image} alt={option.name+' cabinet door'} width={150} height={140} loading="lazy" className="w-full h-32 object-contain bg-gray-100 rounded-md" />}
          <span className="block mt-2 text-sm font-medium">{option.name}</span>
          <span className="block text-xs text-gray-500">{[option.collection,option.code,option.finish].filter(Boolean).join(' · ')}</span>
        </button>)}
      </div>
      {!!selected?.finishes?.length&&<label className="block max-w-sm text-sm font-medium mt-4">Choose a finish
        <select value={selectedFinish??''} disabled={!basket.hydrated} onChange={e=>{setFinish(e.target.value);setError('');setStatus('');}} className={inputStyle}>
          <option value="">Select a finish</option>{selected.finishes.map(f=><option key={f}>{f}</option>)}
        </select>
      </label>}
      {selected?<p className="text-sm font-medium text-blue-800 mt-3" aria-live="polite">Selected: {selected.name}{selected.code?' ('+selected.code+')':''}{selectedFinish?' — '+selectedFinish:''} — new cabinet selections use this style.</p>:<p className="text-sm font-medium text-amber-700 mt-3">Choose a door style to add cabinet sizes to your estimate cart.</p>}
    </div>
    <div className="rounded-xl border bg-white p-5 mb-7">
      <h3 className="font-semibold text-xl mb-3">2. Select cabinet sizes and quantities</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        <label className="text-sm font-medium">Search cabinet code or size
          <input type="search" value={search} onChange={e=>{setSearch(e.target.value);setVisible(24)}} placeholder={loaded?"Search by item code or size":"W3042, SB30, WP308424"} className={inputStyle}/>
        </label>
        <label className="text-sm font-medium">Category
          <select value={category} onChange={e=>{setCategory(e.target.value );setVisible(24)}} className={inputStyle}>
            <option value="All">All categories</option>
            {categories.map(c=><option key={c}>{c}</option>)}
          </select>
        </label>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3"><p className="text-gray-600 text-sm" aria-live="polite">{matching.length} catalog codes</p><a href="#estimate-cart" className="text-sm font-semibold text-blue-700 underline">View Cart ({total})</a></div>
      {!style&&<p className="rounded-md bg-amber-50 border border-amber-200 text-amber-900 p-3 mb-3 text-sm">Select a door style in Step 1 before adding a cabinet.</p>}
      {error&&<p role="alert" className="rounded-md bg-red-50 border border-red-200 text-red-800 p-3 mb-3">{error}</p>}
      {status&&<p role="status" className="rounded-md bg-blue-50 border border-blue-200 text-blue-800 p-3 mb-3">{status} <a href="#estimate-cart" className="underline font-semibold">Review cart</a></p>}
      {!basket.storageAvailable&&<p className="text-sm text-amber-800 mb-3">This browser cannot save your cart. Keep the page open or download your cabinet list before leaving.</p>}
      {matching.length===0?<p className="p-4 bg-gray-50 rounded-lg">{!style&&catalog.some(i=>i.styleSlugs)?'Choose a door style to see cabinet sizes for its collection.':'No matching codes; try a different search.'}</p>:
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {matching.slice(0,visible).map(item=><div key={item.category+item.sku} className="rounded-lg border p-4">
          <div className="flex items-start justify-between gap-2">
            <strong className="font-mono text-lg break-all min-w-0">{item.manufacturerSku??item.sku}</strong>
            <span className="text-xs text-gray-500 text-right">{item.category}</span>
          </div>
          <p className="text-sm text-gray-600 my-2">{item.label}</p>
          {item.dimensions&&<p className="text-sm font-medium mb-1">{item.dimensions}{item.dimensions.includes("See catalog")?"":" (inches)"}</p>}
          {typeof item.weightLb==="number"&&<p className="text-xs text-gray-500 mb-1">Catalog weight: {item.weightLb} lb</p>}
          {item.notes&&<p className="text-xs text-gray-600 mb-1">{item.notes}</p>}
          <p className="text-xs text-gray-500 mb-3">{item.catalogSource??(loaded?"Specbook":"Catalog")} page {item.catalogPage}</p>
          <div className="flex items-center gap-2">
            <label className="text-xs font-medium">Qty
              <input type="number" min={1} max={99} step={1} disabled={!basket.hydrated} value={quantities[item.sku]??1} onChange={e=>setQuantities(v=>({...v,[item.sku]:Number(e.target.value)}))} className="block w-20 rounded border px-2 py-2 text-base"/>
            </label>
            <button type="button" disabled={!basket.hydrated}
              onClick={()=>addToCart(item.sku)}
              data-add-century-sku={loaded?undefined:item.sku} data-add-jk-sku={isJk?item.sku:undefined} data-add-brand-sku={loaded?item.sku:undefined} className="mt-4 flex-1 rounded-lg bg-blue-700 text-white px-3 py-2 text-sm font-semibold disabled:opacity-40 hover:bg-blue-800">Add to Cart</button>
          </div>
        </div>)}
      </div>}
      {matching.length>visible&&<div className="text-center mt-5"><button type="button" onClick={()=>setVisible(v=>v+24)} className="px-5 py-3 border border-blue-700 text-blue-700 rounded-lg font-semibold">Show more ({matching.length-visible} remaining)</button></div>}
    </div>
    <SharedCabinetEstimate basket={basket} preference={{brandSlug:activeBrand.slug,styleSlug:style||'help-me-choose',...(selectedFinish?{finish:selectedFinish}:{})}}/>
  </section>;
}
