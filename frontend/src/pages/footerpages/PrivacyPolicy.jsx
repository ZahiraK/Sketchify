import React from "react";
import { useTranslation } from "react-i18next";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

export default function PrivacyPolicy() {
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
                {t('footer_pages.privacy_policy.title')}
              </h1>
              <p className="text-white/80 text-lg font-medium">
                {t('footer_pages.privacy_policy.last_updated')}
              </p>
            </div>
          </section>

          {/* Content */}
          <div className="max-w-4xl mx-auto">
            <section className="mb-16">
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-lg">
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">{t('footer_pages.privacy_policy.section_1_title')}</h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  {t('footer_pages.privacy_policy.intro')}
                </p>
              </div>
            </section>

            <section className="mb-16">
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-lg">
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">{t('footer_pages.privacy_policy.section_2_title')}</h2>
                <div className="space-y-8">
                  <div className="bg-gradient-to-r from-[#6567f1]/5 to-[#6567f1]/10 rounded-xl p-6 border border-[#6567f1]/20">
                    <h3 className="text-xl font-bold text-[#6567f1] mb-4">{t('footer_pages.privacy_policy.personal_info')}</h3>
                    <ul className="list-disc pl-6 space-y-3 text-slate-600">
                      <li>{t('footer_pages.privacy_policy.personal_info_items.name_contact')}</li>
                      <li>{t('footer_pages.privacy_policy.personal_info_items.credentials')}</li>
                      <li>{t('footer_pages.privacy_policy.personal_info_items.payment')}</li>
                      <li>{t('footer_pages.privacy_policy.personal_info_items.profile')}</li>
                      <li>{t('footer_pages.privacy_policy.personal_info_items.usage')}</li>
                    </ul>
                  </div>
                  
                  <div className="bg-gradient-to-r from-[#6567f1]/5 to-[#6567f1]/10 rounded-xl p-6 border border-[#6567f1]/20">
                    <h3 className="text-xl font-bold text-[#6567f1] mb-4">{t('footer_pages.privacy_policy.auto_collected')}</h3>
                    <ul className="list-disc pl-6 space-y-3 text-slate-600">
                      <li>{t('footer_pages.privacy_policy.auto_collected_items.ip_device')}</li>
                      <li>{t('footer_pages.privacy_policy.auto_collected_items.browser')}</li>
                      <li>{t('footer_pages.privacy_policy.auto_collected_items.pages')}</li>
                      <li>{t('footer_pages.privacy_policy.auto_collected_items.cookies')}</li>
                      <li>{t('footer_pages.privacy_policy.auto_collected_items.crash_reports')}</li>
                    </ul>
                  </div>
                </div>
              </div>
            </section>

            <section className="mb-16">
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-lg">
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">{t('footer_pages.privacy_policy.how_we_use')}</h2>
                <div className="space-y-4 text-slate-600">
                  <p>{t('footer_pages.privacy_policy.how_we_use_intro')}</p>
                  <ul className="list-disc pl-6 space-y-3">
                    <li>{t('footer_pages.privacy_policy.how_we_use_items.provide_services')}</li>
                    <li>{t('footer_pages.privacy_policy.how_we_use_items.process_transactions')}</li>
                    <li>{t('footer_pages.privacy_policy.how_we_use_items.personalize')}</li>
                    <li>{t('footer_pages.privacy_policy.how_we_use_items.communicate')}</li>
                    <li>{t('footer_pages.privacy_policy.how_we_use_items.analyze')}</li>
                    <li>{t('footer_pages.privacy_policy.how_we_use_items.prevent_fraud')}</li>
                    <li>{t('footer_pages.privacy_policy.how_we_use_items.comply')}</li>
                  </ul>
                </div>
              </div>
            </section>

            <section className="mb-16">
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-lg">
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">{t('footer_pages.privacy_policy.data_security')}</h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  {t('footer_pages.privacy_policy.data_security_intro')}
                </p>
                <ul className="list-disc pl-6 space-y-3 text-slate-600">
                  <li>{t('footer_pages.privacy_policy.security_items.ssl')}</li>
                  <li>{t('footer_pages.privacy_policy.security_items.password_storage')}</li>
                  <li>{t('footer_pages.privacy_policy.security_items.audits')}</li>
                  <li>{t('footer_pages.privacy_policy.security_items.access_controls')}</li>
                  <li>{t('footer_pages.privacy_policy.security_items.backup')}</li>
                </ul>
              </div>
            </section>

            <section className="mb-16">
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-lg">
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">{t('footer_pages.privacy_policy.cookies_tracking')}</h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  {t('footer_pages.privacy_policy.cookies_tracking_text')}
                </p>
                <div className="space-y-4">
                  <div className="bg-gradient-to-r from-[#6567f1]/5 to-[#6567f1]/10 rounded-xl p-6 border border-[#6567f1]/20">
                    <h3 className="text-xl font-bold text-[#6567f1] mb-3">{t('footer_pages.privacy_policy.essential_cookies')}</h3>
                    <p className="text-slate-600">{t('footer_pages.privacy_policy.essential_cookies_text')}</p>
                  </div>
                  <div className="bg-gradient-to-r from-[#6567f1]/5 to-[#6567f1]/10 rounded-xl p-6 border border-[#6567f1]/20">
                    <h3 className="text-xl font-bold text-[#6567f1] mb-3">{t('footer_pages.privacy_policy.analytics_cookies')}</h3>
                    <p className="text-slate-600">{t('footer_pages.privacy_policy.analytics_cookies_text')}</p>
                  </div>
                  <div className="bg-gradient-to-r from-[#6567f1]/5 to-[#6567f1]/10 rounded-xl p-6 border border-[#6567f1]/20">
                    <h3 className="text-xl font-bold text-[#6567f1] mb-3">{t('footer_pages.privacy_policy.marketing_cookies')}</h3>
                    <p className="text-slate-600">{t('footer_pages.privacy_policy.marketing_cookies_text')}</p>
                  </div>
                </div>
              </div>
            </section>

            <section className="mb-16">
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-lg">
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">{t('footer_pages.privacy_policy.your_rights')}</h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  {t('footer_pages.privacy_policy.your_rights_intro')}
                </p>
                <ul className="list-disc pl-6 space-y-3 text-slate-600">
                  <li>{t('footer_pages.privacy_policy.rights_items.access_update')}</li>
                  <li>{t('footer_pages.privacy_policy.rights_items.delete_account')}</li>
                  <li>{t('footer_pages.privacy_policy.rights_items.opt_out')}</li>
                  <li>{t('footer_pages.privacy_policy.rights_items.request_copy')}</li>
                  <li>{t('footer_pages.privacy_policy.rights_items.object')}</li>
                  <li>{t('footer_pages.privacy_policy.rights_items.withdraw_consent')}</li>
                </ul>
              </div>
            </section>

            <section className="mb-16">
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-lg">
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">{t('footer_pages.privacy_policy.third_party')}</h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  {t('footer_pages.privacy_policy.third_party_intro')}
                </p>
                <ul className="list-disc pl-6 space-y-3 text-slate-600">
                  <li>{t('footer_pages.privacy_policy.third_party_items.payment')}</li>
                  <li>{t('footer_pages.privacy_policy.third_party_items.communication')}</li>
                  <li>{t('footer_pages.privacy_policy.third_party_items.analytics')}</li>
                  <li>{t('footer_pages.privacy_policy.third_party_items.hosting')}</li>
                </ul>
              </div>
            </section>

            <section className="mb-16">
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-lg">
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">{t('footer_pages.privacy_policy.contact_us')}</h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  {t('footer_pages.privacy_policy.contact_us_text')}
                </p>
                <div className="bg-gradient-to-r from-[#6567f1]/5 to-[#6567f1]/10 rounded-lg p-4 border border-[#6567f1]/20">
                  <a href="mailto:sketchify.plateforme@gmail.com" className="text-[#6567f1] hover:text-[#6567f1]/80 font-medium">
                    {t('footer_pages.privacy_policy.contact_email')}
                  </a>
                </div>
              </div>
            </section>

            <section className="mb-16">
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-lg">
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">{t('footer_pages.privacy_policy.policy_updates')}</h2>
                <p className="text-slate-600 leading-relaxed">
                  {t('footer_pages.privacy_policy.policy_updates_text')}
                </p>
                <p className="text-slate-600 leading-relaxed">
                  <strong>{t('footer_pages.privacy_policy.last_updated')}:</strong> Mars 2024
                </p>
              </div>
            </section>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}
