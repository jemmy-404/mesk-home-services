'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Image from 'next/image';
import { Lock, User, LogIn, AlertCircle, Loader2, ShieldCheck } from 'lucide-react';

function GoogleGIcon() {
  return (
    <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

function getOAuthErrorMessage(code: string | null, email?: string | null): string {
  switch (code) {
    case 'unauthorized_email':
      return `عذراً، الحساب (${email || 'المختار'}) غير مصرح له بالدخول إلى لوحة الإدارة.`;
    case 'google_not_configured':
      return 'لم يتم ربط مفاتيح الدخول بحساب جوجل (Client ID & Secret) بعد. يرجى الدخول أولاً لإعدادها من صفحة الإعدادات والأمان.';
    case 'oauth_denied':
      return 'تم إلغاء عملية تسجيل الدخول عبر جوجل.';
    case 'invalid_state':
      return 'انتهت صلاحية جلسة التحقق الأمني، يرجى المحاولة مرة أخرى.';
    case 'email_not_verified':
      return 'يرجى تأكيد بريدك الإلكتروني في حساب جوجل أولاً.';
    case 'oauth_failed':
      return 'تعذر إتمام المصادقة مع جوجل، يرجى التأكد من صحة إعدادات Client ID و Redirect URI.';
    default:
      return '';
  }
}

function LoginForm() {
  const searchParams = useSearchParams();
  const rawRedirect = searchParams.get('redirect') || '/admin';
  const redirectPath =
    rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') ? rawRedirect : '/admin';

  const oauthError = getOAuthErrorMessage(searchParams.get('error'), searchParams.get('email'));

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(oauthError);
  const [googleConfigured, setGoogleConfigured] = useState<boolean | null>(null);
  const [passwordLoginDisabled, setPasswordLoginDisabled] = useState(false);

  useEffect(() => {
    if (oauthError) setErrorMsg(oauthError);
  }, [oauthError]);

  useEffect(() => {
    fetch('/api/admin/auth/status')
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated) {
          window.location.href = redirectPath;
          return;
        }
        setGoogleConfigured(Boolean(data.googleConfigured));
        setPasswordLoginDisabled(Boolean(data.passwordLoginDisabled));
      })
      .catch(() => {
        setGoogleConfigured(false);
      });
  }, [redirectPath]);

  const handleGoogleLogin = () => {
    if (googleConfigured === false) {
      setErrorMsg(
        'مفاتيح Google OAuth غير مضبوطة بعد. قم بتسجيل الدخول أولاً ثم أضف Google Client ID و Client Secret من تبويب (الإعدادات والربط -> الأمان والدخول بجوجل).'
      );
      return;
    }
    window.location.href = `/api/admin/auth/google?redirect=${encodeURIComponent(redirectPath)}`;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'فشل تسجيل الدخول');
      }

      window.location.href = redirectPath;
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-8 border border-gray-100">
      <div className="text-center mb-7">
        <div className="relative w-20 h-20 mx-auto mb-3">
          <Image
            src="/images/logo-badge.png"
            alt="شركة مسك"
            fill
            className="object-contain"
          />
        </div>
        <h1 className="text-2xl font-black text-brand-navy">لوحة إدارة شركة مسك</h1>
        <p className="text-gray-500 text-xs mt-1">سجل الدخول لإدارة الطلبات والخدمات والحملات الإعلانية</p>
      </div>

      {errorMsg && (
        <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-bold flex items-start gap-2 leading-relaxed">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Google Sign-In Section */}
      <div className="mb-5">
        <button
          type="button"
          onClick={handleGoogleLogin}
          className="w-full py-3.5 px-4 bg-white hover:bg-gray-50 text-gray-800 font-bold text-sm rounded-xl border-2 border-gray-200 hover:border-brand-blue/40 shadow-sm transition flex items-center justify-center gap-3 cursor-pointer"
        >
          <GoogleGIcon />
          <span>تسجيل الدخول بحساب جوجل (Google)</span>
        </button>
        <div className="mt-2 flex items-center justify-center gap-1.5 text-[11px] text-gray-400">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>مخصص للحسابات الإدارية المصرح لها فقط</span>
        </div>
      </div>

      {!passwordLoginDisabled && (
        <>
          <div className="relative flex py-2 items-center mb-4">
            <div className="flex-grow border-t border-gray-200" />
            <span className="flex-shrink mx-3 text-gray-400 text-xs font-semibold">أو عبر بيانات الدخول</span>
            <div className="flex-grow border-t border-gray-200" />
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                اسم المستخدم
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="أدخل اسم المستخدم"
                  autoComplete="username"
                  className="w-full pr-10 pl-3.5 py-3 rounded-xl border border-gray-300 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 outline-none text-sm transition"
                />
                <User className="w-5 h-5 text-gray-400 absolute right-3 top-3.5" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                كلمة المرور
              </label>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="w-full pr-10 pl-3.5 py-3 rounded-xl border border-gray-300 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 outline-none text-sm transition"
                />
                <Lock className="w-5 h-5 text-gray-400 absolute right-3 top-3.5" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3.5 bg-brand-orange hover:bg-brand-orange-hover text-white font-extrabold text-sm rounded-xl shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-75 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>جاري التحقق...</span>
                </>
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  <span>تسجيل الدخول</span>
                </>
              )}
            </button>
          </form>
        </>
      )}

      <div className="mt-8 text-center border-t border-gray-100 pt-4">
        <a
          href="/"
          className="text-xs text-brand-blue hover:text-brand-blue-dark font-bold transition"
        >
          ← العودة للموقع الرئيسي
        </a>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-navy via-[#112239] to-brand-navy flex items-center justify-center p-4">
      <Suspense fallback={
        <div className="text-white text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-brand-blue" />
          <span>جاري التحميل...</span>
        </div>
      }>
        <LoginForm />
      </Suspense>
    </div>
  );
}
