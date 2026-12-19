'use client';

import QuoteFormWithAPI from '@/components/quote/QuoteFormWithAPI';
import { cabinetSelection } from '@/lib/cabinet-brands';
import { useSearchParams } from 'next/navigation';

export default function QuotePage() {
  const searchParams = useSearchParams();
  const productId = searchParams.get('productId');
  const productName = searchParams.get('productName');
  const sku = searchParams.get('sku');
  const selection = cabinetSelection(searchParams.get('cabinetBrand'), searchParams.get('cabinetStyle'), searchParams.get('cabinetFinish'));
  const selectedName = selection ? [selection.brand, selection.style, selection.finish].filter(Boolean).join(' — ') : productName;

  return (
    <main className="container mx-auto py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">
          {selectedName ? `Request Quote for ${selectedName}` : 'Request a Quote'}
        </h1>
        <p className="text-gray-600 mb-8">
          Fill out the form below and our team will get back to you with pricing
          and availability information.
        </p>

        <QuoteFormWithAPI
          key={selectedName || 'general'}
          cabinetSelection={selection}
          productName={selectedName || undefined}
          productId={productId || undefined}
          sku={sku || undefined}
          initialCategory={searchParams.get('category') || undefined}
          material={searchParams.get('material') || undefined}
          supplier={searchParams.get('supplier') || undefined}
          supplierLocation={searchParams.get('supplierLocation') || undefined}
        />
      </div>
    </main>
  );
}
