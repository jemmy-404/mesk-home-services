import React from 'react';
import type { Metadata } from 'next';
import { resolvePageConfig, getActiveServices, getActiveCities } from '@/lib/prisma';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import MobileStickyBar from '@/components/MobileStickyBar';
import LeadForm from '@/components/LeadForm';
import TrackingManager from '@/components/TrackingManager';
import JsonLd from '@/components/JsonLd';
import { PhoneCall, MessageCircle, Clock, MapPin, ShieldCheck, Sparkles, HelpCircle } from 'lucide-react';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'اتصل بنا | شركة مسك للخدمات المنزلية — استجابة فورية 24/7',
  description: 'تواصل مباشرة مع شركة مسك للخدمات المنزلية عبر الهاتف أو الواتساب أو النموذج الفوري. خدمة سريعة وضمان معتمد لجميع أعمال التنظيف، نقل العفش، العزل، الصيانة، ومكافحة الحشرات.',
  alternates: {
    canonical: 'https://meskco.com/contact',
  },
};

export default async function ContactPage() {
  const [config, services, cities] = await Promise.all([
    resolvePageConfig('/contact'),
    getActiveServices(),
    getActiveCities(),
  ]);

  const cleanWhatsapp = config.whatsapp.replace(/\+/g, '').replace(/\s+/g, '');

  return (
    <>
      <TrackingManager
        metaPixelId={config.metaPixelId}
        tiktokPixelId={config.tiktokPixelId}
        snapchatPixelId={config.snapchatPixelId}
        googleAdsId={config.googleAdsId}
        gtmId={config.gtmId}
      />

      <JsonLd
        service={{
          name: 'اتصل بشركة مسك للخدمات المنزلية',
          description: 'قنوات الاتصال المباشرة وحجز الخدمات المنزلية على مدار 24 ساعة.',
          url: 'https://meskco.com/contact',
        }}
        telephone={config.phone}
        address={config.businessAddress || 'المركز الرئيسي للخدمات المنزلية'}
      />

      <Header
        phone={config.phone}
        whatsapp={config.whatsapp}
        workingHours={config.workingHours}
      />

      <main className="flex-1 bg-gray-50 py-10 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Hero Header */}
          <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-100 text-brand-blue text-xs font-black mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>فريق خدمة العملاء متأهب لخدمتكم 24/7</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black text-brand-navy tracking-tight mb-4">
              نحن هنا لمساعدتكم — تواصلوا معنا الآن
            </h1>
            <p className="text-gray-500 text-sm sm:text-base leading-relaxed">
              سواء كنت بحاجة إلى استشارة فنية مجانية، أو طلب معاينة فورية، أو حجز إحدى خدماتنا المتكاملة، فإن فريق مسك جاهز للرد الفوري وتلبية كافة متطلباتكم بأعلى معايير الدقة والاحترافية.
            </p>
          </div>

          {/* Quick Contact Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-14">
            {/* Card 1: Direct Phone */}
            <a
              href={`tel:${config.phone}`}
              className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 hover:border-brand-orange hover:shadow-md transition group text-right block"
            >
              <div className="w-12 h-12 rounded-2xl bg-orange-100 text-brand-orange flex items-center justify-center mb-4 group-hover:scale-110 transition transform">
                <PhoneCall className="w-6 h-6 animate-pulse" />
              </div>
              <span className="text-xs font-bold text-gray-400 block mb-1">اتصال هاتفي مباشر</span>
              <h3 className="text-lg font-black text-brand-navy mb-2" dir="ltr">{config.phone}</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                رد فوري خلال ثوانٍ من قِبل ممثلي خدمة العملاء للإجابة عن كافة استفساراتكم.
              </p>
            </a>

            {/* Card 2: WhatsApp */}
            <a
              href={`https://wa.me/${cleanWhatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 hover:border-emerald-500 hover:shadow-md transition group text-right block"
            >
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4 group-hover:scale-110 transition transform">
                <MessageCircle className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold text-gray-400 block mb-1">محادثة واتساب سريعة</span>
              <h3 className="text-lg font-black text-brand-navy mb-2" dir="ltr">{config.whatsapp}</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                أرسل صور الموقع أو استفساراتك وسنزودك بعرض سعر فوري وجدولة سريعة للخدمة.
              </p>
            </a>

            {/* Card 3: Working Hours */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 text-right">
              <div className="w-12 h-12 rounded-2xl bg-sky-100 text-brand-blue flex items-center justify-center mb-4">
                <Clock className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold text-gray-400 block mb-1">أوقات العمل</span>
              <h3 className="text-lg font-black text-brand-navy mb-2">24 ساعة / 7 أيام</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                نعمل طوال أيام الأسبوع بما في ذلك الإجازات والعطلات الرسمية لتلبية الحالات الطارئة.
              </p>
            </div>

            {/* Card 4: Quality & Guarantee */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 text-right">
              <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold text-gray-400 block mb-1">الضمان والجودة</span>
              <h3 className="text-lg font-black text-brand-navy mb-2">ضمان موثق وشامل</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                نقدم شهادة ضمان معتمدة على كافة خدمات العزل، المكافحة، الصيانة، والنقل.
              </p>
            </div>
          </div>

          {/* Form and Location Details Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">
            
            {/* Left Column: Interactive Contact / Booking Form */}
            <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-10 shadow-sm border border-gray-100">
              <div className="mb-6">
                <span className="text-xs font-black text-brand-orange uppercase tracking-wider block mb-1">
                  حجز واستفسار فوري
                </span>
                <h2 className="text-2xl font-black text-brand-navy">
                  أرسل طلبك وسيتم التواصل معك خلال 5 دقائق
                </h2>
                <p className="text-gray-500 text-xs sm:text-sm mt-1">
                  املأ النموذج أدناه وسيقوم المشرف المختص بالاتصال بك لتحديد التكلفة والموعد الأنسب.
                </p>
              </div>

              <LeadForm
                services={services}
                cities={cities}
                customHeadline="تواصل معنا لحجز الخدمة أو طلب استشارة فورية"
              />
            </div>

            {/* Right Column: Headquarter & Map & Promise */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100">
                <h3 className="text-lg font-black text-brand-navy mb-4 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-brand-blue" />
                  <span>تغطية جغرافية شاملة</span>
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mb-4">
                  {config.businessAddress || 'المركز الرئيسي لإدارة العمليات الميدانية والخدمات المنزلية المتكاملة.'}
                </p>
                <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-100 text-xs text-gray-600 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    <span>أسطول سيارات مجهز بالكامل يصلكم أينما كنتم</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    <span>معاينة فنية فورية وتحديد دقيق للاحتياجات</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    <span>فنيون متخصصون وخبرة معتمدة تتجاوز 10 سنوات</span>
                  </div>
                </div>

                {/* Google Maps Embed */}
                {config.googleMapsEmbedUrl && (
                  <div className="mt-5 rounded-2xl overflow-hidden border border-gray-200 h-56 shadow-inner">
                    <iframe
                      src={config.googleMapsEmbedUrl}
                      width="100%"
                      height="100%"
                      style={{ border: 0 }}
                      allowFullScreen={false}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      title="موقع شركة مسك على الخريطة"
                    />
                  </div>
                )}
              </div>

              {/* Direct Callout Box */}
              <div className="bg-gradient-to-br from-brand-navy to-brand-navy-light text-white rounded-3xl p-6 sm:p-8 shadow-lg">
                <h4 className="text-base font-black mb-2">هل لديك حالة طارئة؟</h4>
                <p className="text-xs text-gray-300 mb-5 leading-relaxed">
                  تسربات مياه مفاجئة؟ عطل بالمكيف أو الفرن؟ حشرات غير متوقعة؟ فرق الطوارئ لدينا جاهزة للانطلاق الفوري في أي لحظة.
                </p>
                <a
                  href={`tel:${config.phone}`}
                  className="w-full py-3.5 rounded-2xl bg-brand-orange hover:bg-brand-orange-hover text-white font-extrabold text-sm flex items-center justify-center gap-2 transition shadow-md"
                >
                  <PhoneCall className="w-4 h-4 animate-bounce" />
                  <span>اتصل بفريق الطوارئ الآن</span>
                </a>
              </div>
            </div>

          </div>

          {/* Quick FAQ Section */}
          <div className="bg-white rounded-3xl p-8 sm:p-10 shadow-sm border border-gray-100">
            <div className="text-center max-w-xl mx-auto mb-8">
              <HelpCircle className="w-8 h-8 text-brand-blue mx-auto mb-2" />
              <h3 className="text-xl sm:text-2xl font-black text-brand-navy">الأسئلة الشائعة حول التواصل والحجز</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100">
                <h4 className="font-extrabold text-brand-navy mb-1.5">ما هي المدة المتوقعة لوصول فريق العمل؟</h4>
                <p className="text-gray-600 leading-relaxed">
                  بفضل توزيع فرقنا في مختلف الأحياء، نصل عادة خلال 30 إلى 60 دقيقة من تأكيد الموعد، أو في التوقيت الذي يحدده العميل بدقة.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100">
                <h4 className="font-extrabold text-brand-navy mb-1.5">هل المعاينة وتقديم الاستشارة مجانية؟</h4>
                <p className="text-gray-600 leading-relaxed">
                  نعم، نقدم الاستشارات الهاتفية وعبر الواتساب مجاناً، كما نوفر معاينات ميدانية مجانية لتقييم الأعمال الكبيرة بدقة.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100">
                <h4 className="font-extrabold text-brand-navy mb-1.5">ما هي وسائل الدفع المقبولة لديكم؟</h4>
                <p className="text-gray-600 leading-relaxed">
                  نوفر لعملائنا مرونة تامة في الدفع سواء نقداً، أو عبر التحويل البنكي، أو الدفع الإلكتروني بعد إتمام الخدمة ورضا العميل التام.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100">
                <h4 className="font-extrabold text-brand-navy mb-1.5">كيف يتم توثيق الضمان على الأعمال؟</h4>
                <p className="text-gray-600 leading-relaxed">
                  يحصل العميل فور انتهاء العمل على سند وضمان رسمي وموثق بختم شركة مسك، يوضح مدة الضمان وشروطه لحفظ كافة حقوقكم.
                </p>
              </div>
            </div>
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
