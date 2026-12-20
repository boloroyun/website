'use client';
import {useEffect,useState,type FormEvent} from 'react';
import type {CabinetBrand} from '@/lib/cabinet-brands';
import {FileUploaderWithCompression,type UploadedImage} from '@/components/FileUploaderWithCompression';
import {serviceOptions,needsZip,timelines} from '@/lib/quote-request';
import {MAX_CART_LINES} from '@/lib/21st-century-cart';
import {MANUAL_CABINET_TYPES,MANUAL_STYLE,manualCartKey,readManualDraft,manualDimensions,validateManualLine,validateManualSelection,type ManualLine} from '@/lib/manual-cabinet-estimate';

type EstimateResult={success?:boolean;saved?:boolean;quoteId?:string;notification?:string;confirmation?:string;alreadySaved?:boolean;message?:string};
const services=serviceOptions('Cabinets');
const input='mt-2 w-full border border-gray-300 rounded-lg px-3 py-3 bg-white focus:ring-2 focus:ring-blue-600';
const primary='rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-50';
const panel='rounded-xl border bg-white p-5 mb-7';
const lineDefaults={category:MANUAL_CABINET_TYPES[0] as ManualLine['category'],width:'',height:'',depth:'',requestedCode:'',quantity:1};
export default function ManualCabinetEstimate({brand,initialStyle,initialFinish,reason}:{brand:CabinetBrand;initialStyle?:string;initialFinish?:string;reason:string}){
  const validInitial=brand.styles.some(s=>s.slug===initialStyle)?initialStyle:undefined;
  const [style,setStyle]=useState(validInitial??(brand.styles.length?'':MANUAL_STYLE));
  const [finish,setFinish]=useState(initialFinish??'');
  const [draft,setDraft]=useState(lineDefaults);
  const [cart,setCart]=useState<ManualLine[]>([]);
  const [requestId,setRequestId]=useState('');
  const [hydrated,setHydrated]=useState(false);
  const [storageAvailable,setStorageAvailable]=useState(true);
  const [error,setError]=useState('');
  const [status,setStatus]=useState('');
  const [result,setResult]=useState<EstimateResult|null>(null);
  const [customer,setCustomer]=useState({name:'',email:'',phone:'',zipCode:'',notes:'',website:''});
  const [service,setService]=useState(services[0]);
  const [timeline,setTimeline]=useState('');
  const [images,setImages]=useState<UploadedImage[]>([]);
  const [uploading,setUploading]=useState(false);
  const [uploadError,setUploadError]=useState('');
  const [submitting,setSubmitting]=useState(false);
  const key=manualCartKey(brand.slug);
  const selected=brand.styles.find(s=>s.slug===style);
  const selectedFinish=selected?.finishes?.includes(finish)?finish:selected?.finish;
  const ready=!!style&&(style===MANUAL_STYLE||!!selected)&&(!selected?.finishes?.length||!!selectedFinish);
  const total=cart.reduce((sum,item)=>sum+item.quantity,0);
  useEffect(()=>{
    try{
      const saved=readManualDraft(localStorage.getItem(key),brand);
      if(saved){
        setCart(saved.items);setStyle(saved.items.length?saved.styleSlug:validInitial??saved.styleSlug);
        setFinish(saved.items.length?saved.finish??'':initialFinish??saved.finish??'');
        setRequestId(saved.requestId||crypto.randomUUID());
        if(saved.items.length&&validInitial&&validInitial!==saved.styleSlug)setStatus('Your saved cart uses another door style. You can change it for the entire cart below.');
      }else setRequestId(crypto.randomUUID());
    }catch{setStorageAvailable(false);setRequestId(crypto.randomUUID());}
    setHydrated(true);
  },[key,validInitial,initialFinish]);
  useEffect(()=>{
    if(!hydrated||!requestId)return;
    try{if(ready)localStorage.setItem(key,JSON.stringify({styleSlug:style,finish:selectedFinish,items:cart,requestId}));}
    catch{setStorageAvailable(false);}
  },[hydrated,requestId,style,selectedFinish,cart,ready,key]);
  function chooseStyle(value:string){
    setStyle(value);setFinish(brand.styles.find(s=>s.slug===value)?.finish??'');setError('');setResult(null);
    if(cart.length)setStatus('Door style updated for all requested cabinets.');
  }
  function add(){
    if(submitting||!hydrated)return;
    setError('');
    try{
      validateManualSelection(brand,style,selectedFinish);
      const line=validateManualLine({...draft,width:draft.width===''?undefined:Number(draft.width),height:draft.height===''?undefined:Number(draft.height),depth:draft.depth===''?undefined:Number(draft.depth)});
      if(cart.length>=MAX_CART_LINES)throw new Error('Your cart can contain up to 60 lines.');
      setCart(v=>[...v,line]);setDraft(lineDefaults);setResult(null);setStatus('Added '+line.category+' to your estimate cart.');
    }catch(e){setError(e instanceof Error?e.message:'Check the item details');}
  }
  function download(){
    const quote=(v:string|number|undefined)=>{const s=String(v??'');return '"'+(/^[=+\-@\t\r\n]/.test(s)?"'"+s:s).replace(/"/g,'""')+'"';};
    const csv=[['Brand','Door style','Finish','Requested cabinet type','Requested code (unverified)','Width (in)','Height (in)','Depth (in)','Quantity'],...cart.map(i=>[brand.name,selected?.name??'Help me choose',selectedFinish,i.category,i.requestedCode,i.width,i.height,i.depth,i.quantity])].map(row=>row.map(quote).join(',')).join('\r\n');
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download='LUX-'+brand.slug+'-requested-cabinet-list.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();if(!ready||!cart.length||submitting||uploading||!hydrated)return;
    setSubmitting(true);setError('');setStatus('');
    try{
      const response=await fetch('/api/cabinets/'+brand.slug+'/estimate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({formVersion:2,mode:'manual',styleSlug:style,finish:selectedFinish,items:cart,requestId,service,timeline,images,...customer})});
      const data:EstimateResult=await response.json().catch(()=>({}));
      if(!response.ok||!data.success||!data.saved)throw new Error(data.message||'Could not save the estimate. Your cart is retained.');
      setResult(data);setCart([]);setRequestId(crypto.randomUUID());try{localStorage.removeItem(key);}catch{}
    }catch(e){setError(e instanceof Error?e.message:'Could not save the estimate.');}finally{setSubmitting(false);}
  }
  return <section id="cabinet-sizes" data-manual-estimate={brand.slug} aria-label={'Build a '+brand.name+' cabinet estimate cart'} className="mt-14 scroll-mt-16">
    <h2 className="text-3xl font-bold mb-2">Build your cabinet estimate</h2>
    <p className="text-gray-600 mb-5">Choose a door style, enter your requested cabinet sizes and quantities, then request a personalized estimate from LUX. No prices are displayed.</p>
    <p className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-sm text-amber-950 mb-6">{reason&&reason+' '}Enter your measurements or a known product code; these are requests, not confirmed manufacturer sizes or stock.</p>
    <fieldset disabled={submitting} className={panel}>
      <legend className="sr-only">Door style</legend>
      <h3 className="font-semibold text-xl mb-3">1. Choose a door style</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {brand.styles.map(option=><button key={option.slug} type="button" aria-pressed={style===option.slug} onClick={()=>chooseStyle(option.slug)} className={'text-left rounded-lg p-3 border-2 '+(style===option.slug?'border-blue-700 bg-blue-50':'border-gray-200 hover:border-blue-300')}>
          {option.image&&<img src={option.image} alt={option.name+' cabinet door'} width={150} height={140} loading="lazy" className="w-full h-32 object-contain bg-gray-100 rounded-md"/>}
          <span className="block font-semibold text-sm">{option.name}</span><span className="block text-xs text-gray-600">{[option.collection,option.code,option.finish].filter(Boolean).join(' · ')}</span>
        </button>)}
        <button type="button" aria-pressed={style===MANUAL_STYLE} onClick={()=>chooseStyle(MANUAL_STYLE)} className={'text-left rounded-lg border-2 p-3 '+(style===MANUAL_STYLE?'border-blue-700 bg-blue-50':'border-gray-200 hover:border-blue-300')}>Help me choose a door style</button>
      </div>
      {!!selected?.finishes?.length&&<label className="block max-w-sm text-sm font-medium mt-4">Choose a finish<select className={input} value={selectedFinish??''} onChange={e=>{setFinish(e.target.value);setResult(null);}}><option value="">Select finish</option>{selected.finishes.map(f=><option key={f}>{f}</option>)}</select></label>}
    </fieldset>
    <fieldset disabled={submitting} className={panel}>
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
      <button type="button" data-add-measured-cabinet disabled={!hydrated||submitting} onClick={add} className={primary+' mt-4'}>Add to Cart</button>
    </fieldset>
    <div id="estimate-cart" className={panel+' scroll-mt-24'}>
      <h3 className="font-semibold text-xl mb-3">3. Review your estimate cart ({total} cabinets)</h3>
      {!cart.length?<p className="text-gray-600">No cabinet requests added yet.</p>:<>
        {cart.map((item,i)=><div key={i} data-manual-cart-line className="flex flex-wrap items-center gap-3 border-b py-3">
          <div className="flex-1 min-w-32"><strong>{item.category}</strong><p className="text-sm text-gray-600">{manualDimensions(item)}</p>{item.requestedCode&&<p className="text-sm">Requested code: {item.requestedCode}</p>}</div>
          <label className="text-xs">Quantity<input type="number" aria-label={'Quantity for requested item '+(i+1)} disabled={submitting} min={1} max={99} value={item.quantity} onChange={e=>{const n=Number(e.target.value);if(Number.isInteger(n)&&n>=1&&n<=99)setCart(v=>v.map((line,j)=>i===j?{...line,quantity:n}:line));}} className="block w-20 border rounded px-2 py-2 text-base"/></label>
          <button type="button" disabled={submitting} className="text-sm text-red-700 underline" onClick={()=>setCart(v=>v.filter((_,j)=>j!==i))}>Remove</button>
        </div>)}
        <div className="flex items-center gap-3 mt-4 rounded-lg bg-gray-50 border p-3" data-cart-style-preview>
          {selected?.image&&<img data-cart-style-photo src={selected.image} alt={selected.name+' cabinet door sample'} width={100} height={100} className="w-24 h-24 object-contain"/>}
          <div><p className="font-semibold" data-cart-style-name>{selected?.name??'Help me choose'}{selectedFinish?' — '+selectedFinish:''}</p><p className="text-sm text-gray-600">LUX will confirm your requested sizes and provide pricing privately.</p></div>
        </div>
        <div className="mt-4 flex flex-wrap gap-3"><button type="button" onClick={download} disabled={submitting} className="rounded-lg px-4 py-2 border border-blue-700 text-blue-700 font-semibold">Download cabinet list (CSV)</button><a href="#cabinet-estimate-contact" className={primary}>Continue to Estimate Request</a></div>
      </>}
      <p className="text-xs text-gray-500 mt-3">{storageAvailable?'Your selections are saved in this browser.':'Browser storage is unavailable; download the list before leaving.'}</p>
    </div>
    <form id="cabinet-estimate-contact" onSubmit={submit} className="bg-white border rounded-xl p-5 space-y-4">
      <h3 className="font-semibold text-xl">4. Send your estimate request</h3>
      {result?<div data-estimate-result role="status" className="rounded-lg bg-green-50 border border-green-200 p-4 space-y-2"><h4 className="font-semibold">Estimate request received</h4><p>Your request was saved. LUX will confirm pricing and availability.</p>{result.quoteId&&<p className="break-all">Quote reference: {result.quoteId}</p>}{result.notification==='failed'&&<p className="text-amber-900">The notification email failed, but your request was saved. Contact <a className="underline" href="mailto:info@luxcabistones.com">info@luxcabistones.com</a> if urgent.</p>}{result.confirmation==='failed'&&<p>Your confirmation email could not be sent. Keep your reference.</p>}{result.alreadySaved&&<p>This request had already been saved. No duplicate was created; email delivery status is unknown.</p>}<button type="button" className="underline text-blue-700" onClick={()=>{setResult(null);setCustomer({name:'',email:'',phone:'',zipCode:'',notes:'',website:''});setImages([]);}}>Start another estimate</button></div>:
      <fieldset disabled={submitting} className="min-w-0 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="text-sm font-medium">Full name *<input required minLength={2} maxLength={100} autoComplete="name" className={input} value={customer.name} onChange={e=>setCustomer(v=>({...v,name:e.target.value}))}/></label>
          <label className="text-sm font-medium">Email *<input required type="email" maxLength={254} autoComplete="email" className={input} value={customer.email} onChange={e=>setCustomer(v=>({...v,email:e.target.value}))}/></label>
          <label className="text-sm font-medium">Phone *<input required type="tel" maxLength={40} autoComplete="tel" className={input} value={customer.phone} onChange={e=>setCustomer(v=>({...v,phone:e.target.value}))}/></label>
          <label className="text-sm font-medium">Project ZIP code {needsZip(service)?'*':'(optional)'}<input required={needsZip(service)} maxLength={10} pattern="[0-9]{5}(-[0-9]{4})?" inputMode="numeric" autoComplete="postal-code" className={input} value={customer.zipCode} onChange={e=>setCustomer(v=>({...v,zipCode:e.target.value}))}/></label>
          <label className="text-sm font-medium">Services needed *<select className={input} value={service} onChange={e=>setService(e.target.value)}>{services.map(s=><option key={s}>{s}</option>)}</select></label>
          <label className="text-sm font-medium">Timeline (optional)<select className={input} value={timeline} onChange={e=>setTimeline(e.target.value)}><option value="">Select if known</option>{timelines.map(t=><option key={t}>{t}</option>)}</select></label>
        </div>
        <label className="block text-sm font-medium">Project notes (optional)<textarea className={input+' min-h-24'} maxLength={2000} value={customer.notes} onChange={e=>setCustomer(v=>({...v,notes:e.target.value}))}/></label>
        <div><p className="text-sm font-medium mb-2">Project photos or cabinet drawings (optional)</p><FileUploaderWithCompression onImagesUploaded={v=>{setImages(v);setUploadError('');}} onError={()=>setUploadError('Upload failed. Retry or submit without the file.')} onUploadStatusChange={setUploading} className="w-full min-w-0"/>{images.length>0&&<p className="text-green-700 text-sm">{images.length} files ready.</p>}{uploadError&&<p className="text-red-700 text-sm">{uploadError}</p>}</div>
        <div className="hidden" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={customer.website} onChange={e=>setCustomer(v=>({...v,website:e.target.value}))}/></label></div>
        {error&&<p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">{error}</p>}
        <button type="submit" className={primary+' w-full sm:w-auto'} disabled={!hydrated||!ready||!cart.length||submitting||uploading}>{submitting?'Submitting…':uploading?'Uploading files…':'Request My Estimate'}</button>
      </fieldset>}
      <p className="text-xs text-gray-500">An estimate request does not place an order or charge your account.</p>
    </form>
  </section>;
}
