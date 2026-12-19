'use client';
import {useState, type FormEvent} from 'react';
import {cabinetSelectionText, type cabinetSelection as resolveCabinetSelection} from '@/lib/cabinet-brands';
import {FileUploaderWithCompression as CustomFileUploader, type UploadedImage} from '@/components/FileUploaderWithCompression';
import {categories, projectTypes, serviceOptions, needsZip, timelines} from '@/lib/quote-request';
import {Loader2, CheckCircle2} from 'lucide-react';
import Link from 'next/link';

const field = 'w-full px-4 py-2.5 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-blue-500';
const selectedBox = 'px-4 py-3 bg-gray-50 border border-gray-200 rounded-md text-sm';
type Result = {success?: boolean; message?: string; quoteId?: string | null; saved?: boolean; notification?: string; confirmation?: string};
function SelectField({id,label,value,onChange,options,required = false}: {id:string;label:string;value:string;onChange:(value:string)=>void;options:readonly string[];required?:boolean}) {
  return <div className="space-y-2">
    <label htmlFor={id} className="text-sm font-medium">{label}{required ? ' *' : ' (optional)'}</label>
    <select id={id} className={field} value={value} required={required} onChange={e=>onChange(e.target.value)}>
      <option value="">{required ? 'Choose an option' : 'Select if known'}</option>
      {options.map(option=><option key={option} value={option}>{option}</option>)}
    </select>
  </div>;
}
export default function QuoteFormWithAPI({productName,productId,sku,cabinetSelection,initialCategory,material,supplier,supplierLocation,onComplete,onSubmittingChange}: {
  productName?:string;productId?:string;sku?:string;
  cabinetSelection?:ReturnType<typeof resolveCabinetSelection>;
  initialCategory?:string;material?:string;supplier?:string;supplierLocation?:string;
  onComplete?:()=>void;onSubmittingChange?:(submitting:boolean)=>void;
}) {
  const [isSubmitting,setIsSubmitting] = useState(false);
  const [name,setName] = useState('');
  const [email,setEmail] = useState('');
  const [phone,setPhone] = useState('');
  const [zipCode,setZipCode] = useState('');
  const [category,setCategory] = useState<string>(cabinetSelection ? 'Cabinets' : categories.find(c=>c===initialCategory) || '');
  const [projectType,setProjectType] = useState('');
  const [service,setService] = useState('');
  const [squareFeet,setSquareFeet] = useState('');
  const [timeline,setTimeline] = useState('');
  const [message,setMessage] = useState('');
  const [uploadedImages,setUploadedImages] = useState<UploadedImage[]>([]);
  const [uploadStatus,setUploadStatus] = useState('idle');
  const [error,setError] = useState('');
  const [result,setResult] = useState<Result|null>(null);

  async function handleSubmit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSubmitting || uploadStatus==='uploading') return;
    setError('');
    setIsSubmitting(true);
    onSubmittingChange?.(true);
    try {
      const response = await fetch('/api/quotes',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({
          formVersion:2,name,email,phone,zipCode,category,projectType,service,
          squareFeet:category === 'Countertops' || category === 'Both' ? squareFeet : '',
          timeline,notes:message,productName,productId,sku,material,supplier,supplierLocation,
          cabinetDetails:cabinetSelection ? cabinetSelectionText(cabinetSelection) : undefined,
          images:uploadedImages,
        }),
      });
      const data:Result = await response.json();
      if (!response.ok || data.success !== true) {
        setError(data.message || 'Your request could not be submitted. Please try again or email info@luxcabistones.com.');
        return;
      }
      setResult(data);
    } catch {
      setError('We could not confirm your submission. Your details are still in the form. Contact info@luxcabistones.com if you need help.');
    } finally {setIsSubmitting(false);onSubmittingChange?.(false);}
  }

  if (result) return <div className="max-w-3xl mx-auto rounded-xl border border-green-200 bg-green-50 p-6 sm:p-8 space-y-4" role="status">
    <CheckCircle2 className="w-9 h-9 text-green-700" aria-hidden="true"/>
    <h2 className="text-xl font-semibold">Your quote request has been received</h2>
    <p>Thank you! Our team will review your request and follow up with a personalized estimate.</p>
    {result.quoteId && <p className="text-sm break-all">Quote reference: <strong>{result.quoteId}</strong></p>}
    {result.notification === 'failed' && <p className="text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-md p-3">Your request was saved, but the email notification could not be sent. For urgent projects, contact <a className="underline" href="mailto:info@luxcabistones.com">info@luxcabistones.com</a>.</p>}
    {result.confirmation === 'failed' && <p className="text-sm">A confirmation email could not be sent. Keep this page or quote reference for your records.</p>}
    {onComplete ? <button type="button" onClick={onComplete} className="inline-block px-5 py-3 rounded-md bg-blue-600 text-white hover:bg-blue-700">Close</button> : <Link href="/" className="inline-block px-5 py-3 rounded-md bg-blue-600 text-white hover:bg-blue-700">Continue browsing</Link>}
  </div>;

  return <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl mx-auto">
    {(productName || cabinetSelection) && <div className={selectedBox}>
      {productName && <p><strong>Selected product:</strong> {productName}</p>}
      {cabinetSelection && <p className="whitespace-pre-line mt-2">{cabinetSelectionText(cabinetSelection)}</p>}
      {supplierLocation && <p className="mt-2 text-gray-600">Supplier location: {supplierLocation}. Confirm actual availability with LUX.</p>}
    </div>}
    <fieldset disabled={isSubmitting} className="space-y-5">
      <legend className="font-semibold text-lg mb-3">Your contact details</legend>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-2"><label htmlFor="name" className="text-sm font-medium">Full name *</label><input id="name" className={field} value={name} onChange={e=>setName(e.target.value)} required maxLength={120} autoComplete="name" placeholder="Your name"/></div>
        <div className="space-y-2"><label htmlFor="email" className="text-sm font-medium">Email *</label><input id="email" className={field} type="email" value={email} onChange={e=>setEmail(e.target.value)} required maxLength={254} autoComplete="email" placeholder="you@example.com"/></div>
        <div className="space-y-2"><label htmlFor="phone" className="text-sm font-medium">Phone number *</label><input id="phone" className={field} type="tel" value={phone} onChange={e=>setPhone(e.target.value)} required maxLength={40} autoComplete="tel" placeholder="(555) 123-4567"/></div>
        <div className="space-y-2"><label htmlFor="zipCode" className="text-sm font-medium">Project ZIP code{needsZip(service) ? ' *' : ' (optional)'}</label><input id="zipCode" className={field} value={zipCode} onChange={e=>setZipCode(e.target.value)} required={needsZip(service)} maxLength={10} pattern="[0-9]{5}(-[0-9]{4})?" inputMode="numeric" autoComplete="postal-code" placeholder="20151"/></div>
      </div>
    </fieldset>
    <fieldset disabled={isSubmitting} className="space-y-5 border-t pt-5">
      <legend className="font-semibold text-lg mb-3">Project details</legend>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <SelectField id="quote-category" label="What are you interested in?" value={category} options={categories} required onChange={value=>{setCategory(value);setService('');}}/>
        <SelectField id="project-type" label="Project type" value={projectType} options={projectTypes} required onChange={setProjectType}/>
        <div className="md:col-span-2"><SelectField id="quote-service" label="Services needed" value={service} options={serviceOptions(category)} required onChange={setService}/></div>
        {(category==='Countertops'||category==='Both') && <div className="space-y-2"><label htmlFor="squareFeet" className="text-sm font-medium">Approx. countertop area (optional)</label><div className="relative"><input id="squareFeet" type="number" min="0.01" max="100000" step="any" value={squareFeet} onChange={e=>setSquareFeet(e.target.value)} className={field+' pr-16'} placeholder="If known" inputMode="decimal"/><span className="absolute right-4 top-2.5 text-sm text-gray-500">sq ft</span></div></div>}
        <SelectField id="quote-timeline" label="Project timeline" value={timeline} options={timelines} onChange={setTimeline}/>
      </div>
      <div className="space-y-2">
        <label htmlFor="message" className="text-sm font-medium">Additional information (optional)</label>
        <textarea id="message" value={message} onChange={e=>setMessage(e.target.value)} className={field+' min-h-[100px]'} maxLength={5000} placeholder={category==='Countertops'?'Tell us about backsplash, waterfalls, cutouts or other details.':category==='Cabinets'?'Tell us about your cabinet sizes, layout, finish or installation needs.':'Share any additional details about your project.'}/>
      </div>
    </fieldset>
    <div className="space-y-2">
      <label className="text-sm font-medium">Photos or drawings (optional)</label>
      <CustomFileUploader onImagesUploaded={images=>{setUploadedImages(images);setUploadStatus('success');}} onError={()=>setUploadStatus('error')} onUploadStatusChange={uploading=>setUploadStatus(uploading ? 'uploading' : 'idle')} className="max-h-[300px]"/>
      <p className="text-xs text-gray-500">Upload project photos, measurements or PDF drawings (up to 8 files, 10 MB each).</p>
      {uploadedImages.length>0 && <p className="text-sm text-green-700">{uploadedImages.length} file(s) ready to include.</p>}
      {uploadStatus==='error' && <p className="text-sm text-red-700">A file upload failed. Retry the upload or submit without that file.</p>}
    </div>
    {error && <p role="alert" className="rounded-md bg-red-50 text-red-800 border border-red-200 p-3">{error}</p>}
    <div className="flex flex-col items-center gap-3">
      <button type="submit" disabled={isSubmitting||uploadStatus==='uploading'} className="px-6 py-3 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:pointer-events-none min-w-[200px]">
        {isSubmitting||uploadStatus==='uploading' ? <><Loader2 className="w-4 h-4 mr-2 animate-spin inline" aria-hidden="true"/>{isSubmitting?'Submitting…':'Uploading files…'}</> : 'Submit Quote Request'}
      </button>
      <p className="text-xs text-center text-gray-500">We'll contact you about this request. Pricing is provided in your personalized quote.</p>
    </div>
  </form>;
}
