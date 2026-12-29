// Server-side validation and canonical snapshots; no list/dealer prices are accepted.
import {stoneCatalog,stoneCatalogKey} from './stone-catalog';
import {cabinetBrands} from './cabinet-brands';
import {centuryItems} from './21st-century-catalog';
import {validateEstimate,validateEstimateContact} from './21st-century-estimate';
import {cleanBasketLine,basketLineKey,cleanSelection,type BasketLine,type Selection} from './cabinet-estimate-basket';
import {validateManualSelection,manualDimensions,MANUAL_STYLE} from './manual-cabinet-estimate';
import {MIXED_CART_MAX_LINES} from './mixed-cabinet-cart';
import type {BrandCatalog} from './brand-catalog';
import {validatePrivateCabinetPhotos,type PrivateCabinetPhoto} from './cabinet-private-photos';

export const CABINET_REQUESTS_COLLECTION='LuxCabinetEstimateRequest';
export const centuryCatalog:BrandCatalog={brand:cabinetBrands.find(b=>b.slug==='21st-century')!,items:[...centuryItems],source:'2026 21st Century catalog',specifications:[]};
type CanonicalDisplay={brandName:string;styleName:string;styleCode?:string;collection?:string;manufacturerSku?:string;label:string;dimensions?:string;source?:string;catalogPage?:number};
export type CanonicalLine=BasketLine&{display:CanonicalDisplay};
export type CanonicalPreference=Selection&{brandName:string;styleName:string};
type Contact=ReturnType<typeof validateEstimateContact>;
export type CabinetRequestInput=Contact&{mode:'cart'|'help';requestId:string;items:CanonicalLine[];privatePhotos:PrivateCabinetPhoto[];preference?:CanonicalPreference};

export function neededCatalogs(raw:unknown):string[]{
  if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new Error('Invalid request');
  const o=raw as Record<string,unknown>;
  if(o.formVersion!==2||!['cart','help'].includes(o.mode as string)||!Array.isArray(o.items)||o.items.length>MIXED_CART_MAX_LINES)throw new Error('Invalid request');
  if(o.mode==='help'&&o.items.length||o.mode==='cart'&&!o.items.length)throw new Error('Choose a cart or a project help request');
  const brands=new Set<string>();
  for(const x of o.items){const line=cleanBasketLine(x);if(line.kind==='catalog')brands.add(line.brandSlug);}
  if(o.mode==='help'&&o.preference){const p=cleanSelection(o.preference as Record<string,unknown>);if(p.styleSlug!==MANUAL_STYLE)brands.add(p.brandSlug);}
  return Array.from(brands).filter(slug=>slug!=='21st-century');
}
export function validateCabinetRequest(raw:unknown,catalogFor:(slug:string)=>BrandCatalog|null|undefined):CabinetRequestInput{
  neededCatalogs(raw);
  const o=raw as Record<string,unknown>;
  if(o.images!=null&&(!Array.isArray(o.images)||o.images.length!==0))throw new Error('Public photo links are not accepted. Add project photos using the private photo chooser.');
  const contact=validateEstimateContact({...o,images:[]});
  const privatePhotos=validatePrivateCabinetPhotos(o.privatePhotos);
  const mode=o.mode as 'cart'|'help';
  const getCatalog=(slug:string)=>slug==='21st-century'?centuryCatalog:catalogFor(slug);
  const seen=new Set<string>();
  const items=(o.items as unknown[]).map(rawLine=>{
    const line=cleanBasketLine(rawLine),brand=cabinetBrands.find(b=>b.slug===line.brandSlug)!;
    let selected:BasketLine,display:CanonicalDisplay;
    if(line.kind==='catalog'){
      const catalog=getCatalog(brand.slug);
      if(!catalog||catalog.brand.slug!==brand.slug)throw new Error('Detailed catalog unavailable. Retry or request help.');
      const validated=validateEstimate({...o,styleSlug:line.styleSlug,finish:line.finish,items:[{sku:line.sku,quantity:line.quantity}]},catalog.brand,catalog.items);
      const style=catalog.brand.styles.find(s=>s.slug===validated.styleSlug)!;
      const product=catalog.items.find(i=>i.sku===line.sku)!;
      selected={kind:'catalog',brandSlug:brand.slug,styleSlug:validated.styleSlug,...(validated.finish?{finish:validated.finish}:{}),sku:line.sku,quantity:line.quantity};
      display={brandName:brand.name,styleName:style.name,styleCode:style.code,collection:style.collection,manufacturerSku:product.manufacturerSku??product.sku,label:product.label,dimensions:product.dimensions,source:product.catalogSource??catalog.source,catalogPage:product.catalogPage};
    }else if(line.category==='Countertop'){
      const stone=stoneCatalog.find(item=>stoneCatalogKey(item)===line.stoneKey);
      if(!stone)throw new Error('This countertop is no longer listed. Please choose another slab.');
      selected=line;
      display={brandName:[stone.supplier,stone.brand].filter(Boolean).join(' · '),styleName:stone.name,
        label:'Countertop · '+stone.material,dimensions:manualDimensions(line),source:stone.source};
    }else{
      const selection=validateManualSelection(brand,line.styleSlug,line.finish);
      const style=brand.styles.find(s=>s.slug===line.styleSlug);
      const {display:ignored,...plain}=line;
      selected={...plain,...selection};
      display={brandName:brand.name,styleName:style?.name??'Help me choose',styleCode:style?.code,collection:style?.collection,manufacturerSku:line.requestedCode,label:line.category,dimensions:manualDimensions(line)};
    }
    const key=basketLineKey(selected);
    if(seen.has(key))throw new Error('Duplicate cabinet selection');
    seen.add(key);
    return {...selected,display};
  });
  let preference:CanonicalPreference|undefined;
  if(mode==='help'&&o.preference){
    const p=cleanSelection(o.preference as Record<string,unknown>),brand=cabinetBrands.find(b=>b.slug===p.brandSlug)!;
    const style=getCatalog(p.brandSlug)?.brand.styles.find(s=>s.slug===p.styleSlug)??brand.styles.find(s=>s.slug===p.styleSlug);
    if(p.styleSlug!==MANUAL_STYLE&&!style)throw new Error('Invalid preferred style');
    if(p.finish&&(!style||!(style.finishes?.includes(p.finish)||style.finish===p.finish)))throw new Error('Invalid preferred finish');
    preference={...p,brandName:brand.name,styleName:style?.name??'Help me choose'};
  }
  return {...contact,requestId:contact.requestId!,mode,items,privatePhotos,...(preference?{preference}:{})};
}
export function formatCabinetRequest(input:CabinetRequestInput,id:string):string{
  return ['New LUX cabinet estimate request — '+id,
    'Customer: '+input.name,'Email: '+input.email,'Phone: '+input.phone,'ZIP: '+(input.zipCode||'Not provided'),'Services: '+input.service,'Timeline: '+(input.timeline||'Not specified'),
    input.mode==='help'?'Customer needs help with sizes.':'Selected items: '+input.items.reduce((n,x)=>n+x.quantity,0)+' pieces',
    ...(input.preference?['Preferred style: '+input.preference.brandName+' — '+input.preference.styleName+(input.preference.finish?' — '+input.preference.finish:'')]:[]),
    ...input.items.map((line,i)=>[i+1+'. '+line.display.brandName+' — '+line.display.styleName+(line.finish?' — '+line.finish:''),line.display.manufacturerSku,line.display.label,line.display.dimensions,'Qty '+line.quantity,line.kind==='manual'?'REQUESTED / VERIFY':null].filter(Boolean).join(' | ')),
    'Notes: '+(input.notes||'None'),'Private project photos: '+input.privatePhotos.length,'View project files in the private admin dashboard.'].join('\n');
}
export function cabinetAdminLink(base:string,id:string):string{
  if(!/^[0-9a-f]{24}$/.test(id))throw new Error('Invalid reference');
  const url=new URL(base);
  if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash||url.pathname!=='/'||url.port)throw new Error('Configure the verified HTTPS admin origin');
  return new URL('/dashboard/cabinet-estimates/'+id,url).href;
}
