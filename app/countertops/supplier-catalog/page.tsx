import type { Metadata } from 'next';
import StoneSupplierCatalog from '@/components/StoneSupplierCatalog';

// Render the selected material from the incoming URL on first load, too.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Countertops',
  description: 'Browse countertop materials and stone colors from regional suppliers and request a customized quote.',
  alternates: { canonical: '/countertops/supplier-catalog' },
};

export default function StoneCatalogPage() {
  return <main className="bg-gray-50 min-h-screen"><StoneSupplierCatalog /></main>;
}
