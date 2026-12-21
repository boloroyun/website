// Shared price-free cart model. UI persistence should store only canonical selections.
export type MixedCartLine = {brandSlug:string;styleSlug:string;finish?:string;sku:string;quantity:number};
export const MIXED_CART_STORAGE_KEY='lux:cabinet-estimate:v2';
export const MIXED_CART_MAX_LINES=60;

export function mixedCartKey(line:Pick<MixedCartLine,'brandSlug'|'styleSlug'|'finish'|'sku'>):string{
  return JSON.stringify([line.brandSlug,line.styleSlug,line.finish??'',line.sku]);
}
export function cleanMixedLine(raw:unknown):MixedCartLine{
  if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new Error('Invalid cabinet selection');
  const v=raw as Record<string,unknown>;
  if(typeof v.brandSlug!=='string'||!/^[a-z0-9-]{1,60}$/.test(v.brandSlug)||
     typeof v.styleSlug!=='string'||!/^[a-z0-9-]{1,60}$/.test(v.styleSlug)||
     typeof v.sku!=='string'||!v.sku.trim()||v.sku.length>80||/[\u0000-\u001f\u007f]/.test(v.sku)||
     (v.finish!==undefined&&(typeof v.finish!=='string'||v.finish.length>120||/[\u0000-\u001f\u007f]/.test(v.finish)))||
     typeof v.quantity!=='number'||!Number.isInteger(v.quantity)||v.quantity<1||v.quantity>99)throw new Error('Invalid cabinet selection');
  return {brandSlug:v.brandSlug,styleSlug:v.styleSlug,...(v.finish?{finish:v.finish as string}:{}),sku:v.sku,quantity:v.quantity};
}
export function addMixedLine(items:readonly MixedCartLine[],raw:unknown):MixedCartLine[]{
  const line=cleanMixedLine(raw),key=mixedCartKey(line);
  const index=items.findIndex(item=>mixedCartKey(item)===key);
  if(index<0){
    if(items.length>=MIXED_CART_MAX_LINES)throw new Error('Cart is full');
    return [...items,line];
  }
  if(items[index].quantity+line.quantity>99)throw new Error('Maximum quantity is 99 per selection');
  return items.map((item,i)=>i===index?{...line,quantity:item.quantity+line.quantity}:item);
}
export function readMixedCart(raw:string|null):MixedCartLine[]{
  if(!raw)return [];
  try{
    const value=JSON.parse(raw);
    if(!Array.isArray(value)||value.length>MIXED_CART_MAX_LINES)return [];
    const items:MixedCartLine[]=[];
    for(const candidate of value){
      try{const next=addMixedLine(items,candidate);items.splice(0,items.length,...next);}catch{/* Ignore invalid persisted lines. */}
    }
    return items;
  }catch{return [];}
}
