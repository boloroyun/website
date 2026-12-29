import nodemailer from 'nodemailer';
import { Resend } from 'resend';

export const QUOTE_RECIPIENT = 'info@luxcabistones.com';
type Mail = {to: string; subject: string; text: string; replyTo?: string; html?: string};
type Delivery = 'smtp' | 'resend' | null;
function smtpConfig() {
  const env = process.env;
  const host = env.EMAIL_HOST || env.SMTP_HOST;
  const port = Number(env.EMAIL_PORT || env.SMTP_PORT);
  const user = env.EMAIL_USER || env.SMTP_USER;
  const pass = env.EMAIL_PASSWORD || env.SMTP_PASS;
  const from = env.EMAIL_FROM || env.SMTP_FROM;
  if (!host || !user || !pass || !from || !Number.isInteger(port) || port < 1 || port > 65535) return null;
  return {host,port,secure:env.EMAIL_SECURE === 'true' || port === 465,user,pass,from};
}
function safeError(error: unknown) {
  const e = error && typeof error === 'object' ? error as Record<string,unknown> : {};
  const code = typeof e.code === 'string' ? e.code : typeof e.name === 'string' ? e.name : 'UNKNOWN';
  return {code:code.replace(/[^A-Za-z0-9_-]/g,'').slice(0,40),status: typeof e.responseCode === 'number' ? e.responseCode : typeof e.statusCode === 'number' ? e.statusCode : null};
}
// An accepted SMTP/API message is not proof of inbox delivery. Never log customer data.
export async function deliverQuoteMail(mail: Mail): Promise<Delivery> {
  if(process.env.VERCEL_ENV==='preview') return null; // Never send live mail in a private preview.
  const config = smtpConfig();
  if (config) {
    const transport = nodemailer.createTransport({
      host:config.host, port:config.port, secure:config.secure,
      auth:{user:config.user,pass:config.pass},
      connectionTimeout:5000, greetingTimeout:5000, socketTimeout:8000,
    });
    try {
      const result = await transport.sendMail({from:config.from,...mail});
      if (result.accepted?.some((address: unknown) => String(address).toLowerCase() === mail.to.toLowerCase()) && !result.rejected?.length) return 'smtp';
      console.warn('Quote SMTP recipient not accepted');
    } catch (error) {
      console.warn('Quote SMTP failed', safeError(error));
    } finally {
      transport.close();
    }
  } else {
    console.warn('Quote SMTP configuration unavailable');
  }
  if (process.env.RESEND_API_KEY) {
    try {
      const resend = new Resend(process.env.RESEND_API_KEY);
      const response = await resend.emails.send({
        from:process.env.RESEND_FROM || process.env.SMTP_FROM || process.env.EMAIL_FROM || 'LUX Cabinets & Stones <info@luxcabistones.com>',
        to:[mail.to], subject:mail.subject, text:mail.text,
        ...(mail.replyTo ? {replyTo:mail.replyTo} : {}),
        ...(mail.html ? {html:mail.html} : {}),
      });
      if (!response.error && response.data?.id) return 'resend';
      console.warn('Quote Resend rejected',safeError(response.error));
    } catch (error) {
      console.warn('Quote Resend failed',safeError(error));
    }
  } else {
    console.warn('Quote Resend configuration unavailable');
  }
  return null;
}
