'use client';
import {useState,type FormEvent} from 'react';
import dynamic from 'next/dynamic';
import ProjectExtras from './ProjectExtras';
import Link from 'next/link';
import PrivateCabinetPhotos,{type PreparedCabinetPhoto} from './PrivateCabinetPhotos';
import {serviceOptions,needsZip,timelines} from '@/lib/quote-request';
import {basketLineKey,basketDescription,publicBasketPayload,type Selection} from '@/lib/cabinet-estimate-basket';
import {manualDimensions} from '@/lib/manual-cabinet-estimate';
import {cabinetBrands} from '@/lib/cabinet-brands';
import {useCabinetBasket,type CabinetBasket} from './useCabinetBasket';

const CartStonePhoto=dynamic(()=>import('./CartStonePicker').then(m=>m.CartStonePhoto));
const field='mt-2 w-full border border-gray-300 rounded-lg px-3 py-3 bg-white focus:ring-2 focus:ring-blue-600';
const primary='rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-50';

type Result={success?:boolean;saved?:boolean;quoteId?:string;notification?:string;confirmation?:string;alreadySaved?:boolean;message?:string};
export default function SharedCabinetEstimate({basket,preference,initialMode='cart'}:{basket:CabinetBasket;preference?:Selection;initialMode?:'cart'|'help'}){
  const {draft,hydrated,storageAvailable,migrationWarning}=basket;
  const preferredBrand=cabinetBrands.find(b=>b.slug===preference?.brandSlug),preferredStyle=preferredBrand?.styles.find(s=>s.slug===preference?.styleSlug);
  const total=draft.items.reduce((sum,item)=>sum+item.quantity,0);
  const [mode,setMode]=useState<'cart'|'help'>(initialMode);
  const [customer,setCustomer]=useState({name:'',email:'',phone:'',zipCode:'',notes:'',website:''});
  const stoneCount=mode==='cart'?draft.items.filter(x=>x.brandSlug==='countertops').length:0;
  const services=serviceOptions(!stoneCount?'Cabinets':stoneCount===draft.items.length?'Countertops':'Both');
  const [selection,setService]=useState(''),[timeline,setTimeline]=useState('');
  const service=services.includes(selection)?selection:stoneCount?'Not sure':services[0];
  const [photos,setPhotos]=useState<PreparedCabinetPhoto[]>([]),[uploading,setUploading]=useState(false);
  const [result,setResult]=useState<Result|null>(null),[submitting,setSubmitting]=useState(false),[error,setError]=useState(''),[changed,setChanged]=useState(false);
  const [helpId,setHelpId]=useState<string|null>(null);
  const download=()=>{
    const escape=(value:unknown)=>{const s=String(value??'');return '"'+(/^[=+\-@\t\r\n]/.test(s)?"'"+s:s).replace(/"/g,'""')+'"';};
    const rows=[['Brand / supplier','Door style / stone','Finish','Code','Description','Dimensions','Quantity','Verification'],...draft.items.map(line=>{
      const d=basketDescription(line);
      return [d.brandName,d.styleName,line.finish,d.manufacturerSku,d.label,line.kind==='manual'?manualDimensions(line):d.dimensions,line.quantity,line.kind==='manual'?'Customer requested; not verified':'Catalog selection'];
    })];
    const url=URL.createObjectURL(new Blob([rows.map(row=>row.map(escape).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download='LUX-estimate-list.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();if(!hydrated||submitting||uploading||mode==='cart'&&!draft.items.length)return;
    setSubmitting(true);setError('');setResult(null);setChanged(false);
    const id=mode==='cart'?draft.requestId:helpId??crypto.randomUUID();
    if(mode==='help'&&!helpId)setHelpId(id);
    try{
      const response=await fetch('/api/cabinets/estimate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({formVersion:2,mode,requestId:id,items:mode==='cart'?publicBasketPayload(draft.items):[],...(mode==='help'&&preference?{preference}:{}),service,timeline,privatePhotos:photos.map(({jpegBase64})=>({jpegBase64})),...customer})});
      const data:Result=await response.json().catch(()=>({}));
      if(!response.ok||!data.success||!data.saved)throw new Error(data.message||'Your request could not be saved. Please try again.');
      if(mode==='cart')setChanged(!basket.clearSubmitted(id));
      setPhotos([]);
      setResult(data);setHelpId(null);
    }catch(e){setError(e instanceof Error?e.message:'Could not save your request.');}finally{setSubmitting(false);}
  }
  function reset(){setResult(null);setCustomer({name:'',email:'',phone:'',zipCode:'',notes:'',website:''});setPhotos([]);setError('');setHelpId(null);}
  return <div className="space-y-6 mt-8">
    <section id="estimate-cart" className="scroll-mt-24 rounded-2xl border bg-white p-4 sm:p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4"><div><h2 className="text-2xl font-bold">Your estimate cart</h2><p className="text-sm text-gray-600">{total} {total===1?'item':'items'} · {draft.items.length} {draft.items.length===1?'selection':'selections'}</p></div><Link href="/cabinets/brands" className="border border-blue-700 text-blue-800 font-semibold rounded-lg px-4 py-3">Explore more brands</Link></div>
      {!hydrated?<p role="status">Loading your saved cart…</p>:!draft.items.length?<p className="rounded-xl bg-gray-50 p-5 text-gray-600">Your cart is empty. Choose a door style and cabinet sizes, or request help below.</p>:
      <div className="space-y-3">
        {draft.items.map(line=>{const d=basketDescription(line),key=basketLineKey(line);return <article key={key} data-mixed-cart-line data-manual-cart-line={line.kind==='manual'?'true':undefined} data-cart-brand={line.brandSlug} data-cart-style={line.styleSlug} className="flex flex-wrap sm:flex-nowrap items-center gap-3 border rounded-xl p-3">
          {line.kind==='manual'&&line.category==='Countertop'?<CartStonePhoto stoneKey={line.stoneKey}/>:d.image?<img src={d.image} width={88} height={88} alt={d.styleName+' cabinet door sample'} data-cart-style-photo className="w-[72px] h-[72px] sm:w-[88px] sm:h-[88px] object-contain rounded-lg bg-gray-50 flex-none"/>:<div className="w-[72px] h-[72px] rounded-lg bg-gray-100 flex-none flex items-center justify-center text-xs text-gray-600 text-center">Door sample</div>}
          <div className="flex-1 min-w-0"><p className="text-xs text-gray-600">{d.brandName}</p><p className="font-semibold break-words" data-cart-style-name>{d.styleName}{line.finish?' · '+line.finish:''}</p><p className="text-sm break-words">{d.manufacturerSku&&<strong>{d.manufacturerSku} — </strong>}{d.label}</p><p className="text-xs text-gray-600">{line.kind==='manual'?manualDimensions(line):d.dimensions}</p>{line.kind==='manual'&&<p className="text-xs text-amber-800">Measurements or code to be confirmed</p>}</div>
          <label className="text-xs flex-none">Qty<input aria-label={'Quantity for '+(d.manufacturerSku??d.label)+' '+d.styleName} type="number" min={1} max={99} step={1} disabled={submitting} value={line.quantity} onChange={e=>basket.quantity(key,Number(e.target.value))} className="block w-16 border rounded-lg p-2 text-base"/></label>
          <button type="button" disabled={submitting} onClick={()=>basket.remove(key)} className="text-red-700 underline text-sm">Remove</button>
        </article>;})}
        <ProjectExtras basket={basket} disabled={submitting} added={()=>{setMode('cart');setResult(null);setError('');}}/>
        <div className="flex flex-wrap items-center gap-2"><button type="button" disabled={submitting} onClick={()=>{setMode('cart');setResult(null);document.getElementById('cabinet-estimate-contact')?.scrollIntoView({behavior:'smooth'});}} className={primary}>Request My Estimate</button><button type="button" disabled={submitting} className="px-4 py-3 text-blue-800 border rounded-lg" onClick={download}>Download item list</button></div>
      </div>}
      <p className="text-xs text-gray-500 mt-3">{storageAvailable?'Your selections are saved in this browser. Prices are provided privately by LUX.':'Browser storage is unavailable. Download your list before leaving.'}</p>
      {migrationWarning&&<p role="alert" className="text-sm text-amber-900 mt-2">Some older saved items could not be restored. The previous records are retained. Contact LUX if you need help.</p>}
    </section>
    <section id="cabinet-estimate-contact" className="scroll-mt-24 rounded-2xl border bg-white p-4 sm:p-6 shadow-sm">
      <h2 className="text-2xl font-bold mb-3">Request a personalized estimate</h2>
      <div className="grid sm:grid-cols-2 gap-2 mb-5" role="group" aria-label="Estimate request type">
        <button onClick={()=>{setMode('cart');setResult(null);setError('');}} disabled={submitting} type="button" aria-pressed={mode==='cart'} className={'text-left rounded-xl border-2 p-4 '+(mode==='cart'?'border-blue-700 bg-blue-50':'border-gray-200')}><strong>Use my estimate cart</strong><span className="block text-sm text-gray-600">Send all selected sizes and styles</span></button>
        <button data-request-help onClick={()=>{setMode('help');setResult(null);setError('');}} disabled={submitting} type="button" aria-pressed={mode==='help'} className={'text-left rounded-xl border-2 p-4 '+(mode==='help'?'border-blue-700 bg-blue-50':'border-gray-200')}><strong>I don't know my cabinet sizes</strong><span className="block text-sm text-gray-600">Send your photos or project details</span></button>
      </div>
      {result?<div role="status" data-estimate-result className="rounded-lg bg-green-50 border border-green-200 p-4 space-y-2"><strong>Estimate request received</strong><p>Your request was saved. LUX will review your project.</p><p>Reference: <strong>{result.quoteId}</strong></p>{changed&&<p>Your cart changed while submitting; the newer selections were kept.</p>}{result.notification==='failed'&&<p className="text-amber-900">The notification email could not be sent. Your request is saved. If urgent, contact <a className="underline" href="mailto:info@luxcabistones.com">info@luxcabistones.com</a>.</p>}{result.notification==='pending'&&<p>Email notification status is pending. Keep your reference.</p>}{result.confirmation==='failed'&&<p>A confirmation email could not be sent.</p>}<button type="button" onClick={reset} className="text-blue-700 underline">Start another request</button></div>:
      <form onSubmit={submit} className="space-y-4">
        {mode==='cart'&&!total&&<p className="bg-amber-50 p-3 rounded-lg">Add cabinets to the cart, or select “I don't know my cabinet sizes”.</p>}
        {mode==='help'&&preferredBrand&&<p className="text-sm font-semibold text-blue-800">Preferred brand: {preferredBrand.name}{preferredStyle?' · '+preferredStyle.name:''}{preference?.finish?' · '+preference.finish:''}</p>}
        {mode==='help'&&total>0&&<p className="text-sm text-gray-600">Your cart will stay saved. This request is for help without a size list.</p>}
        <fieldset disabled={submitting} className="min-w-0 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="text-sm font-medium">Name *<input required minLength={2} maxLength={100} autoComplete="name" className={field} value={customer.name} onChange={e=>setCustomer(v=>({...v,name:e.target.value}))}/></label>
            <label className="text-sm font-medium">Email *<input required type="email" maxLength={254} autoComplete="email" className={field} value={customer.email} onChange={e=>setCustomer(v=>({...v,email:e.target.value}))}/></label>
            <label className="text-sm font-medium">Phone *<input required type="tel" maxLength={40} autoComplete="tel" className={field} value={customer.phone} onChange={e=>setCustomer(v=>({...v,phone:e.target.value}))}/></label>
            <label className="text-sm font-medium">Project ZIP code {needsZip(service)?'*':'(optional)'}<input required={needsZip(service)} pattern="[0-9]{5}(-[0-9]{4})?" maxLength={10} inputMode="numeric" autoComplete="postal-code" className={field} value={customer.zipCode} onChange={e=>setCustomer(v=>({...v,zipCode:e.target.value}))}/></label>
            <label className="text-sm font-medium">Services needed<select value={service} onChange={e=>setService(e.target.value)} className={field}>{services.map(s=><option key={s}>{s}</option>)}</select></label>
            <label className="text-sm font-medium">Project timeline (optional)<select value={timeline} onChange={e=>setTimeline(e.target.value)} className={field}><option value="">Select if known</option>{timelines.map(s=><option key={s}>{s}</option>)}</select></label>
          </div>
          <label className="block text-sm font-medium">Project details (optional)<textarea maxLength={2000} value={customer.notes} onChange={e=>setCustomer(v=>({...v,notes:e.target.value}))} className={field+' min-h-24'} placeholder="Favorite door styles, measurements or questions"/></label>
          <PrivateCabinetPhotos photos={photos} onChange={setPhotos} onPreparing={setUploading} disabled={submitting}/>
          <div className="hidden" aria-hidden="true"><label>Website<input value={customer.website} onChange={e=>setCustomer(v=>({...v,website:e.target.value}))} autoComplete="off" tabIndex={-1}/></label></div>
          {error&&<p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">{error}</p>}
          <button type="submit" disabled={!hydrated||submitting||uploading||(mode==='cart'&&!total)} className={primary+' w-full sm:w-auto'}>{submitting?'Submitting…':uploading?'Preparing photos…':'Request My Estimate'}</button>
        </fieldset>
        <p className="text-xs text-gray-500">No payment or order is placed. LUX will confirm prices, availability and your project details.</p>
      </form>}
    </section>
  </div>;
}
export function StandaloneCabinetEstimate({help,preference}:{help?:boolean;preference?:Selection}){const basket=useCabinetBasket();return <SharedCabinetEstimate basket={basket} initialMode={help?'help':'cart'} preference={preference}/>;}
