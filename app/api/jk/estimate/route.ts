import {NextRequest,NextResponse} from 'next/server';
import {createHash} from 'node:crypto';
import {getPrismaClient} from '@/lib/mongodb';
import {formatEstimate,validateEstimate,type EstimatePayload} from '@/lib/21st-century-estimate';
import {loadJkCatalog} from '@/lib/jk-catalog-server';
import {deliverQuoteMail,QUOTE_RECIPIENT} from '@/lib/quote-delivery';

export const runtime='nodejs';
export const maxDuration=60;
const MAX_BODY_BYTES=40000;
const MAX_PER_WINDOW=10, WINDOW_MS=15*60*1000;
const attempts=new Map<string,{count:number;expires:number}>();
function rateLimit(key:string) {
  const now=Date.now();
  if(attempts.size>10000) attempts.forEach((entry,ip)=>{if(entry.expires<now)attempts.delete(ip);});
  const current=attempts.get(key);
  if(!current||current.expires<=now){attempts.set(key,{count:1,expires:now+WINDOW_MS});return false;}
  current.count+=1;
  return current.count>MAX_PER_WINDOW;
}
async function saveEstimate(payload:EstimatePayload,productName:string,details:string){
  const prisma=getPrismaClient();
  // A stable retry identifier is scoped to the validated request contents. The
  // random client UUID has no relationship to the private quote access token.
  const id=payload.requestId?createHash('sha256').update('lux-jk-estimate-v1\0'+JSON.stringify(payload)).digest('hex').slice(0,24):undefined;
  if(id){
    const existing=await prisma.quoteRequest.findUnique({where:{id},select:{id:true}});
    if(existing) return {id:existing.id,alreadySaved:true};
  }
  try{
    const record=await prisma.quoteRequest.create({data:{
      ...(id?{id}:{}),
      customerName:payload.name,email:payload.email,phone:payload.phone||null,
      zip:payload.zipCode||null,productName,
      sku:payload.items.length===1?payload.items[0].sku:null,
      notes:details,status:'NEW',
      ...(payload.images?.length?{images:{create:payload.images}}:{}),
    },select:{id:true}});
    return {id:record.id,alreadySaved:false};
  }catch(error){
    if(id){
      try{
        const existing=await prisma.quoteRequest.findUnique({where:{id},select:{id:true}});
        if(existing) return {id:existing.id,alreadySaved:true};
      }catch{}
    }
    throw error;
  }
}
export async function POST(request:NextRequest) {
  const origin=request.headers.get('origin');
  if(origin) {
    try {
      const requestedOrigin=new URL(origin).origin;
      if(requestedOrigin!==new URL(request.url).origin) return NextResponse.json({success:false,message:'Invalid origin'}, {status:403});
    } catch{return NextResponse.json({success:false,message:'Invalid origin'}, {status:403});}
  }
  const key=(request.headers.get('x-forwarded-for')||'unknown').split(',')[0]?.trim().slice(0,80)||'unknown';
  if(rateLimit(key)) return NextResponse.json({success:false,message:'Too many requests. Please contact LUX directly.'},{status:429});
  let catalog:Awaited<ReturnType<typeof loadJkCatalog>>;
  let parsed:unknown;
  let payload:EstimatePayload;
  try{
    if(!request.headers.get('content-type')?.includes('application/json')) return NextResponse.json({success:false,message:'Expected JSON'},{status:415});
    if(Number(request.headers.get('content-length')||0)>MAX_BODY_BYTES) return NextResponse.json({success:false,message:'Request is too large'},{status:413});
    const raw=await request.text();
    if(Buffer.byteLength(raw)>MAX_BODY_BYTES) return NextResponse.json({success:false,message:'Request is too large'},{status:413});
    parsed=JSON.parse(raw);
    if(!parsed||typeof parsed!=="object"||!("formVersion" in parsed)||parsed.formVersion!==2)throw new Error("Invalid form version");
  }catch(error){
    return NextResponse.json({success:false,message:error instanceof SyntaxError?'Invalid request':error instanceof Error?error.message:'Check your cabinet list and contact details.'},{status:400});
  }
  try{catalog=await loadJkCatalog();}catch{return NextResponse.json({success:false,message:"J&K catalog temporarily unavailable. Your cart is retained."},{status:503});}
  try{payload=validateEstimate(parsed,catalog.brand,catalog.items);}catch(error){
    return NextResponse.json({success:false,message:error instanceof Error?error.message:'Check your cabinet list and contact details.'},{status:400});
  }
  const style=catalog.brand.styles.find(option=>option.slug===payload.styleSlug);
  const productName='J&K Cabinetry — '+(style?.name||payload.styleSlug)+(style?.code?' ('+style.code+')':'');
  const details=formatEstimate(payload,catalog.brand,catalog.items);
  let quoteId:string|undefined;
  try{
    const saved=await saveEstimate(payload,productName,details);
    quoteId=saved.id;
    console.info('Cabinet estimate saved to database');
    if(saved.alreadySaved) return NextResponse.json({success:true,saved:true,quoteId,notification:'unknown',confirmation:'unknown',alreadySaved:true,message:'This estimate was already saved. No duplicate request was created.'});
  }catch{
    console.error('Cabinet estimate database storage failed');
  }
  if(!quoteId)return NextResponse.json({success:false,message:'We could not save your request. Your cart is retained. Please try again or contact info@luxcabistones.com.'},{status:503});
  const message=(quoteId?'Quote reference: '+quoteId+'\n\n':'')+details;
  let businessDelivery=null;
  try{businessDelivery=await deliverQuoteMail({to:QUOTE_RECIPIENT,replyTo:payload.email,subject:'New J&K Cabinetry Estimate Request — '+(style?.name||'Cabinets'),text:message});}catch{}
  if(!businessDelivery) console.error('Cabinet estimate business notification failed',{saved:!!quoteId});
  else console.info('Cabinet estimate business notification accepted',{provider:businessDelivery});
  let customerDelivery=null;
  try{customerDelivery=await deliverQuoteMail({to:payload.email,replyTo:QUOTE_RECIPIENT,subject:'LUX Cabinet Estimate Request Received',text:'Thank you for contacting LUX Cabinets & Stones. We have received your estimate request and will confirm pricing and availability.\n\n'+message});}catch{}
  if(!customerDelivery)console.warn('Cabinet estimate customer confirmation failed');
  return NextResponse.json({success:true,saved:!!quoteId,quoteId:quoteId||null,notification:businessDelivery?'accepted':'failed',confirmation:customerDelivery?'accepted':'failed',message:quoteId?'Your cabinet estimate request has been saved.':'Your cabinet estimate request was accepted by our email service.'});
}
