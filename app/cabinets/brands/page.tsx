import Link from 'next/link';
import Image from 'next/image';
import Navbar from '@/components/Navbar';
import { cabinetBrands } from '@/lib/cabinet-brands';
export const metadata = { title: 'Cabinet Brands' };
export default function CabinetBrandsPage() {
  return <><Navbar /><main className="min-h-screen bg-gray-50"><div className="max-w-7xl mx-auto px-4 py-12">
    <h1 className="text-4xl font-bold mb-3">Cabinet Brands</h1>
    <p className="text-gray-600 mb-8">Explore cabinet door styles and finishes from the brands we carry</p>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {cabinetBrands.map(brand => <Link key={brand.slug} href={'/cabinets/brands/' + brand.slug} className="block bg-white rounded-lg shadow p-6 hover:shadow-md focus-visible:ring-2 focus-visible:ring-blue-500">
        {brand.image && <Image src={brand.image} alt="" width={400} height={240} className="w-full h-40 object-contain mb-4" />}
        <h2 className="text-xl font-semibold">{brand.name}</h2><p className="text-gray-600 mt-2">Explore styles and finishes →</p>
      </Link>)}
    </div></div></main></>;
}
