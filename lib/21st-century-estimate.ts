import {centuryItems} from '@/lib/21st-century-catalog';
import type {CabinetCatalogItem} from '@/lib/jk-catalog';
import {itemAvailableForStyle} from '@/lib/brand-catalog';
import {cabinetBrands,type CabinetBrand} from '@/lib/cabinet-brands';
import {MAX_CART_LINES,validRequestId} from '@/lib/21st-century-cart';
import {serviceOptions,needsZip,timelines,validateQuote,type QuoteImage} from '@/lib/quote-request';

export type EstimateLine = {sku:string; quantity:number};
export type EstimatePayload = {
  styleSlug:string; finish?:string; items: EstimateLine[];
  name:string; email:string; phone?:string; zipCode?:string; notes?:string;
  website?:string;
  requestId?:string; service?:string; timeline?:string; images?:QuoteImage[];
};
export const centuryBrand=cabinetBrands.find(b=>b.slug==='21st-century');
export const maxItems=MAX_CART_LINES;
export function validateEstimate(data:unknown,brand:CabinetBrand|undefined=centuryBrand,catalog:readonly CabinetCatalogItem[]=centuryItems): EstimatePayload {
  if(!data || typeof data!=='object' || Array.isArray(data)) throw new Error('Invalid request');
  const o=data as Record<string,unknown>;
  const text=(key:string,max:number)=> {
    if(o[key] === undefined || o[key] === null) return '';
    if(typeof o[key]!=='string' || o[key].length>max) throw new Error('Invalid '+key);
    return o[key].trim();
  };
  const styleSlug=text('styleSlug',60);
  if(!brand?.styles.some(s=>s.slug===styleSlug)) throw new Error('Select a valid door style');
  const style=brand.styles.find(s=>s.slug===styleSlug)!;
  const requestedFinish=text('finish',120);
  if(style.finishes?.length&&!style.finishes.includes(requestedFinish))throw new Error('Select a valid door finish');
  if(requestedFinish&&!style.finishes?.length&&requestedFinish!==style.finish)throw new Error('Select a valid door finish');
  const finish=style.finishes?.length?requestedFinish:style.finish;
  const contact=validateEstimateContact(o);
  if(!Array.isArray(o.items)||o.items.length<1||o.items.length>maxItems) throw new Error('Add between 1 and 60 cabinet items');
  const seen=new Set<string>();
  const items=o.items.map((v)=>{
    if(!v||typeof v!=='object'||Array.isArray(v)) throw new Error('Invalid item');
    const item=v as Record<string,unknown>;
    if(typeof item.sku!=='string'||!catalog.some(product=>product.sku===item.sku&&itemAvailableForStyle(product,styleSlug)))throw new Error('Invalid cabinet code for selected door style');
    if(typeof item.quantity!=='number'||!Number.isInteger(item.quantity)||item.quantity<1||item.quantity>99) throw new Error('Quantity must be from 1 to 99');
    if(seen.has(item.sku)) throw new Error('Duplicate cabinet code');
    seen.add(item.sku);
    return {sku:item.sku, quantity:Number(item.quantity)};
  });
  return {styleSlug,...(finish?{finish}:{}),items,...contact};
}
export function validateEstimateContact(o:Record<string,unknown>){
  const text=(key:string,max:number)=>{
    if(o[key]===undefined||o[key]===null)return '';
    if(typeof o[key]!=='string'||o[key].length>max)throw new Error('Invalid '+key);
    return o[key].trim();
  };
  const name=text('name',100), email=text('email',254), phone=text('phone',40), zipCode=text('zipCode',20), notes=text('notes',2000), website=text('website',200);
  if(name.length<2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter your name and valid email');
  if(website) throw new Error('Invalid request');
  const modern=o.formVersion===2;
  const requestId=text('requestId',36),service=text('service',100),timeline=text('timeline',80);
  if((modern||requestId)&&!validRequestId(requestId)) throw new Error('Invalid request reference');
  if((modern||service)&&![...serviceOptions('Cabinets'),...serviceOptions('Both'),...serviceOptions('Countertops')].includes(service)) throw new Error('Select the services needed');
  if(timeline&&!timelines.includes(timeline as typeof timelines[number])) throw new Error('Invalid timeline');
  const digits=phone.replace(/\D/g,'');
  if(modern&&(digits.length<7||digits.length>15)) throw new Error('Enter a valid phone number');
  if(modern&&(needsZip(service)||zipCode)&&!/^\d{5}(?:-\d{4})?$/.test(zipCode)) throw new Error('Enter a valid project ZIP code');
  const images=validateQuote({name,email,images:o.images??[]}).images;
  return {name,email,phone,zipCode,notes,requestId:requestId||undefined,service:service||undefined,timeline:timeline||undefined,images};
}
export function formatEstimate(payload:EstimatePayload,brand:CabinetBrand|undefined=centuryBrand,catalog:readonly CabinetCatalogItem[]=centuryItems) {
  const style=brand?.styles.find(s=>s.slug===payload.styleSlug);
  const lines=payload.items.map((line,i)=>{
    const product=catalog.find(p=>p.sku===line.sku);
    return (i+1)+'. '+(product?.manufacturerSku??line.sku)+' x '+line.quantity+' — '+(product?.label||'Cabinet')+' ('+(product?.category||'')+')'+(product?.dimensions?' — '+product.dimensions:'')+(product?.catalogSource?' — '+product.catalogSource+' PDF page '+product.catalogPage:'');
  }).join('\n');
  return [
    'New '+(brand?.name||'Cabinetry')+' estimate request',
    'Preferred door style: '+(style?.name||'Unknown')+(style?.code?' ('+style.code+')':''),
    ...(payload.finish?['Preferred finish: '+payload.finish]:[]),
    'Customer: '+payload.name,
    'Email: '+payload.email,
    'Phone: '+(payload.phone||'Not provided'),
    'ZIP: '+(payload.zipCode||'Not provided'),
    'Services: '+(payload.service||'Not specified'),
    'Timeline: '+(payload.timeline||'Not specified'),
    'Total pieces: '+payload.items.reduce((sum,line)=>sum+line.quantity,0),
    '', 'Selected cabinets:',lines,'',
    'Additional notes: '+(payload.notes||'None'),
    ...(payload.images?.length?['','Uploaded files:',...payload.images.map((image,i)=>(i+1)+'. '+(image.originalName||'Project file')+': '+image.secureUrl)]:[]),
    '', 'Verify cabinet size, style compatibility and availability before estimating.',
    'No public pricing supplied.'
  ].join('\n');
}
