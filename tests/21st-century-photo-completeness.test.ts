import { test } from 'node:test';
import assert from 'node:assert/strict';
import {cabinetBrands} from '../lib/cabinet-brands';

test('All seventeen 21st Century styles have self-hosted manufacturer photos and no public prices',()=>{
  const brand=cabinetBrands.find(b=>b.slug==='21st-century');
  assert.ok(brand);
  assert.equal(brand.styles.length,17);
  for(const style of brand.styles){
    assert.ok(style.image?.startsWith('/images/cabinets/21st-century/'),style.name+' missing local photo');
    assert.ok(!('price' in style)&&!('cost' in style));
  }
  assert.ok(!('price' in brand)&&!('cost' in brand));
});
