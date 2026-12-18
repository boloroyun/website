import {NextRequest,NextResponse} from 'next/server';
import nodemailer from 'nodemailer';
import {formatEstimate,validateEstimate} from '@/lib/21st-century-estimate';

export const runtime='nodejs';
const MAX_BODY_BYTES=18000;
const MAX_PER_WINDOW=5, WINDOW_MS=15*60*1000;
const attempts=new Map<string,{count:number;expires:number}>();
function rateLimit(key:string) {
  const now=Date.now();
  if(attempts.size>10000) for(const [ip,entry] of attempts) if(entry.expires<now) attempts.delete(ip);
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
    const config=mailConfig();
    if(!config){
      console.error('Century estimate notification unavailable: SMTP is not configured');
      return NextResponse.json({success:false,message:'Online estimate requests are temporarily unavailable. Please contact LUX by email.'},{status:503});
    }
    const transporter=nodemailer.createTransport({
      host:config.host,port:config.port,secure:config.secure,
      auth:{user:config.user,pass:config.pass},
      connectionTimeout:10000,greetingTimeout:10000,socketTimeout:15000
    });
    try {
      const result=await transporter.sendMail({
        from:config.from,
        to:'info@luxcabistones.com',
        replyTo:payload.email,
        subject:'New 21st Century Cabinetry Estimate Request',
        text:formatEstimate(payload)
      });
      if(result.rejected?.length || !result.accepted?.length)throw new Error('Recipient was not accepted by SMTP');
    } finally {
      transporter.close();
    }
    return NextResponse.json({success:true,message:'Your estimate request was sent to LUX.'});
  } catch {
    console.error('Century estimate notification failed');
    return NextResponse.json({success:false,message:'Your request could not be emailed. Please contact LUX directly.'},{status:502});
  }
}
