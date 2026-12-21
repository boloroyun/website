// Operator-only import; keep catalog files and actual prices outside Git.
// Dry run is default. A live write requires an explicit approved database name.
import {readFileSync} from 'node:fs';
import {MongoClient} from 'mongodb';
import {BRAND_CATALOG_COLLECTION,BRAND_PRICE_COLLECTION,publicBrandCatalog,validateBrandPrices,validateReferencePrices} from '../lib/brand-catalog';

async function main(){
  const args=process.argv.slice(2);
  const option=(name:string)=>args.includes(name)?args[args.indexOf(name)+1]:undefined;
  const brand=option('--brand'),catalogPath=option('--private-catalog'),pricePath=option('--private-prices'),referencePath=option('--private-reference-prices');
  if(!brand||!catalogPath||catalogPath.startsWith('--')||brand==='jk'||(args.includes('--private-prices')&&(!pricePath||pricePath.startsWith('--'))))throw new Error('Supply brand and private catalog path. Use dedicated J&K import for jk.');
  const catalog=publicBrandCatalog(JSON.parse(readFileSync(catalogPath,'utf8')),brand);
  const prices=pricePath?validateBrandPrices(JSON.parse(readFileSync(pricePath,'utf8')),catalog):[];
  if(args.includes('--private-reference-prices')&&(!referencePath||referencePath.startsWith('--')))throw new Error('Reference price file required');
  const referencePrices=referencePath?validateReferencePrices(JSON.parse(readFileSync(referencePath,'utf8')),catalog):[];
  console.log('Validated brand:',brand,'styles:',catalog.brand.styles.length,'catalog codes:',catalog.items.length,'private price rows:',prices.length,'catalog reference price rows:',referencePrices.length);
  if(!args.includes('--apply')){console.log('Dry run only. No database connection.');return;}
  const url=process.env.DATABASE_URL,expected=option('--expect-db');
  if(!url||!expected||expected.startsWith('--'))throw new Error('Explicit database target is required');
  const client=new MongoClient(url,{serverSelectionTimeoutMS:5000});
  try{
    const db=client.db();
    if(db.databaseName!==expected)throw new Error('Database name mismatch');
    await client.connect();
    await db.collection<{_id:string}>(BRAND_CATALOG_COLLECTION).updateOne({_id:brand},{$set:{...catalog,updatedAt:new Date()}},{upsert:true});
    if(prices.length)await db.collection<{_id:string}>(BRAND_PRICE_COLLECTION).bulkWrite(prices.map(p=>({updateOne:{
      filter:{_id:JSON.stringify([brand,p.styleSlug,p.finish||'',p.sku])},
      update:{$set:{brand,currency:'USD',...p,updatedAt:new Date()}},upsert:true
    }})),{ordered:true});
    if(referencePrices.length)await db.collection<{_id:string}>(BRAND_PRICE_COLLECTION).bulkWrite(referencePrices.map(p=>({updateOne:{
      filter:{_id:JSON.stringify([brand,'catalogReference',p.priceGroup,p.sku])},
      update:{$set:{brand,currency:'USD',scope:'catalogReference',...p,updatedAt:new Date()}},upsert:true
    }})),{ordered:true});
    console.log('Catalog saved; private price rows:',prices.length,'catalog reference prices:',referencePrices.length);
  }finally{await client.close();}
}
main().catch(()=>{console.error('Import failed. Verify private inputs and database target. Prices and credentials were not logged.');process.exitCode=1;});
