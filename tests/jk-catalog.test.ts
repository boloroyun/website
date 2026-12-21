import assert from 'node:assert/strict';
import test from 'node:test';
import {cabinetBrands} from '../lib/cabinet-brands';
import {publicJkCatalog,validateJkPrices} from '../lib/jk-catalog';
import {validateEstimate,formatEstimate} from '../lib/21st-century-estimate';
import {readCabinetDraft,addCabinetLine} from '../lib/21st-century-cart';
import items from './jk-catalog-fixture.json';
const brand=cabinetBrands.find(b=>b.slug==='jk')!;
const catalog=publicJkCatalog({brand,items,specifications:[]});

test('J&K catalog fixture retains exact dimensions and all 8 finishes',()=>{
  assert.equal(catalog.items.length,5);
  assert.equal(new Set(catalog.items.map(i=>i.sku)).size,5);
  assert.deepEqual(catalog.brand.styles.map(s=>s.code),['S8','B5','B6','B7','B8','E1','E2','E3']);
  assert.equal(catalog.items.find(i=>i.sku==='B30')?.dimensions,'30W x 34-1/2H x 24D');
  assert.equal(catalog.items.find(i=>i.sku==='W3042')?.dimensions,'30W x 42H x 12D');
  assert.equal(catalog.items.find(i=>i.sku==='WP308427')?.dimensions,'30W x 84H x 27D');
  assert.equal(catalog.items.find(i=>i.sku==='OC31.58427')?.weightLb,null);
  assert.ok(catalog.items.some(i=>i.category==='Panels & fillers'));
});
test('public projection strips private pricing even if database document was polluted',()=>{
  const sentinel=76543210;
  const result=publicJkCatalog({brand:{...brand,styles:brand.styles.map(s=>({...s,dealerCostCents:sentinel}))},items:items.map(i=>({...i,retailPriceCents:sentinel})),privatePrices:[sentinel],specifications:[]});
  const wire=JSON.stringify(result);
  assert.ok(!wire.includes(String(sentinel)));
  assert.ok(!/priceCents|dealerCost|privatePrices/i.test(wire));
});
test('private pricing validates exact style and SKU, cents and duplicate keys',()=>{
  const sample={sku:'B30',styleCode:'S8',dealerCostCents:12345,retailPriceCents:23456};
  assert.deepEqual(validateJkPrices([sample],catalog),[sample]);
  for(const bad of [{...sample,sku:'FAKE'},{...sample,styleCode:'VA'},{...sample,retailPriceCents:9.9},{...sample,dealerCostCents:-1},{...sample,unrecognizedPrice:5}]){
    assert.throws(()=>validateJkPrices([bad],catalog));
  }
  assert.throws(()=>validateJkPrices([sample,sample],catalog));
});
test('J&K cart and estimate use J&K codes from supplied catalog, reject other brand styles',()=>{
  const ids=new Set(catalog.items.map(i=>i.sku));
  const validStyle=(v:unknown):v is string=>typeof v==='string'&&catalog.brand.styles.some(s=>s.slug===v);
  const cart=addCabinetLine([],'WP308427',2,ids);
  assert.deepEqual(cart,[{sku:'WP308427',quantity:2}]);
  assert.equal(addCabinetLine(cart,'WP308424',1,ids),cart);
  assert.deepEqual(readCabinetDraft(JSON.stringify({styleSlug:'e-series-dove',items:cart,requestId:''}),validStyle,ids)?.items,cart);
  const payload={styleSlug:'e-series-dove',items:cart,name:'Test Customer',email:'customer@example.test'};
  assert.match(formatEstimate(validateEstimate(payload,catalog.brand,catalog.items),catalog.brand,catalog.items),/J&K Cabinetry[\s\S]*WP308427 x 2[\s\S]*30W x 84H x 27D/);
  assert.throws(()=>validateEstimate({...payload,styleSlug:'vista'},catalog.brand,catalog.items));
  assert.throws(()=>validateEstimate({...payload,items:[{sku:'WP308424',quantity:1}]},catalog.brand,catalog.items));
});
