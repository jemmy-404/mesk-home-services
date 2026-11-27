import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { getActiveCustomPages } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://meskco.com';

  try {
    const filePath = path.join(process.cwd(), 'public', 'llms.txt');
    let content = fs.readFileSync(filePath, 'utf8');

    const customPages = await getActiveCustomPages(true);
    if (customPages.length > 0) {
      const customLines = customPages
        .map((p) => `- **${p.title}:** ${baseUrl}/${p.slug}${p.metaDescription ? ` — ${p.metaDescription}` : ''}`)
        .join('\n');
      content += `\n\n## الصفحات والعروض المخصصة (Custom Pages)\n${customLines}\n`;
    }

    return new NextResponse(content, {
      status: 200,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'public, max-age=300, s-maxage=300',
      },
    });
  } catch {
    return new NextResponse(`شركة مسك للخدمات المنزلية - ${baseUrl}`, {
      status: 200,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
}
