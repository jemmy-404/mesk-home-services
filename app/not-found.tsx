'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Home, PhoneCall, Sparkles, ArrowRight } from 'lucide-react';

export default function NotFound() {
  const router = useRouter();
  const [secondsLeft, setSecondsLeft] = useState(3);

  useEffect(() => {
    const countdown = setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);

    const redirectTimer = setTimeout(() => {
      router.replace('/');
    }, 3000);

    return () => {
      clearInterval(countdown);
      clearTimeout(redirectTimer);
    };
  }, [router]);

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-sky-50/40 flex items-center justify-center p-4">
      <div className="max-w-lg w-full bg-white rounded-3xl shadow-xl border border-gray-100 p-8 sm:p-10 text-center space-y-6">
        <div className="relative w-24 h-24 mx-auto">
          <Image
            src="/images/logo-badge.png"
            alt="شركة مسك للخدمات المنزلية"
            fill
            className="object-contain"
            priority
          />
        </div>

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-50 text-brand-orange text-xs font-black border border-orange-100">
          <span>خطأ 404 — الصفحة غير موجودة</span>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-black text-brand-navy">
            عذراً، لم نتمكن من العثور على هذه الصفحة
          </h1>
          <p className="text-gray-500 text-sm leading-relaxed">
            قد يكون الرابط الذي تبحث عنه قد تم نقله أو تعديله. سيتم توجيهك تلقائياً إلى الصفحة الرئيسية خلال{' '}
            <span className="font-black text-brand-blue">{secondsLeft}</span>{' '}
            {secondsLeft === 1 ? 'ثانية' : 'ثوانٍ'}...
          </p>
        </div>

        <div className="pt-2 space-y-3">
          <Link
            href="/"
            className="w-full py-3.5 px-6 rounded-2xl bg-brand-orange hover:bg-brand-orange-hover text-white font-extrabold text-sm shadow-lg shadow-orange-500/20 transition flex items-center justify-center gap-2"
          >
            <Home className="w-4 h-4" />
            <span>العودة إلى الصفحة الرئيسية الآن</span>
            <ArrowRight className="w-4 h-4 rotate-180" />
          </Link>

          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/#services"
              className="py-3 px-4 rounded-2xl bg-sky-50 hover:bg-sky-100 text-brand-blue font-bold text-xs transition flex items-center justify-center gap-1.5 border border-sky-100"
            >
              <Sparkles className="w-4 h-4" />
              <span>تصفح خدماتنا</span>
            </Link>

            <Link
              href="/contact"
              className="py-3 px-4 rounded-2xl bg-gray-50 hover:bg-gray-100 text-brand-navy font-bold text-xs transition flex items-center justify-center gap-1.5 border border-gray-200"
            >
              <PhoneCall className="w-4 h-4" />
              <span>اتصل بنا</span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
