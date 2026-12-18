import assert from 'node:assert/strict';
import {test} from 'node:test';
import {centuryCategories,centuryItems,centuryQuoteHref,centurySkuSet} from '../lib/21st-century-catalog';
import {cabinetSelection} from '../lib/cabinet-brands';

test('catalog includes price-free 21st Century manufacturer product families',()=>{
  assert.deepEqual(centuryCategories,['Base cabinets','Wall cabinets','Corner cabinets','Tall & pantry cabinets','Vanity cabinets','Glass & decorative','Moldings & panels','Accessories']);
  assert.ok(centuryItems.length>100);
  assert.ok(centuryItems.every(item=>item.sku.length>1&&item.catalogPage>=20&&item.catalogPage<=60));
  assert.ok(centuryItems.every(item=>!('price' in item)&&!('cost' in item)));
  assert.ok(centurySkuSet.has('W3042'));
  assert.ok(centurySkuSet.has('WP308424'));
  assert.ok(centurySkuSet.has('WDC2430'));
  assert.ok(centurySkuSet.has('ACM8-2'));
  assert.ok(centurySkuSet.has('SB30'));
});
test('SKU quote link preserves manufacturer style and product code without prices',()=>{
  const item=centuryItems.find(x=>x.sku==='WP308424');
  assert.ok(item);
  const url=new URL(centuryQuoteHref(item,'willow'),'https://lux.example');
  assert.equal(url.pathname,'/quote');
  assert.equal(url.searchParams.get('sku'),'WP308424');
  assert.equal(url.searchParams.get('cabinetBrand'),'21st-century');
  assert.equal(url.searchParams.get('cabinetStyle'),'willow');
  assert.match(url.searchParams.get('productName')||'',/WP308424/);
  assert.equal(url.searchParams.has('price'),false);
  assert.equal(cabinetSelection('21st-century','willow')?.styleCode,'WO');
});
