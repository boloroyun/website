const check = require('../scripts/lux-database.cjs');
const assert = require('node:assert/strict');
const stage = 'cluster0.07bgi0g.mongodb.net';
const host = 'example.dummy.mongodb.net';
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
