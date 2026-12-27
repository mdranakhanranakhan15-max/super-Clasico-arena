import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Next.js 16 Proxy (formerly Middleware) for Admin Subdomain Routing
 *
 * - Requests to `admin.*` (e.g. `admin.yourdomain.com` or `admin.localhost:3000`):
 *   Rewrites `/` directly to `/admin`.
 * - Requests to the main production domain (not starting with `admin.` and not `localhost`):
 *   Blocks direct access to `/admin` (and `/admin/*`) by redirecting to `/`.
 * - Local development (`localhost` / `127.0.0.1`):
 *   Allows direct access to `/admin` as well as `admin.localhost:3000`.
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
  const isLocalhost =
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname.endsWith('.localhost');

  // 1. Admin subdomain routing: rewrite root `/` to `/admin`
  if (isAdminSubdomain) {
    if (pathname === '/') {
      const rewriteUrl = request.nextUrl.clone();
      rewriteUrl.pathname = '/admin';
      return NextResponse.rewrite(rewriteUrl);
    }
    return NextResponse.next();
  }

  // 2. Main production domain: block direct `/admin` access
  if (!isLocalhost && (pathname === '/admin' || pathname.startsWith('/admin/'))) {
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
