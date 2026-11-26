import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { resolvePageConfig, getActiveServices, getActiveCities } from '@/lib/prisma';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import MobileStickyBar from '@/components/MobileStickyBar';
import TrackingManager from '@/components/TrackingManager';
import { ShieldCheck, Lock, Eye, FileText, CheckCircle, Clock, PhoneCall } from 'lucide-react';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'سياسة الخصوصية وسرية المعلومات | شركة مسك للخدمات المنزلية',
  description: 'سياسة الخصوصية المعتمدة لشركة مسك للخدمات المنزلية. نلتزم بأعلى معايير الأمان وحماية خصوصية بيانات عملائنا وعدم مشاركتها مع أي جهة خارجية.',
  alternates: {
    canonical: 'https://meskco.com/privacy-policy',
  },
};

export default async function PrivacyPolicyPage() {
  const [config, services, cities] = await Promise.all([
    resolvePageConfig('/privacy-policy'),
    getActiveServices(),
    getActiveCities(),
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

      <main className="flex-1 bg-gray-50 py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header Banner */}
          <div className="bg-white rounded-3xl p-8 sm:p-10 shadow-sm border border-gray-100 mb-8 text-center">
            <div className="w-16 h-16 rounded-2xl bg-sky-100 text-brand-blue flex items-center justify-center mx-auto mb-4">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-brand-navy mb-3">
              سياسة الخصوصية وسرية المعلومات
            </h1>
            <p className="text-gray-500 text-sm max-w-2xl mx-auto leading-relaxed">
              في شركة مسك للخدمات المنزلية، نضع ثقة عملائنا وخصوصية بياناتهم على رأس أولوياتنا المهنية. توضح هذه السياسة كيفية جمع بياناتكم واستخدامها وحمايتها بدقة وشفافية مطلقة.
            </p>
            <div className="mt-4 text-xs font-bold text-gray-400">
              آخر تحديث: {new Date().toLocaleDateString('ar', { year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
          </div>

          {/* Privacy Content Sections */}
          <div className="bg-white rounded-3xl p-8 sm:p-10 shadow-sm border border-gray-100 space-y-10 text-gray-700 text-sm sm:text-base leading-relaxed">
            
            {/* 1. مقدمة والتزام */}
            <section className="space-y-3">
              <div className="flex items-center gap-2.5 text-brand-navy font-black text-lg border-r-4 border-brand-blue pr-3">
                <Lock className="w-5 h-5 text-brand-blue" />
                <h2>1. التزامنا بحماية خصوصيتك</h2>
              </div>
              <p>
                تنطبق سياسة الخصوصية هذه على كافة الزوار والعملاء الذين يستفيدون من خدمات شركة مسك للخدمات المنزلية عبر موقعنا الإلكتروني (meskco.com) أو عبر قنوات الاتصال المباشرة ومحادثات الواتساب. نحن نتعهد بمعاملة كافة المعلومات المتبادلة بسرية تامة ومطابقتها للمبادئ القياسية لحماية البيانات الرقمية.
              </p>
            </section>

            {/* 2. البيانات التي نجمعها */}
            <section className="space-y-3">
              <div className="flex items-center gap-2.5 text-brand-navy font-black text-lg border-r-4 border-brand-orange pr-3">
                <FileText className="w-5 h-5 text-brand-orange" />
                <h2>2. المعلومات والبيانات التي يتم جمعها</h2>
              </div>
              <p>
                نقتصر في جمع البيانات على القدر الضروري فقط لتنفيذ الخدمة المطلوبة بأعلى جودة، وتشمل:
              </p>
              <ul className="space-y-2 pr-4 list-disc marker:text-brand-orange text-gray-600 text-sm">
                <li><strong className="text-gray-800">بيانات الهوية والتواصل:</strong> الاسم الكريم ورقم الجوال للتواصل وتأكيد الحجز.</li>
                <li><strong className="text-gray-800">بيانات الموقع الميداني:</strong> المدينة والحي أو تفاصيل الموقع الجغرافي لتوجيه الفريق الفني وسيارات الخدمة.</li>
                <li><strong className="text-gray-800">تفاصيل الخدمة المطلوبة:</strong> نوع الخدمة (تنظيف، نقل عفش، عزل، صيانة مكيفات، مكافحة حشرات، إلخ)، والملاحظات الخاصة التي يزودنا بها العميل.</li>
                <li><strong className="text-gray-800">بيانات الاستخدام الرقمي:</strong> معلومات التصفح المجهولة الهوية مثل عنوان IP ونوع المتصفح والصفحات المزارة لتحسين سرعة الموقع وتجربة الاستخدام.</li>
              </ul>
            </section>

            {/* 3. أوجه استخدام البيانات */}
            <section className="space-y-3">
              <div className="flex items-center gap-2.5 text-brand-navy font-black text-lg border-r-4 border-emerald-500 pr-3">
                <CheckCircle className="w-5 h-5 text-emerald-500" />
                <h2>3. كيف نستخدم معلوماتك؟</h2>
              </div>
              <p>تُستخدم بياناتكم حصرياً للأغراض التشغيلية التالية:</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-100 flex items-start gap-2.5">
                  <span className="text-emerald-500 font-bold">✔</span>
                  <span className="text-xs sm:text-sm text-gray-700">تأكيد المواعيد وإرسال الفرق الفنية المتخصصة لموقعك في الوقت المحدد.</span>
                </div>
                <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-100 flex items-start gap-2.5">
                  <span className="text-emerald-500 font-bold">✔</span>
                  <span className="text-xs sm:text-sm text-gray-700">تقديم عروض الأسعار الدقيقة وشهادات الضمان المعتمدة بعد إنجاز العمل.</span>
                </div>
                <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-100 flex items-start gap-2.5">
                  <span className="text-emerald-500 font-bold">✔</span>
                  <span className="text-xs sm:text-sm text-gray-700">متابعة خدمة ما بعد البيع وقياس رضا العميل وحل أي ملاحظات فوراً.</span>
                </div>
                <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-100 flex items-start gap-2.5">
                  <span className="text-emerald-500 font-bold">✔</span>
                  <span className="text-xs sm:text-sm text-gray-700">تطوير وتحديث جودة خدماتنا وأجهزتنا بما يلائم تطلعات عملائنا.</span>
                </div>
              </div>
            </section>

            {/* 4. سياسة ملفات تعريف الارتباط والكوكيز */}
            <section className="space-y-3">
              <div className="flex items-center gap-2.5 text-brand-navy font-black text-lg border-r-4 border-purple-500 pr-3">
                <Eye className="w-5 h-5 text-purple-500" />
                <h2>4. ملفات تعريف الارتباط (Cookies) والتحليلات الإعلانية</h2>
              </div>
              <p>
                يستخدم موقعنا ملفات تعريف الارتباط وتقنيات البكسل الإعلانية المشفرة (مثل Meta Pixel, TikTok Pixel, Snapchat Pixel, Google Analytics) بهدف قياس فاعلية حملاتنا التسويقية، وعرض العروض ذات الصلة باهتماماتكم، وفهم كيفية تفاعل الزوار مع صفحات الموقع لتسهيل التصفح. لا تحتوي هذه الملفات على أي معلومات مالية أو كلمات مرور شخصية، ويمكن للمستخدم في أي وقت تعطيل الكوكيز من إعدادات المتصفح لديه.
              </p>
            </section>

            {/* 5. سرية وأمان البيانات وعدم مشاركتها */}
            <section className="space-y-3">
              <div className="flex items-center gap-2.5 text-brand-navy font-black text-lg border-r-4 border-red-500 pr-3">
                <Lock className="w-5 h-5 text-red-500" />
                <h2>5. أمان البيانات ومنع مشاركتها مع أطراف ثالثة</h2>
              </div>
              <p className="font-semibold text-gray-800">
                نحن نؤكد التزامنا الصارم بما يلي:
              </p>
              <ul className="space-y-2 pr-4 list-disc marker:text-red-500 text-gray-600 text-sm">
                <li><strong className="text-gray-800">عدم البيع أو التأجير:</strong> لا نقوم مطلقاً ببيع، تأجير، مقايضة، أو إفشاء أرقام وبيانات العملاء لأي طرف ثالث أو جهة تسويقية خارجية.</li>
                <li><strong className="text-gray-800">التشفير الرقمي:</strong> يتم تأمين نقل كافة البيانات عبر الموقع باستخدام بروتوكول التشفير الآمن SSL/TLS (HTTPS).</li>
                <li><strong className="text-gray-800">صلاحيات الوصول المقيدة:</strong> لا يُسمح بالاطلاع على تفاصيل طلبات العملاء إلا للموظفين المصرح لهم فقط والمسؤولين عن جدولة الخدمة.</li>
              </ul>
            </section>

            {/* 6. حقوق العميل */}
            <section className="space-y-3">
              <div className="flex items-center gap-2.5 text-brand-navy font-black text-lg border-r-4 border-sky-500 pr-3">
                <ShieldCheck className="w-5 h-5 text-sky-500" />
                <h2>6. حقوقك كعميل</h2>
              </div>
              <p>
                يحق لك في أي وقت مراجعة بياناتك المسجلة لدينا، أو طلب تعديلها، أو طلب حذف بيانات الاتصال الخاصة بك نهائياً من سجلات خدمة العملاء بمجرد إتمام أعمال الخدمة والضمان، عبر التواصل مع فريق الدعم الفني.
              </p>
            </section>

            {/* 7. التواصل والاستفسارات */}
            <section className="p-6 rounded-2xl bg-sky-50/70 border border-sky-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="font-extrabold text-brand-navy text-base mb-1">هل لديك أي استفسار بشأن سياسة الخصوصية؟</h3>
                <p className="text-xs text-gray-600">فريق خدمة العملاء متواجد على مدار الساعة للرد على كافة أسئلتكم.</p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <a
                  href={`tel:${config.phone}`}
                  className="px-4 py-2.5 rounded-xl bg-brand-orange hover:bg-brand-orange-hover text-white font-bold text-xs shadow-md transition flex items-center gap-1.5"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>اتصل بنا</span>
                </a>
                <Link
                  href="/contact"
                  className="px-4 py-2.5 rounded-xl bg-white hover:bg-gray-100 text-brand-navy font-bold text-xs border border-gray-200 transition"
                >
                  صفحة الاتصال
                </Link>
              </div>
            </section>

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
