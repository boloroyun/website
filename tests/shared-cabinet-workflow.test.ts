import {stoneCatalog,stoneCatalogKey} from '../lib/stone-catalog';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {addBasketLine,basketLineKey,restoreBasket,publicBasketPayload,BASKET_KEY,readBasket} from '../lib/cabinet-estimate-basket';
import {cabinetBrands} from '../lib/cabinet-brands';
import {publicBrandCatalog} from '../lib/brand-catalog';
import {neededCatalogs,validateCabinetRequest,cabinetAdminLink} from '../lib/cabinet-estimate-request';
import {processCabinetRequest,type CabinetRequestRecord,type RequestPorts,type Mail} from '../lib/cabinet-request-workflow';

const a={kind:'catalog',brandSlug:'21st-century',styleSlug:'vista',sku:'B09',quantity:1};
const b={...a,styleSlug:'willow'};
const c={kind:'catalog',brandSlug:'vita',styleSlug:'emerald-white',sku:'CI-WALL',quantity:2};
const d={kind:'manual',brandSlug:'cnc',styleSlug:'help-me-choose',category:'Wall cabinet',width:30,height:42,quantity:2};
const vita=cabinetBrands.find(b=>b.slug==='vita')!;
const catalog=publicBrandCatalog({brand:vita,source:'Synthetic catalog',specifications:[],items:[{sku:'CI-WALL',label:'Test wall cabinet',category:'Wall cabinets',catalogPage:1,dimensions:'30 W x 42 H x 12 D'}]},'vita');
const lookup=(slug:string)=>slug==='vita'?catalog:null;
const contact={formVersion:2,requestId:randomUUID(),name:'Synthetic <Customer>',email:'customer@example.test',phone:'2025550101',service:'Cabinets only'};
const req={...contact,mode:'cart',items:[a,b,c,d]};

test('one mixed cart stores exact styles, multiple brands and measured items independently',()=>{
  let items=addBasketLine([],a);
  for(const x of [b,c,d,a,d])items=addBasketLine(items,x);
  assert.equal(items.length,4);
  assert.equal(new Set(items.map(basketLineKey)).size,4);
  assert.deepEqual(items.map(x=>x.quantity),[2,1,2,4]);
  assert.deepEqual(readBasket(JSON.stringify({items,requestId:contact.requestId}),randomUUID).items,items);
  assert.throws(()=>addBasketLine(items,{...a,quantity:99}));
});
test('legacy carts consolidate without losing prior selections or re-adding them after refresh',()=>{
  const data=new Map([['lux:21st-century-estimate:v1',JSON.stringify({styleSlug:'vista',items:[{sku:'B09',quantity:1}]})],['lux:vita-estimate:v1',JSON.stringify({styleSlug:'emerald-white',items:[{sku:'CI-WALL',quantity:2}]})],['lux:cnc-measured-estimate:v1',JSON.stringify({styleSlug:'help-me-choose',items:[d]})]]);
  const storage={getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>{data.set(k,v);}};
  const first=restoreBasket(storage,randomUUID).draft,second=restoreBasket(storage,randomUUID).draft;
  assert.equal(first.items.length,3);
  assert.deepEqual(second,first);
  storage.setItem(BASKET_KEY,JSON.stringify({...second,items:[],requestId:randomUUID()}));
  assert.equal(restoreBasket(storage,randomUUID).draft.items.length,0);
});
test('public payload excludes private prices and untrusted display data',()=>{
  const items=addBasketLine([],{...a,listPriceCents:5,display:{image:'https://unknown.example/photo.jpg',label:'Fake',dealerCost:123}});
  assert.ok(!JSON.stringify(items).includes('dealerCost'));
  assert.ok(!JSON.stringify(items).includes('unknown.example'));
  assert.deepEqual(publicBasketPayload(items),[a]);
  const valid=validateCabinetRequest({...req,items:[{...a,listPriceCents:1,display:{label:'Falsified'}},b,c,d]},lookup);
  assert.equal(valid.items.length,4);
  assert.notEqual(valid.items[0].display.label,'Falsified');
  assert.ok(!JSON.stringify(valid).includes('listPriceCents'));
  assert.deepEqual(neededCatalogs(req),['vita']);
  assert.throws(()=>validateCabinetRequest({...req,items:[a,a]},lookup));
  assert.throws(()=>validateCabinetRequest({...req,items:[{...a,sku:'NOT-REAL'}]},lookup));
  assert.throws(()=>validateCabinetRequest(req,()=>null));
});
test('unknown size request is accepted with brand preference and photo; cart must not be silently ignored',()=>{
  const image=JSON.parse(readFileSync(new URL('./synthetic-private-photo.json',import.meta.url),'utf8'));
  const help=validateCabinetRequest({...contact,mode:'help',items:[],preference:{brandSlug:'vita',styleSlug:'emerald-white'},privatePhotos:[image]},lookup);
  assert.equal(help.mode,'help');assert.equal(help.items.length,0);
  assert.equal(help.preference?.styleName,'Emerald White');assert.equal(help.privatePhotos.length,1);
  assert.throws(()=>validateCabinetRequest({...req,images:[{publicId:'external',secureUrl:'https://res.cloudinary.com/example/image/upload/example.jpg'}]},lookup));
  assert.throws(()=>validateCabinetRequest({...req,mode:'help'},lookup));
  assert.throws(()=>validateCabinetRequest({...req,mode:'cart',items:[]},lookup));
});
function mockPorts(){
  const db=new Map<string,CabinetRequestRecord>(),mails:Mail[]=[];
  const ports:RequestPorts={adminOrigin:'https://admin.example.test',ownerEmail:'info@luxcabistones.com',
    insert:async record=>{const existing=db.get(record._id);if(existing)return {created:false,record:existing};db.set(record._id,record);return {created:true,record};},
    updateMail:async(id,status)=>{Object.assign(db.get(id)!,status);},
    send:async mail=>{assert.ok(db.size>0,'save before messaging');mails.push(mail);return true;}
  };
  return {db,mails,ports};
}
test('save before email, owner CTA is escaped and private, duplicates cannot send twice',async()=>{
  const {db,mails,ports}=mockPorts(),valid=validateCabinetRequest(req,lookup);
  const result=await processCabinetRequest(valid,ports);
  assert.ok(result.success);if(!result.success)throw Error('Unexpected conflict');
  assert.equal(result.notification,'accepted');assert.equal(db.size,1);assert.equal(mails.length,2);
  assert.equal(mails[0].to,'info@luxcabistones.com');
  assert.match(mails[0].html!,/Open Estimate/);
  assert.match(mails[0].html!,/Synthetic &lt;Customer&gt;/);
  assert.ok(mails[0].text.includes(cabinetAdminLink(ports.adminOrigin,result.quoteId)));
  assert.ok(!mails[1].text.includes('admin.example.test'));
  await processCabinetRequest(valid,ports);assert.equal(mails.length,2);
  assert.deepEqual(await processCabinetRequest({...valid,notes:'Different content'},ports),{success:false,conflict:true});
  assert.throws(()=>cabinetAdminLink('http://admin.example.test',result.quoteId));
});
test('failed email preserves saved request, failed storage sends nothing',async()=>{
  const {db,mails,ports}=mockPorts(),valid=validateCabinetRequest(req,lookup);
  const failed=await processCabinetRequest(valid,{...ports,send:async()=>{throw Error('mock mail failure');}});
  assert.ok(failed.success);if(!failed.success)throw Error('Unexpected conflict');
  assert.equal(failed.notification,'failed');assert.equal(db.size,1);
  await assert.rejects(()=>processCabinetRequest(valid,{...ports,insert:async()=>{throw Error('mock DB failure');}}));
  assert.equal(mails.length,0);
});

test('private photos save atomically with estimate but stay out of all mail content',async()=>{
  const image=JSON.parse(readFileSync(new URL('./synthetic-private-photo.json',import.meta.url),'utf8'));
  const valid=validateCabinetRequest({...contact,requestId:randomUUID(),mode:'help',items:[],privatePhotos:[image]},lookup);
  const {db,mails,ports}=mockPorts(),result=await processCabinetRequest(valid,ports);
  assert.ok(result.success);const record=Array.from(db.values())[0];
  assert.equal(record.privatePhotoCount,1);
  assert.equal(record.privatePhotos.length,1);
  assert.equal(mails.length,2);
  assert.match(mails[0].text,/Private project photos: 1/);
  for(const mail of mails){assert.ok(!JSON.stringify(mail).includes(record.privatePhotos[0].jpegBase64));assert.ok(!JSON.stringify(mail).includes('res.cloudinary.com'));}
});

test('one project keeps the cabinet, matching vanity and verified supplier stone',()=>{
  const stone=stoneCatalog[0];
  const top={kind:'manual',category:'Countertop',brandSlug:'countertops',styleSlug:'slab',stoneKey:stoneCatalogKey(stone),quantity:1};
  const vanity={kind:'manual',brandSlug:a.brandSlug,styleSlug:a.styleSlug,category:'Vanity cabinet',width:36,depth:21,quantity:1};
  const items=addBasketLine(addBasketLine(addBasketLine([],a),vanity),top);
  const restored=readBasket(JSON.stringify({items}),randomUUID);
  const input={...req,items:publicBasketPayload(restored.items),service:'Materials only'};
  const saved=validateCabinetRequest(input,lookup);
  assert.equal(saved.items.length,3);
  assert.equal(saved.items[1].display.label,'Vanity cabinet');
  assert.equal(saved.items[2].display.styleName,stone.name);
  assert.ok(saved.items[2].display.brandName.includes(stone.supplier));
  assert.equal(addBasketLine(items,top)[2].quantity,2);
  assert.throws(()=>validateCabinetRequest({...input,items:[{...top,stoneKey:'["unknown","","","unlisted"]'}]},lookup));
  assert.throws(()=>addBasketLine(items,{...top,quantity:-1}));
});
