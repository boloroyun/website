'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import {BASKET_EVENT,BASKET_KEY,readBasket,restoreBasket,addBasketLine,basketLineKey,type BasketDraft,type BasketLine} from '@/lib/cabinet-estimate-basket';
const fresh=()=>crypto.randomUUID();
const initial:BasketDraft={items:[],requestId:'',migratedKeys:[]};
export function useCabinetBasket(){
  const [draft,setDraft]=useState<BasketDraft>(initial),ref=useRef(initial),storageFailed=useRef(false);
  const [hydrated,setHydrated]=useState(false),[storageAvailable,setStorageAvailable]=useState(true),[migrationWarning,setMigrationWarning]=useState(false);
  const sync=useCallback((value:BasketDraft)=>{ref.current=value;setDraft(value);},[]);
  useEffect(()=>{
    try{const restored=restoreBasket(localStorage,fresh);sync(restored.draft);setMigrationWarning(restored.warning);}
    catch{sync({...initial,requestId:fresh()});storageFailed.current=true;setStorageAvailable(false);}
    setHydrated(true);
    const refresh=()=>{if(storageFailed.current)return;try{const raw=localStorage.getItem(BASKET_KEY);if(raw)sync(readBasket(raw,fresh));}catch{storageFailed.current=true;setStorageAvailable(false);}};
    const onStorage=(e:StorageEvent)=>{if(e.key===BASKET_KEY||e.key===null)refresh();};
    window.addEventListener('storage',onStorage);window.addEventListener(BASKET_EVENT,refresh);
    return()=>{window.removeEventListener('storage',onStorage);window.removeEventListener(BASKET_EVENT,refresh);};
  },[sync]);
  const current=()=>{if(storageFailed.current)return ref.current;try{const raw=localStorage.getItem(BASKET_KEY);if(raw)return readBasket(raw,fresh);}catch{}return ref.current;};
  const persist=(value:BasketDraft)=>{
    sync(value);
    try{localStorage.setItem(BASKET_KEY,JSON.stringify(value));window.dispatchEvent(new Event(BASKET_EVENT));}
    catch{storageFailed.current=true;setStorageAvailable(false);}
  };
  const update=(fn:(items:BasketLine[])=>BasketLine[])=>{
    if(!hydrated)throw new Error('Your saved cart is loading.');
    const before=current();persist({...before,items:fn(before.items),requestId:fresh()});
  };
  return {draft,hydrated,storageAvailable,migrationWarning,
    add:(line:BasketLine)=>update(items=>addBasketLine(items,line)),
    remove:(key:string)=>update(items=>items.filter(i=>basketLineKey(i)!==key)),
    quantity:(key:string,n:number)=>{if(Number.isInteger(n)&&n>=1&&n<=99)update(items=>items.map(i=>basketLineKey(i)===key?{...i,quantity:n}:i));},
    clearSubmitted:(id:string)=>{const latest=current();if(latest.requestId!==id)return false;persist({...latest,items:[],requestId:fresh()});return true;}
  };
}
export type CabinetBasket=ReturnType<typeof useCabinetBasket>;
