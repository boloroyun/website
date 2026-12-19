import {readCabinetDraft,addCabinetLine,exportCabinetCsv,validRequestId} from '../lib/21st-century-cart';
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

test('new estimate includes selected services, contact and uploaded drawing links',()=>{
  const payload=validateEstimate({...valid(),formVersion:2,requestId:'12345678-1234-4123-8123-123456789abc',phone:'202-555-0101',service:'Cabinets & installation',zipCode:'20151',timeline:'Within 1 month',images:[{publicId:'test/cabinet-layout',secureUrl:'https://res.cloudinary.com/example/image/upload/cabinet-layout.pdf',originalName:'layout.pdf'}]});
  const output=formatEstimate(payload);
  assert.match(output,/Cabinets & installation/);assert.match(output,/Within 1 month/);
  assert.match(output,/Total pieces: 3/);assert.match(output,/cabinet-layout.pdf/);
  for(const patch of [{phone:''},{zipCode:''},{service:'invalid'},{requestId:'invalid'},{images:[{publicId:'fake',secureUrl:'https://example.com/layout.pdf'}]}]){
    assert.throws(()=>validateEstimate({...payload,formVersion:2,...patch}));
  }
});

test('restore only valid cabinet draft data and preserve style/quantity on refresh',()=>{
  const raw=JSON.stringify({styleSlug:'vista',requestId:'12345678-1234-4123-8123-123456789abc',items:[{sku:'W3042',quantity:2},{sku:'NOPE',quantity:1},{sku:'W3042',quantity:8},{sku:'SB30',quantity:0},{sku:'B09',quantity:1}],name:'Private customer',email:'private@example.com'});
  assert.deepEqual(readCabinetDraft(raw),{styleSlug:'vista',requestId:'12345678-1234-4123-8123-123456789abc',items:[{sku:'W3042',quantity:2},{sku:'B09',quantity:1}]});
  assert.equal(readCabinetDraft('bad json'),null);assert.equal(readCabinetDraft('{"styleSlug":"unknown","items":[]}'),null);
  assert.equal(validRequestId('bad'),false);
});
test('cart merges items, bounds quantities and safely exports price-free CSV',()=>{
  const first=addCabinetLine([],'W3042',2);
  assert.deepEqual(addCabinetLine(first,'W3042',1),[{sku:'W3042',quantity:3}]);
  assert.deepEqual(addCabinetLine(first,'INVALID',1),first);
  const csv=exportCabinetCsv('Vista',first,()=>({label:'Wall cabinet',category:'Wall cabinets'}));
  assert.match(csv,/"Vista","W3042","Wall cabinet","Wall cabinets","2"/);
  assert.doesNotMatch(csv,/price|\$/i);
});
