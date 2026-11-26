import { NextRequest, NextResponse } from 'next/server';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { ADMIN_COOKIE_NAME, getGoogleAuthConfig, signAdminToken } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const OAUTH_STATE_COOKIE = 'mesk_oauth_state';
const GOOGLE_JWKS = createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'));

function resolveOrigin(request: NextRequest): string {
  const forwardedHost = request.headers.get('x-forwarded-host');
  const host = forwardedHost || request.headers.get('host');
  const forwardedProto = request.headers.get('x-forwarded-proto');
  if (host) {
    const proto = forwardedProto || (host.includes('localhost') ? 'http' : 'https');
    return `${proto}://${host}`;
  }
  return request.nextUrl.origin;
}

function redirectWithError(origin: string, code: string, extra?: Record<string, string>) {
  const url = new URL('/admin/login', origin);
  url.searchParams.set('error', code);
  if (extra) {
    for (const [k, v] of Object.entries(extra)) {
      url.searchParams.set(k, v);
    }
  }
  const res = NextResponse.redirect(url);
  res.cookies.delete(OAUTH_STATE_COOKIE);
  return res;
}

export async function GET(request: NextRequest) {
  const origin = resolveOrigin(request);
  const { searchParams } = request.nextUrl;

  const oauthError = searchParams.get('error');
  if (oauthError) {
    return redirectWithError(origin, 'oauth_denied');
  }

  const code = searchParams.get('code');
  const returnedState = searchParams.get('state');
  const rawStateCookie = request.cookies.get(OAUTH_STATE_COOKIE)?.value;

  if (!code || !returnedState || !rawStateCookie) {
    return redirectWithError(origin, 'invalid_state');
  }

  let savedState = '';
  let redirectPath = '/admin';
  try {
    const parsed = JSON.parse(rawStateCookie);
    savedState = parsed.state || '';
    if (
      typeof parsed.redirectPath === 'string' &&
      parsed.redirectPath.startsWith('/') &&
      !parsed.redirectPath.startsWith('//')
    ) {
      redirectPath = parsed.redirectPath;
    }
  } catch {
    return redirectWithError(origin, 'invalid_state');
  }

  if (!savedState || returnedState !== savedState) {
    return redirectWithError(origin, 'invalid_state');
  }

  const config = await getGoogleAuthConfig();
  if (!config.isConfigured) {
    return redirectWithError(origin, 'google_not_configured');
  }

  try {
    const redirectUri = `${origin}/api/admin/auth/google/callback`;

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: config.clientId,
        client_secret: config.clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }).toString(),
    });

    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.id_token) {
      console.error('[Google OAuth] Token exchange failed:', tokenData);
      return redirectWithError(origin, 'oauth_failed');
    }

    // Cryptographically verify Google ID token via Google's public JWKS
    const { payload } = await jwtVerify(tokenData.id_token, GOOGLE_JWKS, {
      issuer: ['https://accounts.google.com', 'accounts.google.com'],
      audience: config.clientId,
    });

    const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
    const emailVerified = Boolean(payload.email_verified);

    if (!email || !emailVerified) {
      return redirectWithError(origin, 'email_not_verified');
    }

    if (!config.allowedEmails.includes(email)) {
      console.warn('[Google OAuth] Unauthorized email attempted login:', email);
      return redirectWithError(origin, 'unauthorized_email', { email });
    }

    const token = await signAdminToken({
      username: email,
      role: 'admin',
      authMethod: 'google',
    });

    const response = NextResponse.redirect(new URL(redirectPath, origin));
    response.cookies.delete(OAUTH_STATE_COOKIE);
    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (err) {
    console.error('[Google OAuth Callback] Error:', err);
    return redirectWithError(origin, 'oauth_failed');
  }
}
