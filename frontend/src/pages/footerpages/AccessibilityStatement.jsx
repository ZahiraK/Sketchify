import React from "react";
import { useTranslation } from "react-i18next";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

export default function AccessibilityStatement() {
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
                {t('footer_pages.accessibility_statement.title')}
              </h1>
              <p className="text-white/80 text-lg font-medium">
                {t('footer_pages.accessibility_statement.subtitle')}
              </p>
            </div>
          </section>

          {/* Content */}
          <div className="prose prose-slate max-w-none">
            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                {t('footer_pages.accessibility_statement.our_commitment')}
              </h2>
              <p className="text-slate-600 leading-relaxed">
                {t('footer_pages.accessibility_statement.commitment_p1')}
              </p>
              <p className="text-slate-600 leading-relaxed">
                {t('footer_pages.accessibility_statement.commitment_p2')}
              </p>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                {t('footer_pages.accessibility_statement.features_title')}
              </h2>
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    {t('footer_pages.accessibility_statement.visual_design')}
                  </h3>
                  <ul className="list-disc pl-6 space-y-2 text-slate-600">
                    <li>{t('footer_pages.accessibility_statement.visual_design_item1')}</li>
                    <li>{t('footer_pages.accessibility_statement.visual_design_item2')}</li>
                    <li>{t('footer_pages.accessibility_statement.visual_design_item3')}</li>
                    <li>{t('footer_pages.accessibility_statement.visual_design_item4')}</li>
                    <li>{t('footer_pages.accessibility_statement.visual_design_item5')}</li>
                  </ul>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    {t('footer_pages.accessibility_statement.keyboard_navigation')}
                  </h3>
                  <ul className="list-disc pl-6 space-y-2 text-slate-600">
                    <li>{t('footer_pages.accessibility_statement.keyboard_item1')}</li>
                    <li>{t('footer_pages.accessibility_statement.keyboard_item2')}</li>
                    <li>{t('footer_pages.accessibility_statement.keyboard_item3')}</li>
                    <li>{t('footer_pages.accessibility_statement.keyboard_item4')}</li>
                    <li>{t('footer_pages.accessibility_statement.keyboard_item5')}</li>
                  </ul>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    {t('footer_pages.accessibility_statement.screen_reader')}
                  </h3>
                  <ul className="list-disc pl-6 space-y-2 text-slate-600">
                    <li>{t('footer_pages.accessibility_statement.screen_reader_item1')}</li>
                    <li>{t('footer_pages.accessibility_statement.screen_reader_item2')}</li>
                    <li>{t('footer_pages.accessibility_statement.screen_reader_item3')}</li>
                    <li>{t('footer_pages.accessibility_statement.screen_reader_item4')}</li>
                    <li>{t('footer_pages.accessibility_statement.screen_reader_item5')}</li>
                    <li>{t('footer_pages.accessibility_statement.screen_reader_item6')}</li>
                  </ul>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    {t('footer_pages.accessibility_statement.assistive_tech')}
                  </h3>
                  <ul className="list-disc pl-6 space-y-2 text-slate-600">
                    <li>{t('footer_pages.accessibility_statement.assistive_item1')}</li>
                    <li>{t('footer_pages.accessibility_statement.assistive_item2')}</li>
                    <li>{t('footer_pages.accessibility_statement.assistive_item3')}</li>
                    <li>{t('footer_pages.accessibility_statement.assistive_item4')}</li>
                    <li>{t('footer_pages.accessibility_statement.assistive_item5')}</li>
                    <li>{t('footer_pages.accessibility_statement.assistive_item6')}</li>
                  </ul>
                </div>
              </div>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                {t('footer_pages.accessibility_statement.wcag_title')}
              </h2>
              <p className="text-slate-600 leading-relaxed">
                {t('footer_pages.accessibility_statement.wcag_intro')}
              </p>
              <div className="space-y-4">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    {t('footer_pages.accessibility_statement.perceivable')}
                  </h3>
                  <ul className="list-disc pl-6 space-y-2 text-slate-600">
                    <li>{t('footer_pages.accessibility_statement.perceivable_item1')}</li>
                    <li>{t('footer_pages.accessibility_statement.perceivable_item2')}</li>
                    <li>{t('footer_pages.accessibility_statement.perceivable_item3')}</li>
                    <li>{t('footer_pages.accessibility_statement.perceivable_item4')}</li>
                  </ul>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    {t('footer_pages.accessibility_statement.operable')}
                  </h3>
                  <ul className="list-disc pl-6 space-y-2 text-slate-600">
                    <li>{t('footer_pages.accessibility_statement.operable_item1')}</li>
                    <li>{t('footer_pages.accessibility_statement.operable_item2')}</li>
                    <li>{t('footer_pages.accessibility_statement.operable_item3')}</li>
                    <li>{t('footer_pages.accessibility_statement.operable_item4')}</li>
                  </ul>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    {t('footer_pages.accessibility_statement.understandable')}
                  </h3>
                  <ul className="list-disc pl-6 space-y-2 text-slate-600">
                    <li>{t('footer_pages.accessibility_statement.understandable_item1')}</li>
                    <li>{t('footer_pages.accessibility_statement.understandable_item2')}</li>
                    <li>{t('footer_pages.accessibility_statement.understandable_item3')}</li>
                    <li>{t('footer_pages.accessibility_statement.understandable_item4')}</li>
                  </ul>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    {t('footer_pages.accessibility_statement.robust')}
                  </h3>
                  <ul className="list-disc pl-6 space-y-2 text-slate-600">
                    <li>{t('footer_pages.accessibility_statement.robust_item1')}</li>
                    <li>{t('footer_pages.accessibility_statement.robust_item2')}</li>
                    <li>{t('footer_pages.accessibility_statement.robust_item3')}</li>
                    <li>{t('footer_pages.accessibility_statement.robust_item4')}</li>
                  </ul>
                </div>
              </div>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                {t('footer_pages.accessibility_statement.testing_title')}
              </h2>
              <div className="space-y-4 text-slate-600">
                <p>{t('footer_pages.accessibility_statement.testing_intro')}</p>
                <ul className="list-disc pl-6 space-y-2 text-slate-600">
                  <li>{t('footer_pages.accessibility_statement.testing_item1')}</li>
                  <li>{t('footer_pages.accessibility_statement.testing_item2')}</li>
                  <li>{t('footer_pages.accessibility_statement.testing_item3')}</li>
                  <li>{t('footer_pages.accessibility_statement.testing_item4')}</li>
                  <li>{t('footer_pages.accessibility_statement.testing_item5')}</li>
                </ul>
              </div>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                {t('footer_pages.accessibility_statement.improvements_title')}
              </h2>
              <p className="text-slate-600 leading-relaxed">
                {t('footer_pages.accessibility_statement.improvements_intro')}
              </p>
              <ul className="list-disc pl-6 space-y-2 text-slate-600">
                <li>{t('footer_pages.accessibility_statement.improvements_item1')}</li>
                <li>{t('footer_pages.accessibility_statement.improvements_item2')}</li>
                <li>{t('footer_pages.accessibility_statement.improvements_item3')}</li>
                <li>{t('footer_pages.accessibility_statement.improvements_item4')}</li>
                <li>{t('footer_pages.accessibility_statement.improvements_item5')}</li>
              </ul>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                {t('footer_pages.accessibility_statement.contact_title')}
              </h2>
              <p className="text-slate-600 leading-relaxed">
                {t('footer_pages.accessibility_statement.contact_intro')}
              </p>
              <div className="bg-[#6567f1]/5 rounded-lg p-4">
                <a
                  href="mailto:sketchify.plateforme@gmail.com?subject=Accessibility%20Feedback"
                  className="text-[#6567f1] hover:text-[#6567f1]/80 font-medium"
                >
                  {t('footer_pages.accessibility_statement.contact_email')}
                </a>
              </div>
              <p className="text-slate-600 leading-relaxed">
                {t('footer_pages.accessibility_statement.contact_response')}
              </p>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                {t('footer_pages.accessibility_statement.third_party_title')}
              </h2>
              <p className="text-slate-600 leading-relaxed">
                {t('footer_pages.accessibility_statement.third_party_intro')}
              </p>
              <ul className="list-disc pl-6 space-y-2 text-slate-600">
                <li>{t('footer_pages.accessibility_statement.third_party_item1')}</li>
                <li>{t('footer_pages.accessibility_statement.third_party_item2')}</li>
                <li>{t('footer_pages.accessibility_statement.third_party_item3')}</li>
                <li>{t('footer_pages.accessibility_statement.third_party_item4')}</li>
              </ul>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                {t('footer_pages.accessibility_statement.policy_updates_title')}
              </h2>
              <p className="text-slate-600 leading-relaxed">
                {t('footer_pages.accessibility_statement.policy_updates_text')}
              </p>
            </section>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}
