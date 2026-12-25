import Image from 'next/image';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import TopBarWrapper from '@/components/TopBarWrapper';
import GoogleReviews from '@/components/home/GoogleReviews';

export const revalidate = 300;

const shopCategories = [
  {
    title:'Kitchen & Bath Cabinets',
    description:'Shop manufacturers, choose your door finish and create your cabinet estimate.',
    image:'/images/customkit.jpg',alt:'Kitchen cabinetry installation',
    href:'/cabinets/brands',cta:'Shop Cabinet Brands',
  },
  {
    title:'Countertops & Stone',
    description:'Explore quartz, granite, quartzite, marble and other slab materials.',
    image:'/images/i2.jpeg',alt:'Stone countertop in a kitchen',
    href:'/countertops/supplier-catalog',cta:'Browse Countertops',
  },
  {
    title:'Kitchen & Bath Projects',
    description:'Explore design ideas for cabinetry, countertops and renovations.',
    image:'/images/i11.jpeg',alt:'Modern bathroom remodeling design',
    href:'/gallery',cta:'View Projects',
  },
] as const;

const featuredBrands = [
  {name:'21st Century Cabinetry',photo:'/images/cabinets/21st-century/aspen.webp',href:'/cabinets/brands/21st-century',alt:'21st Century Aspen door style'},
  {name:'VITA Cabinetry',photo:'/images/cabinets/vita/emerald-natural.webp',href:'/cabinets/brands/vita',alt:'VITA Emerald Natural door style'},
  {name:'J&K Cabinetry',photo:'/images/cabinets/jk/s-series-white.webp',href:'/cabinets/brands/jk',alt:'J&K White cabinet door style'},
  {name:'Fabuwood',photo:'/images/cabinets/fabuwood/brand-hero.jpg',href:'/cabinets/brands/fabuwood',alt:'Fabuwood cabinet collection photograph'},
] as const;

export default function HomePage(){
  return <div className="min-h-screen bg-white text-slate-900">
    <header data-site-header className="sticky top-0 z-50 bg-white">
      <TopBarWrapper />
      <Navbar />
    </header>
    <main id="main-content">
      <section className="bg-[#f4f3ef]">
        <div className="mx-auto grid max-w-7xl items-center gap-7 px-5 py-10 md:grid-cols-2 md:gap-10 md:px-8 md:py-16">
          <div className="order-2 md:order-1">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[.22em] text-blue-800">LUX Cabinets & Stones · Chantilly, Virginia</p>
            <h1 className="max-w-xl text-4xl font-semibold leading-tight tracking-tight md:text-5xl lg:text-6xl">Beautiful cabinets. Remarkable stone. One place.</h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-slate-600 md:text-lg">Discover cabinet door styles and countertop materials, choose what fits your project, and request a personalized estimate from our team.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/cabinets/brands" className="inline-flex min-h-12 items-center justify-center rounded-md bg-slate-900 px-6 py-3 font-semibold text-white transition hover:bg-blue-900">Shop Cabinets</Link>
              <Link href="/countertops/supplier-catalog" className="inline-flex min-h-12 items-center justify-center rounded-md border border-slate-800 bg-transparent px-6 py-3 font-semibold text-slate-900 transition hover:bg-white">Explore Countertops</Link>
            </div>
            <p className="mt-5 text-sm text-slate-500">No online cabinet prices — request a quote tailored to your project.</p>
          </div>
          <div className="order-1 relative aspect-[5/4] overflow-hidden rounded-lg bg-slate-200 md:order-2 md:aspect-[4/5]">
            <Image src="/images/i1.jpeg" alt="Modern kitchen inspiration with cabinetry and stone surfaces" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" priority/>
          </div>
        </div>
      </section>

      <section aria-labelledby="shop-heading" className="mx-auto max-w-7xl px-5 py-14 md:px-8 md:py-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.2em] text-blue-800">Explore LUX</p>
            <h2 id="shop-heading" className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">What are you shopping for?</h2>
          </div>
          <Link href="/quote" className="font-semibold text-blue-800 underline underline-offset-4">Request a Quote</Link>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {shopCategories.map(category=><article key={category.title} className="group overflow-hidden rounded-lg border border-slate-200 bg-white">
            <Link href={category.href} className="block focus:outline-offset-4" aria-label={category.cta}>
              <div className="relative aspect-[4/3] bg-slate-100">
                <Image src={category.image} alt={category.alt} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition duration-300 group-hover:scale-[1.02]"/>
              </div>
              <div className="space-y-3 p-6">
                <h3 className="text-xl font-semibold">{category.title}</h3>
                <p className="min-h-16 text-sm leading-6 text-slate-600">{category.description}</p>
                <span className="inline-block font-semibold text-blue-800">{category.cta} →</span>
              </div>
            </Link>
          </article>)}
        </div>
      </section>

      <section aria-labelledby="brands-heading" className="bg-slate-50 py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[.2em] text-blue-800">Cabinet collections</p>
              <h2 id="brands-heading" className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">Shop by Brand</h2>
              <p className="mt-3 text-slate-600">See real door finishes and choose cabinet sizes to build a quote request.</p>
            </div>
            <Link href="/cabinets/brands" className="font-semibold text-blue-800 underline underline-offset-4">View All Cabinet Brands</Link>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {featuredBrands.map(brand=><Link key={brand.name} href={brand.href} className="group rounded-lg border border-slate-200 bg-white p-3 transition hover:shadow-md">
              <div className="relative aspect-square overflow-hidden rounded-md bg-[#f5f5f2]">
                <Image src={brand.photo} alt={brand.alt} fill sizes="(max-width: 768px) 50vw, 25vw" className="object-contain p-3 transition duration-300 group-hover:scale-[1.03]"/>
              </div>
              <h3 className="px-1 pb-2 pt-4 text-sm font-semibold sm:text-base">{brand.name}</h3>
            </Link>)}
          </div>
        </div>
      </section>

      <section aria-labelledby="steps-heading" className="mx-auto max-w-7xl px-5 py-14 md:px-8 md:py-20">
        <div className="mb-9 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-blue-800">Simple estimate process</p>
          <h2 id="steps-heading" className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">How it works</h2>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {[
            ['01','Choose your style','Browse cabinet brands and select a door finish or explore countertop slabs.'],
            ['02','Build your list','Add cabinet sizes and quantities to your estimate cart, or describe your countertop project.'],
            ['03','Request your estimate','Send your project details to LUX for a personalized quote.'],
          ].map(([number,title,description])=><div key={number} className="rounded-lg border border-slate-200 p-6">
            <p className="text-3xl font-light text-blue-700">{number}</p>
            <h3 className="mt-4 text-xl font-semibold">{title}</h3>
            <p className="mt-2 leading-6 text-slate-600">{description}</p>
          </div>)}
        </div>
        <Link href="/cabinets/brands/21st-century#cabinet-sizes" className="mt-8 inline-flex min-h-12 items-center justify-center rounded-md bg-blue-800 px-6 py-3 font-semibold text-white hover:bg-blue-900">Try Cabinet Estimate Cart</Link>
      </section>

      <section aria-labelledby="visit-heading" className="bg-[#f4f3ef] py-14 md:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 md:grid-cols-2 md:px-8">
          <div className="relative min-h-72 overflow-hidden rounded-lg bg-slate-200 md:min-h-96">
            <Image src="/images/i3.jpeg" alt="Kitchen and renovation inspiration" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover"/>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.2em] text-blue-800">Visit LUX</p>
            <h2 id="visit-heading" className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">See materials in person</h2>
            <p className="mt-4 leading-7 text-slate-600">Visit our Chantilly showroom to discuss door finishes, countertops and project requirements with the LUX team.</p>
            <p className="mt-5 font-medium text-slate-800">4005 Westfax Dr, Unit M, Chantilly, VA 20151</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/contact" className="inline-flex min-h-12 items-center justify-center rounded-md bg-slate-900 px-6 py-3 font-semibold text-white">Contact LUX</Link>
              <a href="tel:+15713350118" className="inline-flex min-h-12 items-center justify-center rounded-md border border-slate-800 px-6 py-3 font-semibold">Call (571) 335-0118</a>
            </div>
          </div>
        </div>
      </section>

      {process.env.NEXT_PUBLIC_GOOGLE_PLACE_ID && <section aria-label="Customer reviews" className="mx-auto max-w-7xl px-5 py-12 md:px-8"><GoogleReviews placeId={process.env.NEXT_PUBLIC_GOOGLE_PLACE_ID}/></section>}
    </main>
  </div>;
}
