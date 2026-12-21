import Link from 'next/link';
import CabinetStyleFinder from '@/components/CabinetStyleFinder';

export const metadata = {
  title: 'Cabinet Door Style & Finish Finder',
  description: 'Browse available cabinet door catalog options by manufacturer, collection, style, named finish and color family with Lux Cabinets and Stones in Chantilly, Virginia.',
};

export default function CabinetStylesPage() {
  return <main className="min-h-screen bg-gray-50">
    <div className="max-w-7xl mx-auto px-4 py-10 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-3"><Link href="/cabinets/brands" className="text-blue-700 underline">All cabinet brands</Link><Link href="/cabinets/estimate-cart" className="rounded-md border border-blue-700 px-4 py-2 text-blue-700 font-medium">View My Cabinet Cart</Link></div>
      <h1 className="mt-4 mb-3 text-3xl sm:text-4xl font-bold">Find Your Cabinet Door Style</h1>
      <p className="text-gray-600 mb-8 max-w-2xl">Compare door styles and finishes from our cabinet manufacturers. Choose a door and finish to build your cabinet estimate, or ask for help with sizes.</p>
      <CabinetStyleFinder />
    </div>
  </main>;
}
