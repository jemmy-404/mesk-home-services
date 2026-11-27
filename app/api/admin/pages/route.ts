import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminSession, unauthorizedResponse } from '@/lib/auth';
import { normalizePageSlug, validatePageSlug } from '@/lib/custom-page-utils';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!(await requireAdminSession())) return unauthorizedResponse();
  try {
    const pages = await prisma.customPage.findMany({
      orderBy: { updatedAt: 'desc' },
    });
    return NextResponse.json({ pages });
  } catch (err) {
    console.error('[Admin CustomPages GET] Error:', err);
    return NextResponse.json({ error: 'فشل جلب الصفحات الخاصة', pages: [] }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!(await requireAdminSession())) return unauthorizedResponse();
  try {
    const body = await request.json();
    const {
      slug,
      title,
      layoutMode = 'INSIDE_LAYOUT',
      htmlContent = '',
      cssContent = '',
      jsContent = '',
      metaTitle,
      metaDescription,
      includeInSitemap = true,
      enableTracking = true,
      isActive = true,
    } = body;

    if (!title || !title.trim()) {
      return NextResponse.json({ error: 'اسم الصفحة مطلوب' }, { status: 400 });
    }

    const cleanSlug = normalizePageSlug(slug || '');
    const slugError = validatePageSlug(cleanSlug);
    if (slugError) {
      return NextResponse.json({ error: slugError }, { status: 400 });
    }

    const existing = await prisma.customPage.findUnique({ where: { slug: cleanSlug } });
    if (existing) {
      return NextResponse.json(
        { error: `الرابط "/${cleanSlug}" مستخدم بالفعل في صفحة أخرى؛ يرجى اختيار رابط مختلف` },
        { status: 400 }
      );
    }

    const mode = layoutMode === 'STANDALONE' ? 'STANDALONE' : 'INSIDE_LAYOUT';

    const created = await prisma.customPage.create({
      data: {
        slug: cleanSlug,
        title: title.trim(),
        layoutMode: mode,
        htmlContent: String(htmlContent || ''),
        cssContent: cssContent ? String(cssContent) : null,
        jsContent: jsContent ? String(jsContent) : null,
        metaTitle: metaTitle?.trim() || null,
        metaDescription: metaDescription?.trim() || null,
        includeInSitemap: Boolean(includeInSitemap),
        enableTracking: Boolean(enableTracking),
        isActive: Boolean(isActive),
      },
    });

    return NextResponse.json({ success: true, page: created });
  } catch (err) {
    console.error('[Admin CustomPages POST] Error:', err);
    return NextResponse.json({ error: `فشل إنشاء الصفحة: ${(err as Error).message}` }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  if (!(await requireAdminSession())) return unauthorizedResponse();
  try {
    const body = await request.json();
    const {
      id,
      slug,
      title,
      layoutMode,
      htmlContent,
      cssContent,
      jsContent,
      metaTitle,
      metaDescription,
      includeInSitemap,
      enableTracking,
      isActive,
    } = body;

    if (!id && !slug) {
      return NextResponse.json({ error: 'معرف الصفحة أو الرابط مطلوب' }, { status: 400 });
    }

    const existing = id
      ? await prisma.customPage.findUnique({ where: { id: Number(id) } })
      : await prisma.customPage.findUnique({ where: { slug: normalizePageSlug(slug) } });

    if (!existing) {
      return NextResponse.json({ error: 'الصفحة غير موجودة' }, { status: 404 });
    }

    let nextSlug = existing.slug;
    if (slug !== undefined) {
      const cleanSlug = normalizePageSlug(slug);
      const slugError = validatePageSlug(cleanSlug);
      if (slugError) {
        return NextResponse.json({ error: slugError }, { status: 400 });
      }
      if (cleanSlug !== existing.slug) {
        const collision = await prisma.customPage.findUnique({ where: { slug: cleanSlug } });
        if (collision) {
          return NextResponse.json(
            { error: `الرابط "/${cleanSlug}" مستخدم بالفعل في صفحة أخرى` },
            { status: 400 }
          );
        }
      }
      nextSlug = cleanSlug;
    }

    const updated = await prisma.customPage.update({
      where: { id: existing.id },
      data: {
        slug: nextSlug,
        title: title !== undefined ? title.trim() : existing.title,
        layoutMode:
          layoutMode !== undefined
            ? layoutMode === 'STANDALONE'
              ? 'STANDALONE'
              : 'INSIDE_LAYOUT'
            : existing.layoutMode,
        htmlContent: htmlContent !== undefined ? String(htmlContent) : existing.htmlContent,
        cssContent: cssContent !== undefined ? (cssContent ? String(cssContent) : null) : existing.cssContent,
        jsContent: jsContent !== undefined ? (jsContent ? String(jsContent) : null) : existing.jsContent,
        metaTitle: metaTitle !== undefined ? metaTitle?.trim() || null : existing.metaTitle,
        metaDescription:
          metaDescription !== undefined ? metaDescription?.trim() || null : existing.metaDescription,
        includeInSitemap:
          includeInSitemap !== undefined ? Boolean(includeInSitemap) : existing.includeInSitemap,
        enableTracking: enableTracking !== undefined ? Boolean(enableTracking) : existing.enableTracking,
        isActive: isActive !== undefined ? Boolean(isActive) : existing.isActive,
      },
    });

    return NextResponse.json({ success: true, page: updated });
  } catch (err) {
    console.error('[Admin CustomPages PUT] Error:', err);
    return NextResponse.json({ error: `فشل تحديث الصفحة: ${(err as Error).message}` }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  if (!(await requireAdminSession())) return unauthorizedResponse();
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'معرف الصفحة مطلوب' }, { status: 400 });
    }

    await prisma.customPage.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[Admin CustomPages DELETE] Error:', err);
    return NextResponse.json({ error: 'فشل حذف الصفحة' }, { status: 500 });
  }
}
