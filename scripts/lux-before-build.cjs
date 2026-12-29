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

function reportSafePreviewFailure(error,env) {
  const target=env.VERCEL_ENV==='preview'?'preview':env.VERCEL_ENV==='production'?'production':'missing-or-other';
  const targetFlag=env.VERCEL_TARGET_ENV ? (['preview','lux-shared-staging'].includes(env.VERCEL_TARGET_ENV)?env.VERCEL_TARGET_ENV:'not-preview'):'unset';
  let parsed=false,hostMatches=false,pathMatches=false,credentialsPresent=false;
  try { const url=new URL(env.DATABASE_URL); parsed=true;hostMatches=url.hostname==='cluster0.07bgi0g.mongodb.net';pathMatches=url.pathname==='/lux_staging';credentialsPresent=!!url.username&&!!url.password; } catch {}
  console.error('LUX preview check: '+JSON.stringify({target,targetFlag,branchMatches:['feature/lux-fresh-start-20261221','feature/lux-shared-backend-20261228'].includes(env.VERCEL_GIT_COMMIT_REF),isolationFlag:env.LUX_PREVIEW_ISOLATED==='true',databaseNameMatches:env.CABINET_ESTIMATE_DB_NAME==='lux_staging',databaseUrlPresent:!!env.DATABASE_URL,parsed,hostMatches,pathMatches,credentialsPresent,driverUrisMatch:!env.MONGODB_URI||env.MONGODB_URI===env.DATABASE_URL,productionSecretPresent:!!env.LUX_FRESH_DB_PASSWORD}));
  const message=String(error?.message??'');
  const known=/^Staging integration isolation check failed: [A-Z_][A-Z0-9_]*$/;
  if(known.test(message)||['Staging-only test sign-in settings required','Unexpected preview target','Unexpected staging data','Not a staging preview','LUX database isolation check failed. Verify the deployment target, host and database name.'].includes(message)) console.error('LUX preview failure: '+message);
  else if(error?.name==='MongoServerSelectionError')console.error('LUX preview failure: Atlas staging network or cluster unavailable.');
  else if(error?.code===18||error?.code===8000)console.error('LUX preview failure: staging database authentication.');
  else if(error?.code===13)console.error('LUX preview failure: staging database permissions.');
  else if(['MongoParseError','MongoInvalidArgumentError'].includes(error?.name))console.error('LUX preview failure: staging database connection format.');
  else if(['ENOTFOUND','ENODATA','ESERVFAIL'].includes(error?.code))console.error('LUX preview failure: staging DNS.');
  else console.error('LUX preview failure: other preflight check.');
}
beforeBuild(process.env).catch(error=>{reportSafePreviewFailure(error,process.env);process.exitCode=1;});
