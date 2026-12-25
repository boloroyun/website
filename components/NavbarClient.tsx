'use client';

import Link from 'next/link';
import Image from 'next/image';
import MobileNavMenu from './MobileNavMenu';
import UserNavSection from './UserNavSection';

// Keep the logo, compact contact details, customer account, and the existing
// mobile catalog menu. CategoriesTopBar provides the single category row.
const navItems = [
  {name:'CABINETS',href:'/category/cabinets',hasSubmenu:true},
  {name:'COUNTERTOPS',href:'/countertops/supplier-catalog',hasSubmenu:true},
  {name:'PROJECTS',href:'/gallery'},
  {name:'ABOUT',href:'/about'},
  {name:'CONTACT',href:'/contact'},
];

export default function NavbarClient() {
  return <div data-site-navbar className="border-b border-slate-200 bg-white">
    <nav aria-label="Main website navigation" className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5 md:px-8">
      <div className="flex min-w-0 items-center gap-4">
        <MobileNavMenu navItems={navItems} />
        <Link href="/" className="flex shrink-0 items-center" aria-label="LUX Cabinets & Stones Home">
          <Image src="/images/logo.jpeg" alt="LUX Cabinets & Stones" width={210} height={65} className="h-12 w-auto object-contain sm:h-14" priority />
        </Link>
      </div>
      <div className="flex items-center gap-4 sm:gap-6">
        <a href="tel:+15713350118" className="hidden whitespace-nowrap text-sm font-medium text-slate-700 hover:text-blue-800 lg:inline">(571) 335-0118</a>
        <Link href="/quote" className="hidden rounded-md bg-blue-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-900 sm:inline-flex">Get a Quote</Link>
        <UserNavSection />
      </div>
    </nav>
  </div>;
}
