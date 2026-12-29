// Public, price-free shared cart. Server validates against the current catalog again.
import {cabinetBrands} from './cabinet-brands';
import {cleanMixedLine,mixedCartKey,MIXED_CART_MAX_LINES,type MixedCartLine} from './mixed-cabinet-cart';
import {validateProjectMeasurements,MANUAL_STYLE,manualCartKey,validateManualLine,type ManualLine} from './manual-cabinet-estimate';
import {validRequestId} from './21st-century-cart';

export const BASKET_KEY='lux:cabinet-estimate:v2';
export const BASKET_EVENT='lux:cabinet-estimate:change';
export type Selection={brandSlug:string;styleSlug:string;finish?:string};
type Display={brandName?:string;styleName?:string;image?:string;label?:string;manufacturerSku?:string;dimensions?:string};
export type CatalogBasketLine=MixedCartLine&{kind:'catalog';display?:Display};
export type ManualBasketLine=Selection&ManualLine&{kind:'manual';display?:Display};
export type CountertopLine=Selection&Omit<ManualLine,'category'>&{kind:'manual';category:'Countertop';stoneKey:string;display?:Display};
export type BasketLine=CatalogBasketLine|ManualBasketLine|CountertopLine;
export type BasketDraft={items:BasketLine[];requestId:string;migratedKeys:string[]};
const knownBrands=new Map(cabinetBrands.map(b=>[b.slug,b]));
const safeText=(x:unknown,max:number)=>typeof x==='string'&&x.length<=max&&!/[\u0000-\u001f\u007f]/.test(x)?x:undefined;
const legacyKeys=()=>cabinetBrands.flatMap(b=>['lux:'+b.slug+'-estimate:v1',manualCartKey(b.slug)]);
export function cleanSelection(v:Record<string,unknown>):Selection{
  if(typeof v.brandSlug!=='string'||!knownBrands.has(v.brandSlug)||typeof v.styleSlug!=='string'||!/^[a-z0-9-]{1,60}$/.test(v.styleSlug))throw new Error('Invalid brand or door style');
  const finish=safeText(v.finish,120);
  if(v.finish!==undefined&&v.finish!==finish)throw new Error('Invalid finish');
  return {brandSlug:v.brandSlug,styleSlug:v.styleSlug,...(finish?{finish}:{})};
}
function cleanDisplay(v:unknown,selection:Selection):Display|undefined{
  if(!v||typeof v!=='object'||Array.isArray(v))return;
  const o=v as Record<string,unknown>,image=safeText(o.image,300);
  return {brandName:safeText(o.brandName,120),styleName:safeText(o.styleName,120),label:safeText(o.label,200),dimensions:safeText(o.dimensions,160),manufacturerSku:safeText(o.manufacturerSku,80),
    ...(image&&image.startsWith('/images/cabinets/'+selection.brandSlug+'/')&&!image.includes('..')&&/^\/images\/cabinets\/[a-z0-9-]+\/[a-zA-Z0-9_./-]+\.(webp|png|jpg|jpeg)$/i.test(image)?{image}:{})};
}
export function cleanBasketLine(raw:unknown):BasketLine{
  if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new Error('Invalid cabinet selection');
  const v=raw as Record<string,unknown>;
  if(v.kind==='manual'&&v.category==='Countertop'){
    const stoneKey=safeText(v.stoneKey,600);
    if(!stoneKey||v.brandSlug!=='countertops'||v.styleSlug!=='slab'||v.finish!=null||v.height!=null||v.requestedCode!=null)throw new Error('Choose a countertop from the catalog');
    const parts=JSON.parse(stoneKey);
    if(!Array.isArray(parts)||parts.length!==4||parts.some(x=>safeText(x,200)===undefined)||JSON.stringify(parts)!==stoneKey)throw new Error('Invalid countertop');
    const {quantity,width,depth}=validateProjectMeasurements(v);
    return {kind:'manual',category:'Countertop',brandSlug:'countertops',styleSlug:'slab',stoneKey,quantity,width,depth};
  }
  const selection=cleanSelection(v),display=cleanDisplay(v.display,selection);
  if(v.kind==='manual')return {...selection,...validateManualLine(v),kind:'manual',...(display?{display}:{})};
  if(v.kind!=='catalog'&&v.kind!==undefined)throw new Error('Invalid item type');
  return {...cleanMixedLine(v),kind:'catalog',...(display?{display}:{})};
}
export function basketLineKey(line:BasketLine):string{
  return line.kind==='catalog'?'catalog:'+mixedCartKey(line):
    JSON.stringify(['manual',line.brandSlug,line.styleSlug,line.finish??'',line.category,line.category==='Countertop'?line.stoneKey:line.requestedCode??'',line.width??null,line.height??null,line.depth??null]);
}
export function addBasketLine(items:readonly BasketLine[],raw:unknown):BasketLine[]{
  const line=cleanBasketLine(raw),key=basketLineKey(line),index=items.findIndex(i=>basketLineKey(i)===key);
  if(index<0){if(items.length>=MIXED_CART_MAX_LINES)throw new Error('Your cart can contain up to 60 different selections.');return [...items,line];}
  const quantity=items[index].quantity+line.quantity;
  if(quantity>99)throw new Error('Maximum quantity is 99 for each selection.');
  return items.map((item,i)=>i===index?{...item,...line,quantity}:item);
}
export function readBasket(raw:string|null,newId:()=>string):BasketDraft{
  const empty={items:[],requestId:newId(),migratedKeys:[]} as BasketDraft;
  if(!raw)return empty;
  try{
    const value=JSON.parse(raw),items=Array.isArray(value)?value:value.items;
    if(!Array.isArray(items)||items.length>MIXED_CART_MAX_LINES)return empty;
    let lines:BasketLine[]=[];
    for(const item of items){try{lines=addBasketLine(lines,item);}catch{/* Invalid persisted lines are not trusted. */}}
    const allowed=new Set(legacyKeys());
    return {items:lines,requestId:validRequestId(value.requestId)?value.requestId:empty.requestId,migratedKeys:Array.isArray(value.migratedKeys)?Array.from(new Set<string>(value.migratedKeys.filter((k:unknown):k is string=>typeof k==='string'&&allowed.has(k)))):[]};
  }catch{return empty;}
}
type StorageLike=Pick<Storage,'getItem'|'setItem'>;
export function restoreBasket(storage:StorageLike,newId:()=>string):{draft:BasketDraft;warning:boolean}{
  let draft=readBasket(storage.getItem(BASKET_KEY),newId),warning=false,changed=false;
  // Keep original legacy records as recoverable backups; atomic migration marker avoids duplicate additions.
  for(const brand of cabinetBrands){
    for(const kind of ['catalog','manual'] as const){
      const key=kind==='catalog'?'lux:'+brand.slug+'-estimate:v1':manualCartKey(brand.slug);
      if(draft.migratedKeys.includes(key))continue;
      const raw=storage.getItem(key);if(!raw)continue;
      try{
        const old=JSON.parse(raw);
        if(!Array.isArray(old.items)||old.items.length>MIXED_CART_MAX_LINES)throw new Error('Invalid old cart');
        let items=draft.items;
        for(const entry of old.items)items=addBasketLine(items,{...entry,brandSlug:brand.slug,styleSlug:old.styleSlug,finish:old.finish,kind});
        draft={items,requestId:newId(),migratedKeys:[...draft.migratedKeys,key]};changed=true;
      }catch{warning=true;}
    }
  }
  if(changed)storage.setItem(BASKET_KEY,JSON.stringify(draft));
  return {draft,warning};
}
export function publicBasketPayload(items:readonly BasketLine[]):BasketLine[]{
  return items.map(item=>{const {display,...selection}=item;return cleanBasketLine(selection);});
}
export function basketDescription(line:BasketLine){
  if(line.kind==='manual'&&line.category==='Countertop'){
    const [supplier,brand,material,name]=JSON.parse(line.stoneKey) as string[];
    return {brandName:[supplier,brand].filter(Boolean).join(' · '),styleName:name,label:'Countertop · '+material,image:undefined,manufacturerSku:undefined,dimensions:undefined};
  }
  const brand=knownBrands.get(line.brandSlug),style=brand?.styles.find(s=>s.slug===line.styleSlug);
  return {brandName:line.display?.brandName??brand?.name??line.brandSlug,styleName:line.display?.styleName??style?.name??(line.styleSlug===MANUAL_STYLE?'Help me choose':line.styleSlug),image:line.display?.image??style?.image,
    label:line.display?.label??(line.kind==='manual'?line.category:'Cabinet'),manufacturerSku:line.kind==='catalog'?line.display?.manufacturerSku??line.sku:line.requestedCode,dimensions:line.display?.dimensions};
}
