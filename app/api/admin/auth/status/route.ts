import { NextResponse } from 'next/server';
import { getAdminSession, getGoogleAuthConfig } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const [config, session] = await Promise.all([
    getGoogleAuthConfig(),
    getAdminSession(),
  ]);

  return NextResponse.json({
    googleConfigured: config.isConfigured,
    passwordLoginDisabled: config.disablePasswordLogin,
    authenticated: Boolean(session),
    user: session?.username || null,
  });
}
