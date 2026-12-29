'use client';
import Link from 'next/link';
import Image from 'next/image';
import {ShoppingBag} from 'lucide-react';
import MobileNavMenu from './MobileNavMenu';
import {storefrontNavigation} from '@/lib/storefront-navigation';
import {useCabinetBasket} from './useCabinetBasket';

export default function NavbarClient() {
  const {draft,hydrated}=useCabinetBasket();
  const count=hydrated?draft.items.reduce((n,line)=>n+line.quantity,0):0;
  return <div data-site-navbar className="border-b border-slate-200 bg-white">
    <nav aria-label="Main website navigation" className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 md:px-8">
      <div className="flex min-w-0 items-center gap-2 sm:gap-4">
        <MobileNavMenu navItems={storefrontNavigation}/>
        <Link href="/" className="flex min-w-0 items-center" aria-label="LUX Cabinets & Stones Home">
          <Image src="/images/logo.jpeg" alt="LUX Cabinets & Stones" width={210} height={65} className="h-11 w-auto max-w-[130px] object-contain sm:h-14 sm:max-w-none" priority/>
        </Link>
      </div>
      <div className="flex shrink-0 items-center gap-3 sm:gap-5">
        <a href="tel:+15713350118" className="hidden whitespace-nowrap text-sm font-medium text-slate-700 hover:text-blue-800 lg:inline">(571) 335-0118</a>
        <Link href="/quote" className="hidden rounded-md bg-blue-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-900 sm:inline-flex">Get a Quote</Link>
        <Link data-estimate-cart-nav href="/cabinets/estimate-cart" aria-label={'Estimate cart, '+count+' items'} className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 text-sm font-semibold text-slate-900 hover:bg-slate-100">
          <ShoppingBag size={21} aria-hidden="true"/><span className="hidden min-[420px]:inline">Estimate Cart</span><span data-estimate-cart-count className="rounded-full bg-slate-900 px-2 py-0.5 text-xs text-white">{count}</span>
        </Link>
      </div>
    </nav>
  </div>;
}
