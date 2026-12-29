'use strict';
const check = require('./lux-database.cjs');

// Set both driver inputs before loading app modules, including serverless cold starts.
// Existing Vercel connection settings remain untouched for the previous deployment.
function configure(env) {
  if (env.VERCEL_ENV !== 'production') {
    if (env.LUX_FRESH_DB_PASSWORD) throw Error('Production secret outside production');
    if (env.VERCEL_ENV === 'preview') {
      const stagingAccount = env.VERCEL_TARGET_ENV === 'lux-shared-staging' ? 'lux_shared_preview' : 'lux_preview';
      require('./lux-preview-config.cjs')(env);
      // Prisma's DATABASE_URL is the authoritative staging connection. Validate
      // BOTH supplied destinations independently before normalizing the alias.
      // An alternate host, database, options or account is still rejected.
      check({...env, MONGODB_URI:undefined});
      if (new URL(env.DATABASE_URL).username !== stagingAccount) throw Error('Unexpected staging account');
      if (env.MONGODB_URI) {
        check({...env, DATABASE_URL:env.MONGODB_URI, MONGODB_URI:undefined});
        if (new URL(env.MONGODB_URI).username !== stagingAccount) throw Error('Unexpected staging account');
      }
      env.MONGODB_URI = env.DATABASE_URL;
      check(env);
      return;
    }
    check(env);
    return;
  }
  const password = env.LUX_FRESH_DB_PASSWORD;
  const host = env.LUX_FRESH_DB_HOST;
  if (!password || !host || env.CABINET_ESTIMATE_DB_NAME !== 'lux_fresh_v1' ||
      !/^[a-z0-9-]+\.[a-z0-9-]+\.mongodb\.net$/.test(host) ||
      (env.VERCEL_TARGET_ENV && env.VERCEL_TARGET_ENV !== 'production')) {
    throw Error('Missing or invalid fresh production configuration');
  }
  const uri = 'mongodb+srv://lux_website:' + encodeURIComponent(password) + '@' + host +
    '/lux_fresh_v1?authSource=admin&retryWrites=true&w=majority';
  check({VERCEL_ENV:'production', DATABASE_URL:uri, MONGODB_URI:uri,
    CABINET_ESTIMATE_DB_NAME:env.CABINET_ESTIMATE_DB_NAME,LUX_FRESH_DB_HOST:host});
  env.DATABASE_URL = uri;
  env.MONGODB_URI = uri;
}
module.exports = configure;
