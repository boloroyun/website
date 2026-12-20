'use client';
import {useRef,useState} from 'react';
import {MAX_CABINET_PHOTOS,MAX_CABINET_PHOTO_BYTES,MAX_CABINET_PHOTO_SIDE,type CabinetPhotoInput} from '@/lib/cabinet-photo-limits';
export type PreparedCabinetPhoto=CabinetPhotoInput&{name:string};
const toData=(blob:Blob)=>new Promise<string>((resolve,reject)=>{const r=new FileReader();r.onload=()=>typeof r.result==='string'?resolve(r.result.split(',')[1]):reject(Error('Unable to read photo'));r.onerror=()=>reject(Error('Unable to read photo'));r.readAsDataURL(blob);});
const asImage=(url:string)=>new Promise<HTMLImageElement>((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(Error('Unsupported image. Choose a JPG, PNG or WebP photo.'));image.src=url;});
const toJpeg=(canvas:HTMLCanvasElement,quality:number)=>new Promise<Blob>((resolve,reject)=>canvas.toBlob(blob=>blob&&blob.type==='image/jpeg'?resolve(blob):reject(Error('Unable to prepare JPEG photo')),'image/jpeg',quality));
async function prepare(file:File):Promise<PreparedCabinetPhoto>{
  if(!['image/jpeg','image/png','image/webp','image/heic','image/heif','image/avif'].includes(file.type.toLowerCase())||file.size>25*1024*1024||!file.size)throw Error('Choose an image up to 25 MB. JPG and PNG recommended.');
  const source=URL.createObjectURL(file);
  try{
    const img=await asImage(source);
    if(!img.naturalWidth||!img.naturalHeight||img.naturalWidth*img.naturalHeight>60_000_000)throw Error('This image is too large. Take a smaller photo or screenshot.');
    let side=MAX_CABINET_PHOTO_SIDE;
    const canvas=document.createElement('canvas');const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)throw Error('Photo preparation unavailable');
    for(let round=0;round<6;round++){
      const scale=Math.min(1,side/Math.max(img.naturalWidth,img.naturalHeight));
      canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
      ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
      const blob=await toJpeg(canvas,round<2?0.82:0.72);
      if(blob.size<=MAX_CABINET_PHOTO_BYTES)return {name:file.name,jpegBase64:await toData(blob)};
      side=Math.floor(side*0.82);
    }
    throw Error('This photo could not be compressed. Use a smaller photo.');
  }finally{URL.revokeObjectURL(source);}
}
export default function PrivateCabinetPhotos({photos,onChange,onPreparing,disabled}:{photos:PreparedCabinetPhoto[];onChange:(photos:PreparedCabinetPhoto[])=>void;onPreparing:(value:boolean)=>void;disabled?:boolean}){
  const [busy,setBusy]=useState(false),[error,setError]=useState('');
  const active=useRef(false);
  async function choose(list:FileList|null){
    if(!list?.length||active.current||disabled)return;
    const chosen=Array.from(list);if(chosen.length+photos.length>MAX_CABINET_PHOTOS){setError('Choose up to four project photos. Remove one before adding another.');return;}
    active.current=true;setBusy(true);onPreparing(true);setError('');
    const next=[...photos];let failed=0;
    try{
      for(const file of chosen){try{next.push(await prepare(file));}catch{failed++;}}
      onChange(next);if(failed)setError(failed+' photo(s) could not be prepared. Choose JPG, PNG or WebP, under 25 MB each.');
    }finally{active.current=false;onPreparing(false);setBusy(false);}
  }
  return <div data-file-uploader className="w-full min-w-0 max-w-full space-y-3">
    <label className="block rounded-xl border-2 border-dashed border-gray-300 p-3 sm:p-4">
      <span className="block font-semibold text-sm">Add kitchen photos or drawings</span>
      <span className="block text-xs text-gray-600 mt-1">Up to 4 images. Photos are prepared on your device and included only when you submit your request.</span>
      <input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,image/avif" multiple disabled={busy||disabled||photos.length>=MAX_CABINET_PHOTOS} onChange={e=>{const files=e.target.files;void choose(files);e.target.value='';}} className="mt-3 block w-full max-w-full text-sm"/>
    </label>
    {busy&&<p role="status" className="text-sm">Preparing your photos…</p>}
    {photos.length>0&&<><div data-upload-preview-list className="max-h-48 overflow-y-auto space-y-2 pr-1">
      {photos.map((photo,i)=><div key={i} className="flex items-center gap-3 border rounded-lg p-2 min-w-0">
        <img src={'data:image/jpeg;base64,'+photo.jpegBase64} alt={'Project photo '+(i+1)} width={64} height={64} className="w-16 h-16 object-cover rounded-lg flex-none"/>
        <p className="flex-1 truncate text-sm">{photo.name}</p>
        <button type="button" disabled={disabled||busy} aria-label={'Remove project photo '+(i+1)} onClick={()=>{onChange(photos.filter((_,n)=>n!==i));setError('');}} className="text-red-700 text-sm underline flex-none">Remove</button>
      </div>)}
      </div><p className="text-sm text-green-700">{photos.length} file(s) ready to include.</p></>}
    {error&&<p role="alert" className="text-sm text-red-700">{error}</p>}
  </div>;
}
