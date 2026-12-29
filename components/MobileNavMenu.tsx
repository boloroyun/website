'use client';

import {useState} from 'react';
import Link from 'next/link';
import {Menu, ChevronRight, ChevronDown} from 'lucide-react';
import {Button} from './ui/button';
import {Sheet,SheetContent,SheetTrigger} from './ui/sheet';
import {useAtom} from 'jotai';
import {hamburgerMenuState} from './store';
import {withCabinetMenu,withStoneMenu} from '@/lib/cabinet-navigation';

export interface NavItem {
  name:string;
  href:string;
  iconComponent?:string;
  hasSubmenu?:boolean;
  hasLogo?:boolean;
  submenu?:Array<{name:string;href:string}>;
}
interface MobileNavMenuProps {navItems:NavItem[];}

export default function MobileNavMenu({navItems}:MobileNavMenuProps) {
  const [open,setOpen]=useAtom(hamburgerMenuState);
  const [active,setActive]=useState<string|null>(null);
  const categories=withStoneMenu(withCabinetMenu(navItems));
  return <Sheet open={open} onOpenChange={setOpen}>
    <SheetTrigger asChild>
      <Button type="button" variant="ghost" size="icon" className="lg:hidden" aria-label="Open navigation menu" onClick={()=>setOpen(true)}>
        <Menu size={23} aria-hidden="true"/>
      </Button>
    </SheetTrigger>
    <SheetContent side="left" className="w-[min(88vw,340px)] overflow-y-auto p-0">
      <div className="border-b px-5 py-6">
        <h2 className="text-xl font-semibold text-slate-900">Explore LUX</h2>
      </div>
      <nav aria-label="Mobile website navigation" className="p-5">
        <div className="space-y-1">
          {categories.map(item=><div key={item.name} className="border-b border-slate-100">
            <div className="flex min-h-12 items-center justify-between gap-2">
              {item.hasSubmenu?<button type="button" aria-label={'Open '+item.name+' category'} aria-expanded={active===item.name} className="flex-1 py-3 text-left font-medium text-slate-900" onClick={()=>setActive(v=>v===item.name?null:item.name)}>{item.name}</button>:
                <Link href={item.href} className="flex-1 py-3 font-medium text-slate-900" onClick={()=>setOpen(false)}>{item.name}</Link>}
              {item.hasSubmenu&&<button type="button" aria-label={'Toggle '+item.name+' submenu'} aria-expanded={active===item.name} className="rounded p-2 text-slate-700" onClick={()=>setActive(v=>v===item.name?null:item.name)}>
                {active===item.name?<ChevronDown size={20}/>:<ChevronRight size={20}/>}
              </button>}
            </div>
            {item.hasSubmenu&&active===item.name&&<ul className="space-y-1 pb-3 pl-3">
              {item.submenu?.map(link=><li key={link.href}><Link href={link.href} className="block rounded px-3 py-2 text-sm text-slate-700 hover:bg-slate-50" onClick={()=>setOpen(false)}>{link.name}</Link></li>)}
            </ul>}
          </div>)}
        </div>
        <Link href="/quote" className="mt-6 flex min-h-12 items-center justify-center rounded-md bg-blue-800 px-5 py-3 font-semibold text-white" onClick={()=>setOpen(false)}>Request an Estimate</Link>
        <Link href="/cabinets/estimate-cart" className="mt-3 flex min-h-12 items-center justify-center rounded-md border border-slate-300 px-5 py-3 font-semibold" onClick={()=>setOpen(false)}>Estimate Cart</Link>
        <a href="tel:+15713350118" className="mt-4 block py-2 text-center text-sm font-medium text-blue-800">(571) 335-0118</a>
      </nav>
    </SheetContent>
  </Sheet>;
}
