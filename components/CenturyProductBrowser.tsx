'use client';

import {useEffect,useMemo,useState} from 'react';
import Link from 'next/link';
import {centuryCategories,centuryItems,type CenturyCategory} from '@/lib/21st-century-catalog';
import {cabinetBrands} from '@/lib/cabinet-brands';

type CartLine = {sku:string;quantity:number};
const brand=cabinetBrands.find(item=>item.slug==='21st-century');
const styles=brand?.styles??[];
const stylePhotos=Object.fromEntries(styles.map(style=>[style.slug,style.image]));
const maxCartLines=60;
const cartStorageKey='lux_21st_century_estimate_cart_v1';

export default function CenturyProductBrowser(){
  const [category,setCategory]=useState<CenturyCategory|'All'>('All');
  const [search,setSearch]=useState('');
  const [style,setStyle]=useState('');
  const [visible,setVisible]=useState(24);
  const [cart,setCart]=useState<CartLine[]>([]);
  const [quantities,setQuantities]=useState<Record<string,number>>({});
  const [customer,setCustomer]=useState({name:'',email:'',phone:'',zipCode:'',notes:'',website:''});
  const [submitting,setSubmitting]=useState(false);
  const [sent,setSent]=useState(false);
  const [error,setError]=useState('');
  const [status,setStatus]=useState('');
  const [restored,setRestored]=useState(false);
  useEffect(()=>{
    try{
      const raw=window.localStorage.getItem(cartStorageKey);
      if(raw){
        const saved=JSON.parse(raw) as {style?:unknown;cart?:unknown};
        if(typeof saved.style==='string'&&styles.some(option=>option.slug===saved.style))setStyle(saved.style);
        if(Array.isArray(saved.cart)){
          const unique=new Set<string>();
          const valid:CartLine[]=[];
          for(const item of saved.cart){
            if(!item||typeof item.sku!=='string'||!centuryItems.some(product=>product.sku===item.sku)||
              !Number.isInteger(item.quantity)||item.quantity<1||item.quantity>99||unique.has(item.sku))continue;
            unique.add(item.sku);valid.push({sku:item.sku,quantity:item.quantity});
            if(valid.length>=maxCartLines)break;
          }
          setCart(valid);
        }
      }
    }catch{
      // Private browsing or an outdated saved draft must not break the quote page.
    }finally{setRestored(true);}
  },[]);
  useEffect(()=>{
    if(!restored)return;
    try{
      window.localStorage.setItem(cartStorageKey,JSON.stringify({style,cart}));
    }catch{
      // Browsers that block local storage still allow the current in-memory cart.
    }
  },[restored,style,cart]);
  const estimateText=()=>{
    const door=styles.find(option=>option.slug===style);
    const products=cart.map((item,index)=>{
      const product=centuryItems.find(p=>p.sku===item.sku);
      return (index+1)+'. '+item.sku+' x '+item.quantity+' - '+(product?.label||'Cabinet');
    });
    return ['21st Century Cabinetry estimate request',
      'Door style: '+(door?.name||'Not selected')+(door?.code?' ('+door.code+')':''),
      'Name: '+(customer.name||'Not provided'),
      'Email: '+(customer.email||'Not provided'),
      'Phone: '+(customer.phone||'Not provided'),
      'ZIP: '+(customer.zipCode||'Not provided'),
      '',...products,'','Project notes: '+(customer.notes||'None')].join('\n');
  };
  const draftHref=()=>{
    const subject='21st Century Cabinetry Estimate Request';
    return 'mailto:info@luxcabistones.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(estimateText());
  };
  const copyDraft=async()=>{
    try{
      await navigator.clipboard.writeText(estimateText());
      setStatus('Estimate request copied. Paste it into your email to info@luxcabistones.com.');
    }catch{
      setError('Copy is not available in this browser. Use Open Email Draft instead.');
    }
  };
  const matching=useMemo(()=>{
    const q=search.trim().toLowerCase();
    return centuryItems.filter(item=>(category==='All'||category===item.category)
      &&(!q||[item.sku,item.label,item.category].some(v=>v.toLowerCase().includes(q))));
  },[category,search]);
  const total=cart.reduce((sum,line)=>sum+line.quantity,0);
  const selected=styles.find(s=>s.slug===style);
  const addToCart=(sku:string)=>{
    setError('');
    if(!style){setError('Please select a door style above, then add this cabinet.');setStatus('');document.getElementById('century-door-styles')?.scrollIntoView({behavior:'smooth',block:'start'});return;}
    const qty=quantities[sku]??1;
    if(!Number.isInteger(qty)||qty<1||qty>99){setError('Choose a quantity from 1 to 99.');return;}
    setCart(current=>{
      const found=current.find(line=>line.sku===sku);
      if(found)return current.map(line=>line.sku===sku?{...line,quantity:Math.min(99,line.quantity+qty)}:line);
      return current.length>=maxCartLines?current:[...current,{sku,quantity:qty}];
    });
    setSent(false);
    setStatus('Added '+sku+' to your estimate cart.');
  };
  const changeQuantity=(sku:string,quantity:number)=>{
    if(!Number.isInteger(quantity)||quantity<1||quantity>99)return;
    setCart(current=>current.map(line=>line.sku===sku?{...line,quantity}:line));
    setSent(false);
  };
  const submit=async(e:React.FormEvent<HTMLFormElement>)=>{
    e.preventDefault();setError('');setStatus('');
    if(!style||cart.length===0){setError('Choose a door style and at least one cabinet size.');return;}
    setSubmitting(true);
    try{
      const response=await fetch('/api/21st-century/estimate',{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({styleSlug:style,items:cart,...customer})
      });
      const result=await response.json().catch(()=>({}));
      if(!response.ok||!result.success)throw new Error(result.message||'Could not send the estimate request.');
      setSent(true);setCart([]);
      setStatus('Your estimate request has been sent to LUX. We will contact you after reviewing the cabinet list.');
    }catch(e){setError('Automatic email is unavailable. Your cabinet cart is saved in this browser. Use Open Email Draft below and press Send in your email app, or copy the request.');}
    finally{setSubmitting(false);}
  };
  const inputStyle='mt-2 w-full border border-gray-300 rounded-lg px-3 py-3 bg-white focus:ring-2 focus:ring-blue-600';
  return <section aria-label="Build a 21st Century cabinet estimate cart" id="cabinet-sizes" className="mt-14 scroll-mt-16">
    <p className="text-sm font-semibold tracking-wide text-blue-800 uppercase">2026 manufacturer catalog · No online prices</p>
    <h2 className="text-3xl font-bold mt-1 mb-2">Build your cabinet estimate</h2>
    <p className="text-gray-600 max-w-3xl mb-7">Choose your door style, add cabinet sizes and quantities to your cart, then request one estimate from LUX. Style compatibility and availability are confirmed before quoting.</p>
    <div id="century-door-styles" className="rounded-xl border bg-white p-5 mb-7 scroll-mt-24">
      <h3 className="font-semibold text-xl mb-3">1. Choose a door style</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {styles.map(option=><button key={option.slug} type="button" onClick={()=>{setStyle(option.slug);setSent(false);setError('')}} aria-pressed={style===option.slug}
          className={'text-left border-2 rounded-lg overflow-hidden p-2 transition-colors '+(style===option.slug?'border-blue-700 bg-blue-50':'border-gray-200 hover:border-blue-300')}>
          {option.image&&<img src={option.image} alt={option.name+' cabinet door'} width={150} height={140} loading="lazy" className="w-full h-32 object-contain bg-gray-100 rounded-md" />}
          <span className="block mt-2 text-sm font-medium">{option.name}</span>
          <span className="block text-xs text-gray-500">{option.code}</span>
        </button>)}
      </div>
      {selected?<p className="text-sm font-medium text-blue-800 mt-3" aria-live="polite">Selected: {selected.name} ({selected.code})</p>:<p className="text-sm font-medium text-amber-700 mt-3">Choose a door style to add cabinet sizes to your estimate cart.</p>}
    </div>
    <div className="rounded-xl border bg-white p-5 mb-7">
      <h3 className="font-semibold text-xl mb-3">2. Select cabinet sizes and quantities</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        <label className="text-sm font-medium">Search cabinet code or size
          <input type="search" value={search} onChange={e=>{setSearch(e.target.value);setVisible(24)}} placeholder="W3042, SB30, WP308424" className={inputStyle}/>
        </label>
        <label className="text-sm font-medium">Category
          <select value={category} onChange={e=>{setCategory(e.target.value as CenturyCategory|'All');setVisible(24)}} className={inputStyle}>
            <option value="All">All categories</option>
            {centuryCategories.map(c=><option key={c}>{c}</option>)}
          </select>
        </label>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3"><p className="text-gray-600 text-sm" aria-live="polite">{matching.length} available catalog codes</p><a href="#estimate-cart" className="text-sm font-semibold text-blue-700 underline">View Cart ({total})</a></div>
      {!style&&<p className="rounded-md bg-amber-50 border border-amber-200 text-amber-900 p-3 mb-3 text-sm">Select a door style in Step 1 before adding a cabinet.</p>}
      {error&&!sent&&<p role="alert" className="rounded-md bg-red-50 border border-red-200 text-red-800 p-3 mb-3">{error}</p>}
      {status&&!sent&&<p role="status" className="rounded-md bg-blue-50 border border-blue-200 text-blue-800 p-3 mb-3">{status} <a href="#estimate-cart" className="underline font-semibold">Review cart</a></p>}
      {matching.length===0?<p className="p-4 bg-gray-50 rounded-lg">No matching codes; try a different search.</p>:
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {matching.slice(0,visible).map(item=><div key={item.category+item.sku} className="rounded-lg border p-4">
          <div className="flex items-start justify-between gap-2">
            <strong className="font-mono text-lg">{item.sku}</strong>
            <span className="text-xs text-gray-500 text-right">{item.category}</span>
          </div>
          <p className="text-sm text-gray-600 my-2">{item.label}</p>
          <p className="text-xs text-gray-500 mb-3">Catalog page {item.catalogPage}</p>
          <div className="flex items-center gap-2">
            <label className="text-xs font-medium">Qty
              <input type="number" min={1} max={99} step={1} value={quantities[item.sku]??1} onChange={e=>setQuantities(v=>({...v,[item.sku]:Number(e.target.value)}))} className="block w-20 rounded border px-2 py-2 text-base"/>
            </label>
            <button type="button" disabled={cart.length>=maxCartLines&&!cart.some(line=>line.sku===item.sku)}
              onClick={()=>addToCart(item.sku)}
              data-add-century-sku={item.sku} className="mt-4 flex-1 rounded-lg bg-blue-700 text-white px-3 py-2 text-sm font-semibold disabled:opacity-40 hover:bg-blue-800">Add to Cart</button>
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
          const item=centuryItems.find(p=>p.sku===line.sku);
          return <div key={line.sku} className="flex flex-wrap items-center gap-3 border-b pb-3">
            <div className="flex-1 min-w-36">
              <strong className="font-mono">{line.sku}</strong>
              <p className="text-sm text-gray-600">{item?.label}</p>
            </div>
            <label className="text-xs">Qty
              <input aria-label={'Quantity for '+line.sku} type="number" min={1} max={99} step={1} className="block w-20 border rounded px-2 py-2 text-base" value={line.quantity} onChange={e=>changeQuantity(line.sku,Number(e.target.value))}/>
            </label>
            <button type="button" onClick={()=>{setCart(v=>v.filter(x=>x.sku!==line.sku));setSent(false)}} className="text-red-700 underline text-sm">Remove</button>
          </div>;
        })}
        <div className="flex items-center gap-4 rounded-lg border bg-gray-50 p-3" data-cart-style-preview>
          {selected?.image && <img src={selected.image} alt={selected.name+' cabinet door sample'} width={112} height={112} loading="lazy" className="h-24 w-24 sm:h-28 sm:w-28 flex-none rounded-md bg-white object-contain" data-cart-style-photo />}
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Selected cabinet door style</p>
            <p className="text-lg font-semibold text-gray-900" data-cart-style-name>{selected?.name||'None'}{selected?.code?' ('+selected.code+')':''}</p>
            <p className="mt-1 text-sm text-gray-600">The photo shows your chosen door finish. Cabinet sizes and quantities are listed above. Prices will be provided in your personalized estimate.</p>
          </div>
        </div>
      </div>}
    </div>
    <form onSubmit={submit} className="bg-white border rounded-xl p-5 space-y-4">
      <h3 className="font-semibold text-xl">4. Send your estimate request</h3>
      <p className="text-sm text-gray-600">Automatic email will send the full cart to LUX when available. Cabinet selections are saved in this browser after refresh. No order or payment is placed.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="text-sm font-medium">Full name *
          <input required minLength={2} maxLength={100} value={customer.name} onChange={e=>setCustomer(v=>({...v,name:e.target.value}))} className={inputStyle} autoComplete="name"/>
        </label>
        <label className="text-sm font-medium">Email *
          <input type="email" required maxLength={254} value={customer.email} onChange={e=>setCustomer(v=>({...v,email:e.target.value}))} className={inputStyle} autoComplete="email"/>
        </label>
        <label className="text-sm font-medium">Phone (optional)
          <input type="tel" maxLength={40} value={customer.phone} onChange={e=>setCustomer(v=>({...v,phone:e.target.value}))} className={inputStyle} autoComplete="tel"/>
        </label>
        <label className="text-sm font-medium">ZIP code (optional)
          <input maxLength={20} value={customer.zipCode} onChange={e=>setCustomer(v=>({...v,zipCode:e.target.value}))} className={inputStyle} autoComplete="postal-code"/>
        </label>
      </div>
      <label className="block text-sm font-medium">Project notes (optional)
        <textarea maxLength={2000} value={customer.notes} onChange={e=>setCustomer(v=>({...v,notes:e.target.value}))} className={inputStyle+' min-h-24'} placeholder="Measurements, delivery city, installation needs or questions"/>
      </label>
      <div className="hidden" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={customer.website} onChange={e=>setCustomer(v=>({...v,website:e.target.value}))}/></label></div>
      {error&&<p className="text-red-700 p-3 bg-red-50 rounded-lg" role="alert">{error}</p>}
      {status&&<p className={'p-3 rounded-lg '+(sent?'text-green-800 bg-green-50':'text-blue-800 bg-blue-50')} role="status">{status}</p>}
      <button type="submit" disabled={submitting||!style||cart.length===0} className="w-full sm:w-auto px-8 py-3 rounded-lg bg-blue-700 text-white font-semibold hover:bg-blue-800 disabled:opacity-50">
        {submitting?'Sending…':'Request My Estimate'}
      </button>
      <div className="rounded-lg border bg-gray-50 p-4 space-y-2" data-estimate-email-recovery>
        <p className="text-sm font-semibold text-gray-900">Other ways to send your cabinet list</p>
        <p className="text-xs text-gray-600">If automatic email fails, these options keep your selected style, cabinet codes and quantities. Open Email Draft starts your email program; you still need to press Send there.</p>
        <div className="flex flex-wrap gap-3">
          <a href={cart.length&&style?draftHref():undefined} aria-disabled={!cart.length||!style} onClick={event=>{if(!cart.length||!style)event.preventDefault();}} className={'inline-flex rounded-lg px-4 py-3 text-sm font-semibold '+(cart.length&&style?'bg-blue-700 text-white hover:bg-blue-800':'bg-gray-200 text-gray-500')} data-century-email-draft>Open Email Draft</a>
          <button type="button" disabled={!cart.length||!style} onClick={copyDraft} className="rounded-lg border border-blue-700 px-4 py-3 text-sm font-semibold text-blue-700 disabled:opacity-40" data-century-copy-request>Copy Estimate Request</button>
        </div>
      </div>
      <p className="text-xs text-gray-500">Only the door style, cabinet codes and quantities are saved locally; contact information is not stored on your device by this form. LUX will review sizes and style availability. Customers receive no automatic price calculation.</p>
      <p className="text-xs text-gray-500">Need help? <Link className="underline text-blue-700" href="/contact">Contact LUX</Link>.</p>
    </form>
  </section>;
}
