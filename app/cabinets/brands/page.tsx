import CabinetPhoto from '@/components/CabinetPhoto';
import Link from 'next/link';
import { cabinetBrands } from '@/lib/cabinet-brands';
export const metadata = { title: 'Cabinet Brands' };
export default function CabinetBrandsPage() {
  const illustrated = cabinetBrands.filter(brand => brand.image);
  const additional = cabinetBrands.filter(brand => !brand.image);
  return <main className="min-h-screen bg-slate-50"><div className="max-w-7xl mx-auto px-4 py-10 md:px-8 md:py-12">
    <h1 className="text-3xl font-bold mb-3 sm:text-4xl">Cabinet Brands</h1>
    <p className="text-gray-600 mb-6">Explore cabinet door styles and finishes from the brands we carry.</p>
    <div className="flex flex-wrap gap-3 mb-8">
      <Link href="/cabinets/styles" className="rounded-lg bg-blue-700 text-white px-5 py-3 font-semibold">Find a Door Style or Color</Link>
      <Link href="/cabinets/estimate-cart?help=1" className="rounded-lg border border-blue-700 text-blue-800 px-5 py-3 font-semibold">Don’t Know Your Sizes?</Link>
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5" data-ready-brand-gallery>
      {illustrated.map(brand => <Link key={brand.slug} href={'/cabinets/brands/' + brand.slug} className="group block bg-white rounded-lg border border-slate-200 p-4 transition hover:shadow-md focus-visible:ring-2 focus-visible:ring-blue-500">
        <div className="aspect-[5/3] mb-4 overflow-hidden rounded-md bg-slate-100 flex items-center justify-center">
          <CabinetPhoto src={brand.image} alt={brand.name + ' cabinetry sample'} width={440} height={300} className="h-full w-full object-contain p-2" fallback="Manufacturer photo unavailable" />
        </div>
        <h2 className="text-xl font-semibold">{brand.name}</h2><p className="text-gray-600 mt-2">Explore styles and finishes <span aria-hidden="true">→</span></p>
      </Link>)}
    </div>
    {additional.length>0 && <section aria-labelledby="additional-brands" className="mt-10">
      <h2 id="additional-brands" className="text-2xl font-semibold mb-4">More brands</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3" data-additional-brands>
        {additional.map(brand => <Link key={brand.slug} href={'/cabinets/brands/' + brand.slug} className="flex min-h-16 items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 font-semibold hover:border-blue-600 focus-visible:ring-2 focus-visible:ring-blue-500">
          <span>{brand.name}</span><span aria-hidden="true" className="text-blue-800">→</span>
        </Link>)}
      </div>
    </section>}
    </div></main>;
}
