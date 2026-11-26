import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { requireAdminSession, unauthorizedResponse } from '@/lib/auth';

export async function POST(request: NextRequest) {
  const session = await requireAdminSession();
  if (!session) return unauthorizedResponse();

  try {
    const { newUsername, newPassword } = await request.json();

    const cleanPassword = typeof newPassword === 'string' ? newPassword.trim() : '';
    const cleanUsername = typeof newUsername === 'string' ? newUsername.trim() : '';

    if (!cleanPassword || cleanPassword.length < 8) {
      return NextResponse.json(
        { error: 'يجب أن تتكون كلمة المرور الجديدة من 8 أحرف على الأقل' },
        { status: 400 }
      );
    }

    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(cleanPassword, salt);

    const existing = await prisma.adminUser.findFirst({
      orderBy: { id: 'asc' },
    });

    if (existing) {
      await prisma.adminUser.update({
        where: { id: existing.id },
        data: {
          username: cleanUsername || existing.username,
          passwordHash,
        },
      });
    } else {
      await prisma.adminUser.create({
        data: {
          username: cleanUsername || 'admin',
          passwordHash,
          name: 'مدير النظام',
        },
      });
    }

    return NextResponse.json({
      success: true,
      message: 'تم تحديث كلمة المرور وتشفيرها في قاعدة البيانات بنجاح',
    });
  } catch (err) {
    console.error('[Change Password API] Error:', err);
    return NextResponse.json({ error: 'فشل تحديث بيانات الدخول' }, { status: 500 });
  }
}
