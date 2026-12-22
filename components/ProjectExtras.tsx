'use client';
import dynamic from 'next/dynamic';
import {useState} from 'react';
import type {CabinetBasket} from './useCabinetBasket';
import {basketDescription} from '@/lib/cabinet-estimate-basket';
const CartStonePicker=dynamic(()=>import('./CartStonePicker'),{loading:()=><p role="status">Loading countertop colors…</p>});

const field='block w-full rounded-lg border border-gray-300 bg-white p-3 text-base mt-1';
const action='rounded-lg border border-blue-700 bg-white text-blue-800 px-4 py-3 font-semibold hover:bg-blue-50 aria-pressed:bg-blue-700 aria-pressed:text-white';
export default function ProjectExtras({basket,disabled,added}:{basket:CabinetBasket;disabled:boolean;added:()=>void}){
  const [panel,open]=useState<'stone'|'vanity'|null>(null);
  const [notice,say]=useState(''),[error,fail]=useState('');
  const styles=Array.from(new Map(basket.draft.items.filter(x=>x.brandSlug!=='countertops').map(x=>
    [JSON.stringify([x.brandSlug,x.styleSlug,x.finish]),x] as const)).values());
  function toggle(next:'stone'|'vanity'){
    open(panel===next?null:next);fail('');say('');
  }
  function add(line:Parameters<CabinetBasket['add']>[0],name:string){
    try{basket.add(line);added();say(name+' added to your estimate.');open(null);fail('');}
    catch(e){fail(e instanceof Error?e.message:'Please check your selection.');}
  }
  return <fieldset disabled={disabled} className="min-w-0 rounded-xl bg-slate-50 p-4 space-y-3">
    <h3 className="font-semibold text-lg">Complete your project</h3>
    <div className="flex flex-wrap gap-2">
      <button type="button" className={action} data-add-stone aria-pressed={panel==='stone'} onClick={()=>toggle('stone')}>Add countertops</button>
      {styles.length>0&&<button type="button" className={action} data-add-vanity aria-pressed={panel==='vanity'} onClick={()=>toggle('vanity')}>Add vanities</button>}
    </div>
    {panel==='stone'&&<CartStonePicker add={add}/>}
    {panel==='vanity'&&styles.length>0&&<form className="space-y-3" onSubmit={e=>{
      e.preventDefault();
      const data=new FormData(e.currentTarget);
      const {brandSlug,styleSlug,finish}=styles[Number(data.get('style'))];
      const width=Number(data.get('width'));
      add({kind:'manual',category:'Vanity cabinet',brandSlug,styleSlug,finish,width,quantity:1,
        ...(data.get('depth')?{depth:Number(data.get('depth'))}:{})},width+'″ vanity cabinet');
    }}>
      <label className="block text-sm">Match a cabinet style<select className={field} name="style">{styles.map((line,i)=>{
        const d=basketDescription(line);
        return <option key={i} value={i}>{[d.brandName,d.styleName,line.finish].filter(Boolean).join(' · ')}</option>;
      })}</select></label>
      <div className="grid grid-cols-2 gap-3">
        <label className="text-sm min-w-0">Width (inches)<input name="width" type="number" required min="0.001" max="240" step="0.001" placeholder="36" className={field}/></label>
        <label className="text-sm min-w-0">Depth (optional, in)<input name="depth" type="number" min="0.001" max="240" step="0.001" placeholder="21" className={field}/></label>
      </div>
      <p className="text-sm text-gray-600">Vanity cabinet only. We’ll verify size and finish availability. Add a countertop separately if needed.</p>
      <button className={action} data-save-vanity type="submit">Add vanity to cart</button>
    </form>}
    {notice&&<p role="status" className="text-green-800">{notice}</p>}
    {error&&<p role="alert" className="text-red-700">{error}</p>}
  </fieldset>;
}
