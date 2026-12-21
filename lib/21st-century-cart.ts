import {centurySkuSet} from '@/lib/21st-century-catalog';
import {cabinetBrands} from '@/lib/cabinet-brands';

export type CabinetLine = {sku:string;quantity:number};
export type CabinetDraft = {styleSlug:string;finish?:string;items:CabinetLine[];requestId:string};
export const CART_STORAGE_KEY = 'lux:21st-century-estimate:v1';
export const MAX_CART_LINES = 60;
export const validRequestId = (value:unknown):value is string =>
  typeof value==='string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
export const validCenturyStyle = (value:unknown):value is string =>
  typeof value==='string' && !!cabinetBrands.find(b=>b.slug==='21st-century')?.styles.some(s=>s.slug===value);

// Persist only non-personal cabinet selections. Reject corrupted/invalid catalog entries.
export function readCabinetDraft(raw:string|null,validStyle:(value:unknown)=>value is string=validCenturyStyle,skuSet:ReadonlySet<string>=centurySkuSet):CabinetDraft|null{
  if(!raw) return null;
  try{
    const data=JSON.parse(raw);
    if(!data || !Array.isArray(data.items) || !validStyle(data.styleSlug)) return null;
    const seen=new Set<string>();
    const items:CabinetLine[]=[];
    for(const line of data.items){
      if(items.length>=MAX_CART_LINES) break;
      if(!line || typeof line.sku!=='string' || !skuSet.has(line.sku) || seen.has(line.sku) ||
          !Number.isInteger(line.quantity) || line.quantity<1 || line.quantity>99) continue;
      seen.add(line.sku);
      items.push({sku:line.sku,quantity:line.quantity});
    }
    return {styleSlug:data.styleSlug,...(typeof data.finish==='string'&&data.finish.length<=120?{finish:data.finish}:{}),items,requestId:validRequestId(data.requestId)?data.requestId:''};
  }catch{return null;}
}
export function addCabinetLine(items:CabinetLine[],sku:string,quantity:number,skuSet:ReadonlySet<string>=centurySkuSet):CabinetLine[]{
  if(!skuSet.has(sku)||!Number.isInteger(quantity)||quantity<1||quantity>99) return items;
  const current=items.find(line=>line.sku===sku);
  if(current) return items.map(line=>line.sku===sku?{sku,quantity:Math.min(99,line.quantity+quantity)}:line);
  return items.length>=MAX_CART_LINES?items:[...items,{sku,quantity}];
}
export function exportCabinetCsv(styleName:string,items:CabinetLine[],lookup:(sku:string)=>{label:string;category:string;manufacturerSku?:string}|undefined):string{
  // Export only trusted catalog fields; escape spreadsheets' formula triggers and CSV separators.
  const safe=(value:string|number)=>{const str=String(value);const text=/^[=+\-@\t\r\n]/.test(str)?"'"+str:str;return '"'+text.replace(/"/g,'""')+'"';};
  return [['Door style','Cabinet code','Description','Category','Quantity'],...items.map(line=>{
    const item=lookup(line.sku);
    return [styleName,item?.manufacturerSku??line.sku,item?.label||'Cabinet',item?.category||'',line.quantity];
  })].map(row=>row.map(safe).join(',')).join('\r\n')+'\r\n';
}
