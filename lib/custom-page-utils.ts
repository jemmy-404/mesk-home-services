export const RESERVED_PAGE_SLUGS = new Set([
  'admin',
  'api',
  'services',
  'contact',
  'privacy-policy',
  'sitemap',
  'sitemap.xml',
  'robots.txt',
  'llms.txt',
  '_next',
  'images',
  'favicon.ico',
  'login',
  'not-found',
]);

export function normalizePageSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^\/+|\/+$/g, '')
    .replace(/\s+/g, '-');
}

export function validatePageSlug(slug: string): string | null {
  if (!slug) {
    return 'الرابط المختصر (Slug) مطلوب';
  }
  if (slug.includes('/')) {
    return 'يجب أن يكون الرابط من مقطع واحد فقط بدون علامة / (مثال: special-offer)';
  }
  if (!/^[a-z0-9-_]+$/.test(slug)) {
    return 'الرابط يجب أن يحتوي على حروف إنجليزية وأرقام وشرطات فقط (- أو _)';
  }
  if (RESERVED_PAGE_SLUGS.has(slug)) {
    return `الرابط "${slug}" محجوز للنظام ولا يمكن استخدامه؛ يرجى اختيار رابط آخر`;
  }
  return null;
}

export interface ExtractedScript {
  src?: string;
  inline?: string;
  type?: string;
}

export interface ParsedCustomHtml {
  bodyHtml: string;
  bodyClass: string;
  extractedStyles: string[];
  extractedLinks: string[];
  extractedScripts: ExtractedScript[];
}

/**
 * Safely normalizes either a partial HTML snippet OR a full <!DOCTYPE html> document
 * so styles, Google fonts, body markup, and scripts all execute cleanly inside Next.js.
 */
export function parseCustomHtmlDocument(rawHtml: string): ParsedCustomHtml {
  let working = rawHtml || '';
  const extractedStyles: string[] = [];
  const extractedLinks: string[] = [];
  const extractedScripts: ExtractedScript[] = [];
  let bodyClass = '';

  // Extract <link rel="stylesheet" href="..."> tags (e.g. fonts or icon CDNs)
  working = working.replace(
    /<link\b[^>]*rel=["']stylesheet["'][^>]*href=["']([^"']+)["'][^>]*\/?>/gi,
    (_full, href) => {
      if (href && !extractedLinks.includes(href)) extractedLinks.push(href);
      return '';
    }
  );
  working = working.replace(
    /<link\b[^>]*href=["']([^"']+)["'][^>]*rel=["']stylesheet["'][^>]*\/?>/gi,
    (_full, href) => {
      if (href && !extractedLinks.includes(href)) extractedLinks.push(href);
      return '';
    }
  );

  // Extract <style>...</style> blocks cleanly
  working = working.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, (_full, css) => {
    if (css && css.trim()) extractedStyles.push(css);
    return '';
  });

  // Extract <script>...</script> tags so we run them reliably after mount
  working = working.replace(
    /<script\b([^>]*)>([\s\S]*?)<\/script>/gi,
    (_full, attrs: string, inline: string) => {
      const srcMatch = attrs.match(/\bsrc=["']([^"']+)["']/i);
      const typeMatch = attrs.match(/\btype=["']([^"']+)["']/i);
      const src = srcMatch ? srcMatch[1] : undefined;
      const type = typeMatch ? typeMatch[1] : undefined;

      // Skip duplicate Tailwind CDN tags if user pasted one (CustomPageRenderer loads Tailwind cleanly)
      if (src && src.includes('cdn.tailwindcss.com')) {
        return '';
      }

      if (src || (inline && inline.trim())) {
        extractedScripts.push({ src, inline: inline?.trim() || undefined, type });
      }
      return '';
    }
  );

  // If user pasted a full HTML document, extract body attributes & inner content
  const bodyMatch = working.match(/<body\b([^>]*)>([\s\S]*?)<\/body>/i);
  if (bodyMatch) {
    const bodyAttrs = bodyMatch[1] || '';
    const classMatch = bodyAttrs.match(/\bclass=["']([^"']+)["']/i);
    if (classMatch) bodyClass = classMatch[1];
    working = bodyMatch[2];
  } else {
    // Strip wrapping <!DOCTYPE>, <html>, <head> remnants if partial document pasted
    working = working
      .replace(/<!DOCTYPE[^>]*>/gi, '')
      .replace(/<head\b[^>]*>[\s\S]*?<\/head>/gi, '')
      .replace(/<\/?(html|head|body)\b[^>]*>/gi, '');
  }

  // Replace shortcode {{MESK_LEAD_FORM}} with portal slot container
  working = working.replace(
    /\{\{\s*MESK_LEAD_FORM\s*\}\}/gi,
    '<div data-mesk-lead-slot="true"></div>'
  );

  return {
    bodyHtml: working.trim(),
    bodyClass,
    extractedStyles,
    extractedLinks,
    extractedScripts,
  };
}
