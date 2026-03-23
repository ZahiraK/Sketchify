import React from "react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

export default function AccessibilityStatement() {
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
                Accessibility Statement
              </h1>
              <p className="text-white/80 text-lg font-medium">
                Our commitment to making Sketchify accessible to everyone
              </p>
            </div>
          </section>

          {/* Content */}
          <div className="prose prose-slate max-w-none">
            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                Our Commitment
              </h2>
              <p className="text-slate-600 leading-relaxed">
                At Sketchify, we are committed to making our digital art
                platform accessible to all users, regardless of their abilities
                or disabilities. We believe everyone should have equal access to
                create, share, and enjoy digital art.
              </p>
              <p className="text-slate-600 leading-relaxed">
                This accessibility statement outlines our ongoing efforts to
                improve accessibility and comply with applicable accessibility
                standards.
              </p>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                Accessibility Features
              </h2>
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    Visual Design
                  </h3>
                  <ul className="list-disc pl-6 space-y-2 text-slate-600">
                    <li>High contrast color combinations</li>
                    <li>Readable fonts and appropriate sizing</li>
                    <li>Consistent navigation and layout</li>
                    <li>Clear visual hierarchy and structure</li>
                    <li>Responsive design for all devices</li>
                  </ul>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    Keyboard Navigation
                  </h3>
                  <ul className="list-disc pl-6 space-y-2 text-slate-600">
                    <li>Full keyboard access to all features</li>
                    <li>Tab order navigation for logical flow</li>
                    <li>Keyboard shortcuts for common actions</li>
                    <li>Focus indicators for interactive elements</li>
                    <li>Skip links for main content areas</li>
                  </ul>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    Screen Reader Support
                  </h3>
                  <ul className="list-disc pl-6 space-y-2 text-slate-600">
                    <li>ARIA labels and descriptions</li>
                    <li>Alt text for all images</li>
                    <li>Proper heading structure</li>
                    <li>Landmarks and navigation aids</li>
                    <li>Form labels and error messages</li>
                    <li>Dynamic content announcements</li>
                  </ul>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    Assistive Technology
                  </h3>
                  <ul className="list-disc pl-6 space-y-2 text-slate-600">
                    <li>Voice navigation support</li>
                    <li>Text-to-speech functionality</li>
                    <li>Screen reader compatibility</li>
                    <li>High contrast mode support</li>
                    <li>Adjustable text sizing</li>
                    <li>Closed captions for video content</li>
                  </ul>
                </div>
              </div>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                WCAG 2.1 Compliance
              </h2>
              <p className="text-slate-600 leading-relaxed">
                We strive to meet Web Content Accessibility Guidelines (WCAG)
                2.1 Level AA:
              </p>
              <div className="space-y-4">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    Perceivable
                  </h3>
                  <ul className="list-disc pl-6 space-y-2 text-slate-600">
                    <li>Color contrast ratios meet minimum requirements</li>
                    <li>Text remains readable when resized</li>
                    <li>Audio content has captions available</li>
                    <li>Images have descriptive alternatives</li>
                  </ul>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    Operable
                  </h3>
                  <ul className="list-disc pl-6 space-y-2 text-slate-600">
                    <li>All functionality available via keyboard</li>
                    <li>No keyboard traps or focus issues</li>
                    <li>Consistent and predictable navigation</li>
                    <li>Sufficient time for interaction</li>
                  </ul>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    Understandable
                  </h3>
                  <ul className="list-disc pl-6 space-y-2 text-slate-600">
                    <li>Clear and simple language</li>
                    <li>Consistent terminology and labels</li>
                    <li>Instructions are easy to follow</li>
                    <li>Error messages are helpful and specific</li>
                  </ul>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                    Robust
                  </h3>
                  <ul className="list-disc pl-6 space-y-2 text-slate-600">
                    <li>Compatible with assistive technologies</li>
                    <li>Works across different browsers and devices</li>
                    <li>Content remains accessible during updates</li>
                    <li>Error prevention and recovery</li>
                  </ul>
                </div>
              </div>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                Testing and Feedback
              </h2>
              <div className="space-y-4 text-slate-600">
                <p>We regularly test our platform with:</p>
                <ul className="list-disc pl-6 space-y-2 text-slate-600">
                  <li>Automated accessibility testing tools</li>
                  <li>Manual testing with screen readers</li>
                  <li>Keyboard navigation testing</li>
                  <li>Color contrast analysis</li>
                  <li>User testing with diverse participants</li>
                </ul>
              </div>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                Ongoing Improvements
              </h2>
              <p className="text-slate-600 leading-relaxed">
                We are continuously working to improve accessibility:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-slate-600">
                <li>Regular accessibility audits and assessments</li>
                <li>Staff training on accessibility best practices</li>
                <li>User feedback incorporation</li>
                <li>Technology updates and improvements</li>
                <li>Industry standard compliance</li>
              </ul>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                Contact Us
              </h2>
              <p className="text-slate-600 leading-relaxed">
                We welcome feedback on accessibility:
              </p>
              <div className="bg-[#6567f1]/5 rounded-lg p-4">
                <a
                  href="mailto:sketchify.plateforme@gmail.com?subject=Accessibility%20Feedback"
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
                Third-Party Services
              </h2>
              <p className="text-slate-600 leading-relaxed">
                We work with third-party services that also prioritize
                accessibility:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-slate-600">
                <li>Payment processors with accessible checkout flows</li>
                <li>Analytics platforms with accessible dashboards</li>
                <li>Video hosting with caption support</li>
                <li>Email services with accessible interfaces</li>
              </ul>
            </section>

            <section className="mb-12">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                Policy Updates
              </h2>
              <p className="text-slate-600 leading-relaxed">
                This Accessibility Statement was last updated on March 5, 2026.
                We review and update it regularly to reflect our ongoing
                efforts.
              </p>
            </section>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}
