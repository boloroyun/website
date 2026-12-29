import {NextResponse} from 'next/server';
import {cabinetBrands} from '@/lib/cabinet-brands';
import {loadBrandCatalog} from '@/lib/brand-catalog-server';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const headers={'Cache-Control':'no-store'};
export async function GET(_request:Request,{ params: pending }:{params: Promise<{brand:string}>}){
  const params = await pending;

  if(!cabinetBrands.some(b=>b.slug===params.brand))return NextResponse.json({message:'Unknown cabinet brand'},{status:404,headers});
  try{
    const catalog=await loadBrandCatalog(params.brand);
    return catalog?NextResponse.json(catalog,{headers}):NextResponse.json({message:'Detailed catalog not yet loaded'},{status:404,headers});
  }catch{
    return NextResponse.json({message:'Detailed catalog temporarily unavailable'},{status:503,headers});
  }
}
