// One-time importer of manufacturer/dealer photo URLs already reviewed in PR #3.
// No production credentials, prices, customer data, or catalog PDFs are accessed.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';

const catalogPath = 'lib/cabinet-brands.ts';
let source = await readFile(catalogPath, 'utf8');
const allowedHosts = new Set([
  'images.squarespace-cdn.com',
  'sales.vitacabinetry.com',
  'assets-global.website-files.com',
  'images.ctfassets.net'
]);
const brandNames = new Set([
  '21st-century','adornus','bryce','cabinetsall','cnc','craft',
  'ecowood-usa','fabuwood','forevermore','golden-home','jk','k2-kitchen','vita'
]);
const references = [];
let brand = null;
for (const line of source.split('\n')) {
  const slug = line.match(/\{ slug: '([^']+)'/);
  if (slug && brandNames.has(slug[1])) brand = slug[1];
  const url = line.match(/image: '(https:\/\/[^']+)'/);
  if (slug && url && brand) {
    references.push({brand,slug:slug[1],url:url[1],role:slug[1]===brand?'brand':'style'});
  }
}
const grouped = new Map();
for (const r of references) {
  const arr = grouped.get(r.url) || [];
  arr.push(r);
  grouped.set(r.url,arr);
}
const results = [];
for (const [url, refs] of grouped) {
  try {
    let requested = url, response;
    for (let redirectCount=0;redirectCount<=2;redirectCount++) {
      const target = new URL(requested);
      if (target.protocol!=='https:' || !allowedHosts.has(target.hostname)) throw new Error('unapproved source host');
      response=await fetch(requested,{redirect:'manual',signal:AbortSignal.timeout(18000),headers:{'User-Agent':'LUX-Cabinet-Photo-Importer/1.0'}});
      if (response.status>=300 && response.status<400) {
        if (redirectCount===2) throw new Error('too many redirects');
        requested=new URL(response.headers.get('location'),requested).href; continue;
      }
      break;
    }
    if (!response.ok) throw new Error('HTTP '+response.status);
    const contentType=(response.headers.get('content-type')||'').split(';')[0];
    const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[contentType];
    if (!ext) throw new Error('not an allowed image content type: '+contentType);
    const bytes=Buffer.from(await response.arrayBuffer());
    if (bytes.length<3000 || bytes.length>5_000_000) throw new Error('image size outside safety bounds');
    const isPng=bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
    const isJpeg=bytes[0]===255&&bytes[1]===216&&bytes[2]===255;
    const isWebp=bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP';
    if (!(ext==='png'&&isPng || ext==='jpg'&&isJpeg || ext==='webp'&&isWebp)) throw new Error('image magic bytes do not match MIME');
    const picked=refs.find(x=>x.role==='style')||refs[0];
    const rel='/images/cabinets/'+picked.brand+'/'+(picked.role==='brand'?'brand-hero':picked.slug)+'.'+ext;
    const file='public'+rel;
    await mkdir(path.dirname(file),{recursive:true});
    await writeFile(file,bytes);
    source=source.split("'"+url+"'").join("'"+rel+"'");
    results.push({status:'imported',brand:picked.brand,style:picked.slug,local:rel,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex'),source_host:new URL(url).hostname,used_for:refs.map(x=>x.slug)});
    console.log('IMPORTED',rel,bytes.length);
  } catch (e) {
    results.push({status:'unavailable',source_host:new URL(url).hostname,affected:refs.map(x=>x.brand+'/'+x.slug),reason:String(e.message).slice(0,180)});
    console.log('UNAVAILABLE',refs.map(x=>x.brand+'/'+x.slug).join(','),String(e.message));
    // Keep external URLs out of the public page when a source cannot be verified.
    source=source.split(", image: '"+url+"'").join('');
  }
}
await mkdir('docs',{recursive:true});
await writeFile('docs/cabinet-photo-import-results.json',JSON.stringify(results,null,2)+'\n');
await writeFile(catalogPath,source);
console.log('Photo imports:',results.filter(r=>r.status==='imported').length,'Unavailable:',results.filter(r=>r.status!=='imported').length);
