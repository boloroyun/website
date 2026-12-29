import { configureLuxDatabase } from './lux-runtime-database';
import 'server-only';
import {MongoClient} from 'mongodb';
import {BRAND_CATALOG_COLLECTION,publicBrandCatalog} from './brand-catalog';
import {cabinetBrands} from './cabinet-brands';
let connection:Promise<MongoClient>|undefined;
async function database(){
  const url=configureLuxDatabase();
  if(!url)throw new Error('Catalog database not configured');
  if(!connection){
    const client=new MongoClient(url,{serverSelectionTimeoutMS:5000});
    connection=client.connect().catch(async error=>{connection=undefined;await client.close();throw error;});
  }
  return (await connection).db();
}
export async function loadBrandCatalog(slug:string){
  if(!cabinetBrands.some(b=>b.slug===slug))return null;
  const db=await database();
  const document=await db.collection<{_id:string}>(BRAND_CATALOG_COLLECTION).findOne({_id:slug},{projection:{_id:0,brand:1,items:1,source:1,specifications:1}});
  return document?publicBrandCatalog(document,slug):null;
}
