import React from "react";
import { useTranslation } from "react-i18next";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

export default function AffiliateProgram() {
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
                {t('footer_pages.affiliate_program.title')}
              </h1>
              <p className="text-white/80 text-lg font-medium">
                {t('footer_pages.affiliate_program.subtitle')}
              </p>
            </div>
          </section>

          {/* Program Overview */}
          <section className="mb-16">
            <h2 className="text-slate-900 text-3xl font-extrabold mb-8">{t('footer_pages.affiliate_program.why_join_title')}</h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="w-12 h-12 bg-[#6567f1]/10 rounded-lg flex items-center justify-center mb-4">
                  <svg className="h-6 w-6 text-[#6567f1]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.41 9-12V7l-10-5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M2 17h20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-4 text-[#6567f1]">{t('footer_pages.affiliate_program.competitive_commissions')}</h3>
                <p className="text-slate-600">{t('footer_pages.affiliate_program.competitive_commissions_desc')}</p>
              </div>
              
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="w-12 h-12 bg-[#6567f1]/10 rounded-lg flex items-center justify-center mb-4">
                  <svg className="h-6 w-6 text-[#6567f1]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" strokeWidth="2" />
                    <path d="M9 12a3 3 0 116 0 3 3 0 016 0z" stroke="currentColor" strokeWidth="2" />
                    <path d="M12 9v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M12 17v.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-4 text-[#6567f1]">{t('footer_pages.affiliate_program.marketing_support')}</h3>
                <p className="text-slate-600">{t('footer_pages.affiliate_program.marketing_support_desc')}</p>
              </div>
              
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="w-12 h-12 bg-[#6567f1]/10 rounded-lg flex items-center justify-center mb-4">
                  <svg className="h-6 w-6 text-[#6567f1]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M13 2L3 14h9v9l9-11z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M13 2v7l8 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-4 text-[#6567f1]">{t('footer_pages.affiliate_program.real_time_analytics')}</h3>
                <p className="text-slate-600">{t('footer_pages.affiliate_program.real_time_analytics_desc')}</p>
              </div>
            </div>
          </section>

          {/* How It Works */}
          <section className="mb-16">
            <h2 className="text-slate-900 text-3xl font-extrabold mb-8">{t('footer_pages.affiliate_program.how_it_works_title')}</h2>
            <div className="grid md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-[#6567f1]/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-2xl font-bold text-[#6567f1]">1</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">{t('footer_pages.affiliate_program.step_1_title')}</h3>
                <p className="text-sm text-slate-600">{t('footer_pages.affiliate_program.step_1_desc')}</p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-[#6567f1]/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-2xl font-bold text-[#6567f1]">2</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">{t('footer_pages.affiliate_program.step_2_title')}</h3>
                <p className="text-sm text-slate-600">{t('footer_pages.affiliate_program.step_2_desc')}</p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-[#6567f1]/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-2xl font-bold text-[#6567f1]">3</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">{t('footer_pages.affiliate_program.step_3_title')}</h3>
                <p className="text-sm text-slate-600">{t('footer_pages.affiliate_program.step_3_desc')}</p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-[#6567f1]/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-2xl font-bold text-[#6567f1]">4</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">{t('footer_pages.affiliate_program.step_4_title')}</h3>
                <p className="text-sm text-slate-600">{t('footer_pages.affiliate_program.step_4_desc')}</p>
              </div>
            </div>
          </section>

          {/* Commission Structure */}
          <section className="mb-16">
            <h2 className="text-slate-900 text-3xl font-extrabold mb-8">{t('footer_pages.affiliate_program.commission_structure')}</h2>
            <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
              <div className="space-y-6">
                <div className="flex flex-col md:flex-row justify-between items-center p-6 rounded-lg bg-gradient-to-r from-[#6567f1]/5 to-[#6567f1]/10 border border-[#6567f1]/20">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-[#6567f1] rounded-full flex items-center justify-center">
                      <svg className="h-8 w-8 text-white" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.41 9-12V7l-10-5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M2 17h20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                    <div>
                      <h4 className="text-xl font-bold text-slate-900">{t('footer_pages.affiliate_program.new_customer')}</h4>
                      <p className="text-sm text-slate-600">{t('footer_pages.affiliate_program.new_customer_desc')}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-3xl font-bold text-[#6567f1]">20%</span>
                    <span className="text-sm text-slate-600 ml-2">{t('footer_pages.affiliate_program.commission')}</span>
                  </div>
                </div>
                
                <div className="flex flex-col md:flex-row justify-between items-center p-6 rounded-lg bg-gradient-to-r from-[#6567f1]/5 to-[#6567f1]/10 border border-[#6567f1]/20">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-[#6567f1] rounded-full flex items-center justify-center">
                      <svg className="h-8 w-8 text-white" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" strokeWidth="2" />
                        <path d="M9 12a3 3 0 116 0 3 3 0 016 0z" stroke="currentColor" strokeWidth="2" />
                        <path d="M12 9v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M12 17v.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                    <div>
                      <h4 className="text-xl font-bold text-slate-900">{t('footer_pages.affiliate_program.subscription')}</h4>
                      <p className="text-sm text-slate-600">{t('footer_pages.affiliate_program.subscription_desc')}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-3xl font-bold text-[#6567f1]">15%</span>
                    <span className="text-sm text-slate-600 ml-2">{t('footer_pages.affiliate_program.recurring_commission')}</span>
                  </div>
                </div>
                
                <div className="flex flex-col md:flex-row justify-between items-center p-6 rounded-lg bg-gradient-to-r from-[#6567f1]/5 to-[#6567f1]/10 border border-[#6567f1]/20">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-[#6567f1] rounded-full flex items-center justify-center">
                      <svg className="h-8 w-8 text-white" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path d="M13 2L3 14h9v9l9-11z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M13 2v7l8 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                    <div>
                      <h4 className="text-xl font-bold text-slate-900">{t('footer_pages.affiliate_program.premium_features')}</h4>
                      <p className="text-sm text-slate-600">{t('footer_pages.affiliate_program.premium_features_desc')}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-3xl font-bold text-[#6567f1]">10%</span>
                    <span className="text-sm text-slate-600 ml-2">{t('footer_pages.affiliate_program.commission')}</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* CTA */}
          <section className="bg-[#6567f1] rounded-2xl p-8 md:p-12 text-center text-white">
            <h2 className="text-2xl md:text-3xl font-extrabold mb-4">{t('footer_pages.affiliate_program.cta_title')}</h2>
            <p className="text-white/90 mb-8 max-w-2xl mx-auto">
              {t('footer_pages.affiliate_program.cta_desc')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="bg-white text-[#6567f1] hover:bg-slate-50 px-8 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M13 2L3 14h9v9l9-11z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M13 2v7l8 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {t('footer_pages.affiliate_program.sign_up_free')}
              </button>
              <a
                href="mailto:sketchify.plateforme@gmail.com?subject=Affiliate%20Program"
                className="bg-white/20 backdrop-blur-sm text-white border border-white/30 px-8 py-3 rounded-xl font-bold hover:bg-white/30 transition-all flex items-center justify-center gap-2"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="m22 6-10-10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {t('footer_pages.affiliate_program.contact_affiliate_team')}
              </a>
            </div>
          </section>
        </main>
        <Footer />
      </div>
    </div>
  );
}
