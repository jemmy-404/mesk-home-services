'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { parseCustomHtmlDocument } from '@/lib/custom-page-utils';
import LeadForm from './LeadForm';
import { trackConversion } from './TrackingManager';

interface CustomPageRendererProps {
  htmlContent: string;
  cssContent?: string | null;
  jsContent?: string | null;
  standalone: boolean;
  pageSlug: string;
  pageTitle: string;
  services: { id: number; slug: string; nameAr: string }[];
  cities: { id: number; slug: string; nameAr: string }[];
}

declare global {
  interface Window {
    tailwind?: {
      config?: Record<string, unknown>;
    };
    MeskLead?: {
      submit: (payload: {
        name: string;
        phone: string;
        serviceName?: string;
        cityName?: string;
      }) => Promise<{ success: boolean; whatsappUrl?: string; error?: string }>;
    };
  }
}

export default function CustomPageRenderer({
  htmlContent,
  cssContent,
  jsContent,
  standalone,
  pageSlug,
  pageTitle,
  services,
  cities,
}: CustomPageRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [leadSlotEl, setLeadSlotEl] = useState<Element | null>(null);

  const parsed = useMemo(() => parseCustomHtmlDocument(htmlContent), [htmlContent]);

  const combinedCss = useMemo(() => {
    const parts = [...parsed.extractedStyles];
    if (cssContent?.trim()) parts.push(cssContent);
    return parts.join('\n\n');
  }, [parsed.extractedStyles, cssContent]);

  // Set global MeskLead bridge & auto-wire any [data-mesk-form] forms + execute custom JS safely
  useEffect(() => {
    const submitMeskLead = async (payload: {
      name: string;
      phone: string;
      serviceName?: string;
      cityName?: string;
    }) => {
      const urlParams = new URLSearchParams(window.location.search);
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: payload.name,
          phone: payload.phone,
          serviceName: payload.serviceName || pageTitle,
          cityName: payload.cityName || 'غير محدد',
          sourcePath: `/${pageSlug}`,
          utmSource: urlParams.get('utm_source') || undefined,
          utmMedium: urlParams.get('utm_medium') || undefined,
          utmCampaign: urlParams.get('utm_campaign') || undefined,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        trackConversion('Lead', {
          content_name: payload.serviceName || pageTitle,
          city: payload.cityName || '',
        });
      }
      return data;
    };

    window.MeskLead = { submit: submitMeskLead };

    const container = containerRef.current;
    if (!container) return;

    // Locate embedded {{MESK_LEAD_FORM}} portal slot if present
    const slot = container.querySelector('[data-mesk-lead-slot="true"]');
    setLeadSlotEl(slot);

    // Auto-wire any native HTML <form data-mesk-form> elements
    const formHandlers: Array<{ form: HTMLFormElement; fn: (e: Event) => void }> = [];
    const forms = container.querySelectorAll('form[data-mesk-form]');
    forms.forEach((el) => {
      const form = el as HTMLFormElement;
      const handler = async (e: Event) => {
        e.preventDefault();
        const fd = new FormData(form);
        const name = String(fd.get('name') || '').trim();
        const phone = String(fd.get('phone') || '').trim();
        const serviceName = String(fd.get('serviceName') || pageTitle).trim();
        const cityName = String(fd.get('cityName') || cities[0]?.nameAr || 'كافة المناطق').trim();

        const submitBtn = form.querySelector('button[type="submit"]') as HTMLButtonElement | null;
        const originalText = submitBtn?.innerText;
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerText = 'جاري الإرسال...';
        }

        try {
          const result = await submitMeskLead({ name, phone, serviceName, cityName });
          if (result.success) {
            form.reset();
            if (result.whatsappUrl) {
              window.open(result.whatsappUrl, '_blank', 'noopener,noreferrer');
            } else {
              alert('تم استلام طلبك بنجاح! سيتواصل معك فريقنا خلال دقائق.');
            }
          } else {
            alert(result.error || 'يرجى التحقق من البيانات المدخلة');
          }
        } catch {
          alert('حدث خطأ في الاتصال، يرجى المحاولة مرة أخرى');
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            if (originalText) submitBtn.innerText = originalText;
          }
        }
      };
      form.addEventListener('submit', handler);
      formHandlers.push({ form, fn: handler });
    });

    // Sequentially load external scripts and execute inline scripts cleanly
    let cancelled = false;
    const appendedNodes: HTMLElement[] = [];

    const runScripts = async () => {
      const scriptsToRun = [...parsed.extractedScripts];
      if (jsContent?.trim()) {
        scriptsToRun.push({ inline: jsContent });
      }

      for (const item of scriptsToRun) {
        if (cancelled) break;
        const scriptEl = document.createElement('script');
        if (item.type) scriptEl.type = item.type;

        if (item.src) {
          await new Promise<void>((resolve) => {
            scriptEl.src = item.src!;
            scriptEl.async = false;
            scriptEl.onload = () => resolve();
            scriptEl.onerror = () => resolve();
            document.body.appendChild(scriptEl);
            appendedNodes.push(scriptEl);
          });
        } else if (item.inline) {
          scriptEl.textContent = item.inline;
          document.body.appendChild(scriptEl);
          appendedNodes.push(scriptEl);
        }
      }
    };

    runScripts();

    return () => {
      cancelled = true;
      formHandlers.forEach(({ form, fn }) => form.removeEventListener('submit', fn));
      appendedNodes.forEach((node) => node.parentNode?.removeChild(node));
    };
  }, [parsed, jsContent, pageSlug, pageTitle, cities]);

  // Load Tailwind Play CDN dynamically (with preflight disabled so custom utility classes work live)
  useEffect(() => {
    window.tailwind = { config: { corePlugins: { preflight: false } } };
    if (!document.getElementById('mesk-tailwind-play-cdn')) {
      const twScript = document.createElement('script');
      twScript.id = 'mesk-tailwind-play-cdn';
      twScript.src = 'https://cdn.tailwindcss.com';
      twScript.async = true;
      document.head.appendChild(twScript);
    }
  }, []);

  return (
    <>
      {/* External stylesheet links extracted from <head> */}
      {parsed.extractedLinks.map((href) => (
        <link key={href} rel="stylesheet" href={href} />
      ))}

      {/* Custom CSS Styles */}
      {combinedCss && <style dangerouslySetInnerHTML={{ __html: combinedCss }} />}

      {/* Custom HTML Output */}
      <div
        ref={containerRef}
        className={`${standalone ? 'min-h-screen w-full' : 'w-full'} ${parsed.bodyClass}`.trim()}
        dangerouslySetInnerHTML={{ __html: parsed.bodyHtml }}
      />

      {/* Portal for {{MESK_LEAD_FORM}} shortcode */}
      {leadSlotEl &&
        createPortal(
          <LeadForm
            services={services}
            cities={cities}
            customHeadline={`احجز الآن — ${pageTitle}`}
          />,
          leadSlotEl
        )}
    </>
  );
}
