import React from "react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

export default function OurStory() {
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
                Our Journey
              </h1>

              <p className="text-white/80 text-lg md:text-xl font-medium max-w-2xl mx-auto mb-8">
                We are <span className="font-bold">interns (stagiaires)</span>{" "}
                building <span className="font-bold">Sketchify</span> as our{" "}
                <span className="font-bold">projet de synthÃ¨se</span>. Our
                mission is simple: make art learning and sketchbook exploration
                accessible to everyone.
              </p>

              <div className="flex flex-wrap justify-center gap-4">
                <button
                  className="flex min-w-[160px] items-center justify-center rounded-lg h-12 px-6 bg-[#6567f1] text-white text-base font-bold hover:scale-105 transition-transform"
                  onClick={() => (window.location.href = "/auth")}
                >
                  Explore Our Work
                </button>

                <button
                  className="flex min-w-[160px] items-center justify-center rounded-lg h-12 px-6 bg-white/10 backdrop-blur-md border border-white/20 text-white text-base font-bold hover:bg-white/20 transition-all"
                  onClick={() => (window.location.href = "/auth")}
                >
                  Meet Team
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
                  The Sketchify Story (Projet de SynthÃ¨se)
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
                      The Start (As Interns)
                    </h3>
                    <p className="text-[#6567f1] font-semibold text-sm mb-2 tracking-wide uppercase">
                      2026 â€¢ Internship & School Project
                    </p>
                    <p className="text-slate-600 leading-relaxed">
                      Sketchify started as our end-of-year synthesis project. As
                      interns, we wanted to create something real: a platform
                      where artists can share sketchbooks and learners can
                      explore them page by page.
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
                      MVP Launch
                    </h3>
                    <p className="text-[#6567f1] font-semibold text-sm mb-2 tracking-wide uppercase">
                      2026 â€¢ First Version
                    </p>
                    <p className="text-slate-600 leading-relaxed">
                      We built first MVP with a modern stack (React + API). Our
                      focus: clean UI, artist profiles, and a smooth browsing
                      experience.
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
                      Community & Live Sessions
                    </h3>
                    <p className="text-[#6567f1] font-semibold text-sm mb-2 tracking-wide uppercase">
                      2026 â€¢ Learning Together
                    </p>
                    <p className="text-slate-600 leading-relaxed">
                      We added live drawing sessions, Q&A, and interactive
                      features so students can learn directly from creators and
                      build a creative community.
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
                      The Future of Sketchify
                    </h3>
                    <p className="text-[#6567f1] font-semibold text-sm mb-2 tracking-wide uppercase">
                      2026 & Beyond
                    </p>
                    <p className="text-slate-600 leading-relaxed">
                      Next steps: better search, AI-assisted sketch processing,
                      secure digital purchases, and creator monetization â€” while
                      keeping soul of hand-drawn art.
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
                      A Message from Team (Stagiaires)
                    </h2>
                  </div>

                  <div className="space-y-4 text-slate-700 italic leading-loose text-lg">
                    <p>
                      "We are building Sketchify as interns and students. This
                      project is our chance to prove that we can create a real
                      product â€” not just a demo."
                    </p>
                    <p>
                      "Our goal is to connect artists and learners: real
                      sketchbooks, real progress, and a platform that celebrates
                      creativity."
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
                barriers between artists and their canvas â€” with better tools,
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
                    Physical art â†’ digital assets smoothly.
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
