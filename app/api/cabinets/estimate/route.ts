import { configureLuxDatabase } from '@/lib/lux-runtime-database';
import {NextRequest,NextResponse} from 'next/server';
import {MongoClient} from 'mongodb';
import {loadBrandCatalog} from '@/lib/brand-catalog-server';
import {neededCatalogs,validateCabinetRequest,CABINET_REQUESTS_COLLECTION} from '@/lib/cabinet-estimate-request';
import {processCabinetRequest,type CabinetRequestRecord} from '@/lib/cabinet-request-workflow';
import {deliverQuoteMail,QUOTE_RECIPIENT} from '@/lib/quote-delivery';
import type {BrandCatalog} from '@/lib/brand-catalog';
import {MAX_CABINET_REQUEST_BYTES} from '@/lib/cabinet-photo-limits';
export const runtime='nodejs';
export const maxDuration=60;
const LIMIT=MAX_CABINET_REQUEST_BYTES,attempts=new Map<string,{count:number;expires:number}>();
const response=(body:object,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'no-store'}});
const fail=(message:string,status:number)=>response({success:false,message},status);
let connection:Promise<MongoClient>|undefined;
async function collection(){
  const url=configureLuxDatabase(),expected=process.env.CABINET_ESTIMATE_DB_NAME;
  if(!url||!expected)throw new Error('Database target not configured');
  if(!connection){const client=new MongoClient(url,{serverSelectionTimeoutMS:5000});if(client.db().databaseName!==expected){await client.close();throw new Error('Wrong database');}connection=client.connect().catch(async err=>{connection=undefined;await client.close();throw err;});}
  return (await connection).db().collection<CabinetRequestRecord>(CABINET_REQUESTS_COLLECTION);
}
function limited(key:string){const now=Date.now();if(attempts.size>10000){attempts.forEach((v,k)=>{if(v.expires<now)attempts.delete(k);});if(attempts.size>10000)return true;}const old=attempts.get(key);if(!old||old.expires<=now){attempts.set(key,{count:1,expires:now+15*60*1000});return false;}return ++old.count>10;}
async function readBounded(request:NextRequest){const reader=request.body?.getReader();if(!reader)throw new Error('Invalid request');const chunks:Uint8Array[]=[];let n=0;try{for(;;){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>LIMIT){await reader.cancel();throw new RangeError('Request too large');}chunks.push(value);}return JSON.parse(Buffer.concat(chunks).toString('utf8'));}finally{reader.releaseLock();}}
export async function POST(request:NextRequest){
  if(process.env.CABINET_ESTIMATES_ENABLED!=='true')return fail('Online cabinet estimates are not enabled yet. Your cart is retained. Contact LUX for help.',503);
  if(!process.env.LUX_ADMIN_ESTIMATE_ORIGIN)return fail('Online estimating is temporarily unavailable. Your cart is retained.',503);
  try{const origin=request.headers.get('origin');if(origin&&new URL(origin).origin!==new URL(request.url).origin)return fail('Invalid origin',403);}catch{return fail('Invalid origin',403);}
  if(!request.headers.get('content-type')?.includes('application/json'))return fail('Expected JSON',415);
  if(Number(request.headers.get('content-length')||0)>LIMIT)return fail('Request too large',413);
  const key=(request.headers.get('x-forwarded-for')||'unknown').split(',')[0]?.trim().slice(0,80)||'unknown';
  if(limited(key))return fail('Too many requests. Please try again later.',429);
  let raw:unknown,brands:string[];
  try{raw=await readBounded(request);brands=neededCatalogs(raw);}catch(e){return fail(e instanceof RangeError?'Request too large':'Invalid request',e instanceof RangeError?413:400);}
  const catalogs=new Map<string,BrandCatalog|null>();
  try{await Promise.all(brands.map(async slug=>catalogs.set(slug,await loadBrandCatalog(slug))));}catch{return fail('Detailed catalog temporarily unavailable. Your cart is retained.',503);}
  let input:ReturnType<typeof validateCabinetRequest>;
  try{input=validateCabinetRequest(raw,slug=>catalogs.get(slug));}
  catch(e){return fail(e instanceof Error?e.message:'Check your cabinet selections',400);}
  if(process.env.VERCEL_ENV==='preview'&&(!/^[^@]+@example\.(test|invalid)$/i.test(input.email)||input.privatePhotos.length))return fail('Private preview: use a synthetic email address ending in @example.test and no project photos.',400);
  if(input.privatePhotos.length&&process.env.CABINET_PRIVATE_PHOTOS_ENABLED!=='true')return fail('Private photo storage is not yet enabled. Remove the photos to send the request without them, or contact LUX. Your cart is retained.',503);
  try{
    const db=await collection();
    const result=await processCabinetRequest(input,{
      ownerEmail:QUOTE_RECIPIENT,adminOrigin:process.env.LUX_ADMIN_ESTIMATE_ORIGIN,
      insert:async record=>{try{await db.insertOne(record);return {created:true,record};}catch(e){if((e as {code?:number})?.code!==11000)throw e;const prior=await db.findOne({_id:record._id});if(!prior)throw e;return {created:false,record:prior};}},
      updateMail:async(id,status)=>{await db.updateOne({_id:id},{$set:status});},
      send:deliverQuoteMail
    });
    if(!result.success)return fail('This request reference was already used with different details. Your cart is retained. Contact LUX or start a new request.',409);
    return response(result);
  }catch{return fail('Your request could not be saved or confirmed. Your cart is retained. Please retry or contact LUX.',503);}
}
