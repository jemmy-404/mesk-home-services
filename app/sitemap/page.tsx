import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { resolvePageConfig, getActiveServices, getActiveCities, getActiveCustomPages } from '@/lib/prisma';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import MobileStickyBar from '@/components/MobileStickyBar';
import TrackingManager from '@/components/TrackingManager';
import ServiceIcon from '@/components/ServiceIcon';
import { Map, Compass, Sparkles, MapPin, Layers, ExternalLink, FileCode, Bot, FileText } from 'lucide-react';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'خريطة الموقع الكاملة (Sitemap) | شركة مسك للخدمات المنزلية',
  description: 'دليل وتصفح شامل لجميع صفحات وخدمات ومدن شركة مسك للخدمات المنزلية. روابط مباشرة لكافة أقسام الموقع وصفحات الهبوط المتخصصة.',
  alternates: {
    canonical: 'https://meskco.com/sitemap',
  },
};

export default async function SitemapPage() {
  const [config, services, cities, customPages] = await Promise.all([
    resolvePageConfig('/sitemap'),
    getActiveServices(),
    getActiveCities(),
    getActiveCustomPages(true),
  ]);

  return (
    <>
      <TrackingManager
        metaPixelId={config.metaPixelId}
        tiktokPixelId={config.tiktokPixelId}
        snapchatPixelId={config.snapchatPixelId}
        googleAdsId={config.googleAdsId}
        gtmId={config.gtmId}
      />

      <Header
        phone={config.phone}
        whatsapp={config.whatsapp}
        workingHours={config.workingHours}
      />

      <main className="flex-1 bg-gray-50 py-10 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Hero Banner */}
          <div className="bg-white rounded-3xl p-8 sm:p-12 shadow-sm border border-gray-100 mb-10 text-center">
            <div className="w-16 h-16 rounded-2xl bg-sky-100 text-brand-blue flex items-center justify-center mx-auto mb-4">
              <Compass className="w-8 h-8" />
            </div>
            <h1 className="text-3xl sm:text-5xl font-black text-brand-navy mb-3">
              خريطة الموقع الكاملة (Sitemap)
            </h1>
            <p className="text-gray-500 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
              دليلك السريع والشامل للوصول إلى كافة خدمات شركة مسك، صفحات المدن ومناطق التغطية، والصفحات الإدارية والرقمية.
            </p>

            {/* Quick Tech Links for Crawlers & LLMs */}
            <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
              <a
                href="/sitemap.xml"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold transition"
              >
                <FileCode className="w-3.5 h-3.5 text-brand-orange" />
                <span>ملف XML Sitemap للأرشفة</span>
                <ExternalLink className="w-3 h-3 text-gray-400" />
              </a>
              <a
                href="/llms.txt"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-bold transition"
              >
                <Bot className="w-3.5 h-3.5 text-purple-600" />
                <span>ملف LLM Map لأنظمة الذكاء الاصطناعي</span>
                <ExternalLink className="w-3 h-3 text-purple-400" />
              </a>
            </div>
          </div>

          <div className="space-y-12">
            
            {/* 1. الصفحات الأساسية */}
            <section className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100">
              <h2 className="text-xl font-black text-brand-navy mb-4 flex items-center gap-2 border-r-4 border-brand-blue pr-3">
                <Layers className="w-5 h-5 text-brand-blue" />
                <span>الصفحات الرئيسية والتعريفية</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pt-2">
                <Link
                  href="/"
                  className="p-4 rounded-2xl bg-gray-50 hover:bg-sky-50/60 border border-gray-100 hover:border-brand-blue/30 transition group block"
                >
                  <span className="font-bold text-brand-navy group-hover:text-brand-blue text-sm block mb-1">
                    الصفحة الرئيسية
                  </span>
                  <span className="text-xs text-gray-400 font-mono" dir="ltr">/</span>
                </Link>

                <Link
                  href="/contact"
                  className="p-4 rounded-2xl bg-gray-50 hover:bg-sky-50/60 border border-gray-100 hover:border-brand-blue/30 transition group block"
                >
                  <span className="font-bold text-brand-navy group-hover:text-brand-blue text-sm block mb-1">
                    صفحة اتصل بنا
                  </span>
                  <span className="text-xs text-gray-400 font-mono" dir="ltr">/contact</span>
                </Link>

                <Link
                  href="/privacy-policy"
                  className="p-4 rounded-2xl bg-gray-50 hover:bg-sky-50/60 border border-gray-100 hover:border-brand-blue/30 transition group block"
                >
                  <span className="font-bold text-brand-navy group-hover:text-brand-blue text-sm block mb-1">
                    سياسة الخصوصية
                  </span>
                  <span className="text-xs text-gray-400 font-mono" dir="ltr">/privacy-policy</span>
                </Link>

                <Link
                  href="/llms.txt"
                  className="p-4 rounded-2xl bg-gray-50 hover:bg-sky-50/60 border border-gray-100 hover:border-brand-blue/30 transition group block"
                >
                  <span className="font-bold text-brand-navy group-hover:text-brand-blue text-sm block mb-1">
                    دليل الذكاء الاصطناعي (LLM Map)
                  </span>
                  <span className="text-xs text-gray-400 font-mono" dir="ltr">/llms.txt</span>
                </Link>
              </div>
            </section>

            {/* 2. خدمات شركة مسك */}
            <section className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-6 border-r-4 border-brand-orange pr-3">
                <div>
                  <h2 className="text-xl font-black text-brand-navy flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-brand-orange" />
                    <span>خدماتنا المتخصصة ({services.length} خدمة)</span>
                  </h2>
                  <p className="text-xs text-gray-400 mt-1">صفحات تعريفية متكاملة لكل خدمة بالميزات والأسئلة الشائعة</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {services.map((s) => (
                  <Link
                    key={s.id}
                    href={`/services/${s.slug}`}
                    className="p-5 rounded-2xl bg-gray-50 hover:bg-orange-50/40 border border-gray-100 hover:border-brand-orange/40 transition group flex items-start gap-4"
                  >
                    <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-brand-blue group-hover:text-brand-orange flex-shrink-0 transition">
                      <ServiceIcon name={s.iconName} className="w-6 h-6" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-extrabold text-sm text-brand-navy group-hover:text-brand-orange transition mb-1 truncate">
                        {s.nameAr}
                      </h3>
                      <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                        {s.shortDesc}
                      </p>
                      <span className="text-[11px] font-mono text-gray-400 block mt-2" dir="ltr">
                        /services/{s.slug}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>

            {/* 3. المدن ومناطق التغطية */}
            <section className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100">
              <h2 className="text-xl font-black text-brand-navy mb-4 flex items-center gap-2 border-r-4 border-emerald-500 pr-3">
                <MapPin className="w-5 h-5 text-emerald-500" />
                <span>المدن والمناطق المغطاة ({cities.length} مدينة)</span>
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3 pt-2">
                {cities.map((c) => (
                  <Link
                    key={c.id}
                    href={`/${c.slug}/${services[0]?.slug || 'cleaning'}`}
                    className="p-4 rounded-2xl bg-gray-50 hover:bg-emerald-50/50 border border-gray-100 hover:border-emerald-300 transition text-center group block"
                  >
                    <span className="text-xl block mb-1">📍</span>
                    <span className="font-extrabold text-brand-navy group-hover:text-emerald-700 text-sm block">
                      {c.nameAr}
                    </span>
                    <span className="text-[11px] font-mono text-gray-400 block mt-1" dir="ltr">
                      /{c.slug}
                    </span>
                  </Link>
                ))}
              </div>
            </section>

            {/* 4. مصفوفة صفحات الهبوط المتخصصة (City x Service Matrix) */}
            <section className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100">
              <div className="mb-6 border-r-4 border-purple-500 pr-3">
                <h2 className="text-xl font-black text-brand-navy flex items-center gap-2">
                  <Map className="w-5 h-5 text-purple-500" />
                  <span>دليل صفحات الهبوط المتخصصة لكل مدينة ({cities.length * services.length} صفحة)</span>
                </h2>
                <p className="text-xs text-gray-400 mt-1">صفحات هبوط محلية عالية الاستهداف مجهزة لسرعة التحويل وطلبات العملاء المباشرة</p>
              </div>

              <div className="space-y-6">
                {cities.map((city) => (
                  <div key={city.id} className="p-5 rounded-2xl bg-gray-50/70 border border-gray-100">
                    <h3 className="font-black text-sm text-brand-navy mb-3 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-brand-blue"></span>
                      <span>خدمات مسك في {city.nameAr}:</span>
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2 text-xs">
                      {services.map((service) => (
                        <Link
                          key={service.id}
                          href={`/${city.slug}/${service.slug}`}
                          className="p-2.5 rounded-xl bg-white hover:bg-sky-50 border border-gray-100 hover:border-brand-blue/30 transition text-gray-700 hover:text-brand-blue flex items-center justify-between"
                        >
                          <span className="truncate">{service.nameAr.replace('خدمات ', '')}</span>
                          <span className="text-gray-300 text-[10px] mr-1">◀</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 5. الصفحات والعروض المخصصة */}
            {customPages.length > 0 && (
              <section className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100">
                <h2 className="text-xl font-black text-brand-navy mb-4 flex items-center gap-2 border-r-4 border-sky-500 pr-3">
                  <FileText className="w-5 h-5 text-sky-500" />
                  <span>الصفحات والعروض الخاصة ({customPages.length})</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 pt-2">
                  {customPages.map((cp) => (
                    <Link
                      key={cp.id}
                      href={`/${cp.slug}`}
                      className="p-4 rounded-2xl bg-gray-50 hover:bg-sky-50/60 border border-gray-100 hover:border-brand-blue/30 transition group block"
                    >
                      <span className="font-bold text-brand-navy group-hover:text-brand-blue text-sm block mb-1">
                        {cp.title}
                      </span>
                      <span className="text-xs text-gray-400 font-mono" dir="ltr">/{cp.slug}</span>
                    </Link>
                  ))}
                </div>
              </section>
            )}

          </div>
        </div>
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
