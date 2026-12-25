// Validate the effective database connection in every Node.js server instance,
// not only during Next.js build configuration. Never expose credentials.
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const configure = require('./scripts/lux-configure.cjs');
    configure(process.env);
  }
}
