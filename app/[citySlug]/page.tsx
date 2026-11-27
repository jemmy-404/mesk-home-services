import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  getCustomPageBySlug,
  resolvePageConfig,
  getActiveServices,
  getActiveCities,
} from '@/lib/prisma';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import MobileStickyBar from '@/components/MobileStickyBar';
import TrackingManager from '@/components/TrackingManager';
import CustomPageRenderer from '@/components/CustomPageRenderer';

export const dynamic = 'force-dynamic';

interface CustomRootPageProps {
  params: {
    citySlug: string;
  };
}

export async function generateMetadata({ params }: CustomRootPageProps): Promise<Metadata> {
  const customPage = await getCustomPageBySlug(params.citySlug);
  if (!customPage) {
    return {
      title: 'الصفحة غير موجودة | شركة مسك',
    };
  }

  return {
    title: customPage.metaTitle || `${customPage.title} | شركة مسك للخدمات المنزلية`,
    description:
      customPage.metaDescription ||
      `${customPage.title} — خدمات منزلية متكاملة بأعلى معايير الجودة والضمان من شركة مسك.`,
    alternates: {
      canonical: `https://meskco.com/${customPage.slug}`,
    },
  };
}

export default async function CustomRootPage({ params }: CustomRootPageProps) {
  const customPage = await getCustomPageBySlug(params.citySlug);

  if (!customPage) {
    notFound();
  }

  const [config, services, cities] = await Promise.all([
    resolvePageConfig(`/${customPage.slug}`),
    getActiveServices(),
    getActiveCities(),
  ]);

  const isStandalone = customPage.layoutMode === 'STANDALONE';

  if (isStandalone) {
    return (
      <>
        {customPage.enableTracking && (
          <TrackingManager
            metaPixelId={config.metaPixelId}
            tiktokPixelId={config.tiktokPixelId}
            snapchatPixelId={config.snapchatPixelId}
            googleAdsId={config.googleAdsId}
            gtmId={config.gtmId}
          />
        )}

        <CustomPageRenderer
          htmlContent={customPage.htmlContent}
          cssContent={customPage.cssContent}
          jsContent={customPage.jsContent}
          standalone={true}
          pageSlug={customPage.slug}
          pageTitle={customPage.title}
          services={services}
          cities={cities}
        />
      </>
    );
  }

  // INSIDE_LAYOUT mode: retains Header, Footer, Cairo font, MobileStickyBar & Tracking
  return (
    <>
      {customPage.enableTracking && (
        <TrackingManager
          metaPixelId={config.metaPixelId}
          tiktokPixelId={config.tiktokPixelId}
          snapchatPixelId={config.snapchatPixelId}
          googleAdsId={config.googleAdsId}
          gtmId={config.gtmId}
        />
      )}

      <Header
        phone={config.phone}
        whatsapp={config.whatsapp}
        workingHours={config.workingHours}
      />

      <main className="flex-1">
        <CustomPageRenderer
          htmlContent={customPage.htmlContent}
          cssContent={customPage.cssContent}
          jsContent={customPage.jsContent}
          standalone={false}
          pageSlug={customPage.slug}
          pageTitle={customPage.title}
          services={services}
          cities={cities}
        />
      </main>

      <Footer
        phone={config.phone}
        whatsapp={config.whatsapp}
        businessAddress={config.businessAddress}
        workingHours={config.workingHours}
        googleMapsEmbedUrl={config.googleMapsEmbedUrl}
        services={services}
        cities={cities}
      />

      <MobileStickyBar phone={config.phone} whatsapp={config.whatsapp} />
    </>
  );
}
