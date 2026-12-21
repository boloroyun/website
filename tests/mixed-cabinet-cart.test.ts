import assert from 'node:assert/strict';
import test from 'node:test';
import {addMixedLine,readMixedCart,mixedCartKey} from '../lib/mixed-cabinet-cart';
import {validateMixedEstimate} from '../lib/mixed-cabinet-estimate';
import {publicBrandCatalog} from '../lib/brand-catalog';
import {cabinetBrands} from '../lib/cabinet-brands';
const brand=cabinetBrands.find(b=>b.slug==='vita')!;
const other=cabinetBrands.find(b=>b.slug==='adornus')!;
const sample={sku:'W3042',category:'Wall cabinets',label:'Wall cabinet',catalogPage:1};
const catalogs=[brand,other].map(b=>publicBrandCatalog({brand:b,items:[sample],source:'Synthetic test',specifications:[]},b.slug));
const lookup=(slug:string)=>catalogs.find(c=>c.brand.slug===slug);
const a={brandSlug:'vita',styleSlug:brand.styles[0].slug,finish:brand.styles[0].finish??brand.styles[0].finishes?.[0],sku:'W3042',quantity:1};
const b={...a,styleSlug:brand.styles[1].slug,finish:brand.styles[1].finish??brand.styles[1].finishes?.[0]};
const c={...a,brandSlug:'adornus',styleSlug:other.styles[0].slug,finish:other.styles[0].finish??other.styles[0].finishes?.[0]};
const contact={name:'Test Customer',email:'customer@example.test'};
test('same SKU from different styles and brands stays separate; same exact item merges',()=>{
  let items=addMixedLine([],a);
  items=addMixedLine(items,b);
  items=addMixedLine(items,c);
  items=addMixedLine(items,a);
  assert.equal(items.length,3);
  assert.equal(items[0].quantity,2);
  assert.equal(new Set(items.map(mixedCartKey)).size,3);
  assert.deepEqual(readMixedCart(JSON.stringify(items)),items);
});
test('cart strips all client prices and refuses invalid quantity',()=>{
  const items=addMixedLine([],{...a,listPriceCents:87654321,dealerCostCents:56789});
  assert.ok(!JSON.stringify(items).includes('Price'));
  assert.ok(!JSON.stringify(items).includes('Cost'));
  assert.throws(()=>addMixedLine(items,{...a,quantity:99}));
});
test('backend verifies each brand, style, finish and SKU and refuses duplicate selections',()=>{
  const request=validateMixedEstimate({...contact,items:[a,b,c]},lookup);
  assert.equal(request.items.length,3);
  assert.throws(()=>validateMixedEstimate({...contact,items:[a,{...b,sku:'UNKNOWN'}]},lookup));
  assert.throws(()=>validateMixedEstimate({...contact,items:[a,{...b,finish:'Imaginary finish'}]},lookup));
  assert.throws(()=>validateMixedEstimate({...contact,items:[a,a]},lookup));
  assert.throws(()=>validateMixedEstimate({...contact,items:[{...a,brandSlug:'adornus'}]},lookup));
});
