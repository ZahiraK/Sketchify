import React from "react";
import { useTranslation } from "react-i18next";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

export default function PressMedia() {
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
                {t('footer_pages.press_media.title')}
              </h1>
              <p className="text-white/80 text-lg font-medium">
                {t('footer_pages.press_media.subtitle')}
              </p>
            </div>
          </section>

          {/* Latest News */}
          <section className="mb-16">
            <h2 className="text-slate-900 text-3xl font-extrabold mb-8">{t('footer_pages.press_media.latest_news')}</h2>
            <div className="space-y-6">
              <article className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="text-[#6567f1] font-bold hover:underline">{t('footer_pages.press_media.read_full_story')}</span>
                    <h3 className="text-xl font-bold text-slate-900">{t('footer_pages.press_media.news_title_1')}</h3>
                    <span className="text-[#6567f1] font-semibold text-sm">{t('footer_pages.press_media.news_date_1')}</span>
                    <span className="bg-[#6567f1]/10 text-[#6567f1] px-3 py-1 rounded-full text-xs font-bold">{t('footer_pages.press_media.news_tag_1')}</span>
                  </div>
                </div>
                <p className="text-slate-600 leading-relaxed">{t('footer_pages.press_media.news_desc_1')}</p>
                <a href="#" className="text-[#6567f1] hover:text-[#6567f1]/80 font-medium text-sm">
                  {t('footer_pages.press_media.read_full_story')} â†’
                </a>
              </article>

              <article className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="text-sm text-slate-500">{t('footer_pages.press_media.news_date_2')}</span>
                    <h3 className="text-xl font-bold text-slate-900">{t('footer_pages.press_media.news_title_2')}</h3>
                    <span className="text-[#6567f1] font-semibold text-sm">{t('footer_pages.press_media.news_date_2')}</span>
                    <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-bold">{t('footer_pages.press_media.news_tag_2')}</span>
                  </div>
                </div>
                <p className="text-slate-600 leading-relaxed">{t('footer_pages.press_media.news_desc_2')}</p>
                <a href="#" className="text-[#6567f1] hover:text-[#6567f1]/80 font-medium text-sm">
                  {t('footer_pages.press_media.read_full_story')} â†’
                </a>
              </article>

              <article className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="text-sm text-slate-500">{t('footer_pages.press_media.news_date_3')}</span>
                    <h3 className="text-xl font-bold text-slate-900">{t('footer_pages.press_media.news_title_3')}</h3>
                    <span className="text-[#6567f1] font-semibold text-sm">{t('footer_pages.press_media.news_date_3')}</span>
                    <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-xs font-bold">{t('footer_pages.press_media.news_tag_3')}</span>
                  </div>
                </div>
                <p className="text-slate-600 leading-relaxed">{t('footer_pages.press_media.news_desc_3')}</p>
                <a href="#" className="text-[#6567f1] hover:text-[#6567f1]/80 font-medium text-sm">
                  {t('footer_pages.press_media.read_full_story')} â†’
                </a>
              </article>
            </div>
          </section>

          {/* Media Resources */}
          <section className="mb-16">
            <h2 className="text-slate-900 text-3xl font-extrabold mb-8">{t('footer_pages.press_media.media_resources')}</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-xl font-bold mb-4 text-[#6567f1]">{t('footer_pages.press_media.brand_assets')}</h3>
                <p className="text-slate-600 mb-6">{t('footer_pages.press_media.brand_assets_desc')}</p>
                <div className="space-y-3">
                  <a href="#" className="flex items-center gap-3 text-[#6567f1] hover:text-[#6567f1]/80 p-3 rounded-lg border border-[#6567f1] hover:bg-[#6567f1]/10 transition-all">
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="m22 6-10-10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {t('footer_pages.press_media.logo_pack')}
                  </a>
                  <a href="#" className="flex items-center gap-3 text-[#6567f1] hover:text-[#6567f1]/80 p-3 rounded-lg border border-[#6567f1] hover:bg-[#6567f1]/10 transition-all">
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="m22 6-10-10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {t('footer_pages.press_media.brand_guidelines')}
                  </a>
                  <a href="#" className="flex items-center gap-3 text-[#6567f1] hover:text-[#6567f1]/80 p-3 rounded-lg border border-[#6567f1] hover:bg-[#6567f1]/10 transition-all">
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="m22 6-10-10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {t('footer_pages.press_media.press_photos')}
                  </a>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-xl font-bold mb-4 text-[#6567f1]">{t('footer_pages.press_media.media_kit')}</h3>
                <p className="text-slate-600 mb-6">{t('footer_pages.press_media.media_kit_desc')}</p>
                <a href="#" className="flex items-center gap-3 text-[#6567f1] hover:text-[#6567f1]/80 p-3 rounded-lg border border-[#6567f1] hover:bg-[#6567f1]/10 transition-all">
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="m22 6-10-10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {t('footer_pages.press_media.download_media_kit')}
                  </a>
              </div>
            </div>
          </section>

          {/* Contact */}
          <section className="bg-[#6567f1]/5 rounded-2xl p-8 md:p-12 text-center">
            <h2 className="text-2xl md:text-3xl font-extrabold mb-4 text-slate-900">{t('footer_pages.press_media.media_inquiries')}</h2>
            <p className="text-slate-600 mb-8 max-w-2xl mx-auto">
              {t('footer_pages.press_media.media_inquiries_desc')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <a
                href="mailto:sketchify.plateforme@gmail.com?subject=Press%20Inquiry"
                className="bg-[#6567f1] text-white hover:bg-[#6567f1]/90 px-8 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="m22 6-10-10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {t('footer_pages.press_media.contact_media_team')}
              </a>
              <div className="text-slate-500 text-sm">
                {t('footer_pages.press_media.response_time')}
              </div>
            </div>
          </section>
        </main>
        <Footer />
      </div>
    </div>
  );
}
