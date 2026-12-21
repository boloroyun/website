import CabinetPhoto from '@/components/CabinetPhoto';
import Link from 'next/link';
import { cabinetBrands } from '@/lib/cabinet-brands';
export const metadata = { title: 'Cabinet Brands' };
export default function CabinetBrandsPage() {
  return <main className="min-h-screen bg-gray-50"><div className="max-w-7xl mx-auto px-4 py-12">
    <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
      <h1 className="text-4xl font-bold">Cabinet Brands</h1>
      <Link href="/cabinets/styles" className="inline-block bg-blue-600 hover:bg-blue-700 text-white rounded-md px-5 py-3 font-medium focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2">Find a Door Style or Color</Link>
    </div>
    <p className="text-gray-600 mb-8">Explore cabinet door styles and finishes from the brands we carry</p>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {cabinetBrands.map(brand => <Link key={brand.slug} href={'/cabinets/brands/' + brand.slug} className="block bg-white rounded-lg shadow p-6 hover:shadow-md focus-visible:ring-2 focus-visible:ring-blue-500">
        <div className="h-48 mb-4 overflow-hidden rounded-md bg-slate-100 flex items-center justify-center">
          <CabinetPhoto src={brand.image} alt={brand.name + ' cabinetry sample'} width={440} height={300} fallback="Manufacturer photo coming soon" />
        </div>
        <h2 className="text-xl font-semibold">{brand.name}</h2><p className="text-gray-600 mt-2">Explore styles and finishes →</p>
      </Link>)}
    </div></div></main>;
}
