import React from "react";
import { useTranslation } from "react-i18next";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

export default function ShippingPolicy() {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen w-full bg-[#f6f6f8] text-slate-900">
      <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden">
        <Header />
        <main className="flex-1 w-full max-w-5xl mx-auto px-6 py-12">
          {/* Hero */}
          <section className="relative overflow-hidden rounded-xl bg-[#6567f1] mb-12 min-h-[320px] flex items-end p-8">
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="relative z-10">
              <h1 className="text-white text-4xl md:text-5xl font-extrabold leading-tight mb-2">
                {t('footer_pages.shipping_policy.title')}
              </h1>
              <p className="text-white/80 text-lg font-medium">
                {t('footer_pages.shipping_policy.subtitle')}
              </p>
            </div>
          </section>

          {/* Content */}
          <div className="prose prose-slate max-w-none">
            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                {t('footer_pages.shipping_policy.digital_delivery')}
              </h2>
              <p className="text-slate-600 leading-relaxed">
                {t('footer_pages.shipping_policy.digital_delivery_desc')}
              </p>
              <ul className="list-disc pl-6 space-y-2 text-slate-600">
                <li>{t('footer_pages.shipping_policy.digital_item1')}</li>
                <li>{t('footer_pages.shipping_policy.digital_item2')}</li>
                <li>{t('footer_pages.shipping_policy.digital_item3')}</li>
                <li>{t('footer_pages.shipping_policy.digital_item4')}</li>
              </ul>
              <p className="text-slate-600 leading-relaxed">
                {t('footer_pages.shipping_policy.digital_delivery_note')}
              </p>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                {t('footer_pages.shipping_policy.instant_access')}
              </h2>
              <p className="text-slate-600 leading-relaxed">
                {t('footer_pages.shipping_policy.instant_access_desc')}
              </p>
              <ul className="list-disc pl-6 space-y-2 text-slate-600">
                <li>{t('footer_pages.shipping_policy.instant_item1')}</li>
                <li>{t('footer_pages.shipping_policy.instant_item2')}</li>
                <li>{t('footer_pages.shipping_policy.instant_item3')}</li>
                <li>{t('footer_pages.shipping_policy.instant_item4')}</li>
              </ul>
              <p className="text-slate-600 leading-relaxed">
                {t('footer_pages.shipping_policy.instant_access_note')}
              </p>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                {t('footer_pages.shipping_policy.file_formats')}
              </h2>
              <p className="text-slate-600 leading-relaxed">
                {t('footer_pages.shipping_policy.file_formats_desc')}
              </p>
              <ul className="list-disc pl-6 space-y-2 text-slate-600">
                <li>{t('footer_pages.shipping_policy.format_item1')}</li>
                <li>{t('footer_pages.shipping_policy.format_item2')}</li>
                <li>{t('footer_pages.shipping_policy.format_item3')}</li>
                <li>{t('footer_pages.shipping_policy.format_item4')}</li>
                <li>{t('footer_pages.shipping_policy.format_item5')}</li>
              </ul>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                {t('footer_pages.shipping_policy.download_process')}
              </h2>
              <div className="space-y-4">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    {t('footer_pages.shipping_policy.step1_title')}
                  </h3>
                  <p className="text-slate-600">
                    {t('footer_pages.shipping_policy.step1_desc')}
                  </p>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    {t('footer_pages.shipping_policy.step2_title')}
                  </h3>
                  <p className="text-slate-600">
                    {t('footer_pages.shipping_policy.step2_desc')}
                  </p>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-1xl font-bold text-[#6567f1] mb-3">
                    {t('footer_pages.shipping_policy.step3_title')}
                  </h3>
                  <p className="text-slate-600">
                    {t('footer_pages.shipping_policy.step3_desc')}
                  </p>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-1xl font-bold text-[#6567f1] mb-3">
                    {t('footer_pages.shipping_policy.step4_title')}
                  </h3>
                  <p className="text-slate-600">
                    {t('footer_pages.shipping_policy.step4_desc')}
                  </p>
                </div>
              </div>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                {t('footer_pages.shipping_policy.download_limits')}
              </h2>
              <div className="space-y-4 text-slate-600">
                <p>{t('footer_pages.shipping_policy.download_limits_intro')}</p>
                <ul className="list-disc pl-6 space-y-2 text-slate-600">
                  <li>{t('footer_pages.shipping_policy.limit_item1')}</li>
                  <li>{t('footer_pages.shipping_policy.limit_item2')}</li>
                  <li>{t('footer_pages.shipping_policy.limit_item3')}</li>
                  <li>{t('footer_pages.shipping_policy.limit_item4')}</li>
                </ul>
              </div>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                {t('footer_pages.shipping_policy.backup_recovery')}
              </h2>
              <p className="space-y-4 text-slate-600 leading-relaxed">
                {t('footer_pages.shipping_policy.backup_recovery_intro')}
              </p>
              <ul className="list-disc pl-6 space-y-2 text-slate-600">
                <li>{t('footer_pages.shipping_policy.backup_item1')}</li>
                <li>{t('footer_pages.shipping_policy.backup_item2')}</li>
                <li>{t('footer_pages.shipping_policy.backup_item3')}</li>
                <li>{t('footer_pages.shipping_policy.backup_item4')}</li>
              </ul>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                {t('footer_pages.shipping_policy.refunds')}
              </h2>
              <p className="text-slate-600 leading-relaxed">
                {t('footer_pages.shipping_policy.refunds_desc')}
              </p>
              <ul className="list-disc pl-6 space-y-2 text-slate-600">
                <li>{t('footer_pages.shipping_policy.refund_item1')}</li>
                <li>{t('footer_pages.shipping_policy.refund_item2')}</li>
                <li>{t('footer_pages.shipping_policy.refund_item3')}</li>
                <li>{t('footer_pages.shipping_policy.refund_item4')}</li>
              </ul>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                {t('footer_pages.shipping_policy.contact_support')}
              </h2>
              <p className="text-slate-600 leading-relaxed">
                {t('footer_pages.shipping_policy.contact_support_desc')}
              </p>
              <div className="bg-[#6567f1]/5 rounded-lg p-4">
                <a
                  href="mailto:sketchify.plateforme@gmail.com?subject=Shipping%20Policy%20Inquiry"
                  className="text-[#6567f1] hover:text-[#6567f1]/80 font-medium"
                >
                  {t('footer_pages.shipping_policy.contact_email')}
                </a>
              </div>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                {t('footer_pages.shipping_policy.policy_updates')}
              </h2>
              <p className="text-slate-600 leading-relaxed">
                {t('footer_pages.shipping_policy.policy_updates_desc')}
              </p>
            </section>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}
