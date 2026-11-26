import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { INITIAL_CITIES } from '@/lib/initial-data';
import { requireAdminSession, unauthorizedResponse } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!(await requireAdminSession())) return unauthorizedResponse();
  try {
    const cities = await prisma.city.findMany({
      orderBy: { sortOrder: 'asc' },
    });
    if (cities && cities.length > 0) {
      return NextResponse.json({ cities });
    }
  } catch (err) {
    console.error('[Admin Cities GET] Error:', err);
  }

  // Graceful fallback to initial default cities
  const fallbackCities = INITIAL_CITIES.map((c, index) => ({
    id: index + 1,
    slug: c.slug,
    nameAr: c.nameAr,
    isActive: true,
    sortOrder: c.sortOrder,
  }));
  return NextResponse.json({ cities: fallbackCities });
}

export async function POST(request: NextRequest) {
  if (!(await requireAdminSession())) return unauthorizedResponse();
  try {
    const body = await request.json();
    const { slug, nameAr, isActive = true, sortOrder = 0 } = body;

    if (!slug || !nameAr) {
      return NextResponse.json({ error: 'الاسم والرابط التعريفي مطلوبان' }, { status: 400 });
    }

    const created = await prisma.city.create({
      data: {
        slug: slug.trim().toLowerCase(),
        nameAr: nameAr.trim(),
        isActive: Boolean(isActive),
        sortOrder: Number(sortOrder) || 0,
      },
    });

    return NextResponse.json({ success: true, city: created });
  } catch (err) {
    console.error('[Admin Cities POST] Error:', err);
    return NextResponse.json({ error: 'فشل إضافة المدينة' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  if (!(await requireAdminSession())) return unauthorizedResponse();
  try {
    const body = await request.json();
    const { id, slug, nameAr, isActive, sortOrder } = body;

    if (!id && !slug) {
      return NextResponse.json({ error: 'معرف المدينة أو الرابط مطلوب' }, { status: 400 });
    }

    // Resilient lookup: check by ID first, then by slug
    let city = null;
    if (id) {
      city = await prisma.city.findUnique({ where: { id: Number(id) } });
    }
    if (!city && slug) {
      city = await prisma.city.findUnique({ where: { slug: slug.trim().toLowerCase() } });
    }

    if (city) {
      const updated = await prisma.city.update({
        where: { id: city.id },
        data: {
          slug: slug?.trim()?.toLowerCase() || city.slug,
          nameAr: nameAr?.trim() || city.nameAr,
          isActive: isActive !== undefined ? Boolean(isActive) : city.isActive,
          sortOrder: sortOrder !== undefined ? Number(sortOrder) : city.sortOrder,
        },
      });
      return NextResponse.json({ success: true, city: updated });
    } else {
      const created = await prisma.city.create({
        data: {
          slug: slug?.trim()?.toLowerCase() || `city-${Date.now()}`,
          nameAr: nameAr?.trim() || 'مدينة جديدة',
          isActive: isActive !== undefined ? Boolean(isActive) : true,
          sortOrder: sortOrder !== undefined ? Number(sortOrder) : 0,
        },
      });
      return NextResponse.json({ success: true, city: created });
    }
  } catch (err) {
    console.error('[Admin Cities PUT] Error:', err);
    return NextResponse.json({ error: `فشل تحديث المدينة: ${(err as Error).message}` }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  if (!(await requireAdminSession())) return unauthorizedResponse();
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'معرف المدينة مطلوب' }, { status: 400 });
    }

    await prisma.city.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[Admin Cities DELETE] Error:', err);
    return NextResponse.json({ error: 'فشل حذف المدينة' }, { status: 500 });
  }
}
