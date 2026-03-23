import React from "react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

export default function ShippingPolicy() {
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
                Shipping Policy
              </h1>
              <content>
                <p className="text-white/80 text-lg font-medium">
                  Information about our digital delivery and shipping practices
                </p>
              </content>
            </div>
          </section>

          {/* Content */}
          <div className="prose prose-slate max-w-none">
            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                Digital Delivery
              </h2>
              <p className="text-slate-600 leading-relaxed">
                Sketchify is a digital-first platform. All products and services
                are delivered digitally:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-slate-600">
                <li>Digital sketchbooks and artwork files</li>
                <li>Subscription access and licenses</li>
                <li>Digital tools and resources</li>
                <li>Download links and access codes</li>
              </ul>
              <p className="text-slate-600 leading-relaxed">
                No physical items are shipped unless specifically stated
                otherwise.
              </p>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                Instant Access
              </h2>
              <p className="text-slate-600 leading-relaxed">
                Upon successful purchase, you will receive:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-slate-600">
                <li>Immediate email with download links</li>
                <li>Access to your purchased digital content</li>
                <li>License certificates and documentation</li>
                <li>Support and tutorial resources</li>
              </ul>
              <p className="text-slate-600 leading-relaxed">
                Download links are typically valid for 30 days from purchase
                date.
              </p>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                File Formats
              </h2>
              <p className="text-slate-600 leading-relaxed">
                We support industry-standard digital formats:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-slate-600">
                <li>High-resolution images (PNG, JPG)</li>
                <li>Vector files (SVG, AI, EPS)</li>
                <li>Digital sketchbook files (PDF, PSD)</li>
                <li>Video tutorials and guides</li>
                <li>License and documentation files</li>
              </ul>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                Download Process
              </h2>
              <div className="space-y-4">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    Step 1: Purchase
                  </h3>
                  <p className="text-slate-600">
                    Complete your purchase through our secure checkout process.
                  </p>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    Step 2: Email Confirmation
                  </h3>
                  <p className="text-slate-600">
                    Receive an email with your download links and access codes.
                  </p>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-1xl font-bold text-[#6567f1] mb-3">
                    Step 3: Download
                  </h3>
                  <p className="text-slate-600">
                    Click the download links to access your digital files
                    instantly.
                  </p>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-1xl font-bold text-[#6567f1] mb-3">
                    Step 4: Enjoy
                  </h3>
                  <p className="text-slate-600">
                    Start using your digital content immediately.
                  </p>
                </div>
              </div>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                Download Limits
              </h2>
              <div className="space-y-4 text-slate-600">
                <p>To ensure fair use and system stability:</p>
                <ul className="list-disc pl-6 space-y-2 text-slate-600">
                  <li>Download links are time-limited (typically 30 days)</li>
                  <li>Large files may be split into multiple parts</li>
                  <li>Bandwidth limitations may apply for bulk downloads</li>
                  <li>Multiple download attempts may be restricted</li>
                </ul>
              </div>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                Backup and Recovery
              </h2>
              <p className="space-y-4 text-slate-600 leading-relaxed">
                We recommend:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-slate-600">
                <li>Save your files to multiple locations</li>
                <li>Keep your purchase confirmation emails</li>
                <li>Create regular backups of important content</li>
                <li>Contact support if you lose access to downloads</li>
              </ul>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                Refunds
              </h2>
              <p className="text-slate-600 leading-relaxed">
                Due to the digital nature of our products:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-slate-600">
                <li>All digital sales are final</li>
                <li>No refunds for downloaded content</li>
                <li>Refunds only for technical issues</li>
                <li>Contact support within 48 hours for assistance</li>
              </ul>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                Technical Requirements
              </h2>
              <p className="text-slate-600 leading-relaxed">
                To access your digital content, you need:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-slate-600">
                <li>Modern web browser (Chrome, Firefox, Safari, Edge)</li>
                <li>Stable internet connection</li>
                <li>Sufficient storage space on your device</li>
                <li>Compatible software for file formats</li>
              </ul>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                Support
              </h2>
              <p className="text-slate-600 leading-relaxed">
                If you encounter any issues with downloads or access:
              </p>
              <div className="bg-[#6567f1]/5 rounded-lg p-4">
                <a
                  href="mailto:sketchify.plateforme@gmail.com?subject=Shipping%20Policy%20Inquiry"
                  className="text-[#6567f1] hover:text-[#6567f1]/80 font-medium"
                >
                  sketchify.plateforme@gmail.com
                </a>
              </div>
              <p className="text-slate-600 leading-relaxed">
                Response time: 24-48 hours
              </p>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                Policy Updates
              </h2>
              <p className="text-slate-600 leading-relaxed">
                This Shipping Policy was last updated on March 5, 2026. We may
                update it as our services evolve.
              </p>
            </section>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}
