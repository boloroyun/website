import { configureLuxDatabase } from './lux-runtime-database';
import 'server-only';
import {MongoClient} from 'mongodb';
import {JK_CATALOG_COLLECTION,JK_CATALOG_ID,publicJkCatalog} from './jk-catalog';

// Read the same configured MongoDB database as Prisma. Never access the private pricing collection here.
let connection:Promise<MongoClient>|undefined;
async function getDatabase(){
  const url=configureLuxDatabase();
  if(!url)throw new Error('Catalog database not configured');
  if(!connection){
    const client=new MongoClient(url,{serverSelectionTimeoutMS:5000});
    connection=client.connect().catch(async e=>{connection=undefined;await client.close();throw e;});
  }
  return (await connection).db();
}
export async function loadJkCatalog(){
  const db=await getDatabase();
  const raw=await db.collection<{_id:string}>(JK_CATALOG_COLLECTION).findOne({_id:JK_CATALOG_ID},{projection:{_id:0,brand:1,items:1,specifications:1}});
  return publicJkCatalog(raw);
}
