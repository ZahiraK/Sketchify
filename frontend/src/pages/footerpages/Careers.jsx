import React from "react";
import { useTranslation } from "react-i18next";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

export default function Careers() {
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
                {t('footer_pages.careers.title')}
              </h1>
              <p className="text-white/80 text-lg font-medium">
                {t('footer_pages.careers.subtitle')}
              </p>
            </div>
          </section>

          {/* Why Join Us */}
          <section className="mb-16">
            <h2 className="text-slate-900 text-3xl font-extrabold mb-8">{t('footer_pages.careers.why_join_title')}</h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="w-12 h-12 bg-[#6567f1]/10 rounded-lg flex items-center justify-center mb-4">
                  <svg className="h-6 w-6 text-[#6567f1]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 2.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-2">{t('footer_pages.careers.innovation_title')}</h3>
                <p className="text-slate-600">{t('footer_pages.careers.innovation_desc')}</p>
              </div>
              
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="w-12 h-12 bg-[#6567f1]/10 rounded-lg flex items-center justify-center mb-4">
                  <svg className="h-6 w-6 text-[#6567f1]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M17 21v-2a4 4 0 0 0-4H5a4 4 0 0 0-4v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M21 11V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M7 11h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-2">{t('footer_pages.careers.growth_title')}</h3>
                <p className="text-slate-600">{t('footer_pages.careers.growth_desc')}</p>
              </div>
              
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="w-12 h-12 bg-[#6567f1]/10 rounded-lg flex items-center justify-center mb-4">
                  <svg className="h-6 w-6 text-[#6567f1]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.41 9-12V7l-10-5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M2 17h20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-2">{t('footer_pages.careers.impact_title')}</h3>
                <p className="text-slate-600">{t('footer_pages.careers.impact_desc')}</p>
              </div>
            </div>
          </section>

          {/* Open Positions */}
          <section className="mb-16">
            <h2 className="text-slate-900 text-3xl font-extrabold mb-8">{t('footer_pages.careers.open_positions')}</h2>
            <div className="space-y-4">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">{t('footer_pages.careers.position_frontend')}</h3>
                    <p className="text-slate-600">{t('footer_pages.careers.job_type')}</p>
                  </div>
                  <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">{t('footer_pages.careers.status_open')}</span>
                </div>
                <p className="text-slate-600 mb-4">{t('footer_pages.careers.frontend_desc')}</p>
                <div className="flex flex-wrap gap-2">
                  <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-sm">React</span>
                  <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-sm">TypeScript</span>
                  <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-sm">Tailwind CSS</span>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">{t('footer_pages.careers.position_backend')}</h3>
                    <p className="text-slate-600">{t('footer_pages.careers.job_type')}</p>
                  </div>
                  <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">{t('footer_pages.careers.status_open')}</span>
                </div>
                <p className="text-slate-600 mb-4">{t('footer_pages.careers.backend_desc')}</p>
                <div className="flex flex-wrap gap-2">
                  <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-sm">Node.js</span>
                  <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-sm">PostgreSQL</span>
                  <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-sm">AWS</span>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">{t('footer_pages.careers.position_designer')}</h3>
                    <p className="text-slate-600">{t('footer_pages.careers.job_type')}</p>
                  </div>
                  <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">{t('footer_pages.careers.status_open')}</span>
                </div>
                <p className="text-slate-600 mb-4">{t('footer_pages.careers.designer_desc')}</p>
                <div className="flex flex-wrap gap-2">
                  <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-sm">Figma</span>
                  <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-sm">Adobe Creative Suite</span>
                  <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-sm">Prototyping</span>
                </div>
              </div>
            </div>
          </section>

          {/* Culture */}
          <section className="mb-16">
            <h2 className="text-slate-900 text-3xl font-extrabold mb-8">{t('footer_pages.careers.our_culture')}</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-xl font-bold mb-4 text-[#6567f1]">{t('footer_pages.careers.what_we_value')}</h3>
                <ul className="space-y-3 text-slate-600">
                  <li className="flex items-start gap-3">
                    <svg className="h-5 w-5 text-[#6567f1] mt-0.5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span>{t('footer_pages.careers.value_1')}</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <svg className="h-5 w-5 text-[#6567f1] mt-0.5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span>{t('footer_pages.careers.value_2')}</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <svg className="h-5 w-5 text-[#6567f1] mt-0.5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span>{t('footer_pages.careers.value_3')}</span>
                  </li>
                </ul>
              </div>
              
              <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-xl font-bold mb-4 text-[#6567f1]">{t('footer_pages.careers.benefits')}</h3>
                <ul className="space-y-3 text-slate-600">
                  <li className="flex items-start gap-3">
                    <svg className="h-5 w-5 text-[#6567f1] mt-0.5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span>{t('footer_pages.careers.benefit_1')}</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <svg className="h-5 w-5 text-[#6567f1] mt-0.5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span>{t('footer_pages.careers.benefit_2')}</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <svg className="h-5 w-5 text-[#6567f1] mt-0.5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span>{t('footer_pages.careers.benefit_3')}</span>
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* CTA */}
          <section className="bg-[#6567f1]/5 rounded-2xl p-8 md:p-12 text-center">
            <h2 className="text-2xl md:text-3xl font-extrabold mb-4">{t('footer_pages.careers.cta_title')}</h2>
            <p className="text-slate-600 mb-8 max-w-2xl mx-auto">
              {t('footer_pages.careers.cta_desc')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="mailto:sketchify.plateforme@gmail.com?subject=Career%20Application"
                className="bg-[#6567f1] hover:bg-[#6567f1]/90 text-white px-8 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="m22 6-10-10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {t('footer_pages.careers.apply_now')}
              </a>
              <button className="bg-white text-slate-900 border border-slate-200 px-8 py-3 rounded-xl font-bold hover:bg-slate-50 transition-all">
                {t('footer_pages.careers.learn_more')}
              </button>
            </div>
          </section>
        </main>
        <Footer />
      </div>
    </div>
  );
}
