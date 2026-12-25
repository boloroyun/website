/** Server-only effective database URL, checked at the point of connection. */
export function configureLuxDatabase(): string {
  const configure = require('../scripts/lux-configure.cjs');
  configure(process.env);
  return process.env.DATABASE_URL as string;
}
