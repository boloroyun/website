import test from 'node:test';
import assert from 'node:assert/strict';
import {validateQuote,formatQuote,serviceOptions,needsZip} from '../lib/quote-request.ts';

const base={formVersion:2,name:'LUX Internal Test',email:'info@luxcabistones.com',phone:'202-555-0101',category:'Countertops',projectType:'Kitchen',service:'Fabrication & installation',zipCode:'20151',productName:'Sample granite',material:'Granite',supplier:'Sample supplier',supplierLocation:'Virginia',squareFeet:'45.5',timeline:'Within 1 month',notes:'Please include sink cutout.',images:[{publicId:'test/file',secureUrl:'https://res.cloudinary.com/example/image/upload/test.jpg',originalName:'drawing.jpg'}]};
test('preserves complete countertop quote and uploaded link',()=>{
  const data=validateQuote(base);
  assert.equal(data.dimensions,'45.5 sq ft');
  const email=formatQuote(data,'TEST-123');
  for(const value of ['TEST-123','Sample granite','Granite','Sample supplier','20151','45.5','Fabrication & installation','drawing.jpg','https://res.cloudinary.com/example/image/upload/test.jpg']) assert.ok(email.includes(value),value);
});
test('requires phone, service and installation ZIP',()=>{
  for(const patch of [{phone:''},{zipCode:''},{service:''},{email:'invalid'},{squareFeet:'-1'},{projectType:'unknown'}]) assert.throws(()=>validateQuote({...base,...patch}));
});
test('accepts supply-only cabinet quote and selection',()=>{
  const data=validateQuote({...base,category:'Cabinets',service:'Cabinets only',zipCode:'',squareFeet:'',cabinetDetails:'Door style: Vista',images:[]});
  assert.match(data.notes,/Door style: Vista/);
  assert.equal(needsZip('Cabinets only'),false);
  assert.equal(needsZip('Cabinets & delivery'),true);
  assert.ok(serviceOptions('Cabinets').includes('Cabinets only'));
});
test('blocks malicious or malformed upload URLs and excess files',()=>{
  for(const secureUrl of ['http://res.cloudinary.com/example/image/upload/test.jpg','https://evil.example/test.jpg','https://res.cloudinary.com.evil.example/test.jpg','javascript:alert(1)']) assert.throws(()=>validateQuote({...base,images:[{publicId:'test',secureUrl}]}));
  assert.throws(()=>validateQuote({...base,images:Array(9).fill(base.images[0])}));
});
test('preserves older quote callers and non-ObjectId references',()=>{
  const data=validateQuote({name:'Legacy',email:'info@luxcabistones.com',productId:'legacy-reference',notes:'Legacy quote'});
  assert.match(data.notes,/Product reference: legacy-reference/);
  assert.match(data.notes,/Legacy quote/);
});
