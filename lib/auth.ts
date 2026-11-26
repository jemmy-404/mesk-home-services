import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { prisma } from '@/lib/prisma';

export const ADMIN_COOKIE_NAME = 'mesk_admin_token';
export const DEFAULT_ALLOWED_ADMIN_EMAIL = 'gemyvisualz@gmail.com';

export interface AdminPayload {
  username: string;
  role: string;
  authMethod?: 'password' | 'google';
}

declare global {
  // eslint-disable-next-line no-var
  var __meskJwtSigningSecret: string | undefined;
}

/**
 * Resolves the JWT signing key from environment variable or securely generated DB secret.
 * Never embeds a hardcoded password or static secret in source control.
 */
async function getJwtSecretKey(): Promise<Uint8Array> {
  const envSecret = process.env.JWT_SECRET?.trim();
  if (envSecret) {
    return new TextEncoder().encode(envSecret);
  }

  if (global.__meskJwtSigningSecret) {
    return new TextEncoder().encode(global.__meskJwtSigningSecret);
  }

  try {
    const settings = await prisma.globalSettings.findFirst({
      where: { id: 1 },
      select: { jwtSigningSecret: true },
    });

    if (settings?.jwtSigningSecret) {
      global.__meskJwtSigningSecret = settings.jwtSigningSecret;
      return new TextEncoder().encode(settings.jwtSigningSecret);
    }

    // First-time automatic generation of a 256-bit secret persisted exclusively in MySQL
    const generatedSecret = crypto.randomBytes(32).toString('hex');
    await prisma.globalSettings.upsert({
      where: { id: 1 },
      update: { jwtSigningSecret: generatedSecret },
      create: { id: 1, jwtSigningSecret: generatedSecret },
    });

    global.__meskJwtSigningSecret = generatedSecret;
    return new TextEncoder().encode(generatedSecret);
  } catch (err) {
    // Ephemeral process fallback only if DB is completely unreachable
    if (!global.__meskJwtSigningSecret) {
      global.__meskJwtSigningSecret = crypto.randomBytes(32).toString('hex');
    }
    console.warn('[Auth] Using ephemeral secret due to DB error:', (err as Error).message);
    return new TextEncoder().encode(global.__meskJwtSigningSecret);
  }
}

export async function signAdminToken(payload: AdminPayload): Promise<string> {
  const secretKey = await getJwtSecretKey();
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secretKey);
}

export async function verifyAdminToken(token: string): Promise<AdminPayload | null> {
  try {
    const secretKey = await getJwtSecretKey();
    const { payload } = await jwtVerify(token, secretKey);
    return payload as unknown as AdminPayload;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminPayload | null> {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    if (!token) return null;
    return await verifyAdminToken(token);
  } catch {
    return null;
  }
}

export async function requireAdminSession(): Promise<AdminPayload | null> {
  return await getAdminSession();
}

export function unauthorizedResponse() {
  return NextResponse.json(
    { error: 'يرجى تسجيل الدخول أولاً (Unauthorized)' },
    { status: 401 }
  );
}

export async function getGoogleAuthConfig() {
  const envClientId = process.env.GOOGLE_CLIENT_ID?.trim() || '';
  const envClientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim() || '';
  const envAllowed = process.env.ADMIN_ALLOWED_EMAILS?.trim() || '';

  let dbSettings: {
    googleClientId: string | null;
    googleClientSecret: string | null;
    allowedAdminEmails: string | null;
    disablePasswordLogin: boolean;
  } | null = null;

  try {
    dbSettings = await prisma.globalSettings.findFirst({
      where: { id: 1 },
      select: {
        googleClientId: true,
        googleClientSecret: true,
        allowedAdminEmails: true,
        disablePasswordLogin: true,
      },
    });
  } catch (err) {
    console.warn('[Auth] Failed reading Google OAuth config from DB:', (err as Error).message);
  }

  const clientId = envClientId || dbSettings?.googleClientId?.trim() || '';
  const clientSecret = envClientSecret || dbSettings?.googleClientSecret?.trim() || '';
  const rawAllowed = envAllowed || dbSettings?.allowedAdminEmails?.trim() || DEFAULT_ALLOWED_ADMIN_EMAIL;

  const allowedEmails = rawAllowed
    .split(/[\n,;]+/)
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  if (allowedEmails.length === 0) {
    allowedEmails.push(DEFAULT_ALLOWED_ADMIN_EMAIL);
  }

  return {
    clientId,
    clientSecret,
    allowedEmails,
    isConfigured: Boolean(clientId && clientSecret),
    envConfigured: Boolean(envClientId && envClientSecret),
    disablePasswordLogin: Boolean(dbSettings?.disablePasswordLogin),
  };
}
