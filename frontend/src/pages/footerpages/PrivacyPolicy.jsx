import React from "react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

export default function PrivacyPolicy() {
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
                Privacy Policy
              </h1>
              <p className="text-white/80 text-lg font-medium">
                Your privacy is important to us. Learn how we protect your data.
              </p>
            </div>
          </section>

          {/* Content */}
          <div className="max-w-4xl mx-auto">
            <section className="mb-16">
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-lg">
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">Introduction</h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  At Sketchify, we are committed to protecting your privacy and ensuring the security of your personal information. 
                  This Privacy Policy explains how we collect, use, and protect your information when you use our digital art platform.
                </p>
                <p className="text-slate-600 leading-relaxed">
                  This policy applies to all users of Sketchify, including visitors, registered users, and customers. 
                  By using Sketchify, you agree to the collection and use of information as described in this policy.
                </p>
              </div>
            </section>

            <section className="mb-16">
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-lg">
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">Information We Collect</h2>
                <div className="space-y-8">
                  <div className="bg-gradient-to-r from-[#6567f1]/5 to-[#6567f1]/10 rounded-xl p-6 border border-[#6567f1]/20">
                    <h3 className="text-xl font-bold text-[#6567f1] mb-4">Personal Information</h3>
                    <ul className="list-disc pl-6 space-y-3 text-slate-600">
                      <li>Name and contact information (email, phone)</li>
                      <li>Account credentials (username, password)</li>
                      <li>Payment information (credit card details)</li>
                      <li>Profile information (bio, avatar, social links)</li>
                      <li>Usage data and preferences</li>
                    </ul>
                  </div>
                  
                  <div className="bg-gradient-to-r from-[#6567f1]/5 to-[#6567f1]/10 rounded-xl p-6 border border-[#6567f1]/20">
                    <h3 className="text-xl font-bold text-[#6567f1] mb-4">Automatically Collected Information</h3>
                    <ul className="list-disc pl-6 space-y-3 text-slate-600">
                      <li>IP address and device information</li>
                      <li>Browser type and version</li>
                      <li>Pages visited and time spent on our platform</li>
                      <li>Cookies and similar tracking technologies</li>
                      <li>Crash reports and diagnostic data</li>
                    </ul>
                  </div>
                </div>
              </div>
            </section>

            <section className="mb-16">
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-lg">
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">How We Use Your Information</h2>
                <div className="space-y-4 text-slate-600">
                  <p>We use your information to:</p>
                  <ul className="list-disc pl-6 space-y-3">
                    <li>Provide and maintain our services</li>
                    <li>Process transactions and manage your account</li>
                    <li>Personalize your experience and content</li>
                    <li>Communicate with you about our services</li>
                    <li>Analyze and improve our platform performance</li>
                    <li>Prevent fraud and ensure security</li>
                    <li>Comply with legal obligations</li>
                  </ul>
                </div>
              </div>
            </section>

            <section className="mb-16">
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-lg">
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">Data Security</h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  We implement appropriate technical and organizational measures to protect your personal information against unauthorized access, 
                  alteration, disclosure, or destruction. These include:
                </p>
                <ul className="list-disc pl-6 space-y-3 text-slate-600">
                  <li>SSL encryption for data transmission</li>
                  <li>Secure password storage and authentication</li>
                  <li>Regular security audits and updates</li>
                  <li>Access controls and employee training</li>
                  <li>Data backup and recovery systems</li>
                </ul>
              </div>
            </section>

            <section className="mb-16">
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-lg">
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">Cookies and Tracking</h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  We use cookies and similar tracking technologies to enhance your experience and analyze usage patterns. 
                  You can control cookies through your browser settings.
                </p>
                <div className="space-y-4">
                  <div className="bg-gradient-to-r from-[#6567f1]/5 to-[#6567f1]/10 rounded-xl p-6 border border-[#6567f1]/20">
                    <h3 className="text-xl font-bold text-[#6567f1] mb-3">Essential Cookies</h3>
                    <p className="text-slate-600">Required for basic functionality and security.</p>
                  </div>
                  <div className="bg-gradient-to-r from-[#6567f1]/5 to-[#6567f1]/10 rounded-xl p-6 border border-[#6567f1]/20">
                    <h3 className="text-xl font-bold text-[#6567f1] mb-3">Analytics Cookies</h3>
                    <p className="text-slate-600">Help us understand how our platform is used.</p>
                  </div>
                  <div className="bg-gradient-to-r from-[#6567f1]/5 to-[#6567f1]/10 rounded-xl p-6 border border-[#6567f1]/20">
                    <h3 className="text-xl font-bold text-[#6567f1] mb-3">Marketing Cookies</h3>
                    <p className="text-slate-600">Used to deliver personalized advertisements.</p>
                  </div>
                </div>
              </div>
            </section>

            <section className="mb-16">
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-lg">
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">Your Rights</h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  You have the following rights regarding your personal information:
                </p>
                <ul className="list-disc pl-6 space-y-3 text-slate-600">
                  <li>Access and update your personal information</li>
                  <li>Delete your account and associated data</li>
                  <li>Opt-out of marketing communications</li>
                  <li>Request a copy of your data</li>
                  <li>Object to processing under certain conditions</li>
                  <li>Withdraw consent at any time</li>
                </ul>
              </div>
            </section>

            <section className="mb-16">
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-lg">
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">Third-Party Services</h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  We may share your information with trusted third parties for:
                </p>
                <ul className="list-disc pl-6 space-y-3 text-slate-600">
                  <li>Payment processing services</li>
                  <li>Email and communication platforms</li>
                  <li>Analytics and advertising services</li>
                  <li>Cloud hosting and infrastructure providers</li>
                </ul>
              </div>
            </section>

            <section className="mb-16">
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-lg">
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">Contact Us</h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  If you have questions about this Privacy Policy or your privacy rights, please contact us at:
                </p>
                <div className="bg-gradient-to-r from-[#6567f1]/5 to-[#6567f1]/10 rounded-lg p-4 border border-[#6567f1]/20">
                  <a href="mailto:sketchify.plateforme@gmail.com" className="text-[#6567f1] hover:text-[#6567f1]/80 font-medium">
                    sketchify.plateforme@gmail.com
                  </a>
                </div>
              </div>
            </section>

            <section className="mb-16">
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-lg">
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">Policy Updates</h2>
                <p className="text-slate-600 leading-relaxed">
                  We may update this Privacy Policy from time to time. We will notify you of any changes by posting the updated policy 
                  on our website and updating the "Last Updated" date.
                </p>
                <p className="text-slate-600 leading-relaxed">
                  <strong>Last Updated:</strong> March 5, 2026
                </p>
              </div>
            </section>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}
