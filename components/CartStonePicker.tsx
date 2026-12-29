'use client';
import {useMemo,useState} from 'react';
import {filterStoneCatalog,stoneCatalog,stoneCatalogKey,stonePhotoSources,type StoneCatalogItem} from '@/lib/stone-catalog';
import type {CountertopLine} from '@/lib/cabinet-estimate-basket';

export function StoneSample({stone}:{stone:StoneCatalogItem}){
  const sources=stonePhotoSources(stone);
  const [index,next]=useState(0);
  return sources[index]?<img className="w-16 h-16 object-cover rounded-md shrink-0" loading="lazy" alt={stone.name+' countertop'} src={sources[index]} onError={()=>next(index+1)}/>:
    <span className="flex w-16 h-16 shrink-0 items-center justify-center bg-gray-100 rounded-md text-center text-xs text-gray-600">No photo</span>;
}
const byKey=new Map(stoneCatalog.map(item=>[stoneCatalogKey(item),item]));
export function CartStonePhoto({stoneKey}:{stoneKey:string}){
  const stone=byKey.get(stoneKey);
  return stone?<StoneSample stone={stone}/>:<span className="text-xs text-amber-800">Reselect stone</span>;
}
export default function CartStonePicker({add}:{add:(item:CountertopLine,name:string)=>void}){
  const [query,search]=useState(''),[limit,show]=useState(6);
  const results=useMemo(()=>filterStoneCatalog(query,'',''),[query]);
  return <>
      <label className="block text-sm font-medium">Find a countertop
        <input type="search" data-stone-search className="block w-full rounded-lg border p-3 text-base mt-1" value={query} placeholder="Color, material or supplier" onChange={e=>{search(e.target.value);show(6);}}/>
      </label>
      <p className="text-sm text-gray-600">Select a color for your estimate. Add measurements in the project notes if available. We’ll confirm slab availability and dimensions.</p>
      <div className="grid sm:grid-cols-2 gap-2">
        {results.slice(0,limit).map((stone,i)=>{
          const key=stoneCatalogKey(stone);
          return <button key={key+i} type="button" data-pick-stone className="flex gap-3 items-center text-left bg-white rounded-lg border p-2 hover:border-blue-700 min-w-0"
            onClick={()=>add({kind:'manual',category:'Countertop',brandSlug:'countertops',styleSlug:'slab',stoneKey:key,quantity:1},stone.name)}>
            <StoneSample stone={stone}/>
            <span className="min-w-0 break-words text-sm"><strong>{stone.name}</strong><span className="block text-gray-600">{stone.material} · {stone.supplier} · {stone.brand}</span><span className="text-blue-700 font-semibold">+ Add to cart</span></span>
          </button>;
        })}
      </div>
      {!results.length&&<p>No matches. Try a different color or supplier.</p>}
      {results.length>limit&&<button type="button" className="rounded-lg border border-blue-700 px-4 py-3 text-blue-800" onClick={()=>show(limit+12)}>Show more colors</button>}

  </>;
}
