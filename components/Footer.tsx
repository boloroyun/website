import Image from 'next/image';
import Link from 'next/link';

const links = [
  {name:'Cabinet Brands',href:'/cabinets/brands'},
  {name:'Countertops',href:'/countertops/supplier-catalog'},
  {name:'Door Styles & Finishes',href:'/cabinets/styles'},
  {name:'Estimate Cart',href:'/cabinets/estimate-cart'},
  {name:'About LUX',href:'/about'},
  {name:'Contact',href:'/contact'},
] as const;

export default function Footer(){
  return <footer className="bg-slate-950 text-white" data-lux-simple-footer>
    <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 md:grid-cols-[1.4fr_1fr_1fr] md:gap-14 md:px-8 md:py-16">
      <div>
        <Link href="/" aria-label="LUX Cabinets & Stones — Home" className="inline-flex rounded-md bg-white p-2">
          <Image src="/images/logo.jpeg" alt="LUX Cabinets & Stones" width={210} height={64} className="h-14 w-auto object-contain"/>
        </Link>
        <p className="mt-5 max-w-sm text-sm leading-6 text-slate-300">Cabinet door styles, countertop materials and personalized project estimates for Northern Virginia.</p>
        <Link href="/quote" className="mt-6 inline-flex rounded-md border border-white px-5 py-3 text-sm font-semibold hover:bg-white hover:text-slate-900">Request a Quote</Link>
      </div>
      <div>
        <h2 className="text-base font-semibold">Explore</h2>
        <nav aria-label="Footer links" className="mt-4 flex flex-col items-start gap-3">
          {links.map(item=><Link key={item.href} href={item.href} className="text-sm text-slate-300 hover:text-white">{item.name}</Link>)}
        </nav>
      </div>
      <div>
        <h2 className="text-base font-semibold">Visit & Contact</h2>
        <address className="mt-4 space-y-4 text-sm not-italic leading-6 text-slate-300">
          <p>4005 Westfax Dr, Unit M<br/>Chantilly, VA 20151</p>
          <p><a className="hover:text-white" href="tel:+15713350118">(571) 335-0118</a></p>
          <p><a className="break-all hover:text-white" href="mailto:info@luxcabistones.com">info@luxcabistones.com</a></p>
        </address>
      </div>
    </div>
    <div className="border-t border-slate-800">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5 text-xs text-slate-400 md:px-8">
        <span>© {new Date().getFullYear()} LUX Cabinets & Stones. All rights reserved.</span>
        <div className="flex gap-5"><Link href="/privacy" className="hover:text-white">Privacy</Link><Link href="/terms" className="hover:text-white">Terms</Link></div>
      </div>
    </div>
  </footer>;
}
