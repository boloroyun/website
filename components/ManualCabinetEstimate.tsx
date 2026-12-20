'use client';
import {useState} from 'react';
import type {CabinetBrand} from '@/lib/cabinet-brands';
import {MANUAL_CABINET_TYPES,MANUAL_STYLE,validateManualLine,validateManualSelection,type ManualLine} from '@/lib/manual-cabinet-estimate';
import {useCabinetBasket} from './useCabinetBasket';
import SharedCabinetEstimate from './SharedCabinetEstimate';
const input='mt-2 w-full border border-gray-300 rounded-lg px-3 py-3 bg-white focus:ring-2 focus:ring-blue-600';
const primary='rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-50';
const panel='rounded-xl border bg-white p-5 mb-7';
const lineDefaults={category:MANUAL_CABINET_TYPES[0] as ManualLine['category'],width:'',height:'',depth:'',requestedCode:'',quantity:1};
export default function ManualCabinetEstimate({brand,initialStyle,initialFinish,reason}:{brand:CabinetBrand;initialStyle?:string;initialFinish?:string;reason:string}){
  const validInitial=brand.styles.some(s=>s.slug===initialStyle)?initialStyle:undefined;
  const [style,setStyle]=useState(validInitial??(brand.styles.length?'':MANUAL_STYLE));
  const [finish,setFinish]=useState(initialFinish??'');
  const [draft,setDraft]=useState(lineDefaults);
  const basket=useCabinetBasket();
  const [error,setError]=useState(''),[status,setStatus]=useState('');
  const selected=brand.styles.find(s=>s.slug===style);
  const selectedFinish=selected?.finishes?.includes(finish)?finish:selected?.finish;
  const total=basket.draft.items.reduce((sum,item)=>sum+item.quantity,0);
  function chooseStyle(value:string){setStyle(value);setFinish(brand.styles.find(s=>s.slug===value)?.finish??'');setError('');setStatus('');}
  function add(){
    if(!basket.hydrated)return;
    setError('');setStatus('');
    try{
      validateManualSelection(brand,style,selectedFinish);
      const line=validateManualLine({...draft,width:draft.width===''?undefined:Number(draft.width),height:draft.height===''?undefined:Number(draft.height),depth:draft.depth===''?undefined:Number(draft.depth)});
      basket.add({kind:'manual',brandSlug:brand.slug,styleSlug:style,finish:selectedFinish,...line,display:{brandName:brand.name,styleName:selected?.name??'Help me choose',image:selected?.image}});
      setDraft(lineDefaults);setStatus('Added '+line.category+' to your estimate cart.');
    }catch(e){setError(e instanceof Error?e.message:'Check the item details');}
  }
  return <section id="cabinet-sizes" data-manual-estimate={brand.slug} aria-label={'Build a '+brand.name+' cabinet estimate cart'} className="mt-14 scroll-mt-16">
    <h2 className="text-3xl font-bold mb-2">Build your cabinet estimate</h2>
    <p className="text-gray-600 mb-5">Choose a door style, enter your requested cabinet sizes and quantities, then request a personalized estimate from LUX. No prices are displayed.</p>
    <p className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-sm text-amber-950 mb-6">{reason&&reason+' '}Enter your measurements or a known product code; these are requests, not confirmed manufacturer sizes or stock.</p>
    <fieldset disabled={!basket.hydrated} className={panel}>
      <legend className="sr-only">Door style</legend>
      <h3 className="font-semibold text-xl mb-3">1. Choose a door style</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {brand.styles.map(option=><button key={option.slug} type="button" aria-pressed={style===option.slug} onClick={()=>chooseStyle(option.slug)} className={'text-left rounded-lg p-3 border-2 '+(style===option.slug?'border-blue-700 bg-blue-50':'border-gray-200 hover:border-blue-300')}>
          {option.image&&<img src={option.image} alt={option.name+' cabinet door'} width={150} height={140} loading="lazy" className="w-full h-32 object-contain bg-gray-100 rounded-md"/>}
          <span className="block font-semibold text-sm">{option.name}</span><span className="block text-xs text-gray-600">{[option.collection,option.code,option.finish].filter(Boolean).join(' · ')}</span>
        </button>)}
        <button type="button" aria-pressed={style===MANUAL_STYLE} onClick={()=>chooseStyle(MANUAL_STYLE)} className={'text-left rounded-lg border-2 p-3 '+(style===MANUAL_STYLE?'border-blue-700 bg-blue-50':'border-gray-200 hover:border-blue-300')}>Help me choose a door style</button>
      </div>
      {!!selected?.finishes?.length&&<label className="block max-w-sm text-sm font-medium mt-4">Choose a finish<select className={input} value={selectedFinish??''} onChange={e=>{setFinish(e.target.value);setError('');setStatus('');}}><option value="">Select finish</option>{selected.finishes.map(f=><option key={f}>{f}</option>)}</select></label>}
    </fieldset>
    <fieldset disabled={!basket.hydrated} className={panel}>
      <legend className="sr-only">Requested cabinet size</legend>
      <div className="flex flex-wrap justify-between items-center gap-3 mb-4"><h3 className="font-semibold text-xl">2. Select cabinet sizes and quantities</h3><a href="#estimate-cart" className="text-blue-700 underline font-semibold">View Cart ({total})</a></div>
      <label className="block text-sm font-medium">Cabinet type<select data-manual-type className={input} value={draft.category} onChange={e=>setDraft(v=>({...v,category:e.target.value as ManualLine['category']}))}>{MANUAL_CABINET_TYPES.map(type=><option key={type}>{type}</option>)}</select></label>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
        {(['width','height','depth'] as const).map(dim=><label key={dim} className="text-sm font-medium capitalize">{dim} (inches)<input data-manual-dimension={dim} type="number" inputMode="decimal" min="0.001" max={240} step="0.001" placeholder="If known" value={draft[dim]} className={input} onChange={e=>setDraft(v=>({...v,[dim]:e.target.value}))}/></label>)}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
        <label className="text-sm font-medium">Manufacturer code (if known)<input data-manual-code value={draft.requestedCode} onChange={e=>setDraft(v=>({...v,requestedCode:e.target.value}))} maxLength={80} placeholder="Enter a known cabinet code" className={input}/></label>
        <label className="text-sm font-medium">Quantity<input data-manual-qty type="number" min={1} max={99} step={1} value={draft.quantity} onChange={e=>setDraft(v=>({...v,quantity:Number(e.target.value)}))} className={input}/></label>
      </div>
      <p className="text-sm text-gray-600 mt-3">Enter at least one dimension or a manufacturer code.</p>
      {error&&<p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800 mt-3">{error}</p>}
      {status&&<p role="status" className="rounded-lg bg-blue-50 p-3 text-blue-800 mt-3">{status}</p>}
      <button type="button" data-add-measured-cabinet disabled={!basket.hydrated} onClick={add} className={primary+' mt-4'}>Add to Cart</button>
    </fieldset>
    <SharedCabinetEstimate basket={basket} preference={{brandSlug:brand.slug,styleSlug:style||MANUAL_STYLE,...(selectedFinish?{finish:selectedFinish}:{})}}/>
  </section>;
}
