import type { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import StoneSupplierCatalog from '@/components/StoneSupplierCatalog';

export const metadata: Metadata = {
  title: 'Countertops & Stone Supplier Catalog',
  description: 'Browse countertop materials and stone colors from regional suppliers and request a customized quote.',
  alternates: { canonical: '/countertops/supplier-catalog' },
};

export default function StoneCatalogPage() {
  return <><Navbar /><main className="bg-gray-50 min-h-screen"><StoneSupplierCatalog /></main></>;
}
