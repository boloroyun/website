'use client';

import {useEffect,useMemo,useState} from 'react';
import {FileUploaderWithCompression, type UploadedImage} from '@/components/FileUploaderWithCompression';
import {CART_STORAGE_KEY,MAX_CART_LINES,readCabinetDraft,addCabinetLine,exportCabinetCsv} from '@/lib/21st-century-cart';
import {serviceOptions,needsZip,timelines} from '@/lib/quote-request';
import Link from 'next/link';
import {centuryCategories,centuryItems} from '@/lib/21st-century-catalog';
import type {CabinetCatalogItem,JkCatalog} from '@/lib/jk-catalog';
import {itemAvailableForStyle} from '@/lib/brand-catalog';
import {cabinetBrands} from '@/lib/cabinet-brands';

type CartLine = {sku:string;quantity:number};
const brand=cabinetBrands.find(item=>item.slug==='21st-century');
const centuryStyles=brand?.styles??[];
const maxCartLines=MAX_CART_LINES;
const services=serviceOptions('Cabinets');
type EstimateResult={success?:boolean;quoteId?:string|null;saved?:boolean;notification?:string;confirmation?:string;alreadySaved?:boolean;message?:string};

export default function CenturyProductBrowser({initialStyle,initialFinish,jkCatalog,brandCatalog}: {initialStyle?:string;initialFinish?:string;jkCatalog?:JkCatalog;brandCatalog?:JkCatalog}){
  const loaded=brandCatalog??jkCatalog;
  const isJk=loaded?.brand.slug==='jk';
  const catalog:readonly CabinetCatalogItem[]=loaded?.items??centuryItems;
  const styles=loaded?.brand.styles??centuryStyles;
  const categories=useMemo(()=>loaded?Array.from(new Set(catalog.map(item=>item.category))):centuryCategories,[loaded,catalog]);
  const skuSet=useMemo(()=>new Set(catalog.map(item=>item.sku)),[catalog]);
  const validStyle=(value:unknown):value is string=>typeof value==='string'&&styles.some(s=>s.slug===value);
  const brandName=loaded?.brand.name??'21st Century Cabinetry';
  const storageKey=loaded?'lux:'+loaded.brand.slug+'-estimate:v1':CART_STORAGE_KEY;
  const endpoint=isJk?'/api/jk/estimate':loaded?'/api/cabinets/'+loaded.brand.slug+'/estimate':'/api/21st-century/estimate';
  const [category,setCategory]=useState('All');
  const [search,setSearch]=useState('');
  const [style,setStyle]=useState(validStyle(initialStyle)?initialStyle:'');
  const [finish,setFinish]=useState(initialFinish??'');
  const [visible,setVisible]=useState(24);
  const [cart,setCart]=useState<CartLine[]>([]);
  const [requestId,setRequestId]=useState('');
  const [hydrated,setHydrated]=useState(false);
  const [storageAvailable,setStorageAvailable]=useState(true);
  const [service,setService]=useState(services[0]);
  const [timeline,setTimeline]=useState('');
  const [uploadedImages,setUploadedImages]=useState<UploadedImage[]>([]);
  const [uploading,setUploading]=useState(false);
  const [uploadError,setUploadError]=useState('');
  const [result,setResult]=useState<EstimateResult|null>(null);
  const [quantities,setQuantities]=useState<Record<string,number>>({});
  const [customer,setCustomer]=useState({name:'',email:'',phone:'',zipCode:'',notes:'',website:''});
  const [submitting,setSubmitting]=useState(false);
  const [sent,setSent]=useState(false);
  const [error,setError]=useState('');
  const [status,setStatus]=useState('');
  // Restore the cart before saving anything. Contact details are never stored locally.
  useEffect(()=>{
    try{
      const saved=readCabinetDraft(localStorage.getItem(storageKey),validStyle,skuSet);
      if(saved){
        setCart(saved.items);
        setStyle(saved.items.length>0?saved.styleSlug:validStyle(initialStyle)?initialStyle:saved.styleSlug);
        setFinish(saved.items.length>0?saved.finish??'':initialFinish??saved.finish??'');
        if(saved.items.length>0&&validStyle(initialStyle)&&initialStyle!==saved.styleSlug){
          setStatus('Your saved cart uses a different door style. Select a style below if you want to change it for the entire cart.');
        }
        setRequestId(saved.requestId||crypto.randomUUID());
      }else setRequestId(crypto.randomUUID());
    }catch{setStorageAvailable(false);setRequestId(crypto.randomUUID());}
    setHydrated(true);
  },[initialStyle,initialFinish,storageKey]);
  useEffect(()=>{
    if(!hydrated||!requestId)return;
    try{
      if(validStyle(style))localStorage.setItem(storageKey,JSON.stringify({styleSlug:style,...(finish?{finish}:{}),items:cart,requestId}));
      else localStorage.removeItem(storageKey);
    }catch{setStorageAvailable(false);}
  },[hydrated,style,finish,cart,requestId]);
  const matching=useMemo(()=>{
    const q=search.trim().toLowerCase();
    const normalizedCode=q.replace(/\s/g,'');
    return catalog.filter(item=>itemAvailableForStyle(item,style||'')&&(category==='All'||category===item.category)
      &&(!q||item.sku.toLowerCase().replace(/\s/g,'').includes(normalizedCode)||[item.manufacturerSku||'',item.label,item.category,item.dimensions||''].some(v=>v.toLowerCase().includes(q))));
  },[category,search,catalog,style]);
  const total=cart.reduce((sum,line)=>sum+line.quantity,0);
  const selected=styles.find(s=>s.slug===style);
  const selectedFinish=selected?.finishes?.includes(finish)?finish:selected?.finish;
  const ready=!!selected&&(!selected.finishes?.length||!!selectedFinish);
  const cartCompatible=cart.every(line=>catalog.some(i=>i.sku===line.sku&&itemAvailableForStyle(i,style||'')));
  const chooseStyle=(slug:string)=>{
    if(cart.some(line=>!catalog.some(i=>i.sku===line.sku&&itemAvailableForStyle(i,slug)))){setError('Remove cabinets from the previous collection before switching to this door style.');return;}
    setStyle(slug);setFinish(styles.find(s=>s.slug===slug)?.finish??'');setCategory('All');setVisible(24);setSent(false);setResult(null);setError('');if(cart.length)setStatus('Door style updated for all cabinets in your cart.');
  };
  const addToCart=(sku:string)=>{
    if(submitting)return;
    setError('');
    if(!ready){setError('Please select a door style and any required finish above, then add this cabinet.');setStatus('');document.getElementById('century-door-styles')?.scrollIntoView({behavior:'smooth',block:'start'});return;}
    if(!catalog.some(i=>i.sku===sku&&itemAvailableForStyle(i,style||''))){setError('This cabinet is not listed for the selected door style.');return;}
    const qty=quantities[sku]??1;
    if(!Number.isInteger(qty)||qty<1||qty>99){setError('Choose a quantity from 1 to 99.');return;}
    const line=cart.find(item=>item.sku===sku);
    if(line&&line.quantity+qty>99){setError('The maximum quantity for each cabinet code is 99.');return;}
    if(!line&&cart.length>=maxCartLines){setError('Your cart can contain up to 60 different cabinet codes.');return;}
    setCart(current=>addCabinetLine(current,sku,qty,skuSet));
    setSent(false);setResult(null);
    setStatus('Added '+(catalog.find(i=>i.sku===sku)?.manufacturerSku??sku)+' to your estimate cart.');
  };
  const changeQuantity=(sku:string,quantity:number)=>{
    if(submitting||!Number.isInteger(quantity)||quantity<1||quantity>99)return;
    setCart(current=>current.map(line=>line.sku===sku?{...line,quantity}:line));
    setSent(false);setResult(null);
  };
  const downloadList=()=>{
    if(!selected||!cart.length)return;
    const csv=exportCabinetCsv(selected.name+(selectedFinish?' — '+selectedFinish:''),cart,sku=>catalog.find(item=>item.sku===sku));
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    const anchor=document.createElement('a');anchor.href=url;anchor.download='LUX-'+(loaded?.brand.slug??'21st-century')+'-cabinet-list.csv';anchor.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  const submit=async(e:React.FormEvent<HTMLFormElement>)=>{
    e.preventDefault();if(submitting||uploading||!hydrated)return;setError('');setStatus('');
    if(!ready||!cartCompatible||cart.length===0){setError('Choose a door style and at least one cabinet size.');return;}
    setSubmitting(true);
    try{
      const response=await fetch(endpoint,{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({formVersion:2,requestId:requestId||crypto.randomUUID(),styleSlug:style,...(selectedFinish?{finish:selectedFinish}:{}),...(loaded&&!isJk?{mode:'catalog'}:{}),items:cart,...customer,service,timeline,images:uploadedImages})
      });
      const result=await response.json().catch(()=>({}));
      if(!response.ok||!result.success||(loaded&&!result.saved))throw new Error(result.message||'Could not send the estimate request.');
      setSent(true);setResult(result);setCart([]);setRequestId(crypto.randomUUID());
      try{localStorage.removeItem(storageKey);}catch{}
      setStatus(result.alreadySaved?'This request was already saved. No duplicate was created.':'Your estimate request has been received. Our team will review your cabinet list and confirm pricing and availability.');
    }catch(e){setError(e instanceof Error?e.message:'Could not send the estimate request.');}
    finally{setSubmitting(false);}
  };
  const inputStyle='mt-2 w-full border border-gray-300 rounded-lg px-3 py-3 bg-white focus:ring-2 focus:ring-blue-600';
  return <section aria-label={'Build a '+brandName+' cabinet estimate cart'} id="cabinet-sizes" className="mt-14 scroll-mt-16">
    <p className="text-sm font-semibold tracking-wide text-blue-800 uppercase">{loaded?.source??'2026 manufacturer catalog'} · No online prices</p>
    <h2 className="text-3xl font-bold mt-1 mb-2">Build your cabinet estimate</h2>
    <p className="text-gray-600 max-w-3xl mb-7">Choose your door style, select cabinet sizes and quantities, then request a personalized estimate. Style compatibility and availability are confirmed before quoting.</p>
    <div id="century-door-styles" className="rounded-xl border bg-white p-5 mb-7 scroll-mt-24">
      <h3 className="font-semibold text-xl mb-3">1. Choose a door style</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {styles.map(option=><button key={option.slug} type="button" disabled={submitting} onClick={()=>chooseStyle(option.slug)} aria-pressed={style===option.slug}
          className={'text-left border-2 rounded-lg overflow-hidden p-2 transition-colors '+(style===option.slug?'border-blue-700 bg-blue-50':'border-gray-200 hover:border-blue-300')}>
          {option.image&&<img src={option.image} alt={option.name+' cabinet door'} width={150} height={140} loading="lazy" className="w-full h-32 object-contain bg-gray-100 rounded-md" />}
          <span className="block mt-2 text-sm font-medium">{option.name}</span>
          <span className="block text-xs text-gray-500">{[option.collection,option.code,option.finish].filter(Boolean).join(' · ')}</span>
        </button>)}
      </div>
      {error.startsWith('Remove cabinets from the previous collection')&&<p className="text-red-700 text-sm mt-3" role="alert">{error}</p>}
      {!!selected?.finishes?.length&&<label className="block max-w-sm text-sm font-medium mt-4">Choose a finish
        <select value={selectedFinish??''} disabled={submitting} onChange={e=>{setFinish(e.target.value);setSent(false);setResult(null);setError('');}} className={inputStyle}>
          <option value="">Select a finish</option>{selected.finishes.map(f=><option key={f}>{f}</option>)}
        </select>
      </label>}
      {selected?<p className="text-sm font-medium text-blue-800 mt-3" aria-live="polite">Selected: {selected.name}{selected.code?' ('+selected.code+')':''}{selectedFinish?' — '+selectedFinish:''} — applies to every cabinet in this cart.</p>:<p className="text-sm font-medium text-amber-700 mt-3">Choose a door style to add cabinet sizes to your estimate cart.</p>}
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
      {error&&!sent&&!error.startsWith('Remove cabinets from the previous collection')&&<p role="alert" className="rounded-md bg-red-50 border border-red-200 text-red-800 p-3 mb-3">{error}</p>}
      {status&&!sent&&<p role="status" className="rounded-md bg-blue-50 border border-blue-200 text-blue-800 p-3 mb-3">{status} <a href="#estimate-cart" className="underline font-semibold">Review cart</a></p>}
      {!storageAvailable&&<p className="text-sm text-amber-800 mb-3">This browser cannot save your cart. Keep the page open or download your cabinet list before leaving.</p>}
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
              <input type="number" min={1} max={99} step={1} disabled={submitting} value={quantities[item.sku]??1} onChange={e=>setQuantities(v=>({...v,[item.sku]:Number(e.target.value)}))} className="block w-20 rounded border px-2 py-2 text-base"/>
            </label>
            <button type="button" disabled={submitting||(cart.length>=maxCartLines&&!cart.some(line=>line.sku===item.sku))}
              onClick={()=>addToCart(item.sku)}
              data-add-century-sku={loaded?undefined:item.sku} data-add-jk-sku={isJk?item.sku:undefined} data-add-brand-sku={loaded?item.sku:undefined} className="mt-4 flex-1 rounded-lg bg-blue-700 text-white px-3 py-2 text-sm font-semibold disabled:opacity-40 hover:bg-blue-800">Add to Cart</button>
          </div>
        </div>)}
      </div>}
      {matching.length>visible&&<div className="text-center mt-5"><button type="button" onClick={()=>setVisible(v=>v+24)} className="px-5 py-3 border border-blue-700 text-blue-700 rounded-lg font-semibold">Show more ({matching.length-visible} remaining)</button></div>}
    </div>
    <div id="estimate-cart" className="rounded-xl border bg-white p-5 mb-7 scroll-mt-24">
      <h3 className="font-semibold text-xl mb-3">3. Review your estimate cart <span className="text-base text-gray-600">({total} cabinets)</span></h3>
      {!cart.length?<p className="text-gray-600">Your cart is empty. Choose a door style and add cabinet sizes above.</p>:
      <div className="space-y-3">
        {cart.map(line=>{
          const item=catalog.find(p=>p.sku===line.sku);
          return <div key={line.sku} className="flex flex-wrap items-center gap-3 border-b pb-3">
            <div className="flex-1 min-w-36">
              <strong className="font-mono">{item?.manufacturerSku??line.sku}</strong>
              <p className="text-sm text-gray-600">{item?.label}</p>{item?.dimensions&&<p className="text-xs text-gray-500">{item.dimensions}</p>}
            </div>
            <label className="text-xs">Qty
              <input aria-label={'Quantity for '+(item?.manufacturerSku??line.sku)} type="number" min={1} max={99} step={1} className="block w-20 border rounded px-2 py-2 text-base" disabled={submitting} value={line.quantity} onChange={e=>changeQuantity(line.sku,Number(e.target.value))}/>
            </label>
            <button type="button" disabled={submitting} onClick={()=>{setCart(v=>v.filter(x=>x.sku!==line.sku));setSent(false);setResult(null)}} className="text-red-700 underline text-sm">Remove</button>
          </div>;
        })}
        <div className="flex items-center gap-4 rounded-lg border bg-gray-50 p-3" data-cart-style-preview>
          {selected?.image && <img src={selected.image} alt={selected.name+' cabinet door sample'} width={112} height={112} loading="lazy" className="h-24 w-24 sm:h-28 sm:w-28 flex-none rounded-md bg-white object-contain" data-cart-style-photo />}
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Selected cabinet door style</p>
            <p className="text-lg font-semibold text-gray-900" data-cart-style-name>{selected?.name||'None'}{selected?.code?' ('+selected.code+')':''}{selectedFinish?' — '+selectedFinish:''}</p>
            <p className="mt-1 text-sm text-gray-600">The photo shows your chosen door finish. Cabinet sizes and quantities are listed above. Prices will be provided in your personalized estimate.</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3 items-center">
          <button type="button" disabled={submitting} onClick={downloadList} className="rounded-lg border border-blue-700 text-blue-700 font-semibold px-4 py-2 hover:bg-blue-50">Download cabinet list (CSV)</button>
          <a href="#cabinet-estimate-contact" className="rounded-lg bg-blue-700 text-white font-semibold px-4 py-2 hover:bg-blue-800">Continue to Estimate Request</a>
        </div>
        {storageAvailable&&<p className="text-xs text-gray-500" data-cart-persistence>Your cart is saved in this browser until you submit or remove the items.</p>}
      </div>}
    </div>
    <form id="cabinet-estimate-contact" onSubmit={submit} className="bg-white border rounded-xl p-5 space-y-4">
      <h3 className="font-semibold text-xl">4. Send your estimate request</h3>
      <p className="text-sm text-gray-600">Your cabinet list and project details will be submitted to LUX Cabinets & Stones. No order or payment is placed.</p>
      {sent&&result?<div role="status" className="p-4 border border-green-200 bg-green-50 rounded-lg space-y-2" data-estimate-result>
        <h4 className="font-semibold text-green-900">Estimate request received</h4><p>{status}</p>
        {result.quoteId&&<p className="text-sm break-all">Quote reference: <strong>{result.quoteId}</strong></p>}
        {result.notification==='failed'&&<p className="text-sm text-amber-900 bg-amber-50 border border-amber-200 p-3 rounded-md">Your estimate was saved, but the notification email could not be sent. If urgent, contact <a href="mailto:info@luxcabistones.com" className="underline">info@luxcabistones.com</a>.</p>}
        {result.confirmation==='failed'&&<p className="text-sm">A confirmation email could not be sent. Keep your quote reference.</p>}
        {result.alreadySaved&&<p className="text-sm">Email delivery status could not be confirmed for this earlier request.</p>}
        <button type="button" className="text-blue-700 underline font-semibold" onClick={()=>{setSent(false);setResult(null);setStatus('');setCustomer({name:'',email:'',phone:'',zipCode:'',notes:'',website:''});setUploadedImages([]);document.getElementById('cabinet-sizes')?.scrollIntoView({behavior:'smooth'});}}>Start another estimate</button>
      </div>:<fieldset disabled={submitting} className="min-w-0 space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="text-sm font-medium">Full name *
          <input required minLength={2} maxLength={100} value={customer.name} onChange={e=>setCustomer(v=>({...v,name:e.target.value}))} className={inputStyle} autoComplete="name"/>
        </label>
        <label className="text-sm font-medium">Email *
          <input type="email" required maxLength={254} value={customer.email} onChange={e=>setCustomer(v=>({...v,email:e.target.value}))} className={inputStyle} autoComplete="email"/>
        </label>
        <label className="text-sm font-medium">Phone *
          <input type="tel" required maxLength={40} value={customer.phone} onChange={e=>setCustomer(v=>({...v,phone:e.target.value}))} className={inputStyle} autoComplete="tel"/>
        </label>
        <label className="text-sm font-medium">Project ZIP code {needsZip(service)?'*':'(optional)'}
          <input required={needsZip(service)} maxLength={10} pattern="[0-9]{5}(-[0-9]{4})?" inputMode="numeric" value={customer.zipCode} onChange={e=>setCustomer(v=>({...v,zipCode:e.target.value}))} className={inputStyle} autoComplete="postal-code"/>
        </label>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="text-sm font-medium">Services needed *
          <select required value={service} onChange={e=>setService(e.target.value)} className={inputStyle}>{services.map(option=><option key={option}>{option}</option>)}</select>
        </label>
        <label className="text-sm font-medium">Project timeline (optional)
          <select value={timeline} onChange={e=>setTimeline(e.target.value)} className={inputStyle}><option value="">Select if known</option>{timelines.map(option=><option key={option}>{option}</option>)}</select>
        </label>
      </div>
      <label className="block text-sm font-medium">Project notes (optional)
        <textarea maxLength={2000} value={customer.notes} onChange={e=>setCustomer(v=>({...v,notes:e.target.value}))} className={inputStyle+' min-h-24'} placeholder="Measurements, delivery city, installation needs or questions"/>
      </label>
      <div className="space-y-2">
        <p className="text-sm font-medium">Project photos or cabinet drawings (optional)</p>
        <FileUploaderWithCompression onImagesUploaded={images=>{setUploadedImages(images);setUploadError('');}} onError={()=>setUploadError('An upload failed. Retry the upload or submit without that file.')} onUploadStatusChange={setUploading} className="w-full min-w-0"/>
        {uploadedImages.length>0&&<p className="text-sm text-green-700">{uploadedImages.length} file(s) ready to include.</p>}
        {uploadError&&<p className="text-sm text-red-700">{uploadError}</p>}
      </div>
      <div className="hidden" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={customer.website} onChange={e=>setCustomer(v=>({...v,website:e.target.value}))}/></label></div>
      {error&&<p className="text-red-700 p-3 bg-red-50 rounded-lg" role="alert">{error}</p>}
      {status&&<p className={'p-3 rounded-lg '+(sent?'text-green-800 bg-green-50':'text-blue-800 bg-blue-50')} role="status">{status}</p>}
      <button type="submit" disabled={submitting||uploading||!hydrated||!ready||!cartCompatible||cart.length===0} className="w-full sm:w-auto px-8 py-3 rounded-lg bg-blue-700 text-white font-semibold hover:bg-blue-800 disabled:opacity-50">
        {submitting?'Submitting…':uploading?'Uploading files…':'Request My Estimate'}
      </button>
      </fieldset>}
      <p className="text-xs text-gray-500">LUX will review sizes and style availability. Customers receive no automatic price calculation.</p>
      <p className="text-xs text-gray-500">Need help? <Link className="underline text-blue-700" href="/contact">Contact LUX</Link>.</p>
    </form>
  </section>;
}
