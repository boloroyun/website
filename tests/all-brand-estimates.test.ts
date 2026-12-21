import assert from 'node:assert/strict';
import test from 'node:test';
import {cabinetBrands} from '../lib/cabinet-brands';
import {publicBrandCatalog,validateBrandPrices,validateReferencePrices} from '../lib/brand-catalog';
import {validateManualEstimate,manualCartKey,readManualDraft,MANUAL_STYLE,validateManualLine,formatManualEstimate} from '../lib/manual-cabinet-estimate';
import {validateEstimate,formatEstimate} from '../lib/21st-century-estimate';

const contact={formVersion:2,name:'CI Customer',email:'customer@example.test',phone:'2025550101',zipCode:'20151',service:'Cabinets only',requestId:'aabbccdd-1234-4abc-8abc-aabbccddeeff'};
const line={category:'Wall cabinet',width:30,height:42,depth:12,quantity:2};
test('all 13 brands accept measured requests without inventing a catalog code; brand carts remain distinct',()=>{
  assert.equal(cabinetBrands.length,13);
  assert.equal(new Set(cabinetBrands.map(b=>manualCartKey(b.slug))).size,13);
  for(const brand of cabinetBrands){
    const result=validateManualEstimate({...contact,mode:'manual',styleSlug:MANUAL_STYLE,items:[{...line,retailPriceCents:100000}]},brand);
    assert.deepEqual(result.items,[line]);
    assert.match(formatManualEstimate(result,brand),/MEASURED \/ UNVERIFIED ITEMS/);
    assert.ok(formatManualEstimate(result,brand).includes(brand.name));
    assert.ok(!JSON.stringify(result).includes('retailPriceCents'));
    const draft=readManualDraft(JSON.stringify({...result,email:'private@invalid.test'}),brand)!;
    assert.equal(draft.styleSlug,MANUAL_STYLE);
    assert.deepEqual(draft.items,[line]);
    assert.ok(!('email' in draft));
  }
});
test('manual measurements must contain a valid requested size or code and bounded quantity',()=>{
  assert.deepEqual(validateManualLine({category:'Base cabinet',requestedCode:'CUSTOM-EXAMPLE',quantity:1}),{category:'Base cabinet',requestedCode:'CUSTOM-EXAMPLE',quantity:1});
  for(const invalid of [{category:'Wall cabinet',quantity:1},{...line,width:-1},{...line,width:241},{...line,width:12.3456},{...line,quantity:100},{...line,category:'Unknown'},{...line,requestedCode:'bad\ncode'}])assert.throws(()=>validateManualLine(invalid));
});
test('known manufacturer and multiple finish selection cannot leak between brands',()=>{
  const adornus=cabinetBrands.find(b=>b.slug==='adornus')!;
  const vita=cabinetBrands.find(b=>b.slug==='vita')!;
  const payload={...contact,mode:'manual',styleSlug:'alusso-series-soho',finish:'Tortora (Matte)',items:[line]};
  assert.equal(validateManualEstimate(payload,adornus).finish,'Tortora (Matte)');
  assert.throws(()=>validateManualEstimate(payload,vita));
  assert.throws(()=>validateManualEstimate({...payload,finish:'Fake finish'},adornus));
});
test('backend catalog projection is brand-scoped and strips private fields at every level',()=>{
  const brand=cabinetBrands.find(b=>b.slug==='vita')!;
  const raw={brand:{...brand,price:777777,styles:brand.styles.map(s=>({...s,dealerCostCents:777777}))},source:'Test catalog',specifications:[],items:[{sku:'TEST-SKU',category:'Base cabinets',label:'Test cabinet',catalogPage:1,dimensions:'30W x 34H x 24D',retailPriceCents:777777}],privatePrices:[777777]};
  const data=publicBrandCatalog(raw,'vita');
  assert.ok(!JSON.stringify(data).includes('777777'));
  assert.throws(()=>publicBrandCatalog(raw,'fabuwood'));
  assert.equal(validateEstimate({...contact,styleSlug:'emerald-white',items:[{sku:'TEST-SKU',quantity:2}]},data.brand,data.items).items[0].sku,'TEST-SKU');
  assert.throws(()=>validateEstimate({...contact,styleSlug:'vista',items:[{sku:'TEST-SKU',quantity:2}]},data.brand,data.items));
  const price={sku:'TEST-SKU',styleSlug:'emerald-white',dealerCostCents:10000};
  assert.deepEqual(validateBrandPrices([price],data),[price]);
  assert.throws(()=>validateBrandPrices([{...price,styleSlug:'vista'}],data));
  assert.throws(()=>validateBrandPrices([price,price],data));
  assert.throws(()=>validateBrandPrices([{...price,dealerCostCents:-1}],data));
});
test('verified catalog finish must be known and survives validation and estimate formatting',()=>{
  const brand=cabinetBrands.find(b=>b.slug==='adornus')!;
  const data=publicBrandCatalog({brand,items:[{sku:'TEST-SKU',category:'Base cabinets',label:'Test cabinet',catalogPage:1}],source:'Test catalog',specifications:[]},brand.slug);
  const payload={...contact,styleSlug:'alusso-series-soho',finish:'Tortora (Matte)',items:[{sku:'TEST-SKU',quantity:1}]};
  const valid=validateEstimate(payload,data.brand,data.items);
  assert.equal(valid.finish,'Tortora (Matte)');
  assert.match(formatEstimate(valid,data.brand,data.items),/Tortora \(Matte\)/);
  assert.throws(()=>validateEstimate({...payload,finish:''},data.brand,data.items));
  assert.throws(()=>validateBrandPrices([{sku:'TEST-SKU',styleSlug:payload.styleSlug,dealerCostCents:500}],data));
});

test('collection-qualified storage keys preserve actual printed manufacturer codes, and block cross-series cart requests',()=>{
  const brand=cabinetBrands.find(b=>b.slug==='adornus')!;
  const raw={brand,source:'Test source',specifications:[],items:[
    {sku:'essential:W3042',manufacturerSku:'W3042',catalogSource:'Essential test',styleSlugs:['essential-series-fresno'],category:'Wall cabinets',label:'Wall cabinet',catalogPage:15,dimensions:'30 W x 42 H x 13 D'},
    {sku:'metropolitan:W3042',manufacturerSku:'W3042',catalogSource:'Metropolitan test',styleSlugs:['metropolitan-series-shaker'],category:'Wall cabinets',label:'Wall cabinet',catalogPage:18,dimensions:'30 W x 42 H x 12 D'}
  ]};
  const data=publicBrandCatalog(raw,'adornus');
  assert.equal(data.items[0].manufacturerSku,'W3042');
  const estimate={...contact,styleSlug:'essential-series-fresno',items:[{sku:'essential:W3042',quantity:1}]};
  const valid=validateEstimate(estimate,data.brand,data.items);
  assert.match(formatEstimate(valid,data.brand,data.items),/W3042 x 1.*13 D/);
  assert.doesNotMatch(formatEstimate(valid,data.brand,data.items),/essential:W3042/);
  assert.throws(()=>validateEstimate({...estimate,styleSlug:'metropolitan-series-shaker'},data.brand,data.items));
  assert.throws(()=>validateBrandPrices([{sku:'essential:W3042',styleSlug:'metropolitan-series-shaker',dealerCostCents:500}],data));
  assert.throws(()=>publicBrandCatalog({...raw,items:[{...raw.items[0],styleSlugs:['emerald-white']}]},'adornus'));
  const reference={sku:'essential:W3042',priceGroup:'Essential Series',listPriceCents:10000,source:'Essential test',catalogPage:15};
  assert.deepEqual(validateReferencePrices([reference],data),[reference]);
  assert.throws(()=>validateReferencePrices([{...reference,priceGroup:'Metropolitan Series'}],data));
  assert.throws(()=>validateReferencePrices([{...reference,source:'Wrong source'}],data));
  assert.ok(!JSON.stringify(data).includes('10000'));
});
