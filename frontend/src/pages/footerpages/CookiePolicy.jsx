import React from "react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

export default function CookiePolicy() {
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
                Cookie Policy
              </h1>
              <p className="text-white/80 text-lg font-medium">
                How we use cookies to enhance your experience
              </p>
            </div>
          </section>

          {/* Content */}
          <div className="prose prose-slate max-w-none">
            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                What Are Cookies?
              </h2>
              <p className="text-slate-600 leading-relaxed">
                Cookies are small text files stored on your device when you
                visit websites. They help us remember your preferences and
                improve your experience.
              </p>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                Types of Cookies We Use
              </h2>
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    Essential Cookies
                  </h3>
                  <p className="text-slate-600 mb-4">
                    Required for basic functionality:
                  </p>
                  <ul className="list-disc pl-6 space-y-2 text-slate-600">
                    <li>User authentication and session management</li>
                    <li>Security and fraud prevention</li>
                    <li>Shopping cart and checkout process</li>
                    <li>Preference settings</li>
                  </ul>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    Analytics Cookies
                  </h3>
                  <p className="text-slate-600 mb-4">
                    Help us understand how our platform is used:
                  </p>
                  <ul className="list-disc pl-6 space-y-2 text-slate-600">
                    <li>Page views and user behavior</li>
                    <li>Time spent on our platform</li>
                    <li>Device and browser information</li>
                    <li>Geographic location</li>
                  </ul>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    Marketing Cookies
                  </h3>
                  <p className="text-slate-600 mb-4">
                    Used for advertising and personalization:
                  </p>
                  <ul className="list-disc pl-6 space-y-2 text-slate-600">
                    <li>Ad campaign performance</li>
                    <li>Personalized recommendations</li>
                    <li>Social media integration</li>
                    <li>Retargeting advertisements</li>
                  </ul>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    Functional Cookies
                  </h3>
                  <p className="text-slate-600 mb-4">
                    Enhance your experience:
                  </p>
                  <ul className="list-disc pl-6 space-y-2 text-slate-600">
                    <li>Remembering your preferences</li>
                    <li>Saving your shopping cart</li>
                    <li>Customizing your dashboard</li>
                    <li>Language and region settings</li>
                  </ul>
                </div>
              </div>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                Managing Cookies
              </h2>
              <p className="text-slate-600 leading-relaxed">
                You can control cookies through your browser settings:
              </p>
              <div className="space-y-4">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    Browser Settings
                  </h3>
                  <p className="text-slate-600 mb-4">
                    Most browsers allow you to:
                  </p>
                  <ul className="list-disc pl-6 space-y-2 text-slate-600">
                    <li>Block or delete cookies</li>
                    <li>Allow or reject cookies by type</li>
                    <li>Set cookie preferences</li>
                    <li>Clear existing cookies</li>
                  </ul>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    Cookie Preferences
                  </h3>
                  <p className="text-slate-600 mb-4">
                    You can manage your preferences in your account settings.
                  </p>
                </div>
              </div>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                Third-Party Cookies
              </h2>
              <p className="text-slate-600 leading-relaxed">
                We use third-party services that may set their own cookies:
              </p>
              <div className="space-y-4">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    Analytics Services
                  </h3>
                  <p className="text-slate-600">
                    Google Analytics, Adobe Analytics
                  </p>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    Advertising Services
                  </h3>
                  <p className="text-slate-600">
                    Google Ads, Facebook Ads, Instagram Ads
                  </p>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    Social Media
                  </h3>
                  <p className="text-slate-600">
                    Facebook, Twitter, Instagram, LinkedIn
                  </p>
                </div>
              </div>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                Cookie Duration
              </h2>
              <div className="space-y-4">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    Session Cookies
                  </h3>
                  <p className="text-slate-600">
                    Deleted when you close your browser
                  </p>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    Persistent Cookies
                  </h3>
                  <p className="text-slate-600">
                    Remain on your device until they expire or are deleted
                  </p>
                </div>
              </div>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                Your Rights
              </h2>
              <p className="text-slate-600 leading-relaxed">
                You have the right to:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-slate-600">
                <li>Accept or reject non-essential cookies</li>
                <li>View and manage your cookie preferences</li>
                <li>Request information about cookies we use</li>
                <li>Delete cookies from your device</li>
                <li>Opt-out of targeted advertising</li>
              </ul>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                Contact Us
              </h2>
              <p className="text-slate-600 leading-relaxed">
                For questions about our Cookie Policy, please contact us at:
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
                Policy Updates
              </h2>
              <p className="text-slate-600 leading-relaxed">
                This Cookie Policy was last updated on March 5, 2026. We may
                update it periodically to reflect changes in our practices or
                legal requirements.
              </p>
            </section>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}
