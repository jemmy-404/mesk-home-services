import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { ADMIN_COOKIE_NAME, signAdminToken } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json();

    const cleanUser = typeof username === 'string' ? username.trim() : '';
    const cleanPass = typeof password === 'string' ? password.trim() : '';

    if (!cleanUser || !cleanPass) {
      return NextResponse.json({ error: 'يرجى إدخال اسم المستخدم وكلمة المرور' }, { status: 400 });
    }

    // Check if password login has been disabled in security settings
    try {
      const settings = await prisma.globalSettings.findFirst({
        where: { id: 1 },
        select: { disablePasswordLogin: true },
      });
      if (settings?.disablePasswordLogin) {
        return NextResponse.json(
          { error: 'تم تعطيل الدخول بكلمة المرور؛ يرجى استخدام تسجيل الدخول بحساب جوجل المصرح به.' },
          { status: 403 }
        );
      }
    } catch (err) {
      console.warn('[Admin Auth] Settings check skipped:', (err as Error).message);
    }

    let isValid = false;

    // 1. Check explicit environment credentials (only if configured in env, never hardcoded)
    const envUser = process.env.ADMIN_USERNAME?.trim();
    const envPass = process.env.ADMIN_PASSWORD?.trim();
    if (envUser && envPass) {
      if (cleanUser.toLowerCase() === envUser.toLowerCase() && cleanPass === envPass) {
        isValid = true;
      }
    }

    // 2. Check database AdminUser bcrypt hash
    if (!isValid) {
      try {
        const user = await prisma.adminUser.findUnique({
          where: { username: cleanUser },
        });
        if (user && user.passwordHash) {
          const match = await bcrypt.compare(cleanPass, user.passwordHash);
          if (match) isValid = true;
        }
      } catch (err) {
        console.warn('[Admin Auth] DB check failed:', (err as Error).message);
      }
    }

    if (!isValid) {
      return NextResponse.json({ error: 'اسم المستخدم أو كلمة المرور غير صحيحة' }, { status: 401 });
    }

    const token = await signAdminToken({
      username: cleanUser,
      role: 'admin',
      authMethod: 'password',
    });

    const response = NextResponse.json({
      success: true,
      message: 'تم تسجيل الدخول بنجاح',
    });

    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (err) {
    console.error('[Admin Login API] Error:', err);
    return NextResponse.json({ error: 'حدث خطأ في الخادم' }, { status: 500 });
  }
}
