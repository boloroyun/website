import type {MetadataRoute} from 'next';
import {cabinetBrands} from '@/lib/cabinet-brands';

// Index the current catalog once, not empty legacy shops, payment or cart routes.
export default function sitemap():MetadataRoute.Sitemap {
  const base=(process.env.NEXT_PUBLIC_SITE_URL||'https://luxcabistones.com').replace(/\/$/,'');
  const routes=['','/about','/contact','/quote','/privacy','/terms','/cabinets/styles','/cabinets/brands','/countertops/supplier-catalog',...cabinetBrands.map(b=>'/cabinets/brands/'+b.slug)];
  return routes.map(route=>({url:base+route,changeFrequency:'weekly',priority:route===''?1:0.8}));
}
