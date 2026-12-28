'use strict';
// Initial release gate: prepared data only, no legacy/customer/estimate records.
const check = require('./lux-database.cjs');
const EXPECTED_CATALOGS = Object.freeze({jk:451,vita:209,adornus:1125,cnc:1388,fabuwood:1461});
const EXPECTED_PRIVATE_PRICES = Object.freeze({vita:418,adornus:1125,cnc:19822});
const EXPECTED_PRIVATE_TOTAL = 21365;
const ALLOWED = new Set(['AdminUser','LuxCabinetCatalog','LuxCabinetPrivatePrice']);
async function verify(env,MongoClient){
  check(env);
  if(env.VERCEL_ENV!=='production'||env.LUX_EXPECT_LEGACY_ROLE_ADMINS!=='0') throw new Error('Owner-approved owner-only migration required');
  const client=new MongoClient(env.DATABASE_URL,{serverSelectionTimeoutMS:5000,maxPoolSize:1});
  try {
    await client.connect();
    const db=client.db();
    if(db.databaseName!=='lux_fresh_v1')throw new Error('Unexpected target');
    const collections=await db.listCollections({},{nameOnly:true}).toArray();
    for(const {name} of collections){
      if(!name.startsWith('system.')&&!ALLOWED.has(name)&&await db.collection(name).countDocuments({}, {limit:1}))throw new Error('Unexpected existing records');
    }
    const admins=db.collection('AdminUser');
    if(await admins.countDocuments({})!==1||await admins.countDocuments({username:'boloroyun',active:true,permissions:'all',email:{$ne:'admin@example.com'}})!==1)throw new Error('Administrator preservation incomplete');
    const users=db.collection('User');
    if(await users.countDocuments({})!==0)throw new Error('Unexpected legacy users');
    const catalog=db.collection('LuxCabinetCatalog');
    const counts=await catalog.aggregate([{$project:{_id:1,itemCount:{$size:{$ifNull:['$items',[]]}}}}]).toArray();
    if(counts.length!==Object.keys(EXPECTED_CATALOGS).length||counts.some(c=>EXPECTED_CATALOGS[c._id]!==c.itemCount))throw new Error('2026 catalog import incomplete');
    const prices=db.collection('LuxCabinetPrivatePrice');
    if(await prices.countDocuments({})!==EXPECTED_PRIVATE_TOTAL)throw new Error('Private reference pricing import incomplete');
    for(const [brand,count] of Object.entries(EXPECTED_PRIVATE_PRICES)){
      if(await prices.countDocuments({brand,currency:'USD'})!==count)throw new Error('Private reference pricing brand counts incomplete');
    }
    console.log('Fresh production preparation verified: one approved active owner, zero legacy users, five catalog imports and 21,365 private reference rows; no other populated collections');
  } finally {await client.close();}
}
module.exports=verify;
