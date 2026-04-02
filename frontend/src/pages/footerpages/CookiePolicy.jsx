import React from "react";
import { useTranslation } from "react-i18next";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

export default function CookiePolicy() {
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
                {t('footer_pages.cookie_policy.title')}
              </h1>
              <p className="text-white/80 text-lg font-medium">
                {t('footer_pages.cookie_policy.subtitle')}
              </p>
            </div>
          </section>

          {/* Content */}
          <div className="prose prose-slate max-w-none">
            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                {t('footer_pages.cookie_policy.what_are_cookies')}
              </h2>
              <p className="text-slate-600 leading-relaxed">
                {t('footer_pages.cookie_policy.what_are_cookies_desc')}
              </p>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                {t('footer_pages.cookie_policy.types_title')}
              </h2>
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    {t('footer_pages.cookie_policy.essential_title')}
                  </h3>
                  <p className="text-slate-600 mb-4">
                    {t('footer_pages.cookie_policy.essential_desc')}
                  </p>
                  <ul className="list-disc pl-6 space-y-2 text-slate-600">
                    <li>{t('footer_pages.cookie_policy.essential_item1')}</li>
                    <li>{t('footer_pages.cookie_policy.essential_item2')}</li>
                    <li>{t('footer_pages.cookie_policy.essential_item3')}</li>
                    <li>{t('footer_pages.cookie_policy.essential_item4')}</li>
                  </ul>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    {t('footer_pages.cookie_policy.analytics_title')}
                  </h3>
                  <p className="text-slate-600 mb-4">
                    {t('footer_pages.cookie_policy.analytics_desc')}
                  </p>
                  <ul className="list-disc pl-6 space-y-2 text-slate-600">
                    <li>{t('footer_pages.cookie_policy.analytics_item1')}</li>
                    <li>{t('footer_pages.cookie_policy.analytics_item2')}</li>
                    <li>{t('footer_pages.cookie_policy.analytics_item3')}</li>
                    <li>{t('footer_pages.cookie_policy.analytics_item4')}</li>
                  </ul>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    {t('footer_pages.cookie_policy.marketing_title')}
                  </h3>
                  <p className="text-slate-600 mb-4">
                    {t('footer_pages.cookie_policy.marketing_desc')}
                  </p>
                  <ul className="list-disc pl-6 space-y-2 text-slate-600">
                    <li>{t('footer_pages.cookie_policy.marketing_item1')}</li>
                    <li>{t('footer_pages.cookie_policy.marketing_item2')}</li>
                    <li>{t('footer_pages.cookie_policy.marketing_item3')}</li>
                    <li>{t('footer_pages.cookie_policy.marketing_item4')}</li>
                  </ul>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    {t('footer_pages.cookie_policy.functional_title')}
                  </h3>
                  <p className="text-slate-600 mb-4">
                    {t('footer_pages.cookie_policy.functional_desc')}
                  </p>
                  <ul className="list-disc pl-6 space-y-2 text-slate-600">
                    <li>{t('footer_pages.cookie_policy.functional_item1')}</li>
                    <li>{t('footer_pages.cookie_policy.functional_item2')}</li>
                    <li>{t('footer_pages.cookie_policy.functional_item3')}</li>
                    <li>{t('footer_pages.cookie_policy.functional_item4')}</li>
                  </ul>
                </div>
              </div>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                {t('footer_pages.cookie_policy.managing_title')}
              </h2>
              <p className="text-slate-600 leading-relaxed">
                {t('footer_pages.cookie_policy.managing_desc')}
              </p>
              <div className="space-y-4">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    {t('footer_pages.cookie_policy.browser_settings_title')}
                  </h3>
                  <p className="text-slate-600 mb-4">
                    {t('footer_pages.cookie_policy.browser_settings_desc')}
                  </p>
                  <ul className="list-disc pl-6 space-y-2 text-slate-600">
                    <li>{t('footer_pages.cookie_policy.browser_item1')}</li>
                    <li>{t('footer_pages.cookie_policy.browser_item2')}</li>
                    <li>{t('footer_pages.cookie_policy.browser_item3')}</li>
                    <li>{t('footer_pages.cookie_policy.browser_item4')}</li>
                  </ul>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    {t('footer_pages.cookie_policy.preferences_title')}
                  </h3>
                  <p className="text-slate-600 mb-4">
                    {t('footer_pages.cookie_policy.preferences_desc')}
                  </p>
                </div>
              </div>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                {t('footer_pages.cookie_policy.third_party_title')}
              </h2>
              <p className="text-slate-600 leading-relaxed">
                {t('footer_pages.cookie_policy.third_party_desc')}
              </p>
              <div className="space-y-4">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    {t('footer_pages.cookie_policy.analytics_services_title')}
                  </h3>
                  <p className="text-slate-600">
                    {t('footer_pages.cookie_policy.analytics_services_desc')}
                  </p>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    {t('footer_pages.cookie_policy.advertising_services_title')}
                  </h3>
                  <p className="text-slate-600">
                    {t('footer_pages.cookie_policy.advertising_services_desc')}
                  </p>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    {t('footer_pages.cookie_policy.social_media_title')}
                  </h3>
                  <p className="text-slate-600">
                    {t('footer_pages.cookie_policy.social_media_desc')}
                  </p>
                </div>
              </div>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                {t('footer_pages.cookie_policy.duration_title')}
              </h2>
              <div className="space-y-4">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    {t('footer_pages.cookie_policy.session_title')}
                  </h3>
                  <p className="text-slate-600">
                    {t('footer_pages.cookie_policy.session_desc')}
                  </p>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    {t('footer_pages.cookie_policy.persistent_title')}
                  </h3>
                  <p className="text-slate-600">
                    {t('footer_pages.cookie_policy.persistent_desc')}
                  </p>
                </div>
              </div>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                {t('footer_pages.cookie_policy.your_rights_title')}
              </h2>
              <p className="text-slate-600 leading-relaxed">
                {t('footer_pages.cookie_policy.your_rights_desc')}
              </p>
              <ul className="list-disc pl-6 space-y-2 text-slate-600">
                <li>{t('footer_pages.cookie_policy.rights_item1')}</li>
                <li>{t('footer_pages.cookie_policy.rights_item2')}</li>
                <li>{t('footer_pages.cookie_policy.rights_item3')}</li>
                <li>{t('footer_pages.cookie_policy.rights_item4')}</li>
                <li>{t('footer_pages.cookie_policy.rights_item5')}</li>
              </ul>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                {t('footer_pages.cookie_policy.contact_title')}
              </h2>
              <p className="text-slate-600 leading-relaxed">
                {t('footer_pages.cookie_policy.contact_desc')}
              </p>
              <div className="bg-[#6567f1]/5 rounded-lg p-4">
                <a
                  href="mailto:sketchify.plateforme@gmail.com?subject=Cookie%20Policy"
                  className="text-[#6567f1] hover:text-[#6567f1]/80 font-medium"
                >
                  sketchify.plateforme@gmail.com
                </a>
              </div>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                {t('footer_pages.cookie_policy.policy_updates_title')}
              </h2>
              <p className="text-slate-600 leading-relaxed">
                {t('footer_pages.cookie_policy.policy_updates_desc')}
              </p>
            </section>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}
