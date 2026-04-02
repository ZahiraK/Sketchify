import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

// Custom Icon Components extracted from PublicLanding for ContactUs
function IconMail() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 6h16v12H4V6Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="m4 7 8 6 8-6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconPhone() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6.5 3h3l1.5 5-2 1c1 2 2.5 3.5 4.5 4.5l1-2 5 1.5v3c0 1-1 2-2 2C11 20 4 13 4 5c0-1 1-2 2.5-2Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconPin() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 21s7-5 7-11a7 7 0 1 0-14 0c0 6 7 11 7 11Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M12 11a2.2 2.2 0 1 0 0-4.4A2.2 2.2 0 0 0 12 11Z"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  );
}

function IconRoute() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 6h6l2 2h8v10H4V6Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M8 10h8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M8 14h6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconChevron({ className = "" }) {
  return (
    <svg
      className={`h-5 w-5 ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="6 9 12 15 18 9"></polyline>
    </svg>
  );
}

// Small Components used in ContactUs
function InfoCard({ icon, title, lines }) {
  return (
    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
      <div className="h-11 w-11 rounded-xl bg-[#EEF2FF] text-[#6366F1] flex items-center justify-center">
        {icon}
      </div>
      <h3 className="mt-4 font-bold text-slate-900">{title}</h3>
      <div className="mt-2 text-sm text-slate-600 space-y-1">
        {lines.map((l) => (
          <p key={l}>{l}</p>
        ))}
      </div>
    </div>
  );
}

function Field({ label, name, value, onChange, placeholder, type = "text" }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-2">
        {label}
      </label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#6366F1]/40"
        required
      />
    </div>
  );
}

export default function ContactUs() {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    subject: "General Inquiry",
    message: "",
  });

  const [openFaq, setOpenFaq] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((p) => ({ ...p, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Create email content
    const emailContent = {
      to: "sketchify.plateforme@gmail.com",
      subject: `New Contact Form Submission: ${formData.subject}`,
      body: `
        Name: ${formData.fullName}
        Email: ${formData.email}
        Subject: ${formData.subject}
        
        Message:
        ${formData.message}
      `,
    };

    // Create mailto link
    const mailtoLink = `mailto:${emailContent.to}?subject=${encodeURIComponent(emailContent.subject)}&body=${encodeURIComponent(emailContent.body)}`;

    // Open email client
    window.location.href = mailtoLink;

    // Show success message
    setShowSuccess(true);

    // Reset form
    setFormData({
      fullName: "",
      email: "",
      subject: "General Inquiry",
      message: "",
    });

    // Hide success message after 5 seconds
    setTimeout(() => {
      setShowSuccess(false);
    }, 5000);
  };

  const faqs = [
    {
      q: t('footer_pages.contact_us.faq_hours_q'),
      a: t('footer_pages.contact_us.faq_hours_a'),
    },
    {
      q: t('footer_pages.contact_us.faq_enterprise_q'),
      a: t('footer_pages.contact_us.faq_enterprise_a'),
    },
  ];

  return (
    <div className="min-h-screen w-full bg-[#f6f6f8] text-slate-900">
      <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden">
        <Header />

        <section className="pt-32 pb-20 bg-[#f7f8fb] flex-1">
          <div className="max-w-6xl mx-auto px-6">
            {/* TOP TITLE (center) */}
            <div className="text-center mb-14">
              <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900">
                {t('footer_pages.contact_us.title')} <span className="text-[#6366F1]">{t('footer_pages.contact_us.accent')}</span>
              </h1>
              <p className="mt-4 text-slate-500 max-w-2xl mx-auto leading-relaxed">
                {t('footer_pages.contact_us.subtitle')}
              </p>
            </div>

            {/* MAIN GRID */}
            <div className="grid lg:grid-cols-2 gap-10 items-start">
              {/* LEFT COL */}
              <div className="space-y-6">
                {/* Cards row */}
                <div className="grid sm:grid-cols-2 gap-6">
                  <InfoCard
                    icon={<IconMail />}
                    title={t('footer_pages.contact_us.email_title')}
                    lines={[t('footer_pages.contact_us.email')]}
                  />
                  <InfoCard
                    icon={<IconPhone />}
                    title={t('footer_pages.contact_us.call_title')}
                    lines={[t('footer_pages.contact_us.phone'), t('footer_pages.contact_us.hours')]}
                  />
                </div>

                {/* Form */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-7 md:p-8">
                  {/* Success Message */}
                  {showSuccess && (
                    <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3">
                      <div className="flex-shrink-0">
                        <svg
                          className="w-5 h-5 text-green-600"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <h3 className="text-sm font-medium text-green-800">
                          Message envoyÃ© avec succÃ¨s!
                        </h3>
                        <p className="text-sm text-green-700 mt-1">
                          Votre email a Ã©tÃ© ouvert. Merci de l'envoyer Ã  notre
                          Ã©quipe.
                        </p>
                      </div>
                      <button
                        onClick={() => setShowSuccess(false)}
                        className="flex-shrink-0 text-green-600 hover:text-green-800"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </button>
                    </div>
                  )}

                  <h2 className="text-2xl font-bold text-slate-900 mb-6">
                    {t('footer_pages.contact_us.send_message')}
                  </h2>

                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <Field
                        label={t('footer_pages.contact_us.full_name')}
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleInputChange}
                        placeholder={t('footer_pages.contact_us.full_name')}
                      />
                      <Field
                        label={t('footer_pages.contact_us.email_address')}
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder={t('footer_pages.contact_us.email_address')}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        {t('footer_pages.contact_us.subject')}
                      </label>
                      <select
                        name="subject"
                        value={formData.subject}
                        onChange={handleInputChange}
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#6366F1]/40"
                      >
                        <option>{t('footer_pages.contact_us.general_inquiry')}</option>
                        <option>{t('footer_pages.contact_us.support')}</option>
                        <option>{t('footer_pages.contact_us.partnership')}</option>
                        <option>{t('footer_pages.contact_us.business')}</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        {t('footer_pages.contact_us.message')}
                      </label>
                      <textarea
                        name="message"
                        value={formData.message}
                        onChange={handleInputChange}
                        rows={6}
                        placeholder={t('footer_pages.contact_us.msg_placeholder')}
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none resize-none focus:ring-2 focus:ring-[#6366F1]/40"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full rounded-xl bg-[#6366F1] text-white font-semibold py-3 hover:bg-[#6366F1]/90 transition"
                    >
                      {t('footer_pages.contact_us.send_button')}
                    </button>
                  </form>
                </div>
              </div>

              {/* RIGHT COL */}
              <div className="space-y-8">
                {/* Map card */}
                <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-sm">
                  <div className="h-[320px] md:h-[380px] relative">
                    <iframe
                      title="Sketchify HQ"
                      src="https://www.google.com/maps?q=Tangier%20Morocco&output=embed"
                      width="100%"
                      height="100%"
                      style={{ border: 0 }}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="w-full h-full"
                    />

                    {/* Bottom overlay like picture */}
                    <div className="absolute left-4 right-4 bottom-4">
                      <div className="rounded-xl bg-white/95 backdrop-blur border border-slate-200 shadow-md p-4 flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-[#EEF2FF] flex items-center justify-center text-[#6366F1]">
                          <IconPin />
                        </div>

                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 leading-tight">
                            {t('footer_pages.contact_us.hq_name')}
                          </p>
                          <p className="text-sm text-slate-500 truncate">
                            {t('footer_pages.contact_us.hq_address')}
                          </p>
                        </div>

                        <button className="ml-auto rounded-xl bg-[#6366F1] px-4 py-2 text-sm font-semibold text-white hover:bg-[#6366F1]/90 transition flex items-center gap-2">
                          <IconRoute />
                          {t('footer_pages.contact_us.get_directions')}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* FAQ */}
                <div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-4">
                    {t('footer_pages.contact_us.faq_title')}
                  </h3>

                  <div className="space-y-4">
                    {faqs.map((f, i) => {
                      const active = openFaq === i;
                      return (
                        <button
                          key={f.q}
                          type="button"
                          onClick={() => setOpenFaq(active ? -1 : i)}
                          className="w-full text-left rounded-2xl bg-white border border-slate-200 shadow-sm p-5 hover:border-[#6366F1]/40 transition"
                        >
                          <div className="flex items-center justify-between gap-4">
                            <p className="font-semibold text-slate-900">{f.q}</p>
                            <span className="text-slate-400">
                              <IconChevron
                                className={`transition-transform ${active ? "rotate-180" : ""}`}
                              />
                            </span>
                          </div>

                          {active && (
                            <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                              {f.a}
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom divider (optional like picture spacing) */}
            <div className="mt-16 border-t border-slate-200" />
          </div>
        </section>

        <Footer />
      </div>
    </div>
  );
}
