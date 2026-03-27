import React from "react";

export default function TermsOfService() {
  return (
    <div className="min-h-screen w-full bg-[#f6f6f8] text-slate-900">
      <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden">
        <main className="flex-1 w-full max-w-5xl mx-auto px-6 py-12">
          {/* Hero */}
          <section className="relative overflow-hidden rounded-xl bg-[#6567f1] mb-12 min-h-[320px] flex items-end p-8">
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="relative z-10">
              <h1 className="text-white text-4xl md:text-5xl font-extrabold leading-tight mb-2">
                Terms of Service
              </h1>
              <p className="text-white/80 text-lg font-medium">
                The rules and guidelines for using Sketchify
              </p>
            </div>
          </section>

          {/* Content */}
          <div className="prose prose-slate max-w-none">
            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                1. Acceptance of Terms
              </h2>
              <p className="text-slate-600 leading-relaxed">
                By accessing or using Sketchify, you agree to be bound by these
                Terms of Service and all applicable laws and regulations. If you
                do not agree with any of these terms, you are prohibited from
                using or accessing this site.
              </p>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                2. User Accounts
              </h2>
              <div className="space-y-4 text-slate-600">
                <p>When you create an account with us, you must:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Provide accurate and complete information</li>
                  <li>Maintain the security of your account credentials</li>
                  <li>Promptly update any changes to your information</li>
                  <li>
                    Accept responsibility for all activities under your account
                  </li>
                </ul>
              </div>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                3. Content and Intellectual Property
              </h2>
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    Your Content
                  </h3>
                  <p className="text-slate-600 mb-4">
                    You retain all ownership rights to the artwork and content
                    you create or upload to Sketchify. By uploading, you grant
                    us a non-exclusive license to display and distribute your
                    content on our platform to provide you with our services.
                  </p>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    Our Intellectual Property
                  </h3>
                  <p className="text-slate-600 mb-4">
                    The Sketchify platform, including its original content,
                    features, and functionality, are owned by Sketchify and are
                    protected by international copyright, trademark, patent,
                    trade secret, and other intellectual property or proprietary
                    rights laws.
                  </p>
                </div>
              </div>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                4. Acceptable Use
              </h2>
              <p className="text-slate-600 leading-relaxed mb-4">
                You agree not to use the platform to:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-slate-600">
                <li>
                  Upload content that infringes on others' intellectual property
                </li>
                <li>Post illegal, harmful, threatening, or abusive content</li>
                <li>Distribute viruses, malware, or harmful code</li>
                <li>Attempt to gain unauthorized access to our systems</li>
                <li>Harass, abuse, or harm another person</li>
                <li>
                  Interfere with or disrupt the integrity or performance of the
                  platform
                </li>
              </ul>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                5. Payments and Subscriptions
              </h2>
              <div className="space-y-4 text-slate-600">
                <p>If you purchase a subscription or digital good:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>You agree to pay all applicable fees and taxes</li>
                  <li>
                    Subscriptions auto-renew unless cancelled before the renewal
                    date
                  </li>
                  <li>Refunds are subject to our refund policy</li>
                  <li>We may change pricing with reasonable notice</li>
                </ul>
              </div>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                6. Termination
              </h2>
              <p className="text-slate-600 leading-relaxed">
                We may terminate or suspend your account and bar access to the
                Service immediately, without prior notice or liability, under
                our sole discretion, for any reason whatsoever and without
                limitation, including but not limited to a breach of the Terms.
              </p>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                7. Limitation of Liability
              </h2>
              <p className="text-slate-600 leading-relaxed">
                In no event shall Sketchify, nor its directors, employees,
                partners, agents, suppliers, or affiliates, be liable for any
                indirect, incidental, special, consequential or punitive
                damages, including without limitation, loss of profits, data,
                use, goodwill, or other intangible losses, resulting from your
                access to or use of or inability to access or use the platform.
              </p>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                8. Disclaimer
              </h2>
              <p className="text-slate-600 leading-relaxed">
                Your use of the Service is at your sole risk. The Service is
                provided on an "AS IS" and "AS AVAILABLE" basis. The Service is
                provided without warranties of any kind, whether express or
                implied, including, but not limited to, implied warranties of
                merchantability, fitness for a particular purpose,
                non-infringement or course of performance.
              </p>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                Contact Us
              </h2>
              <p className="text-slate-600 leading-relaxed">
                If you have any questions about these Terms, please contact us
                at:
              </p>
              <div className="bg-[#6567f1]/5 rounded-lg p-4">
                <a
                  href="mailto:sketchify.platform@gmail.com"
                  className="text-[#6567f1] hover:text-[#6567f1]/80 font-medium"
                >
                  sketchify.platform@gmail.com
                </a>
              </div>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                Last Updated
              </h2>
              <p className="text-slate-600 leading-relaxed">
                These Terms of Service were last updated on March 5, 2026. We
                reserve the right, at our sole discretion, to modify or replace
                these Terms at any time.
              </p>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
