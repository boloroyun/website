'use strict';
const check = require('./lux-database.cjs');

// Set both driver inputs before loading app modules, including serverless cold starts.
// Existing Vercel connection settings remain untouched for the previous deployment.
function configure(env) {
  if (env.VERCEL_ENV !== 'production') {
    if (env.LUX_FRESH_DB_PASSWORD) throw Error('Production secret outside production');
    check(env);
    if (env.VERCEL_ENV === 'preview') require('./lux-preview-config.cjs')(env);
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
