'use strict';
// Initial release gate: prepared data only, no legacy/customer/estimate records.
const check = require('./lux-database.cjs');
const EXPECTED_CATALOGS = Object.freeze({jk:451,vita:209,adornus:1125,cnc:1388,fabuwood:1461});
const ALLOWED = new Set(['AdminUser','User','LuxCabinetCatalog','LuxCabinetPrivatePrice']);
async function verify(env,MongoClient){
  check(env);
  if(env.VERCEL_ENV!=='production'||!/^0$|^[1-9][0-9]*$/.test(env.LUX_EXPECT_LEGACY_ROLE_ADMINS||'')) throw new Error('Owner-approved admin counts required');
  const privileged=Number(env.LUX_EXPECT_LEGACY_ROLE_ADMINS);
  if(!Number.isSafeInteger(privileged)||privileged>100)throw new Error('Invalid approved count');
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
    if(await admins.countDocuments({})!==2||await admins.countDocuments({active:true})<1)throw new Error('Administrator preservation incomplete');
    const users=db.collection('User');
    if(await users.countDocuments({})!==privileged||await users.countDocuments({role:'admin'})!==privileged)throw new Error('Unexpected legacy users');
    const catalog=db.collection('LuxCabinetCatalog');
    const counts=await catalog.aggregate([{$project:{_id:1,itemCount:{$size:{$ifNull:['$items',[]]}}}}]).toArray();
    if(counts.length!==Object.keys(EXPECTED_CATALOGS).length||counts.some(c=>EXPECTED_CATALOGS[c._id]!==c.itemCount))throw new Error('2026 catalog import incomplete');
    if(!await db.collection('LuxCabinetPrivatePrice').countDocuments({}, {limit:1}))throw new Error('Private reference pricing import incomplete');
    console.log('Fresh production preparation verified: approved administrator counts and five catalog imports; no other populated collections');
  } finally {await client.close();}
}
module.exports=verify;
