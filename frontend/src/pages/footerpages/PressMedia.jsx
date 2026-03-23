import React from "react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

export default function PressMedia() {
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
                Press & Media
              </h1>
              <p className="text-white/80 text-lg font-medium">
                Latest news, updates, and media resources from Sketchify
              </p>
            </div>
          </section>

          {/* Latest News */}
          <section className="mb-16">
            <h2 className="text-slate-900 text-3xl font-extrabold mb-8">Latest News</h2>
            <div className="space-y-6">
              <article className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="text-sm text-slate-500">March 15, 2026</span>
                    <h3 className="text-xl font-bold text-slate-900">Sketchify Launches Revolutionary Digital Art Platform</h3>
                  </div>
                  <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">New Feature</span>
                </div>
                <p className="text-slate-600 leading-relaxed">
                  Sketchify announces the launch of its innovative digital art platform, connecting artists worldwide with seamless sketchbook sharing and collaboration tools. The platform aims to revolutionize how digital artists showcase and monetize their work.
                </p>
                <a href="#" className="text-[#6567f1] hover:text-[#6567f1]/80 font-medium text-sm">
                  Read Full Story â†’
                </a>
              </article>

              <article className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="text-sm text-slate-500">March 10, 2026</span>
                    <h3 className="text-xl font-bold text-slate-900">Sketchify Secures $2M in Series A Funding</h3>
                  </div>
                  <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">Funding</span>
                </div>
                <p className="text-slate-600 leading-relaxed">
                  Leading digital art platform Sketchify has successfully secured $2 million in Series A funding to accelerate growth and expand its innovative features for artists and creators worldwide.
                </p>
                <a href="#" className="text-[#6567f1] hover:text-[#6567f1]/80 font-medium text-sm">
                  Read Full Story â†’
                </a>
              </article>

              <article className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="text-sm text-slate-500">February 28, 2026</span>
                    <h3 className="text-xl font-bold text-slate-900">Sketchify Partners with Major Art Institutions</h3>
                  </div>
                  <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm font-medium">Partnership</span>
                </div>
                <p className="text-slate-600 leading-relaxed">
                  Sketchify announces strategic partnerships with leading art institutions and universities to provide students and educators with access to premium digital art resources and collaborative tools.
                </p>
                <a href="#" className="text-[#6567f1] hover:text-[#6567f1]/80 font-medium text-sm">
                  Read Full Story â†’
                </a>
              </article>
            </div>
          </section>

          {/* Media Resources */}
          <section className="mb-16">
            <h2 className="text-slate-900 text-3xl font-extrabold mb-8">Media Resources</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-xl font-bold mb-4 text-[#6567f1]">Brand Assets</h3>
                <p className="text-slate-600 mb-6">Download our official logos, brand guidelines, and visual assets.</p>
                <div className="space-y-3">
                  <a href="#" className="flex items-center gap-3 text-[#6567f1] hover:text-[#6567f1]/80 p-3 rounded-lg border border-[#6567f1] hover:bg-[#6567f1]/10 transition-all">
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="m22 6-10-10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Logo Pack
                  </a>
                  <a href="#" className="flex items-center gap-3 text-[#6567f1] hover:text-[#6567f1]/80 p-3 rounded-lg border border-[#6567f1] hover:bg-[#6567f1]/10 transition-all">
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="m22 6-10-10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Brand Guidelines
                  </a>
                  <a href="#" className="flex items-center gap-3 text-[#6567f1] hover:text-[#6567f1]/80 p-3 rounded-lg border border-[#6567f1] hover:bg-[#6567f1]/10 transition-all">
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="m22 6-10-10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Press Photos
                  </a>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-xl font-bold mb-4 text-[#6567f1]">Media Kit</h3>
                <p className="text-slate-600 mb-6">Complete media kit including press releases, high-resolution images, and company information for journalists and content creators.</p>
                <a href="#" className="flex items-center gap-3 text-[#6567f1] hover:text-[#6567f1]/80 p-3 rounded-lg border border-[#6567f1] hover:bg-[#6567f1]/10 transition-all">
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="m22 6-10-10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Download Media Kit
                  </a>
              </div>
            </div>
          </section>

          {/* Contact */}
          <section className="bg-[#6567f1]/5 rounded-2xl p-8 md:p-12 text-center">
            <h2 className="text-2xl md:text-3xl font-extrabold mb-4 text-slate-900">Media Inquiries</h2>
            <p className="text-slate-600 mb-8 max-w-2xl mx-auto">
              For press inquiries, interview requests, or media partnerships, please contact our media relations team.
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
                Contact Media Team
              </a>
              <div className="text-slate-500 text-sm">
                Response time: 24-48 hours
              </div>
            </div>
          </section>
        </main>
        <Footer />
      </div>
    </div>
  );
}
