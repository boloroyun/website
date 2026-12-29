'use strict';
// Read only: a Vercel Preview must reach the staging database, never a production host.
// No records, indexes, credentials or network authorization are changed here.
module.exports = async function previewCheck(env, MongoClient) {
  if (env.VERCEL_ENV !== 'preview') throw Error('Not a staging preview');
  require('./lux-configure.cjs')(env);
  const client = new MongoClient(env.DATABASE_URL,{serverSelectionTimeoutMS:10000});
  try {
    await client.connect();
    const db = client.db();
    if (db.databaseName !== 'lux_staging') throw Error('Unexpected staging data');
    await db.command({ping:1});
    for (const name of ['AdminUser','AdminSession','User','WebsiteAccount','Account','Session','Product','Order','WebsiteOrder','QuoteRequest','Quote','LuxCabinetPrivatePrice']) {
      if (await db.collection(name).countDocuments({}, {limit:1})) throw Error('Unexpected staging data');
    }
    // The only allowed preview estimate records contain synthetic email addresses and no project photos.
    if (await db.collection('LuxCabinetEstimateRequest').countDocuments(
      {$or:[{email:{$not:/^[^@]+@example\.(test|invalid)$/i}},{privatePhotoCount:{$ne:0}}]}, {limit:1})) throw Error('Unexpected staging data');
    const allowed = ['jk','vita','adornus','cnc','fabuwood'];
    const catalogCount = await db.collection('LuxCabinetCatalog').countDocuments({_id:{$in:allowed}});
    console.log('LUX STAGING: read-only connectivity and data safety verified; detailed catalog brands: '+catalogCount);
  } finally { await client.close(); }
};
