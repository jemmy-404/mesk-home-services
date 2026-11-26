import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const COOKIE_NAME = 'mesk_admin_token';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isAdminPage = pathname.startsWith('/admin') && pathname !== '/admin/login';
  const isAdminApi = pathname.startsWith('/api/admin') && !pathname.startsWith('/api/admin/auth');
  const isLoginPage = pathname === '/admin/login';

  const token = request.cookies.get(COOKIE_NAME)?.value;
  const envJwtSecret = process.env.JWT_SECRET?.trim();

  let isEdgeAuthenticated = false;
  let hasCookieStructure = false;

  if (token) {
    const parts = token.split('.');
    hasCookieStructure = parts.length === 3 && parts.every((p) => p.length > 0);

    // If JWT_SECRET env var is set, verify signature directly in Edge runtime
    if (envJwtSecret && hasCookieStructure) {
      try {
        await jwtVerify(token, new TextEncoder().encode(envJwtSecret));
        isEdgeAuthenticated = true;
      } catch {
        isEdgeAuthenticated = false;
      }
    }
  }

  // Forward pathname so Server Component layouts can inspect current admin route safely
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-pathname', pathname);

  // Only redirect from /admin/login in Edge if cryptographically verified via env secret
  // (Otherwise Server Component /admin/login checks DB-backed secret to prevent loops)
  if (isLoginPage && isEdgeAuthenticated) {
    return NextResponse.redirect(new URL('/admin', request.url));
  }

  const passesEdgeGate = envJwtSecret ? isEdgeAuthenticated : hasCookieStructure;

  // Unauthenticated user accessing protected admin routes
  if ((isAdminPage || isAdminApi) && !passesEdgeGate) {
    if (isAdminApi) {
      return NextResponse.json({ error: 'يرجى تسجيل الدخول أولاً (Unauthorized)' }, { status: 401 });
    }
    const loginUrl = new URL('/admin/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
};
