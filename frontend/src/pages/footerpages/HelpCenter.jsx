import React, { useState, useMemo } from "react";

export default function HelpCenter() {
  const [query, setQuery] = useState("");
  const [openFaq, setOpenFaq] = useState(0);

  const categories = useMemo(
    () => [
      {
        title: "Account",
        desc: "Manage your profile, passwords, and preferences.",
        icon: <IconUser className="h-6 w-6" />,
      },
      {
        title: "Orders",
        desc: "Track shipments, view history, and manage returns.",
        icon: <IconBag className="h-6 w-6" />,
      },
      {
        title: "Sketchbooks",
        desc: "Details on paper quality, sizes, and care instructions.",
        icon: <IconBook className="h-6 w-6" />,
      },
      {
        title: "Artists",
        desc: "Information for creators about royalties and uploads.",
        icon: <IconPalette className="h-6 w-6" />,
      },
    ],
    [],
  );

  const faqs = useMemo(
    () => [
      {
        q: "How do I track my order?",
        a: `Once your order is shipped, you will receive an email with a tracking number and a link to the carrier's website. You can also view your order status in your Account Dashboard under "Orders".`,
      },
      {
        q: "What is the return policy for custom sketchbooks?",
        a: `Custom sketchbooks are made to order, so returns are generally not accepted unless the item arrives damaged or defective. Contact support within 48 hours of delivery with photos.`,
      },
      {
        q: "How can I become a featured artist?",
        a: `Complete your profile, upload consistent high-quality work, engage with the community, and maintain good customer feedback. Our team reviews featured submissions monthly.`,
      },
      {
        q: "Do you ship internationally?",
        a: `Yes, we ship internationally. Shipping times and costs depend on your region. Digital products are available instantly with no shipping required.`,
      },
    ],
    [],
  );

  const onSearch = (e) => {
    e.preventDefault();
    console.log("Search:", query);
  };

  return (
    <div className="min-h-screen w-full bg-[#f6f6f8] text-slate-900">
      <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden">
        <main className="flex-1 w-full max-w-5xl mx-auto px-6 py-12">
          {/* Hero / Search */}
          <section className="w-full bg-gradient-to-b from-[#6567f1]/10 to-transparent py-16 px-6 rounded-xl mb-12">
            <div className="max-w-2xl mx-auto text-center space-y-6">
              <div className="space-y-2">
                <h1 className="text-slate-900 text-4xl md:text-5xl font-extrabold leading-tight">
                  Help Center
                </h1>
                <p className="text-slate-600 text-lg font-medium">
                  How can we help you today?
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
                      placeholder="Search for articles, guides, and more..."
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />

                    <div className="bg-white pr-2 flex items-center">
                      <button
                        type="submit"
                        className="bg-[#6567f1] text-white px-6 py-2 rounded-lg font-bold text-sm hover:bg-[#6567f1]/90 transition-opacity"
                      >
                        Search
                      </button>
                    </div>
                  </div>
                </label>
              </form>

              <div className="flex flex-wrap justify-center gap-2 text-sm text-slate-500">
                <span>Popular:</span>
                <button
                  className="text-[#6567f1] hover:underline"
                  onClick={() => (window.location.href = "/auth")}
                >
                  Track Order
                </button>
                ,
                <button
                  className="text-[#6567f1] hover:underline"
                  onClick={() => (window.location.href = "/auth")}
                >
                  Subscription
                </button>
                ,
                <button
                  className="text-[#6567f1] hover:underline"
                  onClick={() => (window.location.href = "/auth")}
                >
                  Artist Payouts
                </button>
              </div>
            </div>
          </section>

          {/* Category Grid */}
          <h2 className="text-slate-900 text-2xl font-bold leading-tight mb-8">
            Browse by Category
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
              Frequently Asked Questions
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
                        className={`h-5 w-5 text-slate-500 transition-transform ${
                          active ? "rotate-180" : ""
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
                  Still need help?
                </h2>
                <p className="text-slate-600">
                  Our support team is available Monday through Friday, 9am - 5pm
                  EST. We usually respond within 24 hours.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                <a
                  href="mailto:sketchify.platform@gmail.com"
                  className="bg-[#6567f1] text-white px-8 py-3 rounded-xl font-bold shadow-md hover:bg-[#6567f1]/90 transition-all flex items-center justify-center gap-2"
                >
                  <IconMail className="h-5 w-5" />
                  Contact Support
                </a>
              </div>
            </div>
          </section>
        </main>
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

function IconMail({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="m3 7 9 6 9-6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
