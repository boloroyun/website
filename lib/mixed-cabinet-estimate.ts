// Prototype for server-side canonical validation of a mixed-brand estimate.
import {validateEstimate,validateEstimateContact} from './21st-century-estimate';
import {cleanMixedLine,mixedCartKey,MIXED_CART_MAX_LINES,type MixedCartLine} from './mixed-cabinet-cart';
import type {BrandCatalog} from './brand-catalog';
export function validateMixedEstimate(raw:unknown,lookup:(brandSlug:string)=>BrandCatalog|undefined){
  if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new Error('Invalid request');
  const data=raw as Record<string,unknown>;
  const contact=validateEstimateContact(data);
  if(!Array.isArray(data.items)||!data.items.length||data.items.length>MIXED_CART_MAX_LINES)throw new Error('Add between 1 and 60 cabinet selections');
  const seen=new Set<string>();
  const items:MixedCartLine[]=data.items.map(candidate=>{
    const line=cleanMixedLine(candidate),catalog=lookup(line.brandSlug);
    if(!catalog||catalog.brand.slug!==line.brandSlug)throw new Error('Cabinet catalog unavailable');
    const valid=validateEstimate({...data,styleSlug:line.styleSlug,finish:line.finish,items:[{sku:line.sku,quantity:line.quantity}]},catalog.brand,catalog.items);
    const selection:MixedCartLine={brandSlug:catalog.brand.slug,styleSlug:valid.styleSlug,...(valid.finish?{finish:valid.finish}:{}),...valid.items[0]};
    const key=mixedCartKey(selection);
    if(seen.has(key))throw new Error('Duplicate cabinet selection');
    seen.add(key);
    return selection;
  });
  return {...contact,items};
}
