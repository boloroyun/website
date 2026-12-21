import CabinetPhoto from '@/components/CabinetPhoto';
import Link from 'next/link';
import { cabinetBrands } from '@/lib/cabinet-brands';
export const metadata = { title: 'Cabinet Brands' };
export default function CabinetBrandsPage() {
  return <main className="min-h-screen bg-gray-50"><div className="max-w-7xl mx-auto px-4 py-12">
    <h1 className="text-4xl font-bold mb-3">Cabinet Brands</h1>
    <p className="text-gray-600 mb-8">Explore cabinet door styles and finishes from the brands we carry</p>
    <div className="flex flex-wrap gap-3 mb-6"><Link href="/cabinets/styles" className="rounded-lg bg-blue-700 text-white px-5 py-3 font-semibold">Find a Door Style or Color</Link><Link href="/cabinets/estimate-cart" className="rounded-lg border border-blue-700 text-blue-800 px-5 py-3 font-semibold">View My Cabinet Cart</Link><Link href="/cabinets/estimate-cart?help=1" className="rounded-lg border border-blue-700 text-blue-800 px-5 py-3 font-semibold">Don’t Know Your Sizes?</Link></div>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {cabinetBrands.map(brand => <Link key={brand.slug} href={'/cabinets/brands/' + brand.slug} className="block bg-white rounded-lg shadow p-6 hover:shadow-md focus-visible:ring-2 focus-visible:ring-blue-500">
        <div className="h-48 mb-4 overflow-hidden rounded-md bg-slate-100 flex items-center justify-center">
          <CabinetPhoto src={brand.image} alt={brand.name + ' cabinetry sample'} width={440} height={300} fallback="Manufacturer photo coming soon" />
        </div>
        <h2 className="text-xl font-semibold">{brand.name}</h2><p className="text-gray-600 mt-2">Explore styles and finishes →</p>
      </Link>)}
    </div></div></main>;
}
