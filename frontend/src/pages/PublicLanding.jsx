import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import Header from "../components/Header";

import Footer from "../components/Footer";

import "../styles/theme.css";

import heroImg from "../assets/images/landing/hero.png";

import avatarImg from "../assets/images/landing/avatar.png";

import miniImg from "../assets/images/landing/mini.png";

/* =========================================================

   HERO PAGE

========================================================= */

/* ===========================
   Our Story Component
=========================== */

export function OurStory() {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen w-full bg-[#f6f6f8] text-slate-900">
      <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden">
        <Header />
        <main className="flex-1 w-full max-w-5xl mx-auto px-6 py-12">
          {/* HERO */}
          <section className="relative overflow-hidden rounded-xl bg-[#6567f1] mb-12 min-h-[520px] flex items-center justify-center p-8">
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="relative z-10 text-center">
              <h1 className="text-white text-4xl md:text-5xl font-extrabold leading-tight mb-4">
                {t("public_landing.our_story.hero_title")}
              </h1>

              <p className="text-white/80 text-lg md:text-xl font-medium max-w-2xl mx-auto mb-8">
                {t("public_landing.our_story.hero_subtitle_1")}{" "}
                <span className="font-bold">{t("public_landing.our_story.hero_subtitle_interns")}</span>{" "}
                {t("public_landing.our_story.hero_subtitle_2")}{" "}
                <span className="font-bold">{t("public_landing.our_story.hero_subtitle_project")}</span>. {t("public_landing.our_story.hero_subtitle_3")}
              </p>

              <div className="flex flex-wrap justify-center gap-4">
                <button
                  className="flex min-w-[160px] items-center justify-center rounded-lg h-12 px-6 bg-[#6567f1] text-white text-base font-bold hover:scale-105 transition-transform"
                  onClick={() => (window.location.href = "/auth")}
                >
                  {t("landing.explore_work")}
                </button>

                <button
                  className="flex min-w-[160px] items-center justify-center rounded-lg h-12 px-6 bg-white/10 backdrop-blur-md border border-white/20 text-white text-base font-bold hover:bg-white/20 transition-all"
                  onClick={() => (window.location.href = "/auth")}
                >
                  {t("landing.meet_team")}
                </button>
              </div>
            </div>
          </section>

          {/* CONTENT */}
          <div className="space-y-20">
            {/* TIMELINE */}
            <section>
              <div className="flex items-center gap-3 mb-10">
                <div className="text-[#6567f1]">
                  <svg
                    className="h-10 w-10"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M12 8v5l3 2"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M3 12a9 9 0 1 0 3-6.7"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M3 4v4h4"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <h2 className="text-slate-900 text-3xl font-extrabold tracking-tight">
                  {t("public_landing.our_story.timeline_title")}
                </h2>
              </div>

              <div className="space-y-0">
                <div className="grid grid-cols-[48px_1fr] gap-x-6">
                  <div className="flex flex-col items-center">
                    <div className="size-12 rounded-full bg-[#6567f1]/10 flex items-center justify-center text-[#6567f1]">
                      <svg
                        className="h-6 w-6"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                      >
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
                    </div>
                    <div className="w-0.5 bg-[#6567f1]/20 flex-grow my-2" />
                  </div>

                  <div className="pb-12">
                    <h3 className="text-slate-900 text-xl font-bold">
                      {t("public_landing.our_story.timeline_start_title")}
                    </h3>
                    <p className="text-[#6567f1] font-semibold text-sm mb-2 tracking-wide uppercase">
                      {t("public_landing.our_story.timeline_start_date")}
                    </p>
                    <p className="text-slate-600 leading-relaxed">
                      {t("public_landing.our_story.timeline_start_desc")}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-[48px_1fr] gap-x-6">
                  <div className="flex flex-col items-center">
                    <div className="size-12 rounded-full bg-[#6567f1]/10 flex items-center justify-center text-[#6567f1]">
                      <svg
                        className="h-6 w-6"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M14 4c4 1 6 5 6 8-3 0-7 2-8 6l-3-3c4-1 6-5 5-11Z"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M9 15l-5 5 1-6 4 1Z"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M11 7a2 2 0 1 0 0 4"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>
                    <div className="w-0.5 bg-[#6567f1]/20 flex-grow my-2" />
                  </div>

                  <div className="pb-12">
                    <h3 className="text-slate-900 text-xl font-bold">
                      {t("public_landing.our_story.timeline_mvp_title")}
                    </h3>
                    <p className="text-[#6567f1] font-semibold text-sm mb-2 tracking-wide uppercase">
                      {t("public_landing.our_story.timeline_mvp_date")}
                    </p>
                    <p className="text-slate-600 leading-relaxed">
                      {t("public_landing.our_story.timeline_mvp_desc")}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-[48px_1fr] gap-x-6">
                  <div className="flex flex-col items-center">
                    <div className="size-12 rounded-full bg-[#6567f1]/10 flex items-center justify-center text-[#6567f1]">
                      <svg
                        className="h-6 w-6"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M16 11a3 3 0 1 0-3-3 3 3 0 0 3 3Z"
                          stroke="currentColor"
                          strokeWidth="2"
                        />
                        <path
                          d="M8 11a3 3 0 1 0-3-3 3 3 0 0 3 3Z"
                          stroke="currentColor"
                          strokeWidth="2"
                        />
                        <path
                          d="M2 21a6 6 0 0 1 12 0"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                        <path
                          d="M10 21a6 6 0 0 1 12 0"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>
                    <div className="w-0.5 bg-[#6567f1]/20 flex-grow my-2" />
                  </div>

                  <div className="pb-12">
                    <h3 className="text-slate-900 text-xl font-bold">
                      {t("public_landing.our_story.timeline_community_title")}
                    </h3>
                    <p className="text-[#6567f1] font-semibold text-sm mb-2 tracking-wide uppercase">
                      {t("public_landing.our_story.timeline_community_date")}
                    </p>
                    <p className="text-slate-600 leading-relaxed">
                      {t("public_landing.our_story.timeline_community_desc")}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-[48px_1fr] gap-x-6">
                  <div className="flex flex-col items-center">
                    <div className="size-12 rounded-full bg-[#6567f1] flex items-center justify-center text-white ring-8 ring-[#6567f1]/10">
                      <svg
                        className="h-6 w-6"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M12 2l1.2 4.2L17 7.4l13.8 1.2L12 13l-1.2-4.4L7 7.4l3.8-1.2L12 2Z"
                          stroke="currentColor"
                          strokeWidth="2"
                        />
                        <path
                          d="M4 14l.8 2.8L8 18l-3.2 1.2L4 22l-.8-2.8L0 18l3.2-1.2L4 14Z"
                          stroke="currentColor"
                          strokeWidth="2"
                        />
                        <path
                          d="M20 14l.8 2.8L24 18l-3.2 1.2L20 22l-.8-2.8L16 18l3.2-1.2L20 14Z"
                          stroke="currentColor"
                          strokeWidth="2"
                        />
                      </svg>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-slate-900 text-xl font-bold">
                      {t("public_landing.our_story.timeline_future_title")}
                    </h3>
                    <p className="text-[#6567f1] font-semibold text-sm mb-2 tracking-wide uppercase">
                      {t("public_landing.our_story.timeline_future_date")}
                    </p>
                    <p className="text-slate-600 leading-relaxed">
                      {t("public_landing.our_story.timeline_future_desc")}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* TEAM MESSAGE */}
            <section className="rounded-2xl bg-white p-8 md:p-12 border border-slate-200 shadow-sm">
              <div className="flex flex-col md:flex-row gap-10 items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="text-[#6567f1]">
                      <svg
                        className="h-8 w-8"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M10 11H6V7h4v4Zm8 0h-4V7h4v4Z"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M6 11c0 5 2 7 6 7"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                        <path
                          d="M14 11c0 5 2 7 6 7"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>
                    <h2 className="text-slate-900 text-2xl font-bold">
                      {t("public_landing.our_story.team_message_title")}
                    </h2>
                  </div>

                  <div className="space-y-4 text-slate-700 italic leading-loose text-lg">
                    <p>
                      "{t("public_landing.our_story.team_message_1")}"
                    </p>
                    <p>
                      "{t("public_landing.our_story.team_message_2")}"
                    </p>
                  </div>
                </div>

                <div className="w-full md:w-1/3 aspect-square rounded-xl bg-[#6567f1]/5 flex items-center justify-center border-2 border-dashed border-[#6567f1]/20">
                  <div className="text-[#6567f1]/40">
                    <svg
                      className="h-20 w-20"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M12 3a9 9 0 1 0 0 18h2a3 3 0 0 0 0-6h-1.5a1.5 1.5 0 0 1 0-3H14a4 4 0 0 0 0-8h-2Z"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M7.5 10h.01"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                      <path
                        d="M9.5 7.5h.01"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                      <path
                        d="M12.5 7h.01"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                      <path
                        d="M14.5 9.5h.01"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </section>

            {/* FUTURE VISION */}
            <section className="text-center max-w-2xl mx-auto">
              <span className="inline-block px-4 py-1.5 rounded-full bg-[#6567f1]/10 text-[#6567f1] text-sm font-bold mb-4 uppercase tracking-widest">
                Looking Ahead
              </span>

              <h2 className="text-slate-900 text-3xl font-extrabold mb-6">
                Empowering next generation of creators.
              </h2>

              <p className="text-slate-600 mb-10 text-lg leading-relaxed">
                As interns, we're learning while building. Our vision: remove
                barriers between artists and their canvas — with better tools,
                smarter discovery, and a strong community for students and
                creators.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 rounded-xl bg-slate-100">
                  <div className="text-[#6567f1] mb-3 flex justify-center">
                    <svg
                      className="h-6 w-6"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 11.5 3.5 3.5 0 1 0 7 18Z"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M9 14l2 2 4-5"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                  <h4 className="font-bold mb-1">Seamless Sync</h4>
                  <p className="text-sm text-slate-500">
                    Physical art → digital assets smoothly.
                  </p>
                </div>

                <div className="p-6 rounded-xl bg-slate-100">
                  <div className="text-[#6567f1] mb-3 flex justify-center">
                    <svg
                      className="h-6 w-6"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M12 2 20 6v6c0 6-4 10-8 10S4 18 4 12V6l8-4Z"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinejoin="round"
                      />
                      <path
                        d="m9 12 2 2 4-5"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                  <h4 className="font-bold mb-1">True Ownership</h4>
                  <p className="text-sm text-slate-500">
                    Protecting artists' work and licensing.
                  </p>
                </div>

                <div className="p-6 rounded-xl bg-slate-100">
                  <div className="text-[#6567f1] mb-3 flex justify-center">
                    <svg
                      className="h-6 w-6"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M7 12a3 3 0 1 0-3-3 3 3 0 0 3 3Z"
                        stroke="currentColor"
                        strokeWidth="2"
                      />
                      <path
                        d="M17 12a3 3 0 1 0-3-3 3 3 0 0 3 3Z"
                        stroke="currentColor"
                        strokeWidth="2"
                      />
                      <path
                        d="M10 21a6 6 0 0 1 4 0"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      <path
                        d="M2 21a7 7 0 0 1 10-5"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      <path
                        d="M22 21a7 7 0 0 0-10-5"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                  <h4 className="font-bold mb-1">Open Collabs</h4>
                  <p className="text-sm text-slate-500">
                    Real-time sessions & collaborative drawing.
                  </p>
                </div>
              </div>
            </section>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}

/* ===========================
   Help Center Component
=========================== */

export function HelpCenter() {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [openFaq, setOpenFaq] = useState(0);

  const categories = useMemo(
    () => [
      {
        title: t("help.account"),
        desc: t("help.account_desc"),
        icon: <IconUser className="h-6 w-6" />,
      },
      {
        title: t("help.orders"),
        desc: t("help.orders_desc"),
        icon: <IconBag className="h-6 w-6" />,
      },
      {
        title: t("help.sketchbooks"),
        desc: t("help.sketchbooks_desc"),
        icon: <IconBook className="h-6 w-6" />,
      },
      {
        title: t("help.artists"),
        desc: t("help.artists_desc"),
        icon: <IconPalette className="h-6 w-6" />,
      },
    ],
    [t],
  );

  const faqs = useMemo(
    () => [
      {
        q: t("help.faq_q1"),
        a: t("help.faq_a1"),
      },
      {
        q: t("help.faq_q2"),
        a: t("help.faq_a2"),
      },
      {
        q: t("help.faq_q3"),
        a: t("help.faq_a3"),
      },
      {
        q: t("help.faq_q4"),
        a: t("help.faq_a4"),
      },
    ],
    [t],
  );

  const onSearch = (e) => {
    e.preventDefault();
    console.log("Search:", query);
  };

  return (
    <div className="min-h-screen w-full bg-[#f6f6f8] text-slate-900">
      <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden">
        <Header />
        <main className="flex-1 w-full max-w-5xl mx-auto px-6 py-12">
          {/* Hero / Search */}
          <section className="w-full bg-gradient-to-b from-[#6567f1]/10 to-transparent py-16 px-6 rounded-xl mb-12">
            <div className="max-w-2xl mx-auto text-center space-y-6">
              <div className="space-y-2">
                <h1 className="text-slate-900 text-4xl md:text-5xl font-extrabold leading-tight">
                  {t("help.title")}
                </h1>
                <p className="text-slate-600 text-lg font-medium">
                  {t("help.subtitle")}
                </p>
              </div>

              <form onSubmit={onSearch} className="max-w-2xl mx-auto">
                <label className="flex flex-col w-full h-14">
                  <div className="flex w-full flex-1 items-stretch rounded-xl h-full shadow-sm overflow-hidden border border-slate-200 bg-white">
                    <div className="text-slate-400 flex bg-white items-center justify-center pl-4">
                      <IconSearch className="h-5 w-5" />
                    </div>

                    <input
                      className="flex w-full min-w-0 flex-1 resize-none border-none bg-white text-slate-900 focus:outline-0 focus:ring-0 h-full placeholder:text-slate-400 px-4 text-base font-normal"
                      placeholder={t("help.search_placeholder")}
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />

                    <div className="bg-white pr-2 flex items-center">
                      <button
                        type="submit"
                        className="bg-[#6567f1] text-white px-6 py-2 rounded-lg font-bold text-sm hover:bg-[#6567f1]/90 transition-opacity"
                      >
                        {t("common.search")}
                      </button>
                    </div>
                  </div>
                </label>
              </form>

              <div className="flex flex-wrap justify-center gap-2 text-sm text-slate-500">
                <span>{t("common.popular")}</span>
                <button
                  className="text-[#6567f1] hover:underline"
                  onClick={() => (window.location.href = "/auth")}
                >
                  {t("help.track_order")}
                </button>
                ,
                <button
                  className="text-[#6567f1] hover:underline"
                  onClick={() => (window.location.href = "/auth")}
                >
                  {t("help.subscription")}
                </button>
                ,
                <button
                  className="text-[#6567f1] hover:underline"
                  onClick={() => (window.location.href = "/auth")}
                >
                  {t("help.artist_payouts")}
                </button>
              </div>
            </div>
          </section>

          {/* Category Grid */}
          <h2 className="text-slate-900 text-2xl font-bold leading-tight mb-8">
            {t("help.browse_category")}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-16">
            {categories.map((c) => (
              <button
                key={c.title}
                type="button"
                onClick={() => (window.location.href = "/auth")}
                className="text-left flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6 hover:shadow-md transition-shadow cursor-pointer group"
              >
                <div className="w-12 h-12 flex items-center justify-center bg-[#6567f1]/10 text-[#6567f1] rounded-lg group-hover:bg-[#6567f1] group-hover:text-white transition-colors">
                  {c.icon}
                </div>

                <div className="flex flex-col gap-1">
                  <h3 className="text-slate-900 text-lg font-bold">
                    {c.title}
                  </h3>
                  <p className="text-slate-500 text-sm">{c.desc}</p>
                </div>
              </button>
            ))}
          </div>

          {/* FAQ Accordion */}
          <div className="mb-16">
            <h2 className="text-slate-900 text-2xl font-bold mb-8">
              {t("help.faq_title")}
            </h2>

            <div className="space-y-4">
              {faqs.map((f, i) => {
                const active = openFaq === i;
                return (
                  <div
                    key={f.q}
                    className="border border-slate-200 rounded-xl overflow-hidden bg-white"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(active ? -1 : i)}
                      className="w-full flex items-center justify-between p-5 text-left hover:bg-slate-50 transition-colors"
                    >
                      <span className="font-semibold">{f.q}</span>
                      <IconChevron
                        className={`h-5 w-5 text-slate-500 transition-transform ${active ? "rotate-180" : ""
                          }`}
                      />
                    </button>

                    {active && (
                      <div className="px-5 pb-5 text-slate-600 text-sm">
                        {f.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Contact Support */}
          <section className="bg-[#6567f1]/5 rounded-2xl p-8 md:p-12 text-center">
            <div className="max-w-xl mx-auto space-y-6">
              <div className="w-16 h-16 bg-[#6567f1] text-white rounded-full flex items-center justify-center mx-auto shadow-lg shadow-[#6567f1]/20">
                <IconHeadset className="h-8 w-8" />
              </div>

              <div className="space-y-2">
                <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
                  {t("help.still_need_help")}
                </h2>
                <p className="text-slate-600">
                  {t("help.support_availability")}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                <a
                  href="mailto:sketchify.plateforme@gmail.com"
                  className="bg-[#6567f1] text-white px-8 py-3 rounded-xl font-bold shadow-md hover:bg-[#6567f1]/90 transition-all flex items-center justify-center gap-2"
                >
                  <IconMail className="h-5 w-5" />
                  {t("help.contact_support")}
                </a>
              </div>
            </div>
          </section>
        </main>
        <Footer />
      </div>
    </div>
  );
}

/* ===========================
   Icons for Help Center
=========================== */

function IconSearch({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M16.5 16.5 21 21"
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
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="m6 9 6 6 6-6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconUser({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Z"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M20 21a8 8 0 1 0-16 0"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconBag({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M6 8h12l-1 13H7L6 8Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M9 8a3 3 0 1 1 6 0"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconBook({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M6 4h12v16H6a2 2 0 0 0-2 2V6a2 2 0 0 1 2-2Z"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M8 8h7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M8 12h7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconPalette({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 3a9 9 0 1 0 0 18h2a3 3 0 0 0 0-6h-1.5a1.5 1.5 0 0 1 0-3H14a4 4 0 0 0 0-8h-2Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M7.5 10h.01"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M9.5 7.5h.01"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M12.5 7h.01"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M14.5 9.5h.01"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconHeadset({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 12a8 8 0 0 1 16 0v6a2 2 0 0 1-2 2h-1"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M4 12v6a2 2 0 0 0 2 2h1"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M7 12v5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M17 12v5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* ===========================
   Shipping & Delivery Policy Component
=========================== */

export function ShippingDeliveryPolicy() {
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
                <svg
                  className="h-7 w-7"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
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
                <p className="text-slate-600 text-sm leading-relaxed">
                  High-quality PDF, JPG, and PNG files. No physical items will
                  be shipped.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-4 rounded-xl border border-[#6567f1]/10 bg-white p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-[#6567f1]/10 text-[#6567f1] flex items-center justify-center">
                <svg
                  className="h-7 w-7"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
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
                <p className="text-slate-600 text-sm leading-relaxed">
                  Download links are sent automatically to your email
                  immediately after purchase.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-4 rounded-xl border border-[#6567f1]/10 bg-white p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-[#6567f1]/10 text-[#6567f1] flex items-center justify-center">
                <svg
                  className="h-7 w-7"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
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
                <p className="text-slate-600 text-sm leading-relaxed">
                  Personal and commercial license PDFs included with every
                  download.
                </p>
              </div>
            </div>
          </section>

          {/* Policy content */}
          <div className="space-y-12">
            {/* Section 1 */}
            <section className="grid md:grid-cols-[240px_1fr] gap-8 border-t border-[#6567f1]/10 pt-12">
              <div className="flex items-center md:items-start gap-3">
                <svg
                  className="h-5 w-5 text-[#6567f1]"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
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
                  Upon successful payment, you will receive an automated email
                  from{" "}
                  <span className="font-semibold text-[#6567f1]">
                    Sketchify
                  </span>{" "}
                  containing a unique download link. This link grants you access
                  to your purchased digital assets and their respective license
                  certificates.
                </p>

                <div className="bg-[#6567f1]/5 rounded-lg p-4 border-l-4 border-[#6567f1]">
                  <div className="flex gap-3">
                    <svg
                      className="h-5 w-5 text-[#6567f1]"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <p className="text-sm text-slate-700">
                      <span className="font-bold">Pro Tip:</span> If you
                      don&apos;t see email within 15 minutes, please check your{" "}
                      <span className="font-bold">Spam or Promotions</span>{" "}
                      folder.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 2 */}
            <section className="grid md:grid-cols-[240px_1fr] gap-8 border-t border-[#6567f1]/10 pt-12">
              <div className="flex items-center md:items-start gap-3">
                <svg
                  className="h-5 w-5 text-[#6567f1]"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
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
                  To ensure security of our digital products, download links are
                  valid for a{" "}
                  <span className="font-bold text-slate-900">
                    limited time of 48 hours
                  </span>{" "}
                  from time of purchase.
                </p>
                <p className="text-slate-600 leading-relaxed">
                  We recommend downloading and saving your files to a secure
                  location or cloud storage immediately after receiving link.
                </p>
              </div>
            </section>

            {/* Section 3 */}
            <section className="grid md:grid-cols-[240px_1fr] gap-8 border-t border-[#6567f1]/10 pt-12">
              <div className="flex items-center md:items-start gap-3">
                <svg
                  className="h-5 w-5 text-[#6567f1]"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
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
                    <svg
                      className="h-4 w-4 text-green-500"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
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
                  <p className="text-xs text-slate-500">
                    Non-commercial projects, personal portfolios, and social
                    media posts with no direct profit.
                  </p>
                </div>

                <div className="p-4 rounded-lg bg-slate-100 border border-slate-200">
                  <h4 className="font-bold mb-2 flex items-center gap-2">
                    <svg
                      className="h-4 w-4 text-green-500"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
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
                  <p className="text-xs text-slate-500">
                    Client work, marketing materials, and products for sale.
                    Terms vary by specific product license.
                  </p>
                </div>
              </div>

              <div className="flex gap-3 text-red-500 bg-red-50 p-4 rounded-lg border border-red-200">
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <p className="text-sm">
                  <span className="font-bold uppercase">Important:</span> Misuse
                  of licenses, sharing links publicly, or unauthorized
                  redistribution will result in immediate account suspension and
                  potential legal action.
                </p>
              </div>
            </section>

            {/* Section 4 */}
            <section className="grid md:grid-cols-[240px_1fr] gap-8 border-t border-[#6567f1]/10 pt-12">
              <div className="flex items-center md:items-start gap-3">
                <svg
                  className="h-5 w-5 text-[#6567f1]"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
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
                  <span className="font-bold">all sales are final.</span> Once a
                  file has been downloaded or a link has been generated, we
                  cannot offer refunds or exchanges.
                </p>

                <h4 className="font-bold text-slate-900">Refund Exceptions:</h4>

                <ul className="space-y-2 list-none">
                  <li className="flex items-center gap-3 text-sm text-slate-600">
                    <svg
                      className="h-5 w-5 text-[#6567f1]"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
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
                    <svg
                      className="h-5 w-5 text-[#6567f1]"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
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
                    <svg
                      className="h-5 w-5 text-[#6567f1]"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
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
              <h2 className="text-2xl font-extrabold mb-4">
                Need help with your delivery?
              </h2>
              <p className="text-slate-600 max-w-xl mx-auto mb-8">
                Our support team is available to assist you with download
                issues, license questions, or technical difficulties.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <a
                  className="bg-[#6567f1] hover:bg-[#6567f1]/90 text-white px-8 py-3 rounded-full font-bold transition-all flex items-center gap-2"
                  href="mailto:sketchify.plateforme@gmail.com"
                >
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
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

              <p className="text-xs text-slate-500 mt-6">
                Typical response time: 24-48 hours
              </p>
            </section>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}

/* ===========================
   Careers Component
=========================== */

export function Careers() {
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
                Join Our Team
              </h1>
              <p className="text-white/80 text-lg font-medium">
                Help us build the future of digital art platforms
              </p>
            </div>
          </section>

          {/* Why Join Us */}
          <section className="mb-16">
            <h2 className="text-slate-900 text-3xl font-extrabold mb-8">
              Why Join Sketchify?
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="w-12 h-12 bg-[#6567f1]/10 rounded-lg flex items-center justify-center mb-4">
                  <svg
                    className="h-6 w-6 text-[#6567f1]"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M12 2l3.09 6.26L22 9.27l-5 4.87 2.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-2">Innovation</h3>
                <p className="text-slate-600">
                  Work on cutting-edge technology that's revolutionizing how
                  artists share their work.
                </p>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="w-12 h-12 bg-[#6567f1]/10 rounded-lg flex items-center justify-center mb-4">
                  <svg
                    className="h-6 w-6 text-[#6567f1]"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M17 21v-2a4 4 0 0 0-4H5a4 4 0 0 0-4v2"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M21 11V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M7 11h10"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-2">Growth</h3>
                <p className="text-slate-600">
                  Learn from experienced mentors and grow your skills in a
                  supportive environment.
                </p>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="w-12 h-12 bg-[#6567f1]/10 rounded-lg flex items-center justify-center mb-4">
                  <svg
                    className="h-6 w-6 text-[#6567f1]"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.41 9-12V7l-10-5z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M2 17h20"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-2">Impact</h3>
                <p className="text-slate-600">
                  Make a real difference in the lives of artists and creative
                  professionals worldwide.
                </p>
              </div>
            </div>
          </section>

          {/* Open Positions */}
          <section className="mb-16">
            <h2 className="text-slate-900 text-3xl font-extrabold mb-8">
              Open Positions
            </h2>
            <div className="space-y-4">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">
                      Frontend Developer
                    </h3>
                    <p className="text-slate-600">
                      Full-time • Remote • Tangier, Morocco
                    </p>
                  </div>
                  <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                    Open
                  </span>
                </div>
                <p className="text-slate-600 mb-4">
                  We're looking for an experienced Frontend Developer to help
                  build beautiful, intuitive interfaces for our art platform.
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-sm">
                    React
                  </span>
                  <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-sm">
                    TypeScript
                  </span>
                  <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-sm">
                    Tailwind CSS
                  </span>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">
                      Backend Developer
                    </h3>
                    <p className="text-slate-600">
                      Full-time • Remote • Tangier, Morocco
                    </p>
                  </div>
                  <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                    Open
                  </span>
                </div>
                <p className="text-slate-600 mb-4">
                  Join our backend team to build scalable APIs and
                  infrastructure that power millions of art interactions.
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-sm">
                    Node.js
                  </span>
                  <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-sm">
                    PostgreSQL
                  </span>
                  <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-sm">
                    AWS
                  </span>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">
                      UI/UX Designer
                    </h3>
                    <p className="text-slate-600">
                      Full-time • Remote • Tangier, Morocco
                    </p>
                  </div>
                  <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                    Open
                  </span>
                </div>
                <p className="text-slate-600 mb-4">
                  Help us create intuitive, beautiful experiences that make
                  digital art accessible to everyone.
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-sm">
                    Figma
                  </span>
                  <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-sm">
                    Adobe Creative Suite
                  </span>
                  <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-sm">
                    Prototyping
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Culture */}
          <section className="mb-16">
            <h2 className="text-slate-900 text-3xl font-extrabold mb-8">
              Our Culture
            </h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-xl font-bold mb-4 text-[#6567f1]">
                  What We Value
                </h3>
                <ul className="space-y-3 text-slate-600">
                  <li className="flex items-start gap-3">
                    <svg
                      className="h-5 w-5 text-[#6567f1] mt-0.5"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M5 13l4 4L19 7"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span>Innovation and creativity in everything we do</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <svg
                      className="h-5 w-5 text-[#6567f1] mt-0.5"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M5 13l4 4L19 7"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span>Collaboration and open communication</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <svg
                      className="h-5 w-5 text-[#6567f1] mt-0.5"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M5 13l4 4L19 7"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span>Continuous learning and growth</span>
                  </li>
                </ul>
              </div>

              <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-xl font-bold mb-4 text-[#6567f1]">
                  Benefits
                </h3>
                <ul className="space-y-3 text-slate-600">
                  <li className="flex items-start gap-3">
                    <svg
                      className="h-5 w-5 text-[#6567f1] mt-0.5"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M5 13l4 4L19 7"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span>Competitive salary and equity</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <svg
                      className="h-5 w-5 text-[#6567f1] mt-0.5"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M5 13l4 4L19 7"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span>Flexible work arrangements</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <svg
                      className="h-5 w-5 text-[#6567f1] mt-0.5"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M5 13l4 4L19 7"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span>Professional development budget</span>
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* CTA */}
          <section className="bg-[#6567f1]/5 rounded-2xl p-8 md:p-12 text-center">
            <h2 className="text-2xl md:text-3xl font-extrabold mb-4">
              Ready to Join Us?
            </h2>
            <p className="text-slate-600 mb-8 max-w-2xl mx-auto">
              We're always looking for talented people who share our passion for
              art and technology. Send us your resume and portfolio even if you
              don't see a perfect match.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="mailto:sketchify.plateforme@gmail.com?subject=Career%20Application"
                className="bg-[#6567f1] hover:bg-[#6567f1]/90 text-white px-8 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
              >
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="m22 6-10-10 10"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Apply Now
              </a>
              <button className="bg-white text-slate-900 border border-slate-200 px-8 py-3 rounded-xl font-bold hover:bg-slate-50 transition-all">
                Learn More
              </button>
            </div>
          </section>
        </main>
        <Footer />
      </div>
    </div>
  );
}

/* ===========================
   Sustainability Component
=========================== */

export function Sustainability() {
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
                Sustainability at Sketchify
              </h1>
              <p className="text-white/80 text-lg font-medium">
                Building a sustainable future for digital art and creativity
              </p>
            </div>
          </section>

          {/* Mission */}
          <section className="mb-16">
            <h2 className="text-slate-900 text-3xl font-extrabold mb-8">
              Our Environmental Commitment
            </h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
                <div className="w-12 h-12 bg-[#6567f1]/10 rounded-lg flex items-center justify-center mb-4">
                  <svg
                    className="h-6 w-6 text-[#6567f1]"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.41 9-12V7l-10-5z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M2 17h20"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-4 text-[#6567f1]">
                  Digital First
                </h3>
                <p className="text-slate-600 mb-4">
                  By keeping our platform digital-first, we eliminate the need
                  for physical materials, reducing waste and carbon footprint
                  associated with traditional art distribution.
                </p>
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-[#6567f1] rounded-full"></div>
                    <span className="text-sm font-medium">
                      100% Digital Platform
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-[#6567f1] rounded-full"></div>
                    <span className="text-sm font-medium">
                      Zero Paper Waste
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-[#6567f1] rounded-full"></div>
                    <span className="text-sm font-medium">
                      Reduced Carbon Emissions
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
                <div className="w-12 h-12 bg-[#6567f1]/10 rounded-lg flex items-center justify-center mb-4">
                  <svg
                    className="h-6 w-6 text-[#6567f1]"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <path
                      d="M9 12a3 3 0 116 0 3 3 0 016 0z"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <path
                      d="M12 9v4"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M12 17v.01"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-4 text-[#6567f1]">
                  Energy Efficient
                </h3>
                <p className="text-slate-600 mb-4">
                  Our cloud infrastructure runs on renewable energy sources, and
                  we optimize our code for minimal energy consumption.
                </p>
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-[#6567f1] rounded-full"></div>
                    <span className="text-sm font-medium">
                      Renewable Energy Hosting
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-[#6567f1] rounded-full"></div>
                    <span className="text-sm font-medium">Optimized Code</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-[#6567f1] rounded-full"></div>
                    <span className="text-sm font-medium">
                      Carbon Neutral Operations
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Impact Metrics */}
          <section className="mb-16">
            <h2 className="text-slate-900 text-3xl font-extrabold mb-8">
              Our Impact
            </h2>
            <div className="grid md:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm text-center">
                <div className="text-3xl font-bold text-[#6567f1] mb-2">0</div>
                <p className="text-sm text-slate-600">Tons of Paper Waste</p>
              </div>
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm text-center">
                <div className="text-3xl font-bold text-[#6567f1] mb-2">
                  100%
                </div>
                <p className="text-sm text-slate-600">Digital Distribution</p>
              </div>
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm text-center">
                <div className="text-3xl font-bold text-[#6567f1] mb-2">
                  85%
                </div>
                <p className="text-sm text-slate-600">Energy from Renewables</p>
              </div>
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm text-center">
                <div className="text-3xl font-bold text-[#6567f1] mb-2">
                  24/7
                </div>
                <p className="text-sm text-slate-600">
                  Carbon Offset Monitoring
                </p>
              </div>
            </div>
          </section>

          {/* Initiatives */}
          <section className="mb-16">
            <h2 className="text-slate-900 text-3xl font-extrabold mb-8">
              Our Initiatives
            </h2>
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-[#6567f1]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg
                      className="h-6 w-6 text-[#6567f1]"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.41 9-12V7l-10-5z"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M2 17h20"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-2 text-slate-900">
                      Green Hosting Partnership
                    </h3>
                    <p className="text-slate-600">
                      We partner with cloud providers that run on 100% renewable
                      energy and are committed to carbon neutrality.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-[#6567f1]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg
                      className="h-6 w-6 text-[#6567f1]"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M17 21v-2a4 4 0 0 0-4H5a4 4 0 0 0-4v2"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M21 11V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M7 11h10"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-2 text-slate-900">
                      Artist Education Program
                    </h3>
                    <p className="text-slate-600">
                      We educate artists on sustainable digital practices and
                      provide tools for eco-friendly digital art creation.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-[#6567f1]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg
                      className="h-6 w-6 text-[#6567f1]"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M13 2L3 14h9v9l9-11z"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M13 2v7l8 4"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-2 text-slate-900">
                      Carbon Offset Program
                    </h3>
                    <p className="text-slate-600">
                      We offset our carbon footprint through investments in
                      reforestation and renewable energy projects.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-[#6567f1]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg
                      className="h-6 w-6 text-[#6567f1]"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M12 2l3.09 6.26L22 9.27l-5 4.87 2.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-2 text-slate-900">
                      Community Impact
                    </h3>
                    <p className="text-slate-600">
                      We support environmental art projects and donate 1% of
                      profits to environmental causes.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Goals */}
          <section className="mb-16">
            <h2 className="text-slate-900 text-3xl font-extrabold mb-8">
              Our Sustainability Goals
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="text-2xl font-bold mb-2 text-[#6567f1]">
                  2025
                </div>
                <h3 className="text-lg font-bold mb-3 text-slate-900">
                  Carbon Neutral
                </h3>
                <p className="text-sm text-slate-600">
                  Achieve complete carbon neutrality across all operations and
                  hosting.
                </p>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="text-2xl font-bold mb-2 text-[#6567f1]">
                  2026
                </div>
                <h3 className="text-lg font-bold mb-3 text-slate-900">
                  Zero Waste
                </h3>
                <p className="text-sm text-slate-600">
                  Eliminate all physical waste from our operations and supply
                  chain.
                </p>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="text-2xl font-bold mb-2 text-[#6567f1]">
                  2027
                </div>
                <h3 className="text-lg font-bold mb-3 text-slate-900">
                  100% Renewable
                </h3>
                <p className="text-sm text-slate-600">
                  Power all operations entirely with renewable energy sources.
                </p>
              </div>
            </div>
          </section>

          {/* CTA */}
          <section className="bg-[#6567f1] rounded-2xl p-8 md:p-12 text-center text-white">
            <h2 className="text-2xl md:text-3xl font-extrabold mb-4">
              Join Our Sustainability Journey
            </h2>
            <p className="text-white/90 mb-8 max-w-2xl mx-auto">
              We're committed to building a sustainable future for digital art.
              Learn more about our initiatives or join us in making a positive
              impact.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="mailto:sketchify.plateforme@gmail.com?subject=Sustainability%20Inquiry"
                className="bg-white text-[#6567f1] hover:bg-slate-50 px-8 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
              >
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="m22 6-10-10 10"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Contact Sustainability Team
              </a>
              <button className="bg-white/20 backdrop-blur-sm text-white border border-white/30 px-8 py-3 rounded-xl font-bold hover:bg-white/30 transition-all">
                Download Sustainability Report
              </button>
            </div>
          </section>
        </main>
        <Footer />
      </div>
    </div>
  );
}

/* ===========================
   Press & Media Component
=========================== */

export function PressMedia() {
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
            <h2 className="text-slate-900 text-3xl font-extrabold mb-8">
              Latest News
            </h2>
            <div className="space-y-6">
              <article className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="text-sm text-slate-500">
                      March 15, 2026
                    </span>
                    <h3 className="text-xl font-bold text-slate-900">
                      Sketchify Launches Revolutionary Digital Art Platform
                    </h3>
                  </div>
                  <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                    New Feature
                  </span>
                </div>
                <p className="text-slate-600 leading-relaxed">
                  Sketchify announces the launch of its innovative digital art
                  platform, connecting artists worldwide with seamless
                  sketchbook sharing and collaboration tools. The platform aims
                  to revolutionize how digital artists showcase and monetize
                  their work.
                </p>
                <a
                  href="#"
                  className="text-[#6567f1] hover:text-[#6567f1]/80 font-medium text-sm"
                >
                  Read Full Story →
                </a>
              </article>

              <article className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="text-sm text-slate-500">
                      March 10, 2026
                    </span>
                    <h3 className="text-xl font-bold text-slate-900">
                      Sketchify Secures $2M in Series A Funding
                    </h3>
                  </div>
                  <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                    Funding
                  </span>
                </div>
                <p className="text-slate-600 leading-relaxed">
                  Leading digital art platform Sketchify has successfully
                  secured $2 million in Series A funding to accelerate growth
                  and expand its innovative features for artists and creators
                  worldwide.
                </p>
                <a
                  href="#"
                  className="text-[#6567f1] hover:text-[#6567f1]/80 font-medium text-sm"
                >
                  Read Full Story →
                </a>
              </article>

              <article className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="text-sm text-slate-500">
                      February 28, 2026
                    </span>
                    <h3 className="text-xl font-bold text-slate-900">
                      Sketchify Partners with Major Art Institutions
                    </h3>
                  </div>
                  <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm font-medium">
                    Partnership
                  </span>
                </div>
                <p className="text-slate-600 leading-relaxed">
                  Sketchify announces strategic partnerships with leading art
                  institutions and universities to provide students and
                  educators with access to premium digital art resources and
                  collaborative tools.
                </p>
                <a
                  href="#"
                  className="text-[#6567f1] hover:text-[#6567f1]/80 font-medium text-sm"
                >
                  Read Full Story →
                </a>
              </article>
            </div>
          </section>

          {/* Media Resources */}
          <section className="mb-16">
            <h2 className="text-slate-900 text-3xl font-extrabold mb-8">
              Media Resources
            </h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-xl font-bold mb-4 text-[#6567f1]">
                  Brand Assets
                </h3>
                <p className="text-slate-600 mb-6">
                  Download our official logos, brand guidelines, and visual
                  assets.
                </p>
                <div className="space-y-3">
                  <a
                    href="#"
                    className="flex items-center gap-3 text-[#6567f1] hover:text-[#6567f1]/80 p-3 rounded-lg border border border-[#6567f1] hover:bg-[#6567f1]/10 transition-all"
                  >
                    <svg
                      className="h-5 w-5"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="m22 6-10-10 10"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    Logo Pack
                  </a>
                  <a
                    href="#"
                    className="flex items-center gap-3 text-[#6567f1] hover:text-[#6567f1]/80 p-3 rounded-lg border border border-[#6567f1] hover:bg-[#6567f1]/10 transition-all"
                  >
                    <svg
                      className="h-5 w-5"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="m22 6-10-10 10"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    Brand Guidelines
                  </a>
                  <a
                    href="#"
                    className="flex items-center gap-3 text-[#6567f1] hover:text-[#6567f1]/80 p-3 rounded-lg border border border-[#6567f1] hover:bg-[#6567f1]/10 transition-all"
                  >
                    <svg
                      className="h-5 w-5"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="m22 6-10-10 10"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    Press Photos
                  </a>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-xl font-bold mb-4 text-[#6567f1]">
                  Media Kit
                </h3>
                <p className="text-slate-600 mb-6">
                  Complete media kit including press releases, high-resolution
                  images, and company information for journalists and content
                  creators.
                </p>
                <a
                  href="#"
                  className="flex items-center gap-3 text-[#6567f1] hover:text-[#6567f1]/80 p-3 rounded-lg border border border-[#6567f1] hover:bg-[#6567f1]/10 transition-all"
                >
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="m22 6-10-10 10"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  Download Media Kit
                </a>
              </div>
            </div>
          </section>

          {/* Contact */}
          <section className="bg-[#6567f1]/5 rounded-2xl p-8 md:p-12 text-center">
            <h2 className="text-2xl md:text-3xl font-extrabold mb-4 text-white">
              Media Inquiries
            </h2>
            <p className="text-white/90 mb-8 max-w-2xl mx-auto">
              For press inquiries, interview requests, or media partnerships,
              please contact our media relations team.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="mailto:sketchify.plateforme@gmail.com?subject=Press%20Inquiry"
                className="bg-white text-[#6567f1] hover:bg-slate-50 px-8 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
              >
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="m22 6-10-10 10"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Contact Media Team
              </a>
              <div className="text-white/80 text-sm">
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

/* ===========================
   Affiliate Program Component
=========================== */

export function AffiliateProgram() {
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
                Affiliate Program
              </h1>
              <p className="text-white/80 text-lg font-medium">
                Earn rewards while promoting the future of digital art
              </p>
            </div>
          </section>

          {/* Program Overview */}
          <section className="mb-16">
            <h2 className="text-slate-900 text-3xl font-extrabold mb-8">
              Why Join Our Affiliate Program?
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="w-12 h-12 bg-[#6567f1]/10 rounded-lg flex items-center justify-center mb-4">
                  <svg
                    className="h-6 w-6 text-[#6567f1]"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.41 9-12V7l-10-5z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M2 17h20"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-4 text-[#6567f1]">
                  Competitive Commissions
                </h3>
                <p className="text-slate-600">
                  Earn up to 20% commission on every referral and subscription.
                  No limits on your earning potential.
                </p>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="w-12 h-12 bg-[#6567f1]/10 rounded-lg flex items-center justify-center mb-4">
                  <svg
                    className="h-6 w-6 text-[#6567f1]"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <path
                      d="M9 12a3 3 0 116 0 3 3 0 016 0z"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <path
                      d="M12 9v4"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M12 17v.01"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-4 text-[#6567f1]">
                  Marketing Support
                </h3>
                <p className="text-slate-600">
                  Access to exclusive marketing materials, banners, and
                  promotional content to boost your conversions.
                </p>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="w-12 h-12 bg-[#6567f1]/10 rounded-lg flex items-center justify-center mb-4">
                  <svg
                    className="h-6 w-6 text-[#6567f1]"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M13 2L3 14h9v9l9-11z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M13 2v7l8 4"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-4 text-[#6567f1]">
                  Real-Time Analytics
                </h3>
                <p className="text-slate-600">
                  Track your performance with comprehensive analytics dashboard
                  and detailed reporting.
                </p>
              </div>
            </div>
          </section>

          {/* How It Works */}
          <section className="mb-16">
            <h2 className="text-slate-900 text-3xl font-extrabold mb-8">
              How It Works
            </h2>
            <div className="grid md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-[#6567f1]/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-2xl font-bold text-[#6567f1]">1</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">Sign Up</h3>
                <p className="text-sm text-slate-600">
                  Create your free affiliate account in minutes
                </p>
              </div>

              <div className="text-center">
                <div className="w-12 h-12 bg-[#6567f1]/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-2xl font-bold text-[#6567f1]">2</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">
                  Share & Promote
                </h3>
                <p className="text-sm text-slate-600">
                  Share your unique referral link and promote Sketchify to your
                  audience
                </p>
              </div>

              <div className="text-center">
                <div className="w-12 h-12 bg-[#6567f1]/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-2xl font-bold text-[#6567f1]">3</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">
                  Earn Commissions
                </h3>
                <p className="text-sm text-slate-600">
                  Receive commissions when your referrals sign up or make
                  purchases
                </p>
              </div>

              <div className="text-center">
                <div className="w-12 h-12 bg-[#6567f1]/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-2xl font-bold text-[#6567f1]">4</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">
                  Track & Optimize
                </h3>
                <p className="text-sm text-slate-600">
                  Monitor your performance and optimize your strategy
                </p>
              </div>
            </div>
          </section>

          {/* Commission Structure */}
          <section className="mb-16">
            <h2 className="text-slate-900 text-3xl font-extrabold mb-8">
              Commission Structure
            </h2>
            <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
              <div className="space-y-6">
                <div className="flex flex-col md:flex-row justify-between items-center p-6 rounded-lg bg-gradient-to-r from-[#6567f1]/5 to-[#6567f1]/10 border border-[#6567f1]/20">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-[#6567f1] rounded-full flex items-center justify-center">
                      <svg
                        className="h-8 w-8 text-white"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.41 9-12V7l-10-5z"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M2 17h20"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                    <div>
                      <h4 className="text-xl font-bold text-slate-900">
                        New Customer
                      </h4>
                      <p className="text-sm text-slate-600">
                        First-time Sketchify customers
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-3xl font-bold text-[#6567f1]">
                      20%
                    </span>
                    <span className="text-sm text-slate-600 ml-2">
                      commission
                    </span>
                  </div>
                </div>

                <div className="flex flex-col md:flex-row justify-between items-center p-6 rounded-lg bg-gradient-to-r from-[#6567f1]/5 to-[#6567f1]/10 border border-[#6567f1]/20">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-[#6567f1] rounded-full flex items-center justify-center">
                      <svg
                        className="h-8 w-8 text-white"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                          stroke="currentColor"
                          strokeWidth="2"
                        />
                        <path
                          d="M9 12a3 3 0 116 0 3 3 0 016 0z"
                          stroke="currentColor"
                          strokeWidth="2"
                        />
                        <path
                          d="M12 9v4"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M12 17v.01"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                    <div>
                      <h4 className="text-xl font-bold text-slate-900">
                        Subscription
                      </h4>
                      <p className="text-sm text-slate-600">
                        Monthly and annual subscriptions
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-3xl font-bold text-[#6567f1]">
                      15%
                    </span>
                    <span className="text-sm text-slate-600 ml-2">
                      recurring commission
                    </span>
                  </div>
                </div>

                <div className="flex flex-col md:flex-row justify-between items-center p-6 rounded-lg bg-gradient-to-r from-[#6567f1]/5 to-[#6567f1]/10 border border-[#6567f1]/20">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-[#6567f1] rounded-full flex items-center justify-center">
                      <svg
                        className="h-8 w-8 text-white"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M13 2L3 14h9v9l9-11z"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M13 2v7l8 4"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                    <div>
                      <h4 className="text-xl font-bold text-slate-900">
                        Premium Features
                      </h4>
                      <p className="text-sm text-slate-600">
                        Premium tools and services
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-3xl font-bold text-[#6567f1]">
                      10%
                    </span>
                    <span className="text-sm text-slate-600 ml-2">
                      commission
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* CTA */}
          <section className="bg-[#6567f1] rounded-2xl p-8 md:p-12 text-center text-white">
            <h2 className="text-2xl md:text-3xl font-extrabold mb-4">
              Start Earning Today
            </h2>
            <p className="text-white/90 mb-8 max-w-2xl mx-auto">
              Join thousands of affiliates earning passive income by promoting
              Sketchify's innovative digital art platform.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="bg-white text-[#6567f1] hover:bg-slate-50 px-8 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2">
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M13 2L3 14h9v9l9-11z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M13 2v7l8 4"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Sign Up Free
              </button>
              <a
                href="mailto:sketchify.plateforme@gmail.com?subject=Affiliate%20Program"
                className="bg-white/20 backdrop-blur-sm text-white border border-white/30 px-8 py-3 rounded-xl font-bold hover:bg-white/30 transition-all flex items-center justify-center gap-2"
              >
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="m22 6-10-10 10"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Contact Affiliate Team
              </a>
            </div>
          </section>
        </main>
        <Footer />
      </div>
    </div>
  );
}

/* ===========================
   Privacy Policy Component
=========================== */

export function PrivacyPolicy() {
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
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">
                  Introduction
                </h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  At Sketchify, we are committed to protecting your privacy and
                  ensuring the security of your personal information. This
                  Privacy Policy explains how we collect, use, and protect your
                  information when you use our digital art platform.
                </p>
                <p className="text-slate-600 leading-relaxed">
                  This policy applies to all users of Sketchify, including
                  visitors, registered users, and customers. By using Sketchify,
                  you agree to the collection and use of information as
                  described in this policy.
                </p>
              </div>
            </section>

            <section className="mb-16">
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-lg">
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">
                  Information We Collect
                </h2>
                <div className="space-y-8">
                  <div className="bg-gradient-to-r from-[#6567f1]/5 to-[#6567f1]/10 rounded-xl p-6 border border-[#6567f1]/20">
                    <h3 className="text-xl font-bold text-[#6567f1] mb-4">
                      Personal Information
                    </h3>
                    <ul className="list-disc pl-6 space-y-3 text-slate-600">
                      <li>Name and contact information (email, phone)</li>
                      <li>Account credentials (username, password)</li>
                      <li>Payment information (credit card details)</li>
                      <li>Profile information (bio, avatar, social links)</li>
                      <li>Usage data and preferences</li>
                    </ul>
                  </div>

                  <div className="bg-gradient-to-r from-[#6567f1]/5 to-[#6567f1]/10 rounded-xl p-6 border border-[#6567f1]/20">
                    <h3 className="text-xl font-bold text-[#6567f1] mb-4">
                      Automatically Collected Information
                    </h3>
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
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">
                  How We Use Your Information
                </h2>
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
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">
                  Data Security
                </h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  We implement appropriate technical and organizational measures
                  to protect your personal information against unauthorized
                  access, alteration, disclosure, or destruction. These include:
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
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">
                  Cookies and Tracking
                </h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  We use cookies and similar tracking technologies to enhance
                  your experience and analyze usage patterns. You can control
                  cookies through your browser settings.
                </p>
                <div className="space-y-4">
                  <div className="bg-gradient-to-r from-[#6567f1]/5 to-[#6567f1]/10 rounded-xl p-6 border border-[#6567f1]/20">
                    <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                      Essential Cookies
                    </h3>
                    <p className="text-slate-600">
                      Required for basic functionality and security.
                    </p>
                  </div>
                  <div className="bg-gradient-to-r from-[#6567f1]/5 to-[#6567f1]/10 rounded-xl p-6 border border-[#6567f1]/20">
                    <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                      Analytics Cookies
                    </h3>
                    <p className="text-slate-600">
                      Help us understand how our platform is used.
                    </p>
                  </div>
                  <div className="bg-gradient-to-r from-[#6567f1]/5 to-[#6567f1]/10 rounded-xl p-6 border border-[#6567f1]/20">
                    <h3 className="text-xl font-bold text-[#6567f1] mb-3">
                      Marketing Cookies
                    </h3>
                    <p className="text-slate-600">
                      Used to deliver personalized advertisements.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <section className="mb-16">
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-lg">
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">
                  Your Rights
                </h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  You have the following rights regarding your personal
                  information:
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
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">
                  Third-Party Services
                </h2>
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
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">
                  Contact Us
                </h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  If you have questions about this Privacy Policy or your
                  privacy rights, please contact us at:
                </p>
                <div className="bg-gradient-to-r from-[#6567f1]/5 to-[#6567f1]/10 rounded-lg p-4 border border-[#6567f1]/20">
                  <a
                    href="mailto:sketchify.plateforme@gmail.com"
                    className="text-[#6567f1] hover:text-[#6567f1]/80 font-medium"
                  >
                    sketchify.plateforme@gmail.com
                  </a>
                </div>
              </div>
            </section>

            <section className="mb-16">
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-lg">
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">
                  Policy Updates
                </h2>
                <p className="text-slate-600 leading-relaxed">
                  We may update this Privacy Policy from time to time. We will
                  notify you of any changes by posting the updated policy on our
                  website and updating the "Last Updated" date.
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

/* ===========================
   Terms of Service Component
=========================== */

export function TermsOfService() {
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
                Terms of Service
              </h1>
              <p className="text-white/80 text-lg font-medium">
                Rules and guidelines for using Sketchify
              </p>
            </div>
          </section>

          {/* Content */}
          <div className="max-w-4xl mx-auto">
            <section className="mb-16">
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-lg">
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">
                  Acceptance of Terms
                </h2>
                <p className="text-slate-600 leading-relaxed">
                  By accessing and using Sketchify, you agree to be bound by
                  these Terms of Service. If you do not agree to these terms,
                  please do not use our service.
                </p>
              </div>
            </section>

            <section className="mb-16">
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-lg">
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">
                  Description of Service
                </h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  Sketchify is a digital art platform that allows artists to:
                </p>
                <ul className="list-disc pl-6 space-y-3 text-slate-600">
                  <li>Create and manage digital sketchbooks</li>
                  <li>Share artwork with the community</li>
                  <li>Collaborate with other artists</li>
                  <li>Sell digital art and services</li>
                  <li>Access premium features and tools</li>
                </ul>
              </div>
            </section>

            <section className="mb-16">
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-lg">
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">
                  User Accounts
                </h2>
                <div className="space-y-4 text-slate-600">
                  <p>
                    To use Sketchify, you must create an account and provide
                    accurate information.
                  </p>
                  <ul className="list-disc pl-6 space-y-3">
                    <li>
                      You are responsible for maintaining the confidentiality of
                      your account credentials
                    </li>
                    <li>
                      You must be at least 13 years old to create an account
                    </li>
                    <li>
                      You are responsible for all activities under your account
                    </li>
                    <li>
                      You must notify us immediately of unauthorized access
                    </li>
                  </ul>
                </div>
              </div>
            </section>

            <section className="mb-16">
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-lg">
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">
                  Acceptable Use
                </h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  Sketchify may be used for lawful purposes only. You agree not
                  to:
                </p>
                <ul className="list-disc pl-6 space-y-3 text-slate-600">
                  <li>Upload or share illegal or inappropriate content</li>
                  <li>Violate any applicable laws or regulations</li>
                  <li>Infringe on intellectual property rights</li>
                  <li>Spam, harass, or abuse other users</li>
                  <li>Use the service for fraudulent activities</li>
                  <li>Attempt to gain unauthorized access to our systems</li>
                </ul>
              </div>
            </section>

            <section className="mb-16">
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-lg">
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">
                  Content Ownership
                </h2>
                <div className="space-y-4 text-slate-600">
                  <p>
                    You retain ownership of all content you create and upload to
                    Sketchify.
                  </p>
                  <p>
                    By uploading content, you grant us a license to use,
                    display, and distribute it as part of our service.
                  </p>
                  <p>
                    You represent that you have the right to share such content
                    and that it does not violate any third-party rights.
                  </p>
                </div>
              </div>
            </section>

            <section className="mb-16">
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-lg">
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">
                  Payment Terms
                </h2>
                <div className="space-y-4 text-slate-600">
                  <p>
                    Paid subscriptions and purchases are processed through
                    secure payment providers.
                  </p>
                  <ul className="list-disc pl-6 space-y-3">
                    <li>You must provide accurate payment information</li>
                    <li>Subscriptions automatically renew unless cancelled</li>
                    <li>All sales are final for digital products</li>
                    <li>We reserve the right to modify pricing with notice</li>
                  </ul>
                </div>
              </div>
            </section>

            <section className="mb-16">
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-lg">
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">
                  Intellectual Property
                </h2>
                <p className="text-slate-600 leading-relaxed">
                  Sketchify respects intellectual property rights. If you
                  believe your work has been infringed, please contact us at
                  <a
                    href="mailto:sketchify.plateforme@gmail.com"
                    className="text-[#6567f1] hover:text-[#6567f1]/80 font-medium"
                  >
                    sketchify.plateforme@gmail.com
                  </a>
                </p>
              </div>
            </section>

            <section className="mb-16">
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-lg">
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">
                  Disclaimers
                </h2>
                <div className="space-y-4 text-slate-600">
                  <p>
                    Sketchify is provided "as is" without warranties of any
                    kind.
                  </p>
                  <p>
                    We are not liable for any damages arising from your use of
                    our service.
                  </p>
                  <p>
                    We do not guarantee uninterrupted or error-free operation.
                  </p>
                  <p>Your use of our service is at your own risk.</p>
                </div>
              </div>
            </section>

            <section className="mb-16">
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-lg">
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">
                  Termination
                </h2>
                <div className="space-y-4 text-slate-600">
                  <p>
                    We may terminate or suspend your account at any time for
                    violation of these terms.
                  </p>
                  <p>
                    You may terminate your account at any time through your
                    account settings.
                  </p>
                </div>
              </div>
            </section>

            <section className="mb-16">
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-lg">
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">
                  Changes to Terms
                </h2>
                <p className="text-slate-600 leading-relaxed">
                  We reserve the right to modify these terms at any time.
                  Changes will be effective immediately upon posting.
                </p>
              </div>
            </section>

            <section className="mb-16">
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-lg">
                <h2 className="text-3xl font-bold text-[#6567f1] mb-6">
                  Contact
                </h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  For questions about these Terms of Service, please contact us
                  at:
                </p>
                <div className="bg-gradient-to-r from-[#6567f1]/5 to-[#6567f1]/10 rounded-lg p-4 border border-[#6567f1]/20">
                  <a
                    href="mailto:sketchify.plateforme@gmail.com"
                    className="text-[#6567f1] hover:text-[#6567f1]/80 font-medium"
                  >
                    sketchify.plateforme@gmail.com
                  </a>
                </div>
              </div>
            </section>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}

/* ===========================
   Cookie Policy Component
=========================== */

export function CookiePolicy() {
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

/* ===========================
   Shipping Policy Component
=========================== */

export function ShippingPolicy() {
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
              <p className="text-sate-600 leading-relaxed">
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
              <p className="textspace-y-4 text-slate-600 leading-relaxed">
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

/* ===========================
   Accessibility Statement Component
=========================== */

export function AccessibilityStatement() {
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

export default function PublicLanding() {
  return <Hero />;
}

/* =========================================================

   SMALL STAT COMPONENT

========================================================= */

function Stat({ value, label }) {
  const { t } = useTranslation();
  return (
    <div>
      <div className="text-lg font-extrabold text-slate-900">{value}</div>

      <div className="mt-1 text-xs text-slate-500">{label}</div>
    </div>
  );
}

/* =========================================================

   HERO

========================================================= */

function Hero() {
  const { t } = useTranslation();
  return (
    <>
      <Header />

      {/* HERO */}

      <section id="hero" className="relative overflow-hidden bg-white pt-32">
        {/* dotted background */}

        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage: "radial-gradient(#d7dbe7 1px, transparent 1px)",

            backgroundSize: "18px 18px",
          }}
        />

        <div className="relative mx-auto max-w-6xl px-4 py-16">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            {/* LEFT */}

            <div>
              <h1 className="text-[44px] leading-[1.05] font-extrabold tracking-tight text-slate-900 sm:text-[52px]">
                {t("public_landing.hero.title_1")}
                <span className="inline-flex h-10 w-12 overflow-hidden rounded-full ring-4 ring-white shadow-sm">
                  <img
                    src={miniImg}
                    alt="mini"
                    className="h-full w-full object-cover"
                  />
                </span>
                <br />
                {t("public_landing.hero.title_2")}
                <span className="inline-flex items-center gap-3">
                  <img
                    src={avatarImg}
                    alt="sketchbook"
                    className="h-10 w-10 object-cover inline-block ml-2"
                  />
                  {t("public_landing.hero.title_3")}
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-sm leading-6 text-slate-500">
                {t("public_landing.hero.subtitle")}
              </p>

              <div className="hero-actions">
                <button
                  className="btn-outline"
                  onClick={() => (window.location.href = "/auth")}
                >
                  {t("public_landing.hero.cta_sessions")}
                </button>
                <button
                  className="btn-primary"
                  onClick={() => (window.location.href = "/auth")}
                >
                  {t("public_landing.hero.cta_explore")}
                </button>
              </div>

              <div className="mt-10 grid max-w-md grid-cols-3 gap-10">
                <Stat value="240k+" label={t("public_landing.hero.stats_sale")} />

                <Stat value="163k+" label={t("public_landing.hero.stats_artists")} />

                <Stat value="50k+" label={t("public_landing.hero.stats_live")} />
              </div>
            </div>

            {/* RIGHT */}

            <div className="relative">
              <div className="relative overflow-hidden rounded-2xl shadow-xl ring-1 ring-slate-200">
                <img
                  src={heroImg}
                  alt="Sketchbook preview"
                  className="h-[360px] w-full object-cover sm:h-[420px]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTIONS */}

      <HowItWorks />

      <FeaturedSketchbooksSection />

      {/* Marketplace Promo Section */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-6xl mx-auto text-center rounded-[32px] overflow-hidden bg-[#0F172A] p-12 relative shadow-2xl">
          <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&q=80&w=1600')] bg-cover bg-center mix-blend-luminosity"></div>
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#0F172A]"></div>
          
          <div className="relative z-10 flex flex-col items-center justify-center max-w-2xl mx-auto mt-8">
            <span className="px-4 py-1.5 bg-indigo-500/20 text-indigo-300 font-bold text-xs uppercase tracking-wider rounded-full mb-6 border border-indigo-500/30">
              Introducing Sketchify Marketplace
            </span>
            <h2 className="text-4xl md:text-5xl font-extrabold text-white leading-tight mb-6 mt-2">
              Buy and sell original sketchbooks.
            </h2>
            <p className="text-lg text-slate-300 font-medium mb-10 text-center max-w-xl leading-relaxed">
              Find reference materials and inspiration with personal and commercial licenses. Support independent creators while taking your studies to the next level.
            </p>
            <div className="flex gap-4">
              <button 
                onClick={() => (window.location.href = "/marketplace")}
                className="btn-primary shadow-lg shadow-indigo-500/30"
              >
                Browse Marketplace
              </button>
              <button 
                onClick={() => (window.location.href = "/auth")}
                className="px-6 py-3 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold transition-colors"
              >
                Sell your Art
              </button>
            </div>
          </div>
        </div>
      </section>

      <LiveSessions />

      <ForArtistsPlans />

      <Footer />
    </>
  );
}


/* =========================================================
   HOW IT WORKS
========================================================= */


function HowItWorks() {
  const { t } = useTranslation();
  return (
    <section className="py-20 px-4 overflow-hidden bg-white font-sans text-slate-900">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap justify-between items-start gap-4 mb-16">
          <div>
            <h2 className="text-4xl font-extrabold tracking-tight">
              {t("public_landing.how_it_works.title_1")}{" "}
              <span className="text-[#6b6bff]">{t("public_landing.how_it_works.title_2")}</span>
            </h2>

            <p className="text-slate-500 mt-2 text-sm">
              {t("public_landing.how_it_works.subtitle")}
            </p>
          </div>

          <button
            className="bg-[#6b6bff] text-white px-6 py-2 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity"
            onClick={() => (window.location.href = "/auth")}
          >
            {t("public_landing.featured.see_more")}
          </button>
        </div>

        <div className="relative min-h-[1000px] max-w-[1000px] mx-auto">
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            viewBox="0 0 1000 1000"
            preserveAspectRatio="none"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M500,0 Q500,100 800,100"
              opacity="0.2"
              stroke="#6b6bff"
              strokeDasharray="8 8"
              strokeWidth="2"
            />

            <path
              d="M800,250 Q500,450 200,500"
              opacity="0.2"
              stroke="#6b6bff"
              strokeDasharray="8 8"
              strokeWidth="2"
            />

            <path
              d="M200,600 Q500,650 800,800"
              opacity="0.2"
              stroke="#6b6bff"
              strokeDasharray="8 8"
              strokeWidth="2"
            />

            <path
              d="M800,900 Q500,950 250,980"
              opacity="0.2"
              stroke="#6b6bff"
              strokeDasharray="8 8"
              strokeWidth="2"
            />
          </svg>

          <StepCard
            number="01"
            title={t("public_landing.how_it_works.step_1_title")}
            text={t("public_landing.how_it_works.step_1_desc")}
            top="top-[50px]"
            side="right-[5%]"
          />

          <StepCard
            number="02"
            title={t("public_landing.how_it_works.step_2_title")}
            text={t("public_landing.how_it_works.step_2_desc")}
            top="top-[380px]"
            side="left-[5%]"
          />

          <StepCard
            number="03"
            title={t("public_landing.how_it_works.step_3_title")}
            text={t("public_landing.how_it_works.step_3_desc")}
            top="top-[700px]"
            side="right-[5%]"
          />

          <div className="absolute bottom-1 left-[18%] -translate-x-1/2 flex flex-col items-center">
            <span className="text-3xl font-bold text-[#6b6bff]">
              {t("public_landing.how_it_works.done")}
            </span>

            <svg
              className="mt-[-1px]"
              width="120"
              height="20"
              viewBox="0 0 120 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M5 15C20 5 100 5 115 15M10 17C30 10 90 10 110 17"
                opacity="0.6"
                stroke="#6b6bff"
                strokeLinecap="round"
                strokeWidth="2"
              />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}

function StepCard({ number, title, text, top, side }) {
  return (
    <div className={`absolute z-10 w-[320px] ${top} ${side}`}>
      <div className="bg-[#6b6bff] rounded-[2.5rem] p-3 shadow-2xl shadow-[#6b6bff]/20 relative overflow-hidden h-[260px]">
        <div className="w-[10px] h-[10px] bg-[#8c8cff] rounded-full mt-4 mx-auto shadow-[inset_0_1px_2px_rgba(0,0,0,0.1)]" />

        <div
          className="absolute bottom-3 left-3 right-3 h-[80%] p-6 flex flex-col justify-end bg-white rounded-2xl"
          style={{ clipPath: "polygon(0 25%, 100% 0, 100% 100%, 0 100%)" }}
        >
          <span className="absolute top-4 right-6 text-2xl font-black text-slate-800">
            {number}
          </span>

          <h3 className="text-lg font-bold text-slate-900 leading-tight">
            {title}
          </h3>

          <p className="text-xs text-slate-600 mt-2 whitespace-pre-line">
            {text}
          </p>
        </div>
      </div>
    </div>
  );
}

/* =========================================================

   FEATURED SKETCHBOOKS (FIXED RESPONSIVE GRID)

   - Mobile: 1

   - Small: 2

   - Desktop: 4

========================================================= */

function FeaturedSketchbooksSection() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [likedItems, setLikedItems] = useState(new Set());

  const [likeMessage, setLikeMessage] = useState("");

  const sketchbooks = [
    {
      image:
        "https://images.unsplash.com/photo-1685463894505-d33387aa8430?w=400&h=400&fit=crop",

      title: "Urban Sketches",

      artist: "@urbanartist",

      price: "$12",
    },

    {
      image:
        "https://images.unsplash.com/photo-1604952703578-8ae924053711?w=400&h=400&fit=crop",

      title: "Digital Art",

      artist: "@digitalpro",

      price: "$15",
    },

    {
      image:
        "https://images.unsplash.com/photo-1709021108270-6c92c407d36c?w=400&h=400&fit=crop",

      title: "Watercolor Sketchbook",

      artist: "@watercolorpro",

      price: "$18",
    },

    {
      image:
        "https://images.unsplash.com/photo-1737843070715-34adab5429ae?w=400&h=400&fit=crop",

      title: "Character Design",

      artist: "@characterart",

      price: "$20",
    },
  ];

  const handleSketchbookClick = (title) => {
    console.log(`Sketchbook clicked: ${title}`);
  };

  const toggleLike = (index) => {
    const newLikedItems = new Set(likedItems);

    if (newLikedItems.has(index)) {
      newLikedItems.delete(index);
    } else {
      newLikedItems.add(index);

      setLikeMessage(
        <span>
          {t("public_landing.featured.like_message.temporary")}{" "}
          <button
            onClick={() => navigate("/auth")}
            className="underline text-blue-600 hover:text-blue-800"
          >
            {t("public_landing.featured.like_message.connect")}
          </button>{" "}
          {t("public_landing.featured.like_message.or")}{" "}
          <button
            onClick={() => navigate("/auth", { state: { view: "register" } })}
            className="underline text-blue-600 hover:text-blue-800"
          >
            {t("public_landing.featured.like_message.register")}
          </button>{" "}
          {t("public_landing.featured.like_message.save_desc")}
        </span>
      );

      setTimeout(() => setLikeMessage(""), 5000);
    }

    setLikedItems(newLikedItems);
  };

  return (
    <section id="featured" className="py-20 px-6">
      <div className="max-w-7xl mx-auto w-full">
        <div className="flex flex-wrap justify-between items-center gap-4 mb-12">
          <h2 className="text-3xl font-bold">
            {t("public_landing.featured.title_main")}{" "}
            <span className="text-indigo-500">
              {t("public_landing.featured.title_sub")}
            </span>
          </h2>

          <button
            className="px-5 py-2 text-white rounded-md hover:opacity-90 text-sm bg-indigo-500"
            onClick={() => (window.location.href = "/auth")}
          >
            {t("public_landing.featured.see_more")}
          </button>
        </div>

        {likeMessage && (
          <div className="bg-blue-50 border border-blue-200 text-blue-800 px-4 py-3 rounded-lg mb-4 text-sm">
            {likeMessage}
          </div>
        )}

        <p className="text-gray-600 mb-8 text-sm">
          {t("public_landing.featured.popular_period")}
        </p>

        {/* ✅ RESPONSIVE GRID */}

        <div className="sessions-grid">
          {sketchbooks.map((book, index) => (
            <div
              key={index}
              className="group cursor-pointer min-w-0"
              onClick={() => handleSketchbookClick(book.title)}
            >
              <div className="relative overflow-hidden rounded-[22px] mb-4 aspect-square shadow-sm">
                <img
                  src={book.image}
                  alt={book.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-black/5 group-hover:bg-black/0 transition-colors duration-300" />
                <button
                  className="absolute top-4 right-4 w-12 h-12 bg-white/20 backdrop-blur-md border border-white/40 rounded-full flex items-center justify-center text-white shadow-lg opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300"
                  onClick={(e) => {
                    e.stopPropagation();
                    window.location.href = "/auth";
                  }}
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 17L17 7M17 7H7M17 7V17"
                    />
                  </svg>
                </button>
              </div>

              <div className="flex justify-between items-start px-1">
                <div className="min-w-0 flex-1">
                  <h3 className="text-xl font-medium text-gray-900 mb-1 truncate">
                    {book.title}
                  </h3>
                  <p className="text-sm text-gray-400 font-normal">
                    {t("public_landing.featured.by") || "By"} {book.artist}
                  </p>
                  <p className="text-md font-bold text-gray-900 mt-2">
                    {book.price} MAD
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleLike(index);
                  }}
                  className="ml-4 text-gray-400 hover:text-red-500 transition-colors duration-200"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className={`h-7 w-7 ${likedItems.has(index) ? "text-red-500 fill-current" : ""}`}
                    fill={likedItems.has(index) ? "currentColor" : "none"}
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
                    />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =========================================================

   LIVE SESSIONS (FIXED RESPONSIVE GRID)

   - Mobile: 1

   - Small: 2

   - Desktop: 4

   ✅ min-w-0 to prevent grid breaking

========================================================= */

export function LiveSessions() {
  const { t } = useTranslation();
  const sessions = [
    {
      image:
        "https://images.unsplash.com/photo-1637761566180-9dbde4fdab77?w=400&h=500&fit=crop",

      title: "Digital Portrait Techniques",

      artist: "Sarah Chen",

      date: "Feb 5, 2026",

      time: "3:00 PM EST",
    },

    {
      image:
        "https://images.unsplash.com/photo-1737843070715-34adab5429ae?w=400&h=500&fit=crop",

      title: "Urban Sketching Live",

      artist: "Marcus Stone",

      date: "Feb 7, 2026",

      time: "5:00 PM EST",
    },

    {
      image:
        "https://images.unsplash.com/photo-1709021108270-6c92c407d36c?w=400&h=500&fit=crop",

      title: "Watercolor Masterclass",

      artist: "Emma Wilson",

      date: "Feb 8, 2026",

      time: "2:00 PM EST",
    },

    {
      image:
        "https://images.unsplash.com/photo-1604952703578-8ae924053711?w=400&h=500&fit=crop",

      title: "Character Design Workshop",

      artist: "Alex Rivers",

      date: "Feb 10, 2026",

      time: "6:00 PM EST",
    },
  ];

  const handleSessionClick = (title) =>
    console.log(`Session clicked: ${title}`);

  return (
    <section id="livesession" className="py-20 px-6 bg-gray-50">
      <div className="max-w-7xl w-full mx-auto">
        <div className="flex flex-wrap justify-between items-center gap-4 mb-12">
          <h2 className="text-3xl font-bold mb-2">
            {t("public_landing.live_sessions.title_main")}{" "}
            <span className="text-indigo-500">
              {t("public_landing.live_sessions.title_sub")}
            </span>
          </h2>

          <button
            className="px-5 py-2 text-white rounded-md hover:opacity-90 text-sm bg-indigo-500"
            onClick={() => (window.location.href = "/auth")}
          >
            {t("public_landing.live_sessions.see_more")}
          </button>
        </div>

        <p className="text-gray-600 text-sm mb-8">
          {t("public_landing.live_sessions.subtitle")}
        </p>

        {/* ✅ RESPONSIVE GRID + min-w-0 on cards */}

        <div className="sessions-grid">
          {sessions.map((session, index) => (
            <div
              key={index}
              onClick={() => handleSessionClick(session.title)}
              className="min-w-0 bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer hover:scale-105 transform"
            >
              <div className="relative aspect-[4/5]">
                <img
                  src={session.image}
                  alt={session.title}
                  className="w-full h-full object-cover cursor-pointer"
                  onClick={() => (window.location.href = "/auth")}
                />

                <div
                  className="absolute top-3 right-3 bg-red-500 text-white px-2 py-1 rounded text-xs font-semibold cursor-pointer hover:bg-red-600"
                  onClick={() => (window.location.href = "/auth")}
                >
                  {t("public_landing.live_sessions.live_badge")}
                </div>
              </div>

              <div className="p-4 min-w-0">
                <h3 className="font-semibold mb-1 text-sm truncate">
                  {session.title}
                </h3>

                <p className="text-xs text-gray-600 mb-2">{session.artist}</p>

                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <span>{session.date}</span>
                  <span>•</span>
                  <span>{session.time}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =========================================================

   FOR ARTISTS PLANS (unchanged, just kept your logic)

========================================================= */

export function ForArtistsPlans() {
  const { t } = useTranslation();
  const [billing, setBilling] = useState("monthly");

  const [selectedPlanId, setSelectedPlanId] = useState("pro");

  const plans = useMemo(
    () => [
      {
        id: "basic",

        name: t("public_landing.plans.basic.name"),

        description: t("public_landing.plans.basic.desc"),

        monthly: 0,

        yearly: 0 * 10,

        features: [
          t("public_landing.plans.basic.feat_1"),
          t("public_landing.plans.basic.feat_2"),
          t("public_landing.plans.basic.feat_3"),
        ],
      },

      {
        id: "pro",

        name: t("public_landing.plans.pro.name"),

        description: t("public_landing.plans.pro.desc"),

        monthly: 500,

        yearly: 500 * 10,

        features: [
          t("public_landing.plans.pro.feat_1"),
          t("public_landing.plans.pro.feat_2"),
          t("public_landing.plans.pro.feat_3"),
          t("public_landing.plans.pro.feat_4"),
        ],

        badge: t("public_landing.plans.most_popular"),
      },

      {
        id: "premium",

        name: t("public_landing.plans.premium.name"),

        description: t("public_landing.plans.premium.desc"),

        monthly: 800,

        yearly: 800 * 10,

        features: [
          t("public_landing.plans.premium.feat_1"),
          t("public_landing.plans.premium.feat_2"),
          t("public_landing.plans.premium.feat_3"),
          t("public_landing.plans.premium.feat_4"),
        ],
      },
    ],

    [],
  );

  const priceFor = (p) => (billing === "monthly" ? p.monthly : p.yearly);

  const periodLabel = billing === "monthly" ? "Monthly" : "Yearly";

  const selectedPlan = plans.find((p) => p.id === selectedPlanId);

  return (
    <section id="forarticle" className="bg-white py-20 px-6">
      <div className="max-w-7xl mx-auto w-full">
        <div className="mb-12">
          <h2 className="text-3xl font-bold mb-2">
            {t("public_landing.plans.title_main")}{" "}
            <span className="text-indigo-500">
              {t("public_landing.plans.title_sub")}
            </span>
          </h2>

          <p className="text-gray-600 text-sm">
            {t("public_landing.plans.subtitle")}
          </p>
        </div>

        <div className="rounded-md bg-[#c8ccff] p-6 md:p-10">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-white">
                {t("public_landing.plans.create_studio_title")}
              </h3>

              <p className="mt-1 text-[11px] text-white/80">
                {t("public_landing.plans.create_studio_sub")}
              </p>
            </div>

            <button
              className="h-7 rounded-md bg-[#6b6bff] px-3 text-[11px] font-semibold text-white hover:opacity-90"
              onClick={() => (window.location.href = "/auth")}
            >
              {t("public_landing.plans.view_plans")}
            </button>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="rounded-xl bg-white p-5 shadow-sm">
              <div className="mx-auto flex w-full max-w-[320px] rounded-full bg-[#eef2ff] p-1">
                <button
                  onClick={() => setBilling("monthly")}
                  className={[
                    "w-1/2 rounded-full py-2 text-xs font-semibold transition",

                    billing === "monthly"
                      ? "bg-white text-[#6b6bff] shadow"
                      : "text-slate-600",
                  ].join(" ")}
                >
                  {t("public_landing.plans.monthly")}
                </button>

                <button
                  onClick={() => setBilling("yearly")}
                  className={[
                    "w-1/2 rounded-full py-2 text-xs font-semibold transition",

                    billing === "yearly"
                      ? "bg-[#6b6bff] text-white shadow"
                      : "text-slate-600",
                  ].join(" ")}
                >
                  {t("public_landing.plans.yearly")}
                </button>
              </div>

              <div className="mt-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {selectedPlan?.name}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {selectedPlan?.description}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-sm font-extrabold text-slate-900">
                      {selectedPlan ? priceFor(selectedPlan) : ""}{" "}
                      {t("public_landing.plans.mad")}
                    </p>

                    <p className="text-[10px] text-slate-400">{periodLabel}</p>
                  </div>
                </div>

                <ul className="mt-5 space-y-3 text-sm text-slate-700">
                  {selectedPlan?.features?.map((f) => (
                    <Feature key={f} text={f} />
                  ))}
                </ul>
              </div>
            </div>

            <div className="space-y-3">
              {plans.map((p) => {
                const active = p.id === selectedPlanId;

                return (
                  <button
                    key={p.id}
                    onClick={() => setSelectedPlanId(p.id)}
                    className={[
                      "w-full rounded-xl bg-white px-4 py-4 text-left shadow-sm transition",

                      active
                        ? "ring-2 ring-[#6b6bff] shadow-md"
                        : "hover:shadow-md",
                    ].join(" ")}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2">
                        <span
                          className={[
                            "mt-1 inline-flex h-3 w-3 rounded-full border",

                            active
                              ? "border-[#6b6bff] bg-[#6b6bff]"
                              : "border-slate-300 bg-white",
                          ].join(" ")}
                        />

                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-slate-800">
                              {p.name}
                            </span>

                            {p.badge ? (
                              <span className="rounded-full bg-[#eef2ff] px-2 py-0.5 text-[10px] font-semibold text-[#6b6bff]">
                                {p.badge}
                              </span>
                            ) : null}
                          </div>

                          <p className="mt-1 text-[11px] text-slate-400">
                            {p.description}
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="text-sm font-bold text-slate-900">
                          {priceFor(p)} {t("public_landing.plans.mad")}
                        </p>

                        <p className="text-[10px] text-slate-400">
                          {periodLabel}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Feature({ text }) {
  return (
    <li className="flex items-center justify-between gap-3">
      <span className="text-sm">{text}</span>

      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#eef2ff] text-[#6b6bff]">
        ✓
      </span>
    </li>
  );
}

/* =========================================================

   CONTACT PAGE

========================================================= */

function ContactUs() {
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
      q: "What are your support hours?",
      a: "Our dedicated support team is available Monday through Friday, from 9:00 AM to 6:00 PM. We aim to respond to all inquiries within 24 hours.",
    },
    {
      q: "Do you offer custom enterprise plans?",
      a: "Yes. If you need an enterprise plan, contact us and we will tailor features, pricing, and support to your needs.",
    },
  ];

  return (
    <>
      <Header />

      <section className="pt-32 pb-20 bg-[#f7f8fb]">
        <div className="max-w-6xl mx-auto px-6">
          {/* TOP TITLE (center) */}
          <div className="text-center mb-14">
            <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900">
              Let&apos;s <span className="text-[#6366F1]">Connect</span>
            </h1>
            <p className="mt-4 text-slate-500 max-w-2xl mx-auto leading-relaxed">
              Have a question about Sketchify? Our team is here to help you turn
              your ideas into reality. Reach out through any of the channels
              below.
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
                  title="Email Us"
                  lines={["sketchify.platforme@gmail.com"]}
                />
                <InfoCard
                  icon={<IconPhone />}
                  title="Call Us"
                  lines={["+212 6 xxxxx", "Mon-Fri 9am-6pm"]}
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
                        Message envoyé avec succès!
                      </h3>
                      <p className="text-sm text-green-700 mt-1">
                        Votre email a été ouvert. Merci de l'envoyer à notre
                        équipe.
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
                  Send a Message
                </h2>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <Field
                      label="Full Name"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      placeholder="John Doe"
                    />
                    <Field
                      label="Email Address"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="john@example.com"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Subject
                    </label>
                    <select
                      name="subject"
                      value={formData.subject}
                      onChange={handleInputChange}
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#6366F1]/40"
                    >
                      <option>General Inquiry</option>
                      <option>Support</option>
                      <option>Partnership</option>
                      <option>Business</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Message
                    </label>
                    <textarea
                      name="message"
                      value={formData.message}
                      onChange={handleInputChange}
                      rows={6}
                      placeholder="How can we help you?"
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none resize-none focus:ring-2 focus:ring-[#6366F1]/40"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#6366F1] text-white font-semibold py-3 hover:bg-[#6366F1]/90 transition"
                  >
                    Send Message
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
                          Sketchify HQ
                        </p>
                        <p className="text-sm text-slate-500 truncate">
                          123 Innovation Drive, Tech City, SF 94103
                        </p>
                      </div>

                      <button className="ml-auto rounded-xl bg-[#6366F1] px-4 py-2 text-sm font-semibold text-white hover:bg-[#6366F1]/90 transition flex items-center gap-2">
                        <IconRoute />
                        Get Directions
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* FAQ */}
              <div>
                <h3 className="text-2xl font-bold text-slate-900 mb-4">
                  Frequently Asked Questions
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
    </>
  );
}

/* ===================== Small Components ===================== */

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

/* ===================== Icons (inline SVG) ===================== */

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

/* =========================================================

   MAP SECTION (moved to bottom)

========================================================= */

function MapSection() {
  return (
    <div className="mt-16">
      <div className="text-center mb-16">
        <br />
        <h2 className="text-4xl font-bold mb-4">
          Contact <span style={{ color: "#6366F1" }}>Us</span>
        </h2>

        <p className="text-gray-600 text-lg max-w-2xl mx-auto">
          Have questions about our platform? We'd love to hear from you. Send us
          a message and we'll respond as soon as possible.
        </p>
      </div>

      <h3 className="text-2xl font-bold mb-8 text-center">
        Find Us in Tangier, Morocco
      </h3>

      <div className="relative rounded-2xl overflow-hidden shadow-xl h-[400px] md:h-[500px] border-4 border-white">
        <iframe
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3193.4788345!2d-5.8036505!3d35.764436!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xda76a6b3c3b3b3b3%3A0x1234567890abcdef!2sTangier!5e0!3m2!1sen!2sma!4v1234567890!5m2!1sen!2sma"
          width="100%"
          height="100%"
          style={{ border: 0 }}
          allowFullScreen=""
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="w-full h-full"
        />

        {/* Map Controls Overlay */}

        <div className="absolute right-4 top-4 flex flex-col gap-2">
          <button className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/90 text-gray-900 shadow-md backdrop-blur">
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
          </button>

          <button className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/90 text-gray-900 shadow-md backdrop-blur">
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M20 12H4"
              />
            </svg>
          </button>
        </div>

        {/* Marker */}

        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="relative flex items-center justify-center">
            <div className="absolute h-12 w-12 animate-ping rounded-full bg-indigo-400/40"></div>

            <div className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg">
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
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                />

                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Address Overlay */}

        <div className="absolute bottom-4 left-4 right-4">
          <div className="rounded-xl bg-white/90 backdrop-blur p-4 shadow-lg">
            <div className="flex items-start gap-3">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: "#EEF2FF" }}
              >
                <svg
                  className="w-5 h-5"
                  style={{ color: "#6366F1" }}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                  />

                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              </div>

              <div className="flex-1">
                <h4 className="font-bold text-gray-900">
                  Sketchify Tangier Office
                </h4>

                <p className="text-sm text-gray-600 mt-1">
                  123 Rue d'Angleterre, Tangier 90000
                </p>

                <p className="text-sm text-gray-600">Morocco</p>
              </div>

              <div className="ml-auto self-center">
                <button className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white shadow-md hover:bg-indigo-700 transition-all">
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
                      d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 2m0 18l5.447-2.724A1 1 0 0015 16.382V5.618a1 1 0 00-.447-.894L9 2m0 18l6-3m-6 3V2m6 3v16"
                    />
                  </svg>
                  Get Directions
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   SIZE GUIDE PAGE
========================================================= */
function SizeGuide() {
  const [activeTab, setActiveTab] = useState("Sketchbooks");
  const [query, setQuery] = useState("");

  const sketchbookRows = useMemo(
    () => [
      { name: "A4 (Large)", cm: "21.0 × 29.7 cm", inch: '8.3 × 11.7"' },
      { name: "A5 (Classic)", cm: "14.8 × 21.0 cm", inch: '5.8 × 8.3"' },
      { name: "B5 (Creative)", cm: "17.6 × 25.0 cm", inch: '6.9 × 9.8"' },
      { name: "Square (Social)", cm: "21.0 × 21.0 cm", inch: '8.3 × 8.3"' },
      { name: "Pocket (Mini)", cm: "9.0 × 14.0 cm", inch: '3.5 × 5.5"' },
    ],
    [],
  );

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sketchbookRows;
    return sketchbookRows.filter((r) => r.name.toLowerCase().includes(q));
  }, [query, sketchbookRows]);

  return (
    <div className="min-h-screen bg-[#f8f6f6] text-slate-900">
      <Header />

      <main className="mx-auto w-full max-w-5xl px-6 pt-32 pb-12">
        {/* Tabs */}
        <Tabs active={activeTab} setActive={setActiveTab} />

        {/* Content */}
        {activeTab === "Sketchbooks" && (
          <section className="mb-20" id="sketchbooks">
            <div className="flex items-center gap-3 mb-6">
              <IconBook className="h-7 w-7 text-[#6567f1]" />
              <h2 className="text-2xl font-bold tracking-tight">
                Sketchbook Dimensions
              </h2>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="px-6 py-4 text-sm font-bold uppercase tracking-wider">
                      Size Name
                    </th>
                    <th className="px-6 py-4 text-sm font-bold uppercase tracking-wider text-right sm:text-left">
                      Dimensions (cm)
                    </th>
                    <th className="hidden sm:table-cell px-6 py-4 text-sm font-bold uppercase tracking-wider text-right">
                      Dimensions (inches)
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredRows.map((r) => (
                    <tr
                      key={r.name}
                      className="hover:bg-[#6567f1]/5 transition-colors"
                    >
                      <td className="px-6 py-4 font-medium">{r.name}</td>
                      <td className="px-6 py-4 text-slate-600 text-right sm:text-left">
                        {r.cm}
                      </td>
                      <td className="hidden sm:table-cell px-6 py-4 text-slate-600 text-right">
                        {r.inch}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* How to measure */}
        <section className="mb-20">
          <div className="rounded-2xl p-8 md:p-12 border border-[#6567f1]/20 bg-[#6567f1]/5">
            <div className="max-w-3xl mx-auto">
              <h2 className="text-3xl font-black mb-8 text-center">
                How to Measure for Perfect Fit
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <TipCard
                  title="Use a Ruler"
                  text="Always use a hard ruler or a metal measuring tape for precise flat-surface dimensions."
                  icon={<IconRuler className="h-7 w-7 text-[#6567f1]" />}
                />
                <TipCard
                  title="Internal Margin"
                  text="Remember that sketchbook dimensions refer to the total page size, not the drawable area."
                  icon={<IconCheck className="h-7 w-7 text-[#6567f1]" />}
                />
                <TipCard
                  title="Paper Weight"
                  text="Thickness (GSM) affects how dimensions feel. Higher GSM means slightly thicker spine widths."
                  icon={<IconLayers className="h-7 w-7 text-[#6567f1]" />}
                />
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="mb-20">
          <h2 className="text-3xl font-black mb-10 text-center">
            Sizing & Quality FAQs
          </h2>

          <div className="space-y-4 max-w-3xl mx-auto">
            <FaqItem
              q="What is the difference between A4 and B5?"
              a="A4 is the standard office paper size (210 × 297mm). B5 is slightly smaller and more portable (176 × 250mm), often preferred by urban sketchers for its balance of drawing space and bag compatibility."
            />
            <FaqItem
              q="Do your sketchbooks include a bleed margin?"
              a='Our sketchbooks are cut to exact ISO dimensions. For artists planning to print their work, we recommend leaving a 5mm "safe zone" from the binding edge.'
            />
            <FaqItem
              q="How do I measure my t-shirt size?"
              a="Lay your favorite t-shirt flat and measure across the chest (1 inch below the armhole) and from the top of the shoulder to the bottom hem. Match these to our size chart."
            />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

/* ===========================
   Tabs
=========================== */

function Tabs({ active, setActive }) {
  const tabs = ["Sketchbooks", "Prints & Paper"];

  return (
    <div className="mb-10 border-b border-slate-200">
      <div className="flex gap-8 overflow-x-auto">
        {tabs.map((t) => {
          const isActive = t === active;
          return (
            <button
              key={t}
              onClick={() => setActive(t)}
              className={[
                "pb-3 whitespace-nowrap border-b-[3px] transition",
                isActive
                  ? "border-[#6567f1] text-[#6567f1] font-bold"
                  : "border-transparent text-slate-500 hover:text-slate-700 font-semibold",
              ].join(" ")}
            >
              {t}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ===========================
   Tip Card
=========================== */

function TipCard({ icon, title, text }) {
  return (
    <div className="text-center group">
      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-md transition-transform group-hover:scale-110">
        {icon}
      </div>
      <h3 className="font-bold mb-2">{title}</h3>
      <p className="text-sm text-slate-600">{text}</p>
    </div>
  );
}

/* ===========================
   FAQ Accordion
=========================== */

function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false);

  return (
    <button
      type="button"
      onClick={() => setOpen((v) => !v)}
      className="w-full text-left rounded-xl border border-slate-200 bg-white p-6 hover:border-[#6567f1] transition"
    >
      <div className="flex items-center justify-between gap-4">
        <h3 className="font-bold">{q}</h3>
        <span className="text-slate-400">
          <IconChevron
            className={`h-5 w-5 transition-transform ${open ? "rotate-180" : ""}`}
          />
        </span>
      </div>

      {open && (
        <p className="mt-3 text-sm leading-relaxed text-slate-600">{a}</p>
      )}
    </button>
  );
}

/* ===========================
   Icons (inline SVG)
=========================== */

function IconDraw({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 20h4l10.6-10.6a2 2 0 0 0 0-2.8l-1.2-1.2a2 2 0 0 0-2.8 0L4 16v4Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M13 6l5 5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
function IconCart({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M6 7h15l-1.5 8h-12L6 7Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M6 7 5 3H2"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M9 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" fill="currentColor" />
      <path d="M18 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" fill="currentColor" />
    </svg>
  );
}
function IconRuler({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 20 20 4"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M7 17l-2-2"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M10 14l-2-2"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M13 11l-2-2"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M16 8l-2-2"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
function IconCheck({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M20 6 9 17l-5-5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
function IconLayers({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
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
  );
}
function IconTrophy({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M8 4h8v3a4 4 0 0 1-8 0V4Z"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path d="M6 7H4a3 3 0 0 0 3 3" stroke="currentColor" strokeWidth="2" />
      <path d="M18 7h2a3 3 0 0 1-3 3" stroke="currentColor" strokeWidth="2" />
      <path
        d="M12 14v4"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M8 22h8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
function IconCamera({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 7h4l2-2h4l2 2h4v12H4V7Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  );
}
function IconAt({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 20a8 8 0 1 1 6.5-3.3"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M15.5 12.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Z"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  );
}
