'use strict';
// Run before Next.js loads pages. Never include connection strings in errors.
function checkDatabase(env) {
  const fail = () => { throw new Error('LUX database isolation check failed. Verify the deployment target, host and database name.'); };
  const raw = env.DATABASE_URL;
  if (!raw || (env.MONGODB_URI && env.MONGODB_URI !== raw)) fail();
  let url;
  try { url = new URL(raw); } catch { fail(); }
  if (url.hash || url.pathname.includes('%') || /\/(?:\.|%2e){1,2}\//i.test(raw)) fail();
  const local = !env.VERCEL && !env.VERCEL_ENV && !env.VERCEL_TARGET_ENV &&
    url.protocol === 'mongodb:' && ['localhost','127.0.0.1','[::1]'].includes(url.hostname);
  if (local && ['/lux_admin_ci','/lux_cabinet_ci','/lux_local'].includes(url.pathname)) return;
  const production = env.VERCEL_ENV === 'production';
  const name = production ? 'lux_fresh_v1' : 'lux_staging';
  const staging = 'cluster0.07bgi0g.mongodb.net';
  const host = production ? env.LUX_FRESH_DB_HOST : staging;
  if (!host || (production && host !== 'cluster0.oq0eluj.mongodb.net') || !/^[a-z0-9-]+\.[a-z0-9-]+\.mongodb\.net$/.test(host) ||
      url.protocol !== 'mongodb+srv:' || url.hostname !== host || url.port || !url.username || !url.password ||
      url.pathname !== '/' + name || env.CABINET_ESTIMATE_DB_NAME !== name) fail();
  for (const k of url.searchParams.keys()) {
    if (!['retryWrites','w','appName','authSource','maxPoolSize','readPreference'].includes(k)) fail();
  }
  if (url.searchParams.getAll('authSource').some(v => v !== 'admin')) fail();
}
module.exports = checkDatabase;
