// Explicit operator-only import. Dry run performs no network access and logs counts only.
// Actual price data must remain outside the public Git repository.
import {readFileSync} from 'node:fs';
import {MongoClient} from 'mongodb';
import {cabinetBrands} from '../lib/cabinet-brands';
import {JK_CATALOG_COLLECTION,JK_CATALOG_ID,JK_PRICING_COLLECTION,publicJkCatalog,validateJkPrices} from '../lib/jk-catalog';


async function main(){
  const args=process.argv.slice(2);
  const option=(name:string)=>args.includes(name)?args[args.indexOf(name)+1]:undefined;
  const apply=args.includes('--apply');
  const catalogPath=option('--private-catalog');
  if(!catalogPath||catalogPath.startsWith('--'))throw new Error('Supply --private-catalog with the extracted catalog JSON path');
  const items=JSON.parse(readFileSync(catalogPath,'utf8'));
  const pricePath=option('--private-prices');
  if(args.includes('--private-prices')&&(!pricePath||pricePath.startsWith('--')))throw new Error('Supply the path to the private pricing file');
  const brand=cabinetBrands.find(b=>b.slug==='jk')!;
  const catalog=publicJkCatalog({brand,items,specifications:[
    'Cabinet-grade plywood boxes, typically 1/2 to 5/8 inches thick.',
    'Solid wood face frames; S- and B-series doors use reversed solid wood raised panels; E-series uses plywood center panels.',
    'Soft-close adjustable hinges and concealed undermount soft-close drawer glides.',
    '5/8-inch solid wood dovetail drawer boxes; 3/4-inch adjustable plywood shelves.',
    'Confirm availability, finish compatibility and current manufacturer specifications before ordering.'
  ]});
  const prices=pricePath?validateJkPrices(JSON.parse(readFileSync(pricePath,'utf8')),catalog):[];
  console.log('Validated J&K catalog:',catalog.items.length,'catalog entries;',catalog.brand.styles.length,'door finishes;',prices.length,'private price entries.');
  if(!apply){console.log('Dry run only; no database changes.');return;}
  const url=process.env.DATABASE_URL;
  const expected=option('--expect-db');
  if(!url||!expected||expected.startsWith('--'))throw new Error('DATABASE_URL and --expect-db are required for writes');
  const client=new MongoClient(url,{serverSelectionTimeoutMS:5000});
  try{
    const db=client.db();
    if(db.databaseName!==expected)throw new Error('Database does not match explicit target');
    await client.connect();
    // One upsert of the catalog; never remove existing records or touch unrelated collections.
    await db.collection<{_id:string}>(JK_CATALOG_COLLECTION).updateOne({_id:JK_CATALOG_ID},{$set:{...catalog,updatedAt:new Date()}},{upsert:true});
    if(prices.length){
      await db.collection<{_id:string}>(JK_PRICING_COLLECTION).bulkWrite(prices.map(p=>({updateOne:{
        filter:{_id:JSON.stringify(['jk',p.styleCode,p.sku])},
        update:{$set:{brand:'jk',currency:'USD',...p,updatedAt:new Date()}},upsert:true
      }})),{ordered:true});
    }
    console.log('J&K catalog saved. Private price entries upserted:',prices.length);
  }finally{await client.close();}
}
main().catch(()=>{console.error('J&K import failed. Check inputs and database access; no credentials or prices were logged.');process.exitCode=1;});
