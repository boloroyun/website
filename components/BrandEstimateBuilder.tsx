'use client';
import {useEffect,useState} from 'react';
import type {CabinetBrand} from '@/lib/cabinet-brands';
import type {BrandCatalog} from '@/lib/brand-catalog';
import {catalogHasFinderSelection} from '@/lib/cabinet-style-finder';
import CenturyProductBrowser from './CenturyProductBrowser';
import ManualCabinetEstimate from './ManualCabinetEstimate';

export default function BrandEstimateBuilder({brand,initialStyle,initialFinish}:{brand:CabinetBrand;initialStyle?:string;initialFinish?:string}){
  const [catalog,setCatalog]=useState<BrandCatalog|null>(null);
  const [state,setState]=useState<'loading'|'ready'|'missing'|'error'>('loading');
  const [manualOverride,setManualOverride]=useState<boolean|null>(null);
  const [attempt,setAttempt]=useState(0);
  useEffect(()=>{
    const controller=new AbortController();
    setCatalog(null);setState('loading');
    const endpoint=brand.slug==='jk'?'/api/jk/catalog':'/api/cabinets/'+brand.slug+'/catalog';
    fetch(endpoint,{cache:'no-store',signal:controller.signal}).then(async response=>{
      if(controller.signal.aborted)return;
      if(response.status===404){setState('missing');return;}
      if(!response.ok)throw new Error('Catalog unavailable');
      const data=await response.json();
      if(data?.brand?.slug!==brand.slug||!data?.brand?.styles?.length||!data?.items?.length)throw new Error('Invalid catalog');
      if(!controller.signal.aborted){setCatalog(data);setState('ready');}
    }).catch(()=>{if(!controller.signal.aborted)setState('error');});
    return()=>controller.abort();
  },[brand.slug,attempt]);
  useEffect(()=>{setManualOverride(null);},[brand.slug,initialStyle,initialFinish]);
  const missingSelection=!!catalog&&!catalogHasFinderSelection(brand,catalog.brand,initialStyle,initialFinish);
  const manual=manualOverride??missingSelection;
  if(state==='loading')return <section id="cabinet-sizes" className="mt-14 rounded-xl border bg-white p-5" aria-live="polite">
    <h2 className="text-3xl font-bold mb-2">Build your cabinet estimate</h2><p>Loading {brand.name} catalog…</p>
  </section>;
  return <>
    <div className="mt-10 flex flex-wrap items-center gap-3" data-catalog-mode={state==='ready'&&!manual?'catalog':'manual'}>
      {state==='ready'&&<button type="button" className="border px-4 py-2 rounded-md text-blue-800 font-medium bg-white" onClick={()=>setManualOverride(!manual)}>{manual?'Browse verified cabinet sizes':'Enter measurements or product codes manually'}</button>}
      {state==='error'&&<button type="button" className="border px-4 py-2 rounded-md text-blue-800 font-medium bg-white" onClick={()=>setAttempt(v=>v+1)}>Retry detailed catalog</button>}
    </div>
    {state==='ready'&&!manual&&catalog?<><CenturyProductBrowser key={brand.slug+'-catalog'} brandCatalog={catalog} initialStyle={initialStyle} initialFinish={initialFinish}/>
      {!!catalog.specifications.length&&<section className="mt-8 rounded-xl bg-white border p-5"><h2 className="text-xl font-semibold mb-3">Cabinet construction</h2><ul className="list-disc pl-5 space-y-1">{catalog.specifications.map(s=><li key={s}>{s}</li>)}</ul><p className="text-sm text-gray-600 mt-3">Source: {catalog.source}. Confirm availability with LUX.</p></section>}</>:
      <ManualCabinetEstimate key={JSON.stringify([brand.slug,'manual',initialStyle,initialFinish])} brand={brand} initialStyle={initialStyle} initialFinish={initialFinish} reason={state==='error'?'The detailed catalog is temporarily unavailable. Your catalog cart is retained.':state==='missing'?'The detailed size catalog is not yet available online.':missingSelection?'Detailed sizes for your selected door or finish are not yet available online.':''}/>}
  </>;
}
