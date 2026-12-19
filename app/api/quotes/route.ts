import { NextRequest, NextResponse } from 'next/server';
import { getPrismaClient } from '@/lib/mongodb';
import { validateQuote, formatQuote, type QuoteInput } from '@/lib/quote-request';
import { deliverQuoteMail, QUOTE_RECIPIENT } from '@/lib/quote-delivery';

export const runtime = 'nodejs';
export const maxDuration = 60;
const MAX_BODY = 40000;
const WINDOW = 15 * 60 * 1000;
const attempts = new Map<string, {count:number;expires:number}>();
function limited(key:string) {
  const now = Date.now();
  if (attempts.size > 5000) for (const [ip,value] of attempts) if (value.expires <= now) attempts.delete(ip);
  const current = attempts.get(key);
  if (!current || current.expires <= now) { attempts.set(key,{count:1,expires:now+WINDOW}); return false; }
  return ++current.count > 10;
}

async function saveQuote(input: QuoteInput) {
  const prisma = getPrismaClient();
  // Persist directly in the existing quote collection, with uploaded file records.
  // Do not rely on an HTTP call back into our own website or write a second copy.
  return prisma.quoteRequest.create({
    data: {
      customerName: input.name, email: input.email, phone: input.phone || null,
      zip: input.zipCode || null, productName: input.productName || null,
      productId: /^[0-9a-f]{24}$/i.test(input.productId) ? input.productId : null,
      sku: input.sku || null, material: input.material || null,
      dimensions: input.dimensions || null, notes: input.notes || null, status:'NEW',
      ...(input.images.length ? {images: {create: input.images}} : {}),
    },
    select: {id:true},
  });
}

export async function POST(request: NextRequest) {
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim().slice(0,80);
  if (limited(ip)) return NextResponse.json({success:false,message:'Too many requests. Please contact us directly.'},{status:429});
  let payload: QuoteInput;
  try {
    if (!request.headers.get('content-type')?.includes('application/json')) return NextResponse.json({success:false,message:'Expected JSON.'},{status:415});
    if (Number(request.headers.get('content-length') || 0) > MAX_BODY) return NextResponse.json({success:false,message:'Request is too large.'},{status:413});
    const body = await request.text();
    if (body.length > MAX_BODY) return NextResponse.json({success:false,message:'Request is too large.'},{status:413});
    payload = validateQuote(JSON.parse(body));
  } catch (error) {
    const message = error instanceof SyntaxError ? 'Invalid request.' : error instanceof Error ? error.message : 'Check the quote details.';
    return NextResponse.json({success:false,message},{status:400});
  }
  let quoteId: string | undefined;
  try {
    quoteId = (await saveQuote(payload)).id;
    console.info('Quote saved to database');
  } catch {
    console.error('Quote database storage failed');
  }

  const details = formatQuote(payload, quoteId);
  const product = (payload.productName || 'General request').replace(/[\r\n]/g,' ').slice(0,150);
  const businessDelivery = await deliverQuoteMail({
    to: QUOTE_RECIPIENT, replyTo: payload.email,
    subject: 'New Quote Request: ' + product,
    text: 'A new quote request was submitted on luxcabistones.com.\n\n' + details,
  });
  if (!businessDelivery) console.error('Quote business notification failed', {saved:!!quoteId});
  else console.info('Quote business notification accepted', {provider:businessDelivery});

  if (!quoteId && !businessDelivery) {
    return NextResponse.json({success:false,message:'We could not save or email your request. Your details are still in the form. Please try again or email info@luxcabistones.com.'},{status:503});
  }
  const customerDelivery = await deliverQuoteMail({
    to:payload.email, replyTo:QUOTE_RECIPIENT,
    subject:'Quote Request Received - LUX Cabinets & Stones',
    text:'Thank you for contacting LUX Cabinets & Stones. Your request has been received. Our team will review your project and provide a personalized quote.\n\n' + details + '\n\nQuestions? Email info@luxcabistones.com.',
  });
  if (!customerDelivery) console.warn('Quote customer confirmation failed');
  else console.info('Quote customer confirmation accepted', {provider:customerDelivery});

  return NextResponse.json({
    success:true,
    message: quoteId ? 'Your quote request has been saved.' : 'Your quote request was accepted by our email service.',
    quoteId:quoteId || null,
    saved:!!quoteId,
    notification: businessDelivery ? 'accepted' : 'failed',
    confirmation: customerDelivery ? 'accepted' : 'failed',
    // Retain compatibility with the original endpoint's status field.
    apiStatus: quoteId ? 'success' : 'fallback',
  });
}
