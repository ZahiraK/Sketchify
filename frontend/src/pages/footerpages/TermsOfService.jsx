import React from "react";
import { useTranslation } from "react-i18next";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

export default function TermsOfService() {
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
                {t('footer_pages.terms_of_service.title')}
              </h1>
              <p className="text-white/80 text-lg font-medium">
                {t('footer_pages.terms_of_service.last_updated')}
              </p>
            </div>
          </section>

          {/* Content */}
          <div className="prose prose-slate max-w-none">
            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                {t('footer_pages.terms_of_service.section_1_title')}
              </h2>
              <p className="text-slate-600 leading-relaxed">
                {t('footer_pages.terms_of_service.section_1_content')}
              </p>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                {t('footer_pages.terms_of_service.section_2_title')}
              </h2>
              <div className="space-y-4 text-slate-600">
                <p>{t('footer_pages.terms_of_service.section_2_intro')}</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>{t('footer_pages.terms_of_service.section_2_item_1')}</li>
                  <li>{t('footer_pages.terms_of_service.section_2_item_2')}</li>
                  <li>{t('footer_pages.terms_of_service.section_2_item_3')}</li>
                  <li>{t('footer_pages.terms_of_service.section_2_item_4')}</li>
                </ul>
              </div>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                {t('footer_pages.terms_of_service.section_3_title')}
              </h2>
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    {t('footer_pages.terms_of_service.your_content_title')}
                  </h3>
                  <p className="text-slate-600 mb-4">
                    {t('footer_pages.terms_of_service.your_content_text')}
                  </p>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    {t('footer_pages.terms_of_service.our_ip_title')}
                  </h3>
                  <p className="text-slate-600 mb-4">
                    {t('footer_pages.terms_of_service.our_ip_text')}
                  </p>
                </div>
              </div>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                {t('footer_pages.terms_of_service.section_4_title')}
              </h2>
              <p className="text-slate-600 leading-relaxed mb-4">
                {t('footer_pages.terms_of_service.acceptable_use_intro')}
              </p>
              <ul className="list-disc pl-6 space-y-2 text-slate-600">
                <li>{t('footer_pages.terms_of_service.acceptable_use_item_1')}</li>
                <li>{t('footer_pages.terms_of_service.acceptable_use_item_2')}</li>
                <li>{t('footer_pages.terms_of_service.acceptable_use_item_3')}</li>
                <li>{t('footer_pages.terms_of_service.acceptable_use_item_4')}</li>
                <li>{t('footer_pages.terms_of_service.acceptable_use_item_5')}</li>
                <li>{t('footer_pages.terms_of_service.acceptable_use_item_6')}</li>
              </ul>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                {t('footer_pages.terms_of_service.section_5_title')}
              </h2>
              <div className="space-y-4 text-slate-600">
                <p>{t('footer_pages.terms_of_service.payments_intro')}</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>{t('footer_pages.terms_of_service.payments_item_1')}</li>
                  <li>{t('footer_pages.terms_of_service.payments_item_2')}</li>
                  <li>{t('footer_pages.terms_of_service.payments_item_3')}</li>
                  <li>{t('footer_pages.terms_of_service.payments_item_4')}</li>
                </ul>
              </div>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                {t('footer_pages.terms_of_service.section_6_title')}
              </h2>
              <p className="text-slate-600 leading-relaxed">
                {t('footer_pages.terms_of_service.termination_text')}
              </p>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                {t('footer_pages.terms_of_service.section_7_title')}
              </h2>
              <p className="text-slate-600 leading-relaxed">
                {t('footer_pages.terms_of_service.liability_text')}
              </p>
            </section>

             <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                {t('footer_pages.terms_of_service.section_8_title')}
              </h2>
              <p className="text-slate-600 leading-relaxed">
                {t('footer_pages.terms_of_service.disclaimer_text')}
              </p>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                {t('footer_pages.terms_of_service.contact_title')}
              </h2>
              <p className="text-slate-600 leading-relaxed">
                {t('footer_pages.terms_of_service.contact_text')}
              </p>
              <div className="bg-[#6567f1]/5 rounded-lg p-4">
                <a
                  href="mailto:sketchify.platforme@gmail.com"
                  className="text-[#6567f1] hover:text-[#6567f1]/80 font-medium"
                >
                  {t('footer_pages.terms_of_service.contact_email')}
                </a>
              </div>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                {t('footer_pages.terms_of_service.last_updated_title')}
              </h2>
              <p className="text-slate-600 leading-relaxed">
                {t('footer_pages.terms_of_service.last_updated_text')}
              </p>
            </section>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}
