'use strict';
const configure = require('./lux-configure.cjs');
async function beforeBuild(env){
  configure(env);
  if (env.VERCEL_ENV === 'preview') { await require('./lux-preview-ready.cjs')(env,require('mongodb').MongoClient); return; }
  if(env.VERCEL_ENV !== 'production') return;
  if(env.LUX_ADMIN_ESTIMATE_ORIGIN !== 'https://admin.luxcabistones.com' ||
    env.CABINET_ESTIMATES_ENABLED !== 'true' || env.CABINET_PRIVATE_PHOTOS_ENABLED !== 'true') {
    throw Error('Missing estimate settings');
  }
  if(!env.RESEND_API_KEY && !(env.SMTP_HOST && env.SMTP_PORT && env.SMTP_USER && env.SMTP_PASS && env.SMTP_FROM)) throw Error('Mail configuration incomplete');
  if(env.LUX_INITIAL_LAUNCH === 'complete') return;
  if(env.LUX_INITIAL_LAUNCH !== 'prepared') throw Error('Initial release requires owner-approved prepared data');
  await require('./lux-ready-check.cjs')(env,require('mongodb').MongoClient);
}
beforeBuild(process.env).catch(error=>{
  const kind = error.code === 18 || error.code === 8000 ? 'authentication' :
    error.code === 13 ? 'database permissions' :
    ['ENOTFOUND','ENODATA','ESERVFAIL'].includes(error.code) ? 'DNS' :
    error.name === 'MongoServerSelectionError' ? 'network or cluster availability' :
    error.message === 'Existing collections' ? 'database already in use' : 'configuration or database access';
  console.error('LUX release stopped: '+kind);
  process.exitCode=1;
});
