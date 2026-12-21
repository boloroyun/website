import BrandEstimateBuilder from '@/components/BrandEstimateBuilder';
import CenturyProductBrowser from '@/components/CenturyProductBrowser';
import CabinetPhoto from '@/components/CabinetPhoto';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cabinetBrands } from '@/lib/cabinet-brands';
export default async function CabinetBrandPage({ params: pending_params, searchParams: pending_searchParams }: { params: Promise<{ brand: string }>;searchParams?: Promise<{style?:string|string[];finish?:string|string[]}> }) {
  const params = await pending_params;
  const searchParams = await pending_searchParams;

  const brand = cabinetBrands.find(b => b.slug === params.brand);
  if (!brand) notFound();
  const isCentury=brand.slug==='21st-century';
  const helpHref=(style?:string)=>'/cabinets/estimate-cart?help=1&brand='+encodeURIComponent(brand.slug)+(style?'&style='+encodeURIComponent(style):'')+'#cabinet-estimate-contact';
  const initialStyle=typeof searchParams?.style==='string'?searchParams.style:undefined;
  const initialFinish=typeof searchParams?.finish==='string'?searchParams.finish:undefined;
  const chooseSizes=(slug:string)=>'/cabinets/brands/'+brand.slug+'?style='+encodeURIComponent(slug)+'#cabinet-sizes';
  const button = 'inline-block bg-blue-600 hover:bg-blue-700 text-white rounded-md px-5 py-3 font-medium focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2';
  return <main className="min-h-screen bg-gray-50"><div className="max-w-7xl mx-auto px-4 py-12">
    <Link href="/cabinets/brands" className="text-blue-700 underline">All cabinet brands</Link>
    <h1 className="text-4xl font-bold mt-4 mb-6">{brand.name}</h1>
    {brand.image && <div className="max-w-3xl bg-white rounded-lg overflow-hidden mb-6 border"><div className="w-full h-64 sm:h-80"><CabinetPhoto src={brand.image} alt={brand.name + ' cabinet example'} width={900} height={500} className="w-full h-full object-contain" /></div><p className="px-4 py-2 text-xs text-gray-500">Manufacturer product imagery. Styles, finishes, and availability vary.</p></div>}
    <div className="flex flex-wrap gap-3">
      <Link data-build-cabinet-estimate={brand.slug} href="#cabinet-sizes" className={button}>Build Your Cabinet Estimate</Link>
      <Link href={helpHref()} className="inline-block border border-blue-600 text-blue-700 hover:bg-blue-50 rounded-md px-5 py-3 font-medium">Don’t Know Your Sizes?</Link>
      <Link href="/cabinets/estimate-cart" className="inline-block rounded-md border px-5 py-3 font-medium">View Cabinet Cart</Link>
    </div>
    {brand.guide && <a href={brand.guide} className="block mt-4 underline text-blue-700">View Door &amp; Color Guide</a>}
    {!!brand.collections?.length && <section className="mt-10" aria-label="Cabinet collections"><h2 className="text-2xl font-semibold mb-4">Collections</h2><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{brand.collections.map(collection => <div key={collection} className="bg-white rounded-lg shadow p-5"><h3 className="font-semibold">{collection}</h3><p className="mt-2 text-sm text-gray-600">Contact us for available styles and finishes</p><Link href={helpHref()} className="mt-3 inline-block text-blue-700 underline">Request a Quote</Link></div>)}</div></section>}
    {(brand.styles.length ? <section className="mt-10"><h2 className="text-2xl font-semibold mb-4">Door styles and finishes</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">{brand.styles.map(style => <article key={style.slug} className="bg-white p-6 rounded-lg shadow">
        <div className="h-64 mb-4 bg-gray-100 rounded-md flex items-center justify-center overflow-hidden"><CabinetPhoto src={style.image} alt={brand.name + ' ' + style.name + ' cabinet door'} width={400} height={400} className="w-full h-full object-contain" fallback="Door photo pending verification" /></div>
        <h3 className="text-xl font-semibold">{style.name}</h3>
        {style.officialUrl && !style.image && <a href={style.officialUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm text-blue-700 underline">View official VITA door photo</a>}
        {style.code && <p className="text-sm text-gray-600 mt-1">Style code: {style.code}</p>}
        {style.collection && <p>Collection: {style.collection}</p>}{style.finish && <p>Finish: {style.finish}</p>}
        <div className="mt-4 flex flex-wrap gap-2 items-center">
          <Link href={chooseSizes(style.slug)} className={button} aria-label={'Choose sizes for '+style.name}>Choose Cabinet Sizes</Link>
          {!isCentury&&!style.finishes?.length&&<Link href={helpHref(style.slug)} className="text-blue-700 underline text-sm" aria-label={'Request a Quote for '+style.name}>Request a Quote</Link>}
        </div>
        {!!style.finishes?.length&&<form action="/cabinets/estimate-cart#cabinet-estimate-contact" method="get" className="mt-4">
          <input type="hidden" name="help" value="1"/><input type="hidden" name="brand" value={brand.slug}/><input type="hidden" name="style" value={style.slug}/>
          <label htmlFor={'finish-'+style.slug} className="block text-sm font-medium mb-2">Select finish for direct quote</label>
          <select name="finish" id={'finish-'+style.slug} required defaultValue="" className="block w-full bg-white border border-gray-300 rounded-md p-2 mb-3"><option value="" disabled>Select a finish</option>{style.finishes.map(f=><option key={f}>{f}</option>)}</select>
          <button type="submit" className="text-sm text-blue-700 underline" aria-label={'Request a Quote for '+style.name}>Request a Quote</button>
        </form>}
      </article>)}</div></section> : <p className="mt-8 text-gray-600">Contact us for available styles and finishes</p>)}
    {isCentury?<CenturyProductBrowser initialStyle={initialStyle}/>:<BrandEstimateBuilder key={brand.slug} brand={brand} initialStyle={initialStyle} initialFinish={initialFinish}/>}
    </div></main>;
}
