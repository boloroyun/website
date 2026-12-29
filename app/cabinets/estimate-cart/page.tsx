import {StandaloneCabinetEstimate} from '@/components/SharedCabinetEstimate';
import {cabinetBrands} from '@/lib/cabinet-brands';
import Link from 'next/link';
export default async function EstimateCartPage({ searchParams: pending_searchParams }:{searchParams?: Promise<{help?:string;brand?:string;style?:string;finish?:string}>}){
  const searchParams = await pending_searchParams;

  const brand=cabinetBrands.find(b=>b.slug===searchParams?.brand);
  const style=brand?.styles.find(s=>s.slug===searchParams?.style);
  const finish=style?.finishes?.includes(searchParams?.finish??'')?searchParams?.finish:style?.finish;
  return <main className="min-h-screen bg-gray-50"><div className="max-w-4xl mx-auto py-10 px-4"><Link href="/cabinets/brands" className="text-blue-700 underline">All cabinet brands</Link><h1 className="mt-4 text-4xl font-bold">Build your cabinet estimate</h1><StandaloneCabinetEstimate help={searchParams?.help==='1'} preference={brand?{brandSlug:brand.slug,styleSlug:style?.slug??'help-me-choose',...(finish?{finish}:{})}:undefined}/></div></main>
}
