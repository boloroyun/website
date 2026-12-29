import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';

/**
 * Middleware to handle authentication and route protection
 */
export async function middleware(req: NextRequest) {
  // We've removed the aggressive console overriding as it was breaking functionality
  // Logging is now handled more safely through the logger.ts utility

  // A hosted staging preview is for guest catalog/cart evaluation only.
  // Disable all legacy write/auth/integration endpoints; no real customer data.
  if (process.env.VERCEL_ENV === 'preview') {
    const path=req.nextUrl.pathname;
    const read=req.method==='GET'||req.method==='HEAD';
    const denied=()=>NextResponse.json({error:'Disabled in private staging preview'}, {status:403,headers:{'Cache-Control':'no-store'}});
    if (!read && !(req.method==='POST' && path==='/api/cabinets/estimate')) return denied();
    if (read && path==='/api/auth/session') return NextResponse.json({});
    if (read && path.startsWith('/api/')) {
      if (!/^\/api\/cabinets\/[^/]+\/catalog$/.test(path)) return denied();
      return NextResponse.next();
    }
    if (read && !/^\/(?:cabinets|countertops|contact|quote|images|fonts|icons|assets)(?:\/|$)/.test(path) && path!=='/' && !/\.(?:svg|png|jpg|jpeg|webp|avif|ico|woff2?|css|js|txt)$/.test(path)) return NextResponse.redirect(new URL('/',req.url));
    return NextResponse.next();
  }

  // Continue with normal middleware processing
  // Cast req to any to avoid type conflicts between Next.js and NextAuth
  const token = await getToken({ req: req as any });
  const isAuthenticated = !!token;

  // Protected routes
  const protectedPaths = ['/profile', '/order', '/payment'];
  const path = req.nextUrl.pathname;

  const isApiAuthRoute = path.startsWith('/api/auth');
  const isProtectedRoute = protectedPaths.some((prefix) =>
    path.startsWith(prefix)
  );

  // Allow API authentication routes
  if (isApiAuthRoute) {
    return NextResponse.next();
  }

  // Protect profile routes
  if (isProtectedRoute && !isAuthenticated) {
    const redirectUrl = new URL('/auth/signin', req.url);
    redirectUrl.searchParams.set('callbackUrl', req.url);
    return NextResponse.redirect(redirectUrl);
  }

  // If already authenticated and trying to access login
  if (isAuthenticated && path.startsWith('/auth/signin')) {
    return NextResponse.redirect(new URL('/', req.url));
  }

  return NextResponse.next();
}

// See: https://nextjs.org/docs/app/building-your-application/routing/middleware#matcher
export const config = {
  // Match all request paths except for those starting with:
  // - _next/static (static files)
  // - _next/image (image optimization files)
  // - favicon.ico (favicon file)
  matcher: '/((?!_next/static|_next/image|favicon.ico).*)',
};
