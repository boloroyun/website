import type {CabinetBrand} from './cabinet-brands';

export type CabinetCatalogItem = Readonly<{
  sku:string; category:string; label:string; catalogPage:number;
  dimensions?:string; weightLb?:number|null; notes?:string;
  manufacturerSku?:string; styleSlugs?:string[]; catalogSource?:string;
}>;
export type JkCatalog = {brand:CabinetBrand; items:CabinetCatalogItem[]; source:string; specifications:string[]};
export const JK_CATALOG_COLLECTION='LuxCabinetCatalog';
export const JK_PRICING_COLLECTION='LuxCabinetPrivatePrice';
export const JK_CATALOG_ID='jk';
export const JK_CATALOG_SOURCE='J&K VA Spring 2026 Specbook (PDF page numbers)';

// Explicit field allowlist: never serialize raw database documents to customers.
export function publicJkCatalog(raw:unknown):JkCatalog {
  if(!raw || typeof raw!=='object') throw new Error('Catalog not available');
  const d=raw as JkCatalog;
  const b=d.brand;
  if(!b || b.slug!=='jk'||b.name!=='J&K Cabinetry'||!Array.isArray(b.styles)||!b.styles.length||!Array.isArray(d.items)||!d.items.length)throw new Error('Catalog not available');
  const styles=b.styles.map(s=>{
    if(!/^[a-z0-9-]+$/.test(s.slug)||typeof s.name!=='string'||!/^(?:S8|B[5-8]|E[1-3])$/.test(s.code||'')||!s.image?.startsWith('/images/cabinets/jk/'))throw new Error('Invalid catalog style');
    return {slug:s.slug,name:s.name,code:s.code,collection:typeof s.collection==="string"?s.collection:undefined,image:s.image};
  });
  const items=d.items.map(i=>{
    if(typeof i.sku!=='string'||!i.sku||i.sku.length>80||typeof i.category!=='string'||typeof i.label!=='string'||!Number.isInteger(i.catalogPage)||i.catalogPage<20||i.catalogPage>46)throw new Error('Invalid catalog item');
    return {sku:i.sku,category:i.category,label:i.label,catalogPage:i.catalogPage,
      dimensions:typeof i.dimensions==='string'?i.dimensions:undefined,weightLb:typeof i.weightLb==='number'?i.weightLb:null,notes:typeof i.notes==='string'?i.notes:undefined};
  });
  if(new Set(items.map(i=>i.sku)).size!==items.length||new Set(styles.map(s=>s.slug)).size!==styles.length)throw new Error('Duplicate catalog entries');
  return {brand:{slug:'jk',name:'J&K Cabinetry',styles,collections:['S-Series','B-Series','E-Series']},
    items,source:JK_CATALOG_SOURCE,specifications:Array.isArray(d.specifications)?d.specifications.filter(s=>typeof s==='string'):[]};
}

export type JkPriceInput={sku:string;styleCode:string;listPriceCents?:number;dealerCostCents?:number;contractorPriceCents?:number;retailPriceCents?:number};
export function validateJkPrices(input:unknown,catalog:JkCatalog):JkPriceInput[]{
  if(!Array.isArray(input)||!input.length)throw new Error('Price file must contain a nonempty JSON array');
  const fields=['listPriceCents','dealerCostCents','contractorPriceCents','retailPriceCents'] as const;
  const skus=new Set(catalog.items.map(i=>i.sku));const styles=new Set(catalog.brand.styles.map(s=>s.code));
  const seen=new Set<string>();
  return input.map(row=>{
    if(!row||typeof row!=='object'||Array.isArray(row)||typeof row.sku!=='string'||typeof row.styleCode!=='string'||!skus.has(row.sku)||!styles.has(row.styleCode))throw new Error('Invalid SKU or style code');
    if(Object.keys(row).some(k=>!['sku','styleCode',...fields].includes(k)))throw new Error('Unrecognized price field');
    const key=JSON.stringify([row.styleCode,row.sku]);if(seen.has(key))throw new Error('Duplicate price entry');seen.add(key);
    const result:JkPriceInput={sku:row.sku,styleCode:row.styleCode};
    for(const f of fields)if(row[f]!==undefined){if(!Number.isSafeInteger(row[f])||row[f]<0||row[f]>100000000)throw new Error('Prices must be non-negative integer USD cents');result[f]=row[f];}
    if(fields.every(f=>result[f]===undefined))throw new Error('At least one verified amount is required');
    return result;
  });
}
