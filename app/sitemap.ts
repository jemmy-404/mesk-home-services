import { MetadataRoute } from 'next';
import { getActiveServices, getActiveCities, getActiveCustomPages } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://meskco.com';

  const [services, cities, customPages] = await Promise.all([
    getActiveServices(),
    getActiveCities(),
    getActiveCustomPages(true),
  ]);

  const now = new Date();

  // 1. Core Pages
  const routes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/privacy-policy`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/sitemap`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.7,
    },
  ];

  // 2. Service Pages (/services/[serviceSlug])
  for (const s of services) {
    routes.push({
      url: `${baseUrl}/services/${s.slug}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    });
  }

  // 3. City x Service Matrix Pages (/[citySlug]/[serviceSlug])
  for (const c of cities) {
    for (const s of services) {
      routes.push({
        url: `${baseUrl}/${c.slug}/${s.slug}`,
        lastModified: now,
        changeFrequency: 'weekly',
        priority: 0.8,
      });
    }
  }

  // 4. Custom Pages (/[slug])
  for (const cp of customPages) {
    routes.push({
      url: `${baseUrl}/${cp.slug}`,
      lastModified: cp.updatedAt || now,
      changeFrequency: 'weekly',
      priority: 0.85,
    });
  }

  return routes;
}
