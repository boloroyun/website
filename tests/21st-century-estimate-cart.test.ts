import assert from 'node:assert/strict';
import {test} from 'node:test';
import {validateEstimate,formatEstimate} from '../lib/21st-century-estimate';

const valid=()=>({
  styleSlug:'willow',
  items:[{sku:'W3042',quantity:2},{sku:'SB30',quantity:1}],
  name:'Sample Customer',email:'sample@example.com',
  phone:'555-0100',zipCode:'20147',
  notes:'Please quote cabinet supply and assembly.',website:''
});

test('validate a complete quote cart, preserving style and quantities',()=>{
  const data=validateEstimate(valid());
  assert.equal(data.styleSlug,'willow');
  assert.equal(data.items.length,2);
  assert.match(formatEstimate(data),/W3042 x 2/);
  assert.match(formatEstimate(data),/SB30 x 1/);
  assert.match(formatEstimate(data),/Willow/);
  assert.doesNotMatch(formatEstimate(data),/\$\d/);
});

test('reject unknown SKUs, invalid style, invalid quantities and duplicate codes',()=>{
  assert.throws(()=>validateEstimate({...valid(),styleSlug:'fake-style'}));
  assert.throws(()=>validateEstimate({...valid(),items:[{sku:'NOTREAL',quantity:1}]}));
  assert.throws(()=>validateEstimate({...valid(),items:[{sku:'W3042',quantity:0}]}));
  assert.throws(()=>validateEstimate({...valid(),items:[{sku:'W3042',quantity:1},{sku:'W3042',quantity:2}]}));
  assert.throws(()=>validateEstimate({...valid(),website:'spam-site'}));
  assert.throws(()=>validateEstimate({...valid(),email:'invalid'}));
});
test('limit cart size and prevent arbitrary client-provided prices',()=>{
  assert.throws(()=>validateEstimate({...valid(),items:Array(61).fill({sku:'W3042',quantity:1})}));
  const payload=validateEstimate({...valid(),price:100,items:[{sku:'W3042',quantity:1,price:250}]});
  assert.equal('price' in payload,false);
  assert.deepEqual(payload.items,[{sku:'W3042',quantity:1}]);
});
