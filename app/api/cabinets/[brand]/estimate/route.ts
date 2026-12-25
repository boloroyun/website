import {NextRequest,NextResponse} from 'next/server';
import {createHash} from 'node:crypto';
import {getPrismaClient} from '@/lib/mongodb';
import {cabinetBrands} from '@/lib/cabinet-brands';
import {formatEstimate,validateEstimate} from '@/lib/21st-century-estimate';
import {formatManualEstimate,validateManualEstimate} from '@/lib/manual-cabinet-estimate';
import {loadBrandCatalog} from '@/lib/brand-catalog-server';
import {deliverQuoteMail,QUOTE_RECIPIENT} from '@/lib/quote-delivery';

export const runtime='nodejs';
export const maxDuration=60;
const MAX_BODY_BYTES=60000;
const attempts=new Map<string,{count:number;expires:number}>();
function limited(key:string){
  const now=Date.now();
  if(attempts.size>10000){
    attempts.forEach((v,k)=>{if(v.expires<now)attempts.delete(k);});
    if(attempts.size>10000)return true;
  }
  const old=attempts.get(key);
  if(!old||old.expires<=now){attempts.set(key,{count:1,expires:now+15*60*1000});return false;}
  return ++old.count>10;
}
const fail=(message:string,status:number)=>NextResponse.json({success:false,message},{status});
export async function POST(request:NextRequest,{ params: pending }:{params: Promise<{brand:string}>}){
  const params = await pending;

  const brand=cabinetBrands.find(b=>b.slug===params.brand);
  if(!brand)return fail('Unknown cabinet brand',404);
  const origin=request.headers.get('origin');
  try{if(origin&&new URL(origin).origin!==new URL(request.url).origin)return fail('Invalid origin',403);}
  catch{return fail('Invalid origin',403);}
  const key=(request.headers.get('x-forwarded-for')||'unknown').split(',')[0]?.trim().slice(0,80)||'unknown';
  if(limited(key))return fail('Too many requests. Please contact LUX directly.',429);
  if(!request.headers.get('content-type')?.includes('application/json'))return fail('Expected JSON',415);
  if(Number(request.headers.get('content-length')||0)>MAX_BODY_BYTES)return fail('Request is too large',413);
  let raw:Record<string,unknown>;
  try{
    const body=await request.text();
    if(Buffer.byteLength(body)>MAX_BODY_BYTES)return fail('Request is too large',413);
    raw=JSON.parse(body);
    if(!raw||typeof raw!=='object'||Array.isArray(raw)||raw.formVersion!==2||!['catalog','manual'].includes(raw.mode as string))throw new Error('Invalid request');
  }catch{return fail('Invalid request',400);}
  let payload:ReturnType<typeof validateEstimate>|ReturnType<typeof validateManualEstimate>;
  let details:string,sku:string|null=null,styleName:string;
  try{
    if(raw.mode==='manual'){
      const validated=validateManualEstimate(raw,brand);
      payload=validated;
      details=formatManualEstimate(validated,brand);
      styleName=brand.styles.find(s=>s.slug===validated.styleSlug)?.name||'Help me choose';
    }else{
      let catalog:Awaited<ReturnType<typeof loadBrandCatalog>>;
      try{catalog=await loadBrandCatalog(brand.slug);}catch{return fail('Cabinet catalog temporarily unavailable; your cart is retained.',503);}
      if(!catalog)return fail('Detailed catalog unavailable; use measured estimate or retry.',503);
      const validated=validateEstimate(raw,catalog.brand,catalog.items);
      payload=validated;
      details=formatEstimate(validated,catalog.brand,catalog.items);
      styleName=catalog.brand.styles.find(s=>s.slug===validated.styleSlug)?.name||'Cabinets';
      if(validated.items.length===1){const item=catalog.items.find(i=>i.sku===validated.items[0].sku);sku=item?.manufacturerSku??validated.items[0].sku;}
    }
  }catch(error){return fail(error instanceof Error?error.message:'Check the cabinet selection and contact details',400);}
  const styleDescription=styleName+(payload.finish?' — '+payload.finish:'');
  const id=createHash('sha256').update('lux-brand-estimate-v1\0'+brand.slug+'\0'+raw.mode+'\0'+JSON.stringify(payload)).digest('hex').slice(0,24);
  let savedId:string;
  try{
    const prisma=getPrismaClient();
    const existing=await prisma.quoteRequest.findUnique({where:{id},select:{id:true}});
    if(existing)return NextResponse.json({success:true,saved:true,quoteId:existing.id,alreadySaved:true,notification:'unknown',confirmation:'unknown'});
    try{
      const record=await prisma.quoteRequest.create({data:{id,customerName:payload.name,email:payload.email,phone:payload.phone||null,zip:payload.zipCode||null,productName:brand.name+' — '+styleDescription,sku,notes:details,status:'NEW',...(payload.images?.length?{images:{create:payload.images}}:{})},select:{id:true}});
      savedId=record.id;
    }catch(err){
      const duplicate=await prisma.quoteRequest.findUnique({where:{id},select:{id:true}});
      if(duplicate)return NextResponse.json({success:true,saved:true,quoteId:duplicate.id,alreadySaved:true,notification:'unknown',confirmation:'unknown'});
      throw err;
    }
  }catch{
    return fail('Your estimate could not be saved. Your cart is retained. Please try again or contact info@luxcabistones.com.',503);
  }
  const message='Quote reference: '+savedId+'\n\n'+details;
  let notification=false,confirmation=false;
  try{notification=!!await deliverQuoteMail({to:QUOTE_RECIPIENT,replyTo:payload.email,subject:'New '+brand.name+' Estimate Request — '+styleName,text:message});}catch{}
  try{confirmation=!!await deliverQuoteMail({to:payload.email,replyTo:QUOTE_RECIPIENT,subject:'LUX Cabinet Estimate Request Received',text:'Thank you for contacting LUX Cabinets & Stones. We will confirm the cabinet list, pricing and availability.\n\n'+message});}catch{}
  return NextResponse.json({success:true,saved:true,quoteId:savedId,notification:notification?'accepted':'failed',confirmation:confirmation?'accepted':'failed',message:'Your cabinet estimate request has been saved.'});
}
