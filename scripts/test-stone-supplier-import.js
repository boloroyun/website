'use strict';
const assert = require('node:assert/strict');
const { makeRows, summary, existingProductMatches, importCatalog } = require('./import-stone-suppliers');
const rows = makeRows();
assert.equal(rows.length, 1499);
assert.deepEqual(summary(rows).bySupplier, {'East West Marble':526,'MSI Surfaces':286,'Cosentino':215,'Cosmos Surfaces':472});
assert(rows.every(r => r.pricingType === 'quote' && r.sizes.length === 0 && r.images.length === 0 && r.location.includes('—') && r.longDescription.includes('https://')));
assert.equal(new Set(rows.map(r=>r.sku)).size, rows.length);
assert.equal(new Set(rows.map(r=>r.material)).size, 18);
assert(rows.some(r=>r.brand==='Cosmos Surfaces' && r.originalName==='Calacatta Silver SJ CQ 3CM'));
assert(!rows.filter(r=>r.brand==='Cosmos Surfaces').some(r=>/\b(tile|mosaic|samples?)\b|\d+\s*[xX]\s*\d+/i.test(r.originalName)));
assert.equal(new Set(rows.map(r=>r.slug)).size, rows.length);
assert(existingProductMatches(rows[0],{sku:rows[0].sku,title:'Old title'}));
assert(!existingProductMatches(rows[0],{sku:'other',title:'Other product',brand:'Other'}));
(async () => {
 const prisma = {
   category: { findMany: async()=>[{id:'c1',slug:'countertops',name:'Countertops'}] },
   subCategory: { findMany: async()=>[{id:'s1',name:'Granite',slug:'granite',parentId:'c1'}] },
   product: { findMany: async()=>[{title:rows[0].title,sku:rows[0].sku,slug:rows[0].slug,brand:rows[0].brand}] },
 };
 const plan=await importCatalog(prisma, rows, false);
 assert.equal(plan.createParent,false); assert.equal(plan.skipExisting,1); assert.equal(plan.createProducts,1498);
 assert(!plan.createSubcategories.includes('Granite'));
 prisma.subCategory.findMany=async()=>[{id:'s1',name:'Granite',slug:'granite',parentId:'other'}];
 await assert.rejects(importCatalog(prisma,rows,false),/Conflicting/);
 console.log('Stone catalog validation and read-only plan tests passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
