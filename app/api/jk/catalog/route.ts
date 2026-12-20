import {NextResponse} from 'next/server';
import {loadJkCatalog} from '@/lib/jk-catalog-server';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function GET(){
  try{
    return NextResponse.json(await loadJkCatalog(),{headers:{'Cache-Control':'no-store'}});
  }catch{
    return NextResponse.json({message:'J&K cabinet catalog is temporarily unavailable. Please request a custom quote.'},{status:503,headers:{'Cache-Control':'no-store'}});
  }
}
