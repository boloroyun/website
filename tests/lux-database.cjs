const check = require('../scripts/lux-database.cjs');
const assert = require('node:assert/strict');
const stage = 'cluster0.07bgi0g.mongodb.net';
const host = 'cluster0.oq0eluj.mongodb.net';
const make = (mode,h,n) => ({VERCEL:'1', VERCEL_ENV:mode, LUX_FRESH_DB_HOST:host,
  DATABASE_URL:'mongodb+srv://fixture:dummy@'+h+'/'+n+'?retryWrites=true&w=majority', CABINET_ESTIMATE_DB_NAME:n});
const prod = make('production',host,'lux_fresh_v1');
const preview = make('preview',stage,'lux_staging');
check(prod); check(preview);
check({DATABASE_URL:'mongodb://127.0.0.1:27017/lux_admin_ci'});
for(const bad of [{}, {...prod,LUX_FRESH_DB_HOST:stage}, {...prod, MONGODB_URI:preview.DATABASE_URL},
  {...preview, VERCEL_ENV:'production'}, {...prod,VERCEL_ENV:'preview'}, {...prod,CABINET_ESTIMATE_DB_NAME:'old'},
  {...prod,DATABASE_URL:'mongodb://localhost/lux_admin_ci'}, make('production',host,'old'),
  make('preview',stage,'old'), make('production',stage,'lux_fresh_v1'),
  {...prod,DATABASE_URL:prod.DATABASE_URL+'&tls=false'}, {...prod,LUX_FRESH_DB_HOST:''}]) {
  assert.throws(()=>check(bad),/isolation check failed/);
}
console.log('PASS database separation checks');

const verify = require('../scripts/lux-empty-check.cjs');
let connects=0;
class Empty {
  async connect(){ connects++; }
  db(){ return {databaseName:'lux_fresh_v1',listCollections:()=>({hasNext:async()=>false})}; }
  async close(){}
}
class Used extends Empty {
  db(){return {...super.db(),listCollections:()=>({hasNext:async()=>true})};}
}
(async()=>{
  await assert.rejects(verify(preview,Empty));
  assert.equal(connects,0);
  await verify(prod,Empty);
  await assert.rejects(verify(prod,Used),/Existing collections/);
  console.log('PASS first launch rejects occupied database');
})().catch(e=>{ console.error(e);process.exitCode=1; });

const configure = require('../scripts/lux-configure.cjs');
const isolated = {...prod, DATABASE_URL:'legacy', MONGODB_URI:'legacy', LUX_FRESH_DB_PASSWORD:'test/@:#%?'};
configure(isolated);
assert.equal(isolated.DATABASE_URL,isolated.MONGODB_URI);
const uri=new URL(isolated.DATABASE_URL);
assert.equal(uri.hostname,host);
assert.equal(uri.pathname,'/lux_fresh_v1');
assert.equal(decodeURIComponent(uri.password),'test/@:#%?');
assert.equal(uri.searchParams.get('authSource'),'admin');
assert.throws(()=>configure({...prod}));
assert.throws(()=>configure({...isolated,LUX_FRESH_DB_HOST:stage}));
assert.throws(()=>configure({...isolated,LUX_FRESH_DB_HOST:'invalid@'+host}));
assert.throws(()=>configure({...isolated,CABINET_ESTIMATE_DB_NAME:'legacy'}));
assert.throws(()=>configure({...preview,LUX_FRESH_DB_PASSWORD:'fixture'}));
const previewFixture={...preview,DATABASE_URL:preview.DATABASE_URL.replace('fixture:','lux_preview:'), ...{"LUX_PREVIEW_ISOLATED":"true","CABINET_ESTIMATES_ENABLED":"true","CABINET_PRIVATE_PHOTOS_ENABLED":"false","LUX_ADMIN_ESTIMATE_ORIGIN":"https://preview-disabled.invalid","RESEND_API_KEY":"re_preview_disabled_not_real","SMTP_HOST":"127.0.0.1","SMTP_PORT":"2525","SMTP_USER":"preview-disabled","SMTP_PASS":"preview-disabled","CLOUDINARY_CLOUD_NAME":"preview-disabled","CLOUDINARY_API_KEY":"preview-disabled","CLOUDINARY_API_SECRET":"preview-disabled","NEXT_PUBLIC_CRISP_WEBSITE_ID":"preview-disabled","ADMIN_API_BASE":"https://preview-disabled.invalid","NEXT_PUBLIC_ADMIN_API_BASE":"https://preview-disabled.invalid","NEXTAUTH_URL":"https://preview-disabled.invalid","SMTP_FROM":"preview@example.invalid","EMAIL_HOST":"127.0.0.1","EMAIL_PORT":"2525","EMAIL_USER":"preview-disabled","EMAIL_PASSWORD":"preview-disabled","EMAIL_FROM":"preview@example.invalid","NEXT_PUBLIC_SITE_URL":"https://preview-disabled.invalid","CRISP_IDENTIFIER":"preview-disabled","CRISP_KEY":"preview-disabled","INTERNAL_API_TOKEN":"preview-disabled"}, ...{"NEXTAUTH_SECRET":"fixture_only_not_a_real_secret_0_0123456789"}};
configure({...previewFixture});
const aliasFixture={...previewFixture,MONGODB_URI:previewFixture.DATABASE_URL.replace('retryWrites=true&w=majority','w=majority&retryWrites=true')};
configure(aliasFixture);
assert.equal(aliasFixture.MONGODB_URI,aliasFixture.DATABASE_URL);
const redundantCredential={...previewFixture,MONGODB_URI:previewFixture.DATABASE_URL.replace(':dummy@',':other_test_value@')};
configure(redundantCredential);
assert.equal(redundantCredential.MONGODB_URI,redundantCredential.DATABASE_URL);
for(const alias of [prod.DATABASE_URL,previewFixture.DATABASE_URL.replace('/lux_staging','/myapp'),previewFixture.DATABASE_URL+'&tls=false',previewFixture.DATABASE_URL.replace('lux_preview:','wrong:')]) {
  const invalid={...previewFixture,MONGODB_URI:alias};
  assert.throws(()=>configure(invalid),/isolation check failed|Unexpected staging account/);
  assert.equal(invalid.MONGODB_URI,alias);
}
assert.throws(()=>configure({...previewFixture,DATABASE_URL:previewFixture.DATABASE_URL.replace('lux_preview:','wrong:')}),/Unexpected staging account/);
console.log('PASS staging alias validates both destinations before canonicalizing');
for (const key of Object.keys({"LUX_PREVIEW_ISOLATED":"true","CABINET_ESTIMATES_ENABLED":"true","CABINET_PRIVATE_PHOTOS_ENABLED":"false","LUX_ADMIN_ESTIMATE_ORIGIN":"https://preview-disabled.invalid","RESEND_API_KEY":"re_preview_disabled_not_real","SMTP_HOST":"127.0.0.1","SMTP_PORT":"2525","SMTP_USER":"preview-disabled","SMTP_PASS":"preview-disabled","CLOUDINARY_CLOUD_NAME":"preview-disabled","CLOUDINARY_API_KEY":"preview-disabled","CLOUDINARY_API_SECRET":"preview-disabled","NEXT_PUBLIC_CRISP_WEBSITE_ID":"preview-disabled","ADMIN_API_BASE":"https://preview-disabled.invalid","NEXT_PUBLIC_ADMIN_API_BASE":"https://preview-disabled.invalid","NEXTAUTH_URL":"https://preview-disabled.invalid","SMTP_FROM":"preview@example.invalid","EMAIL_HOST":"127.0.0.1","EMAIL_PORT":"2525","EMAIL_USER":"preview-disabled","EMAIL_PASSWORD":"preview-disabled","EMAIL_FROM":"preview@example.invalid","NEXT_PUBLIC_SITE_URL":"https://preview-disabled.invalid","CRISP_IDENTIFIER":"preview-disabled","CRISP_KEY":"preview-disabled","INTERNAL_API_TOKEN":"preview-disabled"})) assert.throws(()=>configure({...previewFixture,[key]:'unexpected'}),/Staging integration isolation check failed/);
assert.throws(()=>configure({...previewFixture,NEXTAUTH_SECRET:''}),/test sign-in settings required/);
assert.throws(()=>configure({...previewFixture,VERCEL_GIT_COMMIT_REF:'main'}),/Unexpected preview target/);
assert.throws(()=>configure({...previewFixture,VERCEL_TARGET_ENV:'production'}),/Unexpected preview target/);
console.log('PASS staging-only integration isolation and test sign-in settings');
console.log('PASS production-only connection and password encoding');


// Readiness accepts only the reviewed catalog counts and administrator-only initial records.
const ready = require('../scripts/lux-ready-check.cjs');
const fixture={AdminUser:[{username:'boloroyun',active:true,permissions:['all'],email:'owner@example.invalid'}],User:[],LuxCabinetCatalog:[{_id:'jk',itemCount:451},{_id:'vita',itemCount:209},{_id:'adornus',itemCount:1125},{_id:'cnc',itemCount:1388},{_id:'fabuwood',itemCount:1461}],LuxCabinetPrivatePrice:Object.entries({vita:418,adornus:1125,cnc:19822}).flatMap(([brand,count])=>Array.from({length:count},()=>({brand,currency:'USD'})))};
function matches(x,filter){return Object.entries(filter).every(([k,v])=>v&&typeof v==='object'&&'$ne' in v?x[k]!==v.$ne:Array.isArray(x[k])?x[k].includes(v):x[k]===v);}
const fakeClient=records=>class{
  async connect(){}
  db(){return {databaseName:'lux_fresh_v1',listCollections:()=>({toArray:async()=>Object.keys(records).map(name=>({name}))}),collection:name=>({countDocuments:async(filter)=> (records[name]||[]).filter(x=>matches(x,filter)).length,aggregate:()=>({toArray:async()=>records[name]||[]})})};}
  async close(){}
};
(async()=>{
  const approved={...prod,LUX_EXPECT_LEGACY_ROLE_ADMINS:'0'};
  await ready(approved,fakeClient(fixture));
  for(const fixtureBad of [{...fixture,AdminUser:[]},{...fixture,Product:[{}]},{...fixture,User:[{role:'user'}]},{...fixture,LuxCabinetCatalog:fixture.LuxCabinetCatalog.slice(1)},{...fixture,LuxCabinetPrivatePrice:[]},{...fixture,AdminUser:[{...fixture.AdminUser[0],email:'admin@example.com'}]},{...fixture,AdminUser:[{...fixture.AdminUser[0],permissions:['read']}]},{...fixture,AdminUser:[...fixture.AdminUser,{active:false}]},{...fixture,LuxCabinetPrivatePrice:fixture.LuxCabinetPrivatePrice.slice(1)},{...fixture,LuxCabinetPrivatePrice:[{brand:'other',currency:'USD'},...fixture.LuxCabinetPrivatePrice.slice(1)]}])await assert.rejects(ready(approved,fakeClient(fixtureBad)));
  await assert.rejects(ready({...approved,LUX_EXPECT_LEGACY_ROLE_ADMINS:'1'},fakeClient(fixture)));
  await assert.rejects(ready(preview,fakeClient(fixture)));
  console.log('PASS prepared release verifies accounts, catalog counts and empty customer data');
})().catch(e=>{console.error(e);process.exitCode=1;});
