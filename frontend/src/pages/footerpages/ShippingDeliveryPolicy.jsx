import React from "react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

export default function ShippingDeliveryPolicy() {
  return (
    <div className="min-h-screen w-full bg-[#f6f6f8] text-slate-900">
      <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden">
        <Header />
        <main className="flex-1 w-full max-w-5xl mx-auto px-6 py-12">
          {/* Hero */}
          <section className="relative overflow-hidden rounded-xl bg-[#6567f1] mb-12 min-h-[240px] flex items-end p-8">
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="relative z-10">
              <h1 className="text-white text-4xl md:text-5xl font-extrabold leading-tight mb-2">
                Shipping & Delivery
              </h1>
              <p className="text-white/80 text-lg font-medium">
                Clear information about your digital asset delivery.
              </p>
            </div>
          </section>

          {/* Summary grid */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            <div className="flex flex-col gap-4 rounded-xl border border-[#6567f1]/10 bg-white p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-[#6567f1]/10 text-[#6567f1] flex items-center justify-center">
                <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M12 3 2 8l10 5 10-5-10-5Z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M2 12l10 5 10-5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M2 16l10 5 10-5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-bold mb-1">100% Digital</h3>
                <p className="text-slate-600 text-sm leading-relaxed">High-quality PDF, JPG, and PNG files. No physical items will be shipped.</p>
              </div>
            </div>

            <div className="flex flex-col gap-4 rounded-xl border border-[#6567f1]/10 bg-white p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-[#6567f1]/10 text-[#6567f1] flex items-center justify-center">
                <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M13 2L3 14h9l-1 8 10-12h-9Z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-bold mb-1">Instant Access</h3>
                <p className="text-slate-600 text-sm leading-relaxed">Download links are sent automatically to your email immediately after purchase.</p>
              </div>
            </div>

            <div className="flex flex-col gap-4 rounded-xl border border-[#6567f1]/10 bg-white p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-[#6567f1]/10 text-[#6567f1] flex items-center justify-center">
                <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M12 22s8-4 8-10S4 18 4 12V6l8-4Z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-bold mb-1">Full Licensing</h3>
                <p className="text-slate-600 text-sm leading-relaxed">Personal and commercial license PDFs included with every download.</p>
              </div>
            </div>
          </section>

          {/* Policy content */}
          <div className="space-y-12">
            {/* Section 1 */}
            <section className="grid md:grid-cols-[240px_1fr] gap-8 border-t border-[#6567f1]/10 pt-12">
              <div className="flex items-center md:items-start gap-3">
                <svg className="h-5 w-5 text-[#6567f1]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <h2 className="text-xl font-bold">Delivery Method</h2>
              </div>
              <div className="space-y-4">
                <p className="text-slate-600 leading-relaxed">
                  Upon successful payment, you will receive an automated email from{" "}
                  <span className="font-semibold text-[#6567f1]">Sketchify</span> containing a
                  unique download link. This link grants you access to your purchased digital
                  assets and their respective license certificates.
                </p>

                <div className="bg-[#6567f1]/5 rounded-lg p-4 border-l-4 border-[#6567f1]">
                  <div className="flex gap-3">
                    <svg className="h-5 w-5 text-[#6567f1]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path
                        d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <p className="text-sm text-slate-700">
                      <span className="font-bold">Pro Tip:</span> If you don&apos;t see
                      email within 15 minutes, please check your{" "}
                      <span className="font-bold">Spam or Promotions</span> folder.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 2 */}
            <section className="grid md:grid-cols-[240px_1fr] gap-8 border-t border-[#6567f1]/10 pt-12">
              <div className="flex items-center md:items-start gap-3">
                <svg className="h-5 w-5 text-[#6567f1]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <h2 className="text-xl font-bold">Access Validity</h2>
              </div>
              <div className="space-y-4">
                <p className="text-slate-600 leading-relaxed">
                  To ensure security of our digital products, download links are valid
                  for a{" "}
                  <span className="font-bold text-slate-900">limited time of 48 hours</span>{" "}
                  from time of purchase.
                </p>
                <p className="text-slate-600 leading-relaxed">
                  We recommend downloading and saving your files to a secure location or
                  cloud storage immediately after receiving link.
                </p>
              </div>
            </section>

            {/* Section 3 */}
            <section className="grid md:grid-cols-[240px_1fr] gap-8 border-t border-[#6567f1]/10 pt-12">
              <div className="flex items-center md:items-start gap-3">
                <svg className="h-5 w-5 text-[#6567f1]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <h2 className="text-xl font-bold">License & Usage</h2>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-slate-100 border border-slate-200">
                  <h4 className="font-bold mb-2 flex items-center gap-2">
                    <svg className="h-4 w-4 text-green-500" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path
                        d="M5 13l4 4L19 7"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    Personal Use
                  </h4>
                  <p className="text-xs text-slate-500">Non-commercial projects, personal portfolios, and social media posts with no direct profit.</p>
                </div>

                <div className="p-4 rounded-lg bg-slate-100 border border-slate-200">
                  <h4 className="font-bold mb-2 flex items-center gap-2">
                    <svg className="h-4 w-4 text-green-500" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path
                        d="M5 13l4 4L19 7"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    Commercial Use
                  </h4>
                  <p className="text-xs text-slate-500">Client work, marketing materials, and products for sale. Terms vary by specific product license.</p>
                </div>
              </div>

              <div className="flex gap-3 text-red-500 bg-red-50 p-4 rounded-lg border border-red-200">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <p className="text-sm">
                  <span className="font-bold uppercase">Important:</span> Misuse of
                  licenses, sharing links publicly, or unauthorized redistribution will
                  result in immediate account suspension and potential legal action.
                </p>
              </div>
            </section>

            {/* Section 4 */}
            <section className="grid md:grid-cols-[240px_1fr] gap-8 border-t border-[#6567f1]/10 pt-12">
              <div className="flex items-center md:items-start gap-3">
                <svg className="h-5 w-5 text-[#6567f1]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M9 14l2 2 4-5m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <h2 className="text-xl font-bold">Refund Policy</h2>
              </div>
              <div className="space-y-4">
                <p className="text-slate-600 leading-relaxed">
                  Due to intangible nature of digital goods,{" "}
                  <span className="font-bold">all sales are final.</span> Once a file has been
                  downloaded or a link has been generated, we cannot offer refunds or
                  exchanges.
                </p>

                <h4 className="font-bold text-slate-900">Refund Exceptions:</h4>

                <ul className="space-y-2 list-none">
                  <li className="flex items-center gap-3 text-sm text-slate-600">
                    <svg className="h-5 w-5 text-[#6567f1]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path
                        d="M9 11l3 3L22 4"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2v-7"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    The digital file is proven to be corrupted or defective.
                  </li>
                  <li className="flex items-center gap-3 text-sm text-slate-600">
                    <svg className="h-5 w-5 text-[#6567f1]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path
                        d="M9 11l3 3L22 4"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2v-7"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    Accidental duplicate purchase of exact same product.
                  </li>
                  <li className="flex items-center gap-3 text-sm text-slate-600">
                    <svg className="h-5 w-5 text-[#6567f1]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path
                        d="M9 11l3 3L22 4"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2v-7"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    Technical issues prevented download link from functioning.
                  </li>
                </ul>
              </div>
            </section>

            {/* Support CTA */}
            <section className="bg-[#6567f1]/5 rounded-2xl p-8 md:p-12 text-center mt-16 border border-[#6567f1]/10">
              <h2 className="text-2xl font-extrabold mb-4">Need help with your delivery?</h2>
              <p className="text-slate-600 max-w-xl mx-auto mb-8">
                Our support team is available to assist you with download issues, license
                questions, or technical difficulties.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <a
                  className="bg-[#6567f1] hover:bg-[#6567f1]/90 text-white px-8 py-3 rounded-full font-bold transition-all flex items-center gap-2"
                  href="mailto:sketchify.plateforme@gmail.com"
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M22 6l-10 7L2 6"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  sketchify.plateforme@gmail.com
                </a>
              </div>

              <p className="text-xs text-slate-500 mt-6">Typical response time: 24-48 hours</p>
            </section>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}
