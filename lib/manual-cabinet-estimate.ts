import type {CabinetBrand} from './cabinet-brands';
import {MAX_CART_LINES,validRequestId} from './21st-century-cart';
import {validateEstimateContact} from './21st-century-estimate';
export const MANUAL_CABINET_TYPES=['Base cabinet','Drawer base cabinet','Sink base cabinet','Wall cabinet','Corner cabinet','Tall / pantry cabinet','Vanity cabinet','Panel / filler / molding','Accessory / other'] as const;
export type ManualLine={category:typeof MANUAL_CABINET_TYPES[number];width?:number;height?:number;depth?:number;requestedCode?:string;quantity:number};
export const MANUAL_STYLE='help-me-choose';
export const manualCartKey=(slug:string)=>'lux:'+slug+'-measured-estimate:v1';
export function validateProjectMeasurements(v:Record<string,unknown>){
  if(typeof v.quantity!=='number'||!Number.isInteger(v.quantity)||v.quantity<1||v.quantity>99)throw new Error('Quantity must be 1 to 99');
  const dimensions:Pick<ManualLine,'width'|'height'|'depth'>={};
  for(const field of ['width','height','depth'] as const){
    const value=v[field];
    if(value==null||value==='')continue;
    if(typeof value!=='number'||!Number.isFinite(value)||value<=0||value>240||Math.round(value*1000)!==value*1000&&Math.abs(Math.round(value*1000)-value*1000)>1e-8)throw new Error('Enter dimensions in inches, up to 240 inches and 3 decimal places');
    dimensions[field]=value;
  }
  return {...dimensions,quantity:v.quantity};
}
export function validateManualLine(raw:unknown):ManualLine{
  if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new Error('Invalid cabinet item');
  const v=raw as Record<string,unknown>;
  if(!MANUAL_CABINET_TYPES.includes(v.category as ManualLine['category']))throw new Error('Choose a cabinet type');
  const {quantity,...dimensions}=validateProjectMeasurements(v);
  const code=v.requestedCode;
  if(code!==undefined&&(typeof code!=='string'||code.length>80||/[\u0000-\u001f\u007f]/.test(code)))throw new Error('Invalid requested product code');
  if(!Object.keys(dimensions).length&&!(typeof code==='string'&&code.trim()))throw new Error('Enter a dimension or requested manufacturer code');
  return {category:v.category as ManualLine['category'],...dimensions,...(typeof code==='string'&&code.trim()?{requestedCode:code.trim()}:{}),quantity};
}
export function validateManualSelection(brand:CabinetBrand,styleSlug:unknown,finish:unknown){
  if(typeof styleSlug!=='string'||styleSlug.length>60)throw new Error('Select a door style');
  const style=brand.styles.find(s=>s.slug===styleSlug);
  if(!style&&styleSlug!==MANUAL_STYLE)throw new Error('Select a valid door style');
  if(finish!=null&&(typeof finish!=='string'||finish.length>120))throw new Error('Select a valid finish');
  if(style?.finishes?.length&&!style.finishes.includes(finish as string))throw new Error('Select a valid finish');
  if(!style?.finishes?.length&&finish&&finish!==style?.finish)throw new Error('Select a valid finish');
  return {styleSlug,finish:style?.finishes?.length?finish as string:style?.finish};
}
export type ManualDraft={styleSlug:string;finish?:string;items:ManualLine[];requestId:string};
export function readManualDraft(raw:string|null,brand:CabinetBrand):ManualDraft|null{
  if(!raw)return null;
  try{
    const d=JSON.parse(raw);
    const selection=validateManualSelection(brand,d.styleSlug,d.finish);
    if(!Array.isArray(d.items)||d.items.length>MAX_CART_LINES)return null;
    return {...selection,items:d.items.map(validateManualLine),requestId:validRequestId(d.requestId)?d.requestId:''};
  }catch{return null;}
}
export function validateManualEstimate(raw:unknown,brand:CabinetBrand){
  if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new Error('Invalid request');
  const o=raw as Record<string,unknown>;
  if(o.formVersion!==2||o.mode!=='manual')throw new Error('Invalid request mode');
  const selection=validateManualSelection(brand,o.styleSlug,o.finish);
  if(!Array.isArray(o.items)||!o.items.length||o.items.length>MAX_CART_LINES)throw new Error('Add 1 to 60 cabinet items');
  return {...selection,mode:'manual' as const,items:o.items.map(validateManualLine),...validateEstimateContact(o)};
}
export function manualDimensions(item:Pick<ManualLine,'width'|'height'|'depth'>){
  return [item.width!==undefined?'W '+item.width+' in':'',item.height!==undefined?'H '+item.height+' in':'',item.depth!==undefined?'D '+item.depth+' in':''].filter(Boolean).join(' × ')||'Dimensions to be confirmed';
}
export function formatManualEstimate(payload:ReturnType<typeof validateManualEstimate>,brand:CabinetBrand){
  const style=brand.styles.find(s=>s.slug===payload.styleSlug);
  return [
    'New '+brand.name+' estimate request — MEASURED / UNVERIFIED ITEMS',
    'Preferred door style: '+(style?.name||'Help me choose')+(style?.code?' ('+style.code+')':''),
    ...(payload.finish?['Preferred finish: '+payload.finish]:[]),
    'Customer: '+payload.name,'Email: '+payload.email,'Phone: '+payload.phone,'ZIP: '+(payload.zipCode||'Not provided'),
    'Services: '+payload.service,'Timeline: '+(payload.timeline||'Not specified'),
    'Total pieces: '+payload.items.reduce((n,i)=>n+i.quantity,0),'','Requested cabinets:',
    ...payload.items.map((i,n)=>(n+1)+'. '+i.category+' x '+i.quantity+' — '+manualDimensions(i)+(i.requestedCode?' — requested code: '+i.requestedCode:'')),
    '','Additional notes: '+(payload.notes||'None'),
    ...(payload.images?.length?['','Uploaded files:',...payload.images.map((image,i)=>(i+1)+'. '+(image.originalName||'Project file')+': '+image.secureUrl)]:[]),
    '', 'Customer-supplied dimensions and codes. Confirm manufacturer SKU, availability, sizes, finish and pricing before quoting.'
  ].join('\n');
}
