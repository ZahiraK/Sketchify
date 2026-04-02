import React from "react";
import { useTranslation } from "react-i18next";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

export default function Sustainability() {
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
                {t('footer_pages.sustainability.title')}
              </h1>
              <p className="text-white/80 text-lg font-medium">
                {t('footer_pages.sustainability.subtitle')}
              </p>
            </div>
          </section>

          {/* Mission */}
          <section className="mb-16">
            <h2 className="text-slate-900 text-3xl font-extrabold mb-8">{t('footer_pages.sustainability.environmental_commitment')}</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
                <div className="w-12 h-12 bg-[#6567f1]/10 rounded-lg flex items-center justify-center mb-4">
                  <svg className="h-6 w-6 text-[#6567f1]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.41 9-12V7l-10-5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M2 17h20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-4 text-[#6567f1]">{t('footer_pages.sustainability.digital_first')}</h3>
                <p className="text-slate-600 mb-4">{t('footer_pages.sustainability.digital_first_desc')}</p>
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-[#6567f1] rounded-full"></div>
                    <span className="text-sm font-medium">{t('footer_pages.sustainability.digital_feature_1')}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-[#6567f1] rounded-full"></div>
                    <span className="text-sm font-medium">{t('footer_pages.sustainability.digital_feature_2')}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-[#6567f1] rounded-full"></div>
                    <span className="text-sm font-medium">{t('footer_pages.sustainability.digital_feature_3')}</span>
                  </div>
                </div>
              </div>
              
              <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
                <div className="w-12 h-12 bg-[#6567f1]/10 rounded-lg flex items-center justify-center mb-4">
                  <svg className="h-6 w-6 text-[#6567f1]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" strokeWidth="2" />
                    <path d="M9 12a3 3 0 116 0 3 3 0 016 0z" stroke="currentColor" strokeWidth="2" />
                    <path d="M12 9v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M12 17v.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-4 text-[#6567f1]">{t('footer_pages.sustainability.energy_efficient')}</h3>
                <p className="text-slate-600 mb-4">{t('footer_pages.sustainability.energy_efficient_desc')}</p>
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-[#6567f1] rounded-full"></div>
                    <span className="text-sm font-medium">{t('footer_pages.sustainability.energy_feature_1')}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-[#6567f1] rounded-full"></div>
                    <span className="text-sm font-medium">{t('footer_pages.sustainability.energy_feature_2')}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-[#6567f1] rounded-full"></div>
                    <span className="text-sm font-medium">{t('footer_pages.sustainability.energy_feature_3')}</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Impact Metrics */}
          <section className="mb-16">
            <h2 className="text-slate-900 text-3xl font-extrabold mb-8">{t('footer_pages.sustainability.our_impact')}</h2>
            <div className="grid md:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm text-center">
                <div className="text-3xl font-bold text-[#6567f1] mb-2">0</div>
                <p className="text-sm text-slate-600">{t('footer_pages.sustainability.impact_metric_1')}</p>
              </div>
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm text-center">
                <div className="text-3xl font-bold text-[#6567f1] mb-2">100%</div>
                <p className="text-sm text-slate-600">{t('footer_pages.sustainability.impact_metric_2')}</p>
              </div>
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm text-center">
                <div className="text-3xl font-bold text-[#6567f1] mb-2">85%</div>
                <p className="text-sm text-slate-600">{t('footer_pages.sustainability.impact_metric_3')}</p>
              </div>
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm text-center">
                <div className="text-3xl font-bold text-[#6567f1] mb-2">24/7</div>
                <p className="text-sm text-slate-600">{t('footer_pages.sustainability.impact_metric_4')}</p>
              </div>
            </div>
          </section>

          {/* Initiatives */}
          <section className="mb-16">
            <h2 className="text-slate-900 text-3xl font-extrabold mb-8">{t('footer_pages.sustainability.initiatives_title')}</h2>
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-[#6567f1]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg className="h-6 w-6 text-[#6567f1]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.41 9-12V7l-10-5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M2 17h20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-2 text-slate-900">{t('footer_pages.sustainability.initiative_1_title')}</h3>
                    <p className="text-slate-600">{t('footer_pages.sustainability.initiative_1_desc')}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-[#6567f1]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg className="h-6 w-6 text-[#6567f1]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M17 21v-2a4 4 0 0 0-4H5a4 4 0 0 0-4v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M21 11V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M7 11h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-2 text-slate-900">{t('footer_pages.sustainability.initiative_2_title')}</h3>
                    <p className="text-slate-600">{t('footer_pages.sustainability.initiative_2_desc')}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-[#6567f1]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg className="h-6 w-6 text-[#6567f1]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M13 2L3 14h9v9l9-11z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M13 2v7l8 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-2 text-slate-900">{t('footer_pages.sustainability.initiative_3_title')}</h3>
                    <p className="text-slate-600">{t('footer_pages.sustainability.initiative_3_desc')}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-[#6567f1]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg className="h-6 w-6 text-[#6567f1]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 2.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-2 text-slate-900">{t('footer_pages.sustainability.initiative_4_title')}</h3>
                    <p className="text-slate-600">{t('footer_pages.sustainability.initiative_4_desc')}</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Goals */}
          <section className="mb-16">
            <h2 className="text-slate-900 text-3xl font-extrabold mb-8">{t('footer_pages.sustainability.goals_title')}</h2>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="text-2xl font-bold mb-2 text-[#6567f1]">{t('footer_pages.sustainability.goal_1_year')}</div>
                <h3 className="text-lg font-bold mb-3 text-slate-900">{t('footer_pages.sustainability.goal_1_title')}</h3>
                <p className="text-sm text-slate-600">{t('footer_pages.sustainability.goal_1_desc')}</p>
              </div>
              
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="text-2xl font-bold mb-2 text-[#6567f1]">{t('footer_pages.sustainability.goal_2_year')}</div>
                <h3 className="text-lg font-bold mb-3 text-slate-900">{t('footer_pages.sustainability.goal_2_title')}</h3>
                <p className="text-sm text-slate-600">{t('footer_pages.sustainability.goal_2_desc')}</p>
              </div>
              
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="text-2xl font-bold mb-2 text-[#6567f1]">{t('footer_pages.sustainability.goal_3_year')}</div>
                <h3 className="text-lg font-bold mb-3 text-slate-900">{t('footer_pages.sustainability.goal_3_title')}</h3>
                <p className="text-sm text-slate-600">{t('footer_pages.sustainability.goal_3_desc')}</p>
              </div>
            </div>
          </section>

          {/* CTA */}
          <section className="bg-[#6567f1] rounded-2xl p-8 md:p-12 text-center text-white">
            <h2 className="text-2xl md:text-3xl font-extrabold mb-4">{t('footer_pages.sustainability.cta_title')}</h2>
            <p className="text-white/90 mb-8 max-w-2xl mx-auto">
              {t('footer_pages.sustainability.cta_desc')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="mailto:sketchify.plateforme@gmail.com?subject=Sustainability%20Inquiry"
                className="bg-white text-[#6567f1] hover:bg-slate-50 px-8 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="m22 6-10-10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {t('footer_pages.sustainability.contact_button')}
              </a>
              <button className="bg-white/20 backdrop-blur-sm text-white border border-white/30 px-8 py-3 rounded-xl font-bold hover:bg-white/30 transition-all">
                {t('footer_pages.sustainability.download_report')}
              </button>
            </div>
          </section>
        </main>
        <Footer />
      </div>
    </div>
  );
}
