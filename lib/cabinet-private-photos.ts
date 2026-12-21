// Shared limits and a bounded JPEG-envelope validator. No public URLs, open redirects,
// file-system paths or attachments in email. Actual decoded image content is not interpreted.
import {MAX_CABINET_PHOTOS,MAX_CABINET_PHOTO_BYTES,MAX_CABINET_PHOTO_SIDE,type PrivateCabinetPhoto} from './cabinet-photo-limits';
export type {PrivateCabinetPhoto} from './cabinet-photo-limits';
const invalid=()=>new Error('Choose a valid kitchen photo or drawing image. Corrupt or unsupported photos cannot be included.');
export function normalizeCabinetPhoto(raw:unknown):PrivateCabinetPhoto{
  if(!raw||typeof raw!=='object'||Array.isArray(raw))throw invalid();
  const input=raw as Record<string,unknown>,encoded=input.jpegBase64;
  if(Object.keys(input).some(k=>!['jpegBase64','width','height','bytes'].includes(k))||typeof encoded!=='string'||!encoded.length||encoded.length>4*Math.ceil(MAX_CABINET_PHOTO_BYTES/3)||encoded.length%4!==0||!/^[A-Za-z0-9+/]+={0,2}$/.test(encoded))throw invalid();
  const b=Buffer.from(encoded,'base64');
  if(b.length<16||b.length>MAX_CABINET_PHOTO_BYTES||b.toString('base64')!==encoded||b[0]!==255||b[1]!==216)throw invalid();
  let p=2,width=0,height=0,scans=0,ended=false,tables=0;
  const chunks:Buffer[]=[b.subarray(0,2)];
  // Keep the JPEG coding segments and scan data only; discard APP and comment metadata,
  // including original EXIF, GPS and embedded thumbnails. Limit scan/segment count.
  for(let segments=0;segments<256&&p<b.length;segments++){
    const start=p;if(b[p++]!==255)throw invalid();
    while(p<b.length&&b[p]===255)p++;
    const marker=b[p++];if(marker===217){if(p!==b.length||!width||!height||!scans||!tables)throw invalid();chunks.push(Buffer.from([255,217]));ended=true;break;}
    if(p+2>b.length)throw invalid();
    const size=b.readUInt16BE(p),end=p+size;if(size<2||end>b.length)throw invalid();
    const data=p+2;
    if(marker>=224&&marker<=239||marker===254){p=end;continue;}
    if(marker===192||marker===194){
      if(width||size<11||b[data]!==8)throw invalid();
      height=b.readUInt16BE(data+1);width=b.readUInt16BE(data+3);const components=b[data+5];
      if(!width||!height||width>MAX_CABINET_PHOTO_SIDE||height>MAX_CABINET_PHOTO_SIDE||![1,3].includes(components)||size!==8+3*components)throw invalid();
    }else if(marker===219||marker===196){if(size<3)throw invalid();tables++;}
    else if(marker===221){if(size!==4)throw invalid();}
    else if(marker===218){if(!width||size<8||++scans>16||size!==6+2*b[data])throw invalid();}
    else throw invalid();
    chunks.push(b.subarray(start,end));p=end;
    if(marker===218){
      const scanStart=p;
      // Entropy data may contain stuffed 0xff or restart markers. Find the next real marker.
      while(p<b.length){
        if(b[p]!==255){p++;continue;}
        let q=p+1;while(q<b.length&&b[q]===255)q++;
        if(q>=b.length)throw invalid();
        const next=b[q];
        if(next===0||next>=208&&next<=215){p=q+1;continue;}
        break;
      }
      if(p===scanStart||p>=b.length)throw invalid();
      chunks.push(b.subarray(scanStart,p));
    }
  }
  if(!ended)throw invalid();
  const clean=Buffer.concat(chunks);
  if(clean.length>MAX_CABINET_PHOTO_BYTES)throw invalid();
  return {jpegBase64:clean.toString('base64'),width,height,bytes:clean.length};
}
export function validatePrivateCabinetPhotos(value:unknown):PrivateCabinetPhoto[]{
  if(value===undefined||value===null)return [];
  if(!Array.isArray(value)||value.length>MAX_CABINET_PHOTOS)throw new Error('Include at most four project photos.');
  return value.map(normalizeCabinetPhoto);
}
