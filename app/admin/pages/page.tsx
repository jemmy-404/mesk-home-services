'use client';

import React, { useState, useEffect } from 'react';
import {
  FileCode2,
  Plus,
  Edit2,
  Trash2,
  ExternalLink,
  CheckCircle2,
  XCircle,
  X,
  Loader2,
  LayoutTemplate,
  Maximize2,
  Eye,
  Code2,
  Sparkles,
  Zap,
  Globe,
} from 'lucide-react';
import { parseCustomHtmlDocument } from '@/lib/custom-page-utils';

interface CustomPageItem {
  id: number;
  slug: string;
  title: string;
  layoutMode: 'INSIDE_LAYOUT' | 'STANDALONE';
  htmlContent: string;
  cssContent?: string | null;
  jsContent?: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  includeInSitemap: boolean;
  enableTracking: boolean;
  isActive: boolean;
  updatedAt: string;
}

const STARTER_HTML_TEMPLATE = `<section class="py-14 px-4 bg-gradient-to-br from-slate-900 via-[#0d1f36] to-slate-900 text-white" dir="rtl">
  <div class="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
    <div class="lg:col-span-7 space-y-5">
      <span class="inline-block px-4 py-1.5 rounded-full bg-orange-500/20 text-orange-300 text-xs font-bold border border-orange-400/30">
        عرض خاص لفترة محدودة — خصم 30%
      </span>
      <h1 class="text-3xl sm:text-5xl font-black leading-tight">
        احصل على أفضل خدمات التنظيف والصيانة بضمان شامل
      </h1>
      <p class="text-gray-300 text-sm sm:text-base leading-relaxed">
        فريقنا الميداني جاهز للوصول إليك خلال دقائق بأحدث المعدات والأجهزة المعتمدة. احجز الآن واحصل على معاينة واستشارة مجانية.
      </p>
      <div class="grid grid-cols-2 gap-3 pt-2 text-xs sm:text-sm">
        <div class="p-3 rounded-xl bg-white/10 border border-white/10">✔ استجابة فورية 24/7</div>
        <div class="p-3 rounded-xl bg-white/10 border border-white/10">✔ ضمان موثق على العمل</div>
      </div>
    </div>
    <div class="lg:col-span-5 bg-white text-slate-900 rounded-3xl p-6 shadow-2xl">
      <h2 class="text-lg font-black mb-1">احجز العرض الآن</h2>
      <p class="text-xs text-gray-500 mb-4">سجل بياناتك وسنتواصل معك فوراً</p>
      {{MESK_LEAD_FORM}}
    </div>
  </div>
</section>`;

const CUSTOM_FORM_SNIPPET = `<form data-mesk-form class="space-y-3 bg-white p-6 rounded-2xl shadow-lg border border-gray-100 max-w-md mx-auto text-slate-900" dir="rtl">
  <h3 class="text-lg font-black">طلب حجز سريع</h3>
  <input type="text" name="name" required placeholder="الاسم الكريم" class="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm" />
  <input type="tel" name="phone" required placeholder="رقم الجوال" dir="ltr" class="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm text-left" />
  <input type="hidden" name="serviceName" value="عرض خاص" />
  <input type="hidden" name="cityName" value="كافة المناطق" />
  <button type="submit" class="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm cursor-pointer">
    إرسال الطلب والتواصل واتساب
  </button>
</form>`;

export default function AdminCustomPagesPage() {
  const [pages, setPages] = useState<CustomPageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingPage, setEditingPage] = useState<CustomPageItem | null>(null);
  const [activeTab, setActiveTab] = useState<'html' | 'css' | 'js' | 'preview'>('html');

  // Form states
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [layoutMode, setLayoutMode] = useState<'INSIDE_LAYOUT' | 'STANDALONE'>('INSIDE_LAYOUT');
  const [htmlContent, setHtmlContent] = useState('');
  const [cssContent, setCssContent] = useState('');
  const [jsContent, setJsContent] = useState('');
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [includeInSitemap, setIncludeInSitemap] = useState(true);
  const [enableTracking, setEnableTracking] = useState(true);
  const [isActive, setIsActive] = useState(true);

  const fetchPages = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/pages');
      const data = await res.json();
      if (data.pages) setPages(data.pages);
    } catch (err) {
      console.error('Error fetching custom pages:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPages();
  }, []);

  const openCreateModal = () => {
    setEditingPage(null);
    setTitle('');
    setSlug('');
    setLayoutMode('INSIDE_LAYOUT');
    setHtmlContent(STARTER_HTML_TEMPLATE);
    setCssContent('');
    setJsContent('');
    setMetaTitle('');
    setMetaDescription('');
    setIncludeInSitemap(true);
    setEnableTracking(true);
    setIsActive(true);
    setActiveTab('html');
    setModalOpen(true);
  };

  const openEditModal = (p: CustomPageItem) => {
    setEditingPage(p);
    setTitle(p.title);
    setSlug(p.slug);
    setLayoutMode(p.layoutMode === 'STANDALONE' ? 'STANDALONE' : 'INSIDE_LAYOUT');
    setHtmlContent(p.htmlContent || '');
    setCssContent(p.cssContent || '');
    setJsContent(p.jsContent || '');
    setMetaTitle(p.metaTitle || '');
    setMetaDescription(p.metaDescription || '');
    setIncludeInSitemap(p.includeInSitemap);
    setEnableTracking(p.enableTracking);
    setIsActive(p.isActive);
    setActiveTab('html');
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const method = editingPage ? 'PUT' : 'POST';
      const res = await fetch('/api/admin/pages', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingPage?.id,
          title,
          slug,
          layoutMode,
          htmlContent,
          cssContent,
          jsContent,
          metaTitle,
          metaDescription,
          includeInSitemap,
          enableTracking,
          isActive,
        }),
      });

      if (res.ok) {
        setModalOpen(false);
        fetchPages();
      } else {
        const data = await res.json();
        alert(data.error || 'حدث خطأ أثناء الحفظ');
      }
    } catch (err) {
      console.error('Save custom page error:', err);
      alert('فشل الاتصال بالخادم');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (p: CustomPageItem) => {
    const nextStatus = !p.isActive;
    setPages((prev) => prev.map((item) => (item.id === p.id ? { ...item, isActive: nextStatus } : item)));
    try {
      await fetch('/api/admin/pages', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: p.id, isActive: nextStatus }),
      });
    } catch {
      fetchPages();
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('هل أنت متأكد من حذف هذه الصفحة نهائياً؟')) return;
    setPages((prev) => prev.filter((p) => p.id !== id));
    try {
      await fetch(`/api/admin/pages?id=${id}`, { method: 'DELETE' });
    } catch {
      fetchPages();
    }
  };

  const buildPreviewSrcDoc = () => {
    const parsed = parseCustomHtmlDocument(htmlContent);
    const previewHtml = parsed.bodyHtml.replace(
      /<div data-mesk-lead-slot="true"><\/div>/g,
      `<div style="padding:16px;border:2px dashed #0ea5e9;border-radius:16px;background:#f0f9ff;color:#0369a1;text-align:center;font-weight:700;font-size:13px;">[ هنا سيظهر نموذج حجز شركة مسك الرسمي تلقائياً ]</div>`
    );
    const styles = [...parsed.extractedStyles, cssContent].filter(Boolean).join('\n');
    const links = parsed.extractedLinks
      .map((href) => `<link rel="stylesheet" href="${href.replace(/"/g, '&quot;')}" />`)
      .join('\n');

    return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap" rel="stylesheet" />
  ${links}
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    body { font-family: 'Cairo', sans-serif; margin: 0; }
    ${styles}
  </style>
</head>
<body class="${parsed.bodyClass}">
  ${previewHtml}
  <script>${jsContent || ''}</script>
</body>
</html>`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 text-brand-blue text-xs font-bold mb-2">
            <Code2 className="w-3.5 h-3.5" />
            <span>منشئ الصفحات ذات البرمجة الخاصة</span>
          </div>
          <h1 className="text-2xl font-black text-brand-navy">الصفحات الخاصة (Custom Pages)</h1>
          <p className="text-gray-500 text-xs sm:text-sm mt-1">
            أنشئ صفحات مخصصة بكود HTML / CSS / JS مباشر على رابط الدومين (بهوية مسك أو كشاشة مستقلة كاملة)
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-blue hover:bg-brand-blue-dark text-white text-xs sm:text-sm font-bold shadow-md transition transform active:scale-95 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>إنشاء صفحة خاصة جديدة</span>
        </button>
      </div>

      {/* Pages Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs border-b border-gray-100">
                <th className="p-3.5 font-bold">اسم الصفحة</th>
                <th className="p-3.5 font-bold">الرابط المباشر</th>
                <th className="p-3.5 font-bold">وضع العرض</th>
                <th className="p-3.5 font-bold">التتبع والسيو</th>
                <th className="p-3.5 font-bold">الحالة</th>
                <th className="p-3.5 font-bold text-center">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-xs sm:text-sm">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-400">
                    جاري تحميل الصفحات الخاصة...
                  </td>
                </tr>
              ) : pages.length > 0 ? (
                pages.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50/70 transition">
                    <td className="p-3.5 font-bold text-brand-navy whitespace-nowrap">{p.title}</td>
                    <td className="p-3.5 font-mono text-brand-blue whitespace-nowrap" dir="ltr">
                      <a
                        href={`/${p.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline inline-flex items-center gap-1.5"
                      >
                        <span>/{p.slug}</span>
                        <ExternalLink className="w-3.5 h-3.5 text-gray-400" />
                      </a>
                    </td>
                    <td className="p-3.5 whitespace-nowrap">
                      {p.layoutMode === 'STANDALONE' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 text-xs font-bold border border-purple-100">
                          <Maximize2 className="w-3 h-3" />
                          <span>مستقلة 100%</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sky-50 text-brand-blue text-xs font-bold border border-sky-100">
                          <LayoutTemplate className="w-3 h-3" />
                          <span>بهوية الموقع</span>
                        </span>
                      )}
                    </td>
                    <td className="p-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        {p.enableTracking && (
                          <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 text-[10px] font-bold">
                            Pixels
                          </span>
                        )}
                        {p.includeInSitemap && (
                          <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                            Sitemap
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-3.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => toggleActive(p)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
                          p.isActive
                            ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {p.isActive ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>منشورة</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5" />
                            <span>مسودة</span>
                          </>
                        )}
                      </button>
                    </td>
                    <td className="p-3.5 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => openEditModal(p)}
                          className="p-1.5 rounded-lg bg-blue-50 text-brand-blue hover:bg-blue-100 transition cursor-pointer"
                          title="تعديل الصفحة"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(p.id)}
                          className="p-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition cursor-pointer"
                          title="حذف الصفحة"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="p-10 text-center text-gray-400">
                    لا توجد صفحات خاصة مضافة بعد. اضغط على «إنشاء صفحة خاصة جديدة» لبرمجة ونشر صفحتك الأولى فوراً.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm overflow-y-auto p-3 sm:p-6">
          <div className="min-h-full flex items-center justify-center">
            <div className="bg-white rounded-3xl max-w-5xl w-full p-5 sm:p-8 shadow-2xl border border-gray-100 my-6 relative">
              <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-5">
                <div>
                  <h3 className="font-extrabold text-lg text-brand-navy">
                    {editingPage ? `تعديل الصفحة: ${editingPage.title}` : 'إنشاء صفحة ببرمجة خاصة'}
                  </h3>
                  <p className="text-xs text-gray-400">
                    تُنشر الصفحة مباشرة على الدومين وتدعم بكسلات التتبع ونظام استلام الطلبات
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-5 text-xs sm:text-sm">
                {/* Basic Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">اسم الصفحة *</label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="مثال: عرض الصيف لتنظيف الفلل"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:border-brand-blue outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">الرابط المباشر بعد الدومين (Slug) *</label>
                    <div className="flex items-center" dir="ltr">
                      <span className="px-3 py-2.5 rounded-l-xl bg-gray-100 border border-r-0 border-gray-300 text-gray-500 text-xs font-mono">
                        meskco.com/
                      </span>
                      <input
                        type="text"
                        required
                        value={slug}
                        onChange={(e) =>
                          setSlug(e.target.value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-_]/g, ''))
                        }
                        placeholder="summer-offer"
                        className="w-full px-3 py-2.5 rounded-r-xl border border-gray-300 focus:border-brand-blue outline-none font-mono text-xs"
                      />
                    </div>
                  </div>
                </div>

                {/* Layout Mode Selector */}
                <div>
                  <label className="block font-bold text-gray-700 mb-2">وضع العرض على الموقع *</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setLayoutMode('INSIDE_LAYOUT')}
                      className={`p-4 rounded-2xl border-2 text-right transition cursor-pointer flex items-start gap-3 ${
                        layoutMode === 'INSIDE_LAYOUT'
                          ? 'border-brand-blue bg-sky-50/70'
                          : 'border-gray-200 hover:border-gray-300 bg-white'
                      }`}
                    >
                      <div className="w-10 h-10 rounded-xl bg-sky-100 text-brand-blue flex items-center justify-center flex-shrink-0">
                        <LayoutTemplate className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="font-extrabold text-brand-navy block text-sm">
                          الوضع الأول: بهوية موقع مسك (Inside Layout)
                        </span>
                        <span className="text-[11px] text-gray-500 block mt-0.5 leading-relaxed">
                          تحتفظ بالشريط العلوي (Header)، والفوتر، وخط Cairo، وشريط الجوال، وبكسلات التتبع.
                        </span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setLayoutMode('STANDALONE')}
                      className={`p-4 rounded-2xl border-2 text-right transition cursor-pointer flex items-start gap-3 ${
                        layoutMode === 'STANDALONE'
                          ? 'border-purple-600 bg-purple-50/70'
                          : 'border-gray-200 hover:border-gray-300 bg-white'
                      }`}
                    >
                      <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center flex-shrink-0">
                        <Maximize2 className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="font-extrabold text-brand-navy block text-sm">
                          الوضع الثاني: صفحة مستقلة 100% (Standalone)
                        </span>
                        <span className="text-[11px] text-gray-500 block mt-0.5 leading-relaxed">
                          تأخذ الشاشة بالكامل بكودك الحر بدون هيدر أو فوتر، مع حقن البكسلات ونظام الطلبات تلقائياً.
                        </span>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Quick Helpers & Integration Snippets */}
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-brand-navy flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-brand-orange" />
                      <span>أدوات ومختصرات مساعدة:</span>
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setHtmlContent(STARTER_HTML_TEMPLATE);
                          setActiveTab('html');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-white hover:bg-gray-100 border border-gray-200 text-xs font-bold text-gray-700 transition cursor-pointer"
                      >
                        📄 إدراج قالب عرض جاهز
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setHtmlContent((prev) => `${prev}\n${'{{MESK_LEAD_FORM}}'}`);
                          setActiveTab('html');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-sky-100 hover:bg-sky-200 text-brand-blue-dark text-xs font-bold transition cursor-pointer"
                      >
                        + إدراج نموذج حجز مسك الرسمي
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setHtmlContent((prev) => `${prev}\n${CUSTOM_FORM_SNIPPET}`);
                          setActiveTab('html');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-purple-100 hover:bg-purple-200 text-purple-800 text-xs font-bold transition cursor-pointer"
                      >
                        + إدراج نموذج HTML حر مربوط بـ Telegram
                      </button>
                    </div>
                  </div>
                  <p className="text-[11px] text-gray-500 leading-relaxed">
                    • لربط أي فورم HTML تصممه بنفسك بنظام الطلبات والتيليجرام، فقط أضف إليه الخاصية{' '}
                    <code className="bg-white px-1.5 py-0.5 rounded border text-purple-700" dir="ltr">data-mesk-form</code>{' '}
                    أو استخدم في JavaScript الدالة:{' '}
                    <code className="bg-white px-1.5 py-0.5 rounded border text-brand-blue" dir="ltr">
                      await window.MeskLead.submit({'{ name, phone, serviceName, cityName }'})
                    </code>
                  </p>
                </div>

                {/* Code Editor + Live Preview Tabs */}
                <div className="border border-gray-200 rounded-2xl overflow-hidden">
                  <div className="flex flex-wrap items-center justify-between bg-gray-100 px-3 py-2 border-b border-gray-200 gap-2">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setActiveTab('html')}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                          activeTab === 'html' ? 'bg-brand-navy text-white shadow' : 'text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        HTML
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('css')}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                          activeTab === 'css' ? 'bg-brand-blue text-white shadow' : 'text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        CSS إضافي
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('js')}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                          activeTab === 'js' ? 'bg-amber-600 text-white shadow' : 'text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        JavaScript
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveTab('preview')}
                      className={`px-4 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                        activeTab === 'preview'
                          ? 'bg-emerald-600 text-white shadow'
                          : 'bg-white text-emerald-700 border border-emerald-200 hover:bg-emerald-50'
                      }`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>معاينة حية (Preview)</span>
                    </button>
                  </div>

                  {activeTab === 'html' && (
                    <textarea
                      required
                      dir="ltr"
                      rows={13}
                      value={htmlContent}
                      onChange={(e) => setHtmlContent(e.target.value)}
                      placeholder="<section>اكتب أو الصق كود HTML هنا...</section>"
                      className="w-full p-4 font-mono text-xs bg-[#0f172a] text-sky-100 outline-none resize-y leading-relaxed"
                    />
                  )}

                  {activeTab === 'css' && (
                    <textarea
                      dir="ltr"
                      rows={13}
                      value={cssContent}
                      onChange={(e) => setCssContent(e.target.value)}
                      placeholder="/* اكتب تنسيقات CSS الخاصة بالصفحة هنا */"
                      className="w-full p-4 font-mono text-xs bg-[#0f172a] text-emerald-200 outline-none resize-y leading-relaxed"
                    />
                  )}

                  {activeTab === 'js' && (
                    <textarea
                      dir="ltr"
                      rows={13}
                      value={jsContent}
                      onChange={(e) => setJsContent(e.target.value)}
                      placeholder="// اكتب كود JavaScript التفاعلي الخاص بالصفحة هنا"
                      className="w-full p-4 font-mono text-xs bg-[#0f172a] text-amber-100 outline-none resize-y leading-relaxed"
                    />
                  )}

                  {activeTab === 'preview' && (
                    <div className="bg-white">
                      <iframe
                        title="Live Custom Page Preview"
                        srcDoc={buildPreviewSrcDoc()}
                        className="w-full h-[460px] border-0"
                        sandbox="allow-scripts allow-forms allow-same-origin allow-popups"
                      />
                    </div>
                  )}
                </div>

                {/* SEO Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">عنوان السيو (Meta Title)</label>
                    <input
                      type="text"
                      value={metaTitle}
                      onChange={(e) => setMetaTitle(e.target.value)}
                      placeholder="اختياري — افتراضياً اسم الصفحة"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">وصف السيو (Meta Description)</label>
                    <input
                      type="text"
                      value={metaDescription}
                      onChange={(e) => setMetaDescription(e.target.value)}
                      placeholder="وصف موجز لمحركات البحث..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 outline-none"
                    />
                  </div>
                </div>

                {/* Toggles */}
                <div className="flex flex-wrap items-center gap-6 pt-1 bg-gray-50 p-3.5 rounded-2xl border border-gray-100">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-gray-700">
                    <input
                      type="checkbox"
                      checked={enableTracking}
                      onChange={(e) => setEnableTracking(e.target.checked)}
                      className="w-4 h-4 rounded text-brand-blue"
                    />
                    <Zap className="w-3.5 h-3.5 text-amber-500" />
                    <span>حقن بكسلات التتبع تلقائياً (Meta, TikTok, Snap, Google)</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-gray-700">
                    <input
                      type="checkbox"
                      checked={includeInSitemap}
                      onChange={(e) => setIncludeInSitemap(e.target.checked)}
                      className="w-4 h-4 rounded text-brand-blue"
                    />
                    <Globe className="w-3.5 h-3.5 text-emerald-500" />
                    <span>تضمين في Sitemap و llms.txt</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-gray-700">
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      className="w-4 h-4 rounded text-brand-blue"
                    />
                    <span>الصفحة منشورة ونشطة</span>
                  </label>
                </div>

                {/* Actions */}
                <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold transition text-xs cursor-pointer"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-2.5 rounded-xl bg-brand-orange hover:bg-brand-orange-hover text-white font-bold transition flex items-center gap-2 text-xs disabled:opacity-75 cursor-pointer"
                  >
                    {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>{editingPage ? 'تحديث ونشر الصفحة' : 'حفظ ونشر الصفحة'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
