// Verify that local cabinet image mappings point to committed, real image files.
// Requires no database, network, prices, or credentials.
import {readFile,stat} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const path='lib/cabinet-brands.ts';
const text=await readFile(path,'utf8');
const entries=[...text.matchAll(/image:\s*'([^']+)'/g)].map(m=>m[1]);
assert.ok(entries.length>0,'cabinet photos should be present');
for(const image of entries) {
 assert.ok(image.startsWith('/images/cabinets/'), 'image should be self-hosted: '+image);
 assert.ok(!image.includes('..'),'no traversal in image paths');
 const file=resolve('public'+image);
 const bytes=await readFile(file);
 const info=await stat(file);
 assert.ok(info.isFile()&&info.size>1000&&info.size<5_000_000, 'invalid image file: '+file);
 const png=bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
 const jpeg=bytes[0]===255&&bytes[1]===216&&bytes[2]===255;
 const webp=bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP';
 assert.ok(png||jpeg||webp,'invalid image file content: '+file);
}
for(const key of ['retailPrice','wholesalePrice','dealerCost','unitPrice','listPrice']) assert.ok(!new RegExp('\\b'+key+'\\s*:').test(text),'cabinet brand catalog data contains a pricing field: '+key);
console.log('Validated',entries.length,'catalog image mappings and their local image assets with no price fields.');
