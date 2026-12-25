// One-time pre-release check only. An existing collection blocks a fresh launch.
const check = require('./lux-database.cjs');
async function verify(env, MongoClient) {
  check(env);
  if (env.VERCEL_ENV !== 'production') throw Error('Production candidate required');
  const client = new MongoClient(env.DATABASE_URL,{serverSelectionTimeoutMS:5000,maxPoolSize:1});
  try {
    if (client.db().databaseName !== 'lux_fresh_v1') throw Error('Unexpected target');
    await client.connect();
    if (await client.db().listCollections({}, {nameOnly:true}).hasNext()) throw Error('Existing collections');
  } finally { await client.close(); }
}
module.exports = verify;
if (require.main === module) verify(process.env,require('mongodb').MongoClient)
  .then(()=>console.log('No collections visible in the fresh candidate database.'))
  .catch(()=>{console.error('Fresh database could not be confirmed empty. Stop release.');process.exitCode=1;});
