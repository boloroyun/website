import {cabinetBrands,type CabinetBrand,type CabinetStyle} from './cabinet-brands';
import {publicJkCatalog,type JkCatalog} from './jk-catalog';

export type BrandCatalog=JkCatalog;
export const BRAND_CATALOG_COLLECTION='LuxCabinetCatalog';
export const BRAND_PRICE_COLLECTION='LuxCabinetPrivatePrice';

function text(value:unknown,max:number,required=false):string|undefined{
  if(value==null&&!required)return undefined;
  if(typeof value!=='string'||value.length>max||(required&&!value.trim())||/[\u0000-\u001f\u007f]/.test(value))throw new Error('Invalid catalog field');
  return value.trim()||undefined;
}
function optionalTextList(value:unknown,max:number):string[]|undefined{
  if(value==null)return undefined;
  if(!Array.isArray(value)||value.length>300)throw new Error('Invalid catalog list');
  const result=value.map(v=>text(v,max,true)!);
  if(new Set(result).size!==result.length)throw new Error('Duplicate catalog value');
  return result;
}
export function publicBrandCatalog(raw:unknown,slug:string):BrandCatalog{
  const registered=cabinetBrands.find(b=>b.slug===slug);
  if(!registered||!raw||typeof raw!=='object')throw new Error('Unknown or missing catalog');
  if(slug==='jk')return publicJkCatalog(raw);
  const data=raw as BrandCatalog;
  if(data.brand?.slug!==slug||data.brand?.name!==registered.name||!Array.isArray(data.brand.styles)||!data.brand.styles.length||data.brand.styles.length>300||!Array.isArray(data.items)||!data.items.length||data.items.length>10000)throw new Error('Invalid catalog');
  const styles:CabinetStyle[]=data.brand.styles.map(s=>{
    const styleSlug=text(s.slug,60,true)!;
    if(!/^[a-z0-9-]+$/.test(styleSlug))throw new Error('Invalid style');
    const image=text(s.image,300);
    if(image&&(!image.startsWith('/images/cabinets/'+slug+'/')||!/^\/images\/cabinets\/[a-z0-9-]+\/[a-zA-Z0-9_./-]+\.(webp|png|jpg|jpeg)$/i.test(image)||image.includes('..')))throw new Error('Invalid style photo');
    const finish=text(s.finish,120),finishes=optionalTextList(s.finishes,120);
    if(finish&&finishes?.length)throw new Error('Ambiguous finish');
    return {slug:styleSlug,name:text(s.name,120,true)!,code:text(s.code,60),collection:text(s.collection,120),finish,finishes,image};
  });
  const knownStyles=new Set(styles.map(s=>s.slug));
  const items=data.items.map(i=>{
    if(!Number.isInteger(i.catalogPage)||i.catalogPage<1||i.catalogPage>10000)throw new Error('Invalid catalog page');
    if(i.weightLb!=null&&(typeof i.weightLb!=='number'||!Number.isFinite(i.weightLb)||i.weightLb<0||i.weightLb>100000))throw new Error('Invalid cabinet weight');
    const styleSlugs=optionalTextList(i.styleSlugs,60);
    if(styleSlugs&&(!styleSlugs.length||styleSlugs.some(s=>!knownStyles.has(s))))throw new Error('Invalid item style compatibility');
    return {sku:text(i.sku,80,true)!,manufacturerSku:text(i.manufacturerSku,80),styleSlugs,catalogSource:text(i.catalogSource,250),label:text(i.label,200,true)!,category:text(i.category,100,true)!,catalogPage:i.catalogPage,dimensions:text(i.dimensions,160),weightLb:i.weightLb??null,notes:text(i.notes,500)};
  });
  if(new Set(styles.map(s=>s.slug)).size!==styles.length||new Set(items.map(i=>i.sku)).size!==items.length)throw new Error('Duplicate styles or item codes');
  const brand:CabinetBrand={slug,name:registered.name,styles,collections:optionalTextList(data.brand.collections,120)};
  return {brand,items,source:text(data.source,250,true)!,specifications:optionalTextList(data.specifications,500)??[]};
}

export type BrandPriceRow={sku:string;styleSlug:string;finish?:string;listPriceCents?:number;dealerCostCents?:number;contractorPriceCents?:number;retailPriceCents?:number};
export function validateBrandPrices(raw:unknown,catalog:BrandCatalog):BrandPriceRow[]{
  if(!Array.isArray(raw)||!raw.length)throw new Error('Price sheet must have at least one row');
  const fields=['listPriceCents','dealerCostCents','contractorPriceCents','retailPriceCents'] as const;
  const codes=new Map(catalog.items.map(i=>[i.sku,i]));
  const seen=new Set<string>();
  return raw.map(row=>{
    if(!row||typeof row!=='object'||Array.isArray(row)||Object.keys(row).some(k=>!['sku','styleSlug','finish',...fields].includes(k))||!codes.has(row.sku))throw new Error('Invalid private price row');
    const style=catalog.brand.styles.find(s=>s.slug===row.styleSlug);
    if(!style||!itemAvailableForStyle(codes.get(row.sku)!,style.slug))throw new Error('Invalid price style');
    const finish=style.finishes?.length?row.finish:style.finish;
    if(style.finishes?.length&&!style.finishes.includes(row.finish)||!style.finishes?.length&&row.finish!==undefined&&row.finish!==style.finish)throw new Error('Invalid price finish');
    const key=JSON.stringify([style.slug,finish||'',row.sku]);
    if(seen.has(key))throw new Error('Duplicate price row');
    seen.add(key);
    const result:BrandPriceRow={sku:row.sku,styleSlug:style.slug,...(finish?{finish}:{})};
    for(const f of fields)if(row[f]!==undefined){
      if(!Number.isSafeInteger(row[f])||row[f]<0||row[f]>100000000)throw new Error('Amounts must be integer USD cents');
      result[f]=row[f];
    }
    if(!fields.some(f=>result[f]!==undefined))throw new Error('Price row has no verified amount');
    return result;
  });
}

export function itemAvailableForStyle(item:{styleSlugs?:readonly string[]},styleSlug:string){return !item.styleSlugs||item.styleSlugs.includes(styleSlug);}
export type ReferencePriceRow={sku:string;priceGroup:string;listPriceCents:number;source:string;catalogPage:number};
// Printed catalog-group prices are reference values, not confirmed dealer costs or style-specific selling prices.
export function validateReferencePrices(raw:unknown,catalog:BrandCatalog):ReferencePriceRow[]{
  if(!Array.isArray(raw)||!raw.length)throw new Error('Reference price file is empty');
  const items=new Map(catalog.items.map(i=>[i.sku,i]));
  const seen=new Set<string>();
  return raw.map(row=>{
    if(!row||typeof row!=='object'||Array.isArray(row)||Object.keys(row).some(k=>!['sku','priceGroup','listPriceCents','source','catalogPage'].includes(k)))throw new Error('Invalid reference price row');
    const item=items.get(row.sku);
    const group=text(row.priceGroup,120,true)!;
    if(!item||!catalog.brand.styles.some(s=>s.collection===group&&itemAvailableForStyle(item,s.slug)))throw new Error('Invalid catalog price group');
    if(!Number.isSafeInteger(row.listPriceCents)||row.listPriceCents<0||row.listPriceCents>100000000)throw new Error('Invalid reference amount');
    const source=text(row.source,250,true)!;
    if(source!==(item.catalogSource??catalog.source)||row.catalogPage!==item.catalogPage)throw new Error('Reference price source mismatch');
    const key=JSON.stringify([row.sku,group]);
    if(seen.has(key))throw new Error('Duplicate reference price row');
    seen.add(key);
    return {sku:item.sku,priceGroup:group,listPriceCents:row.listPriceCents,source,catalogPage:item.catalogPage};
  });
}
