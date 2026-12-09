import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { cabinetBrands } from '@/lib/cabinet-brands';
export const metadata = { title: 'Cabinet Brands' };
export default function CabinetBrandsPage() {
  return <><Navbar /><main className="min-h-screen bg-gray-50"><div className="max-w-7xl mx-auto px-4 py-12">
    <h1 className="text-4xl font-bold mb-3">Cabinet Brands</h1>
    <p className="text-gray-600 mb-8">Explore cabinet door styles and finishes from the brands we carry</p>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {cabinetBrands.map(brand => <Link key={brand.slug} href={'/cabinets/brands/' + brand.slug} className="block bg-white rounded-lg shadow p-6 hover:shadow-md focus-visible:ring-2 focus-visible:ring-blue-500">
        <div className="h-48 mb-4 overflow-hidden rounded-md bg-slate-100 flex items-center justify-center">
          {brand.image ? <img src={brand.image} alt={brand.name + ' cabinetry sample'} loading="lazy" width={440} height={300} className="h-full w-full object-cover" /> : <div className="text-center text-slate-500 text-sm px-4">Manufacturer imagery coming soon</div>}
        </div>
        <h2 className="text-xl font-semibold">{brand.name}</h2><p className="text-gray-600 mt-2">Explore styles and finishes →</p>
      </Link>)}
    </div></div></main></>;
}
