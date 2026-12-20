import {createHash} from 'node:crypto';
import {cabinetAdminLink,formatCabinetRequest,type CabinetRequestInput} from './cabinet-estimate-request';
export type MailStatus='pending'|'accepted'|'failed';
export type CabinetRequestRecord=CabinetRequestInput&{_id:string;fingerprint:string;createdAt:Date;privatePhotoCount:number;status:'NEW';notification:MailStatus;confirmation:MailStatus};
export type Mail={to:string;subject:string;text:string;replyTo?:string;html?:string};
export type RequestPorts={
  insert:(record:CabinetRequestRecord)=>Promise<{created:boolean;record:CabinetRequestRecord}>;
  updateMail:(id:string,status:{notification:MailStatus;confirmation:MailStatus})=>Promise<void>;
  send:(mail:Mail)=>Promise<unknown>;
  adminOrigin:string;ownerEmail:string;
};
const html=(x:string)=>x.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
export async function processCabinetRequest(input:CabinetRequestInput,ports:RequestPorts){
  // Same submission UUID + same canonical input is idempotent; altered content is not silently accepted.
  const _id=createHash('sha256').update('lux-cabinet-estimate-v2:'+input.requestId).digest('hex').slice(0,24);
  const fingerprint=createHash('sha256').update(JSON.stringify(input)).digest('hex');
  const url=cabinetAdminLink(ports.adminOrigin,_id);
  const initial:CabinetRequestRecord={...input,_id,fingerprint,createdAt:new Date(),privatePhotoCount:input.privatePhotos.length,status:'NEW',notification:'pending',confirmation:'pending'};
  const saved=await ports.insert(initial);
  if(saved.record.fingerprint!==fingerprint)return {success:false as const,conflict:true as const};
  if(!saved.created)return {success:true as const,saved:true,quoteId:_id,alreadySaved:true,notification:saved.record.notification,confirmation:saved.record.confirmation};
  const details=formatCabinetRequest(input,_id);
  let notification:MailStatus='failed',confirmation:MailStatus='failed';
  try{if(await ports.send({to:ports.ownerEmail,replyTo:input.email,subject:'New LUX cabinet estimate request — '+_id,text:details+'\n\nOpen Estimate: '+url,html:'<h2>New cabinet estimate request</h2><p style="white-space:pre-wrap">'+html(details)+'</p><p><a style="display:inline-block;background:#1d4ed8;color:white;padding:12px 20px;border-radius:8px" href="'+html(url)+'">Open Estimate</a></p><p>Administrator sign-in required.</p>'}))notification='accepted';}catch{}
  try{if(await ports.send({to:input.email,replyTo:ports.ownerEmail,subject:'LUX cabinet estimate request received',text:'Thank you for contacting LUX Cabinets & Stones. Your estimate request was saved. We will review your selections and confirm prices and availability.\n\nReference: '+_id}))confirmation='accepted';}catch{}
  try{await ports.updateMail(_id,{notification,confirmation});}catch{/* Request is already saved; never resend automatically after uncertain mail outcome. */}
  return {success:true as const,saved:true,quoteId:_id,notification,confirmation};
}
