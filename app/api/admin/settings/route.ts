import { NextRequest, NextResponse } from 'next/server';
import { prisma, getGlobalSettings } from '@/lib/prisma';
import { DEFAULT_ALLOWED_ADMIN_EMAIL, requireAdminSession, unauthorizedResponse } from '@/lib/auth';

export const dynamic = 'force-dynamic';

function sanitizeSettingsResponse(settings: Awaited<ReturnType<typeof getGlobalSettings>>) {
  const {
    jwtSigningSecret: _ignoredJwt,
    googleClientSecret,
    ...safeFields
  } = settings;

  const envGoogleConfigured = Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() && process.env.GOOGLE_CLIENT_SECRET?.trim()
  );

  return {
    ...safeFields,
    googleClientSecret: '',
    hasGoogleClientSecret: Boolean(googleClientSecret?.trim()),
    envGoogleConfigured,
  };
}

export async function GET() {
  if (!(await requireAdminSession())) return unauthorizedResponse();
  try {
    const settings = await getGlobalSettings();
    return NextResponse.json({ settings: sanitizeSettingsResponse(settings) });
  } catch (err) {
    console.error('[Admin Settings GET] Error:', err);
    return NextResponse.json({ error: 'فشل جلب الإعدادات العامة' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  if (!(await requireAdminSession())) return unauthorizedResponse();
  try {
    const body = await request.json();
    const {
      defaultPhone,
      defaultWhatsapp,
      metaPixelId,
      tiktokPixelId,
      snapchatPixelId,
      googleAdsId,
      gtmId,
      enableTelegram,
      telegramBotToken,
      telegramChatId,
      enableWhatsappRedirect,
      enableWhatsappWebhook,
      whatsappWebhookUrl,
      enableGoogleSheet,
      googleSheetWebhookUrl,
      enableEmail,
      notificationEmail,
      businessAddress,
      googleMapsEmbedUrl,
      googleBusinessProfileUrl,
      workingHours,
      allowedAdminEmails,
      googleClientId,
      googleClientSecret,
      clearGoogleClientSecret,
      disablePasswordLogin,
    } = body;

    const existing = await prisma.globalSettings.findFirst({
      where: { id: 1 },
      select: { googleClientSecret: true, googleClientId: true },
    });

    const resolvedClientSecret = clearGoogleClientSecret
      ? null
      : (typeof googleClientSecret === 'string' && googleClientSecret.trim().length > 0
          ? googleClientSecret.trim()
          : existing?.googleClientSecret || null);

    const resolvedClientId =
      googleClientId !== undefined ? googleClientId?.trim() || null : existing?.googleClientId || null;

    const envGoogleConfigured = Boolean(
      process.env.GOOGLE_CLIENT_ID?.trim() && process.env.GOOGLE_CLIENT_SECRET?.trim()
    );
    const hasGoogleAuth = envGoogleConfigured || Boolean(resolvedClientId && resolvedClientSecret);

    if (Boolean(disablePasswordLogin) && !hasGoogleAuth) {
      return NextResponse.json(
        { error: 'لا يمكن تعطيل الدخول بكلمة المرور قبل إعداد مفاتيح الدخول بحساب جوجل أولاً.' },
        { status: 400 }
      );
    }

    const updated = await prisma.globalSettings.upsert({
      where: { id: 1 },
      update: {
        defaultPhone: defaultPhone?.trim() || '0571319638',
        defaultWhatsapp: defaultWhatsapp?.trim() || '966571319638',
        metaPixelId: metaPixelId?.trim() || null,
        tiktokPixelId: tiktokPixelId?.trim() || null,
        snapchatPixelId: snapchatPixelId?.trim() || null,
        googleAdsId: googleAdsId?.trim() || null,
        gtmId: gtmId?.trim() || null,
        enableTelegram: Boolean(enableTelegram),
        telegramBotToken: telegramBotToken?.trim() || null,
        telegramChatId: telegramChatId?.trim() || null,
        enableWhatsappRedirect: Boolean(enableWhatsappRedirect),
        enableWhatsappWebhook: Boolean(enableWhatsappWebhook),
        whatsappWebhookUrl: whatsappWebhookUrl?.trim() || null,
        enableGoogleSheet: Boolean(enableGoogleSheet),
        googleSheetWebhookUrl: googleSheetWebhookUrl?.trim() || null,
        enableEmail: Boolean(enableEmail),
        notificationEmail: notificationEmail?.trim() || null,
        businessAddress: businessAddress?.trim() || null,
        googleMapsEmbedUrl: googleMapsEmbedUrl?.trim() || null,
        googleBusinessProfileUrl: googleBusinessProfileUrl?.trim() || null,
        workingHours: workingHours?.trim() || 'على مدار 24 ساعة طوال أيام الأسبوع',
        allowedAdminEmails: allowedAdminEmails?.trim() || DEFAULT_ALLOWED_ADMIN_EMAIL,
        googleClientId: resolvedClientId,
        googleClientSecret: resolvedClientSecret,
        disablePasswordLogin: Boolean(disablePasswordLogin),
      },
      create: {
        id: 1,
        defaultPhone: defaultPhone?.trim() || '0571319638',
        defaultWhatsapp: defaultWhatsapp?.trim() || '966571319638',
        metaPixelId: metaPixelId?.trim() || null,
        tiktokPixelId: tiktokPixelId?.trim() || null,
        snapchatPixelId: snapchatPixelId?.trim() || null,
        googleAdsId: googleAdsId?.trim() || null,
        gtmId: gtmId?.trim() || null,
        enableTelegram: Boolean(enableTelegram),
        telegramBotToken: telegramBotToken?.trim() || null,
        telegramChatId: telegramChatId?.trim() || null,
        enableWhatsappRedirect: Boolean(enableWhatsappRedirect),
        enableWhatsappWebhook: Boolean(enableWhatsappWebhook),
        whatsappWebhookUrl: whatsappWebhookUrl?.trim() || null,
        enableGoogleSheet: Boolean(enableGoogleSheet),
        googleSheetWebhookUrl: googleSheetWebhookUrl?.trim() || null,
        enableEmail: Boolean(enableEmail),
        notificationEmail: notificationEmail?.trim() || null,
        businessAddress: businessAddress?.trim() || null,
        googleMapsEmbedUrl: googleMapsEmbedUrl?.trim() || null,
        googleBusinessProfileUrl: googleBusinessProfileUrl?.trim() || null,
        workingHours: workingHours?.trim() || 'على مدار 24 ساعة طوال أيام الأسبوع',
        allowedAdminEmails: allowedAdminEmails?.trim() || DEFAULT_ALLOWED_ADMIN_EMAIL,
        googleClientId: resolvedClientId,
        googleClientSecret: resolvedClientSecret,
        disablePasswordLogin: Boolean(disablePasswordLogin),
      },
    });

    return NextResponse.json({ success: true, settings: sanitizeSettingsResponse(updated) });
  } catch (err) {
    console.error('[Admin Settings PUT] Error:', err);
    return NextResponse.json({ error: 'فشل حفظ الإعدادات' }, { status: 500 });
  }
}
