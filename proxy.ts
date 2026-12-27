import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Next.js 16 Proxy (formerly Middleware) for Admin Subdomain Routing
 *
 * - Requests to `admin.*` (e.g. `admin.superclasicoarena.com` or `admin.localhost:3000`):
 *   Rewrites `/` directly to `/admin`.
 * - Requests to `localhost`, `127.0.0.1`, or `*.vercel.app`:
 *   Allows direct access to `/admin` (and `/admin/*`) without redirecting.
 * - Requests to the production main domain (`superclasicoarena.com` / `www.superclasicoarena.com`):
 *   Redirects `/admin` (and `/admin/*`) to `/`.
 */
export function proxy(request: NextRequest) {
  const hostHeader = (
    request.headers.get('x-forwarded-host') ||
    request.headers.get('host') ||
    request.nextUrl.host ||
    ''
  ).toLowerCase();

  const hostname = hostHeader.split(':')[0];
  const { pathname } = request.nextUrl;

  const isAdminSubdomain = hostname.startsWith('admin.');
  const isAllowedDirectAdminHost =
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname.endsWith('.localhost') ||
    hostname.endsWith('.vercel.app');
  const isMainProductionDomain =
    hostname === 'superclasicoarena.com' ||
    hostname === 'www.superclasicoarena.com';

  // 1. Admin subdomain routing: rewrite root `/` to `/admin`
  if (isAdminSubdomain) {
    if (pathname === '/') {
      const rewriteUrl = request.nextUrl.clone();
      rewriteUrl.pathname = '/admin';
      return NextResponse.rewrite(rewriteUrl);
    }
    return NextResponse.next();
  }

  // 2. Allow direct `/admin` access on localhost, 127.0.0.1, and *.vercel.app
  if (isAllowedDirectAdminHost) {
    return NextResponse.next();
  }

  // 3. Production main domain: redirect `/admin` (and `/admin/*`) to `/`
  if (isMainProductionDomain && (pathname === '/admin' || pathname.startsWith('/admin/'))) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = '/';
    redirectUrl.search = '';
    return NextResponse.redirect(redirectUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except API routes, Next.js internals,
     * and static assets in public/ (e.g. logo.png, favicon.ico).
     */
    '/((?!api|_next/static|_next/image|favicon\\.ico|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico)$).*)',
  ],
};
