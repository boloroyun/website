import {NextRequest,NextResponse} from 'next/server';
import nodemailer from 'nodemailer';
import {Resend} from 'resend';
import {formatEstimate,validateEstimate} from '@/lib/21st-century-estimate';

export const runtime='nodejs';
const MAX_BODY_BYTES=18000;
const MAX_PER_WINDOW=5, WINDOW_MS=15*60*1000;
const attempts=new Map<string,{count:number;expires:number}>();
function rateLimit(key:string) {
  const now=Date.now();
  if(attempts.size>10000) attempts.forEach((entry,ip)=>{if(entry.expires<now)attempts.delete(ip);});
  const current=attempts.get(key);
  if(!current||current.expires<=now){attempts.set(key,{count:1,expires:now+WINDOW_MS});return false;}
  current.count+=1;
  return current.count>MAX_PER_WINDOW;
}
function mailConfig(){
  if(process.env.EMAIL_HOST&&process.env.EMAIL_PORT&&process.env.EMAIL_USER&&process.env.EMAIL_PASSWORD&&process.env.EMAIL_FROM){
    const port=Number(process.env.EMAIL_PORT);
    if(!Number.isInteger(port)||port<1||port>65535)return null;
    return {host:process.env.EMAIL_HOST,port,secure:process.env.EMAIL_SECURE==='true'||port===465,user:process.env.EMAIL_USER,pass:process.env.EMAIL_PASSWORD,from:process.env.EMAIL_FROM};
  }
  if(process.env.SMTP_HOST&&process.env.SMTP_PORT&&process.env.SMTP_USER&&process.env.SMTP_PASS&&(process.env.SMTP_FROM||process.env.EMAIL_FROM)){
    const port=Number(process.env.SMTP_PORT);
    if(!Number.isInteger(port)||port<1||port>65535)return null;
    return {host:process.env.SMTP_HOST,port,secure:port===465,user:process.env.SMTP_USER,pass:process.env.SMTP_PASS,from:process.env.SMTP_FROM||process.env.EMAIL_FROM!};
  }
  return null;
}

type DeliveryResult = 'smtp' | 'resend';
function safeMailError(error:unknown): {code:string; status:number|null} {
  const e=(error&&typeof error==='object'?error:{}) as {code?:unknown;name?:unknown;statusCode?:unknown;responseCode?:unknown};
  const code=typeof e.code==='string'?e.code:typeof e.name==='string'?e.name:'UNKNOWN';
  const status=typeof e.statusCode==='number'?e.statusCode:typeof e.responseCode==='number'?e.responseCode:null;
  return {code:code.replace(/[^A-Za-z0-9_-]/g,'').slice(0,40),status};
}
async function deliverCenturyEstimate(payload:ReturnType<typeof validateEstimate>):Promise<DeliveryResult> {
  const subject='New 21st Century Cabinetry Estimate Request';
  const message=formatEstimate(payload);
  const recipient='info@luxcabistones.com';
  const config=mailConfig();
  if(config){
    const transport=nodemailer.createTransport({
      host:config.host,port:config.port,secure:config.secure,
      auth:{user:config.user,pass:config.pass},
      connectionTimeout:8000,greetingTimeout:8000,socketTimeout:10000,
    });
    try{
      const sent=await transport.sendMail({from:config.from,to:recipient,replyTo:payload.email,subject,text:message});
      if(!sent.accepted?.includes(recipient)||sent.rejected?.includes(recipient))throw Object.assign(new Error('Recipient not accepted'),{code:'RECIPIENT_NOT_ACCEPTED'});
      console.info('Century estimate notification accepted by SMTP');
      return 'smtp';
    }catch(error){
      console.warn('Century estimate SMTP attempt failed',safeMailError(error));
    }finally{
      transport.close();
    }
  }else{
    console.warn('Century estimate SMTP configuration unavailable; trying email API');
  }

  if(process.env.RESEND_API_KEY){
    try{
      const resend=new Resend(process.env.RESEND_API_KEY);
      const response=await resend.emails.send({
        from:process.env.RESEND_FROM||process.env.SMTP_FROM||process.env.EMAIL_FROM||'LUX Cabinets & Stones <info@luxcabistones.com>',
        to:[recipient],replyTo:payload.email,subject,text:message
      });
      if(response.error||!response.data?.id) {
        console.error('Century estimate Resend rejected the message',safeMailError(response.error));
        throw Object.assign(new Error('Email API did not accept request'),{code:'RESEND_REJECTED'});
      }
      console.info('Century estimate notification accepted by Resend');
      return 'resend';
    }catch(error){
      console.error('Century estimate Resend attempt failed',safeMailError(error));
    }
  }else{
    console.error('Century estimate Resend configuration unavailable');
  }
  throw Object.assign(new Error('No provider accepted the notification'),{code:'EMAIL_DELIVERY_FAILED'});
}

export async function POST(request:NextRequest) {
  const origin=request.headers.get('origin');
  if(origin) {
    try {
      const requestedOrigin=new URL(origin).origin;
      if(requestedOrigin!==new URL(request.url).origin) {
        return NextResponse.json({success:false,message:'Invalid origin'}, {status:403});
      }
    } catch {
      return NextResponse.json({success:false,message:'Invalid origin'}, {status:403});
    }
  }
  const key=(request.headers.get('x-forwarded-for')||'unknown').split(',')[0]?.trim().slice(0,80)||'unknown';
  if(rateLimit(key)) return NextResponse.json({success:false,message:'Too many requests. Please contact LUX directly.'},{status:429});
  try {
    const contentType=request.headers.get('content-type')||'';
    if(!contentType.includes('application/json')) return NextResponse.json({success:false,message:'Expected JSON'},{status:415});
    if(Number(request.headers.get('content-length')||0)>MAX_BODY_BYTES) return NextResponse.json({success:false,message:'Request is too large'},{status:413});
    const raw=await request.text();
    if(raw.length>MAX_BODY_BYTES) return NextResponse.json({success:false,message:'Request is too large'},{status:413});
    let payload;
    try{payload=validateEstimate(JSON.parse(raw));}
    catch{return NextResponse.json({success:false,message:'Check your door style, cabinet quantities and contact details.'},{status:400});}
    await deliverCenturyEstimate(payload);
    return NextResponse.json({success:true,message:'Your estimate request was sent to LUX.'});
  } catch {
    console.error('Century estimate notification failed');
    return NextResponse.json({success:false,message:'Your request could not be emailed. Please contact LUX directly.'},{status:502});
  }
}
