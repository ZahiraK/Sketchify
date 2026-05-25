import React, { useState } from "react";
import { ChevronDown, Send, Loader2, MessageCircle, Mail, ExternalLink } from "lucide-react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../api/axios";
import toast from "react-hot-toast";

const FAQ = [
  {
    category: "Getting Started",
    items: [
      {
        q: "How do I upload my first sketchbook?",
        a: "Go to My Sketchbooks → click 'Add New Sketchbook' → fill in the details → then upload your pages. Each page goes through our AI pipeline for perspective correction and cleanup.",
      },
      {
        q: "What file formats are accepted for pages?",
        a: "We accept JPG, PNG, and WEBP images. For best results, photograph your pages in good lighting. Maximum file size per page is 10MB.",
      },
      {
        q: "How does AI processing work?",
        a: "After uploading, our AI corrects perspective distortion, removes shadows, normalizes colors, and generates a high-quality thumbnail. This usually takes under 10 seconds per page.",
      },
      {
        q: "Can I reorder pages after uploading?",
        a: "Yes — in the Sketchbook Overview you can drag and drop pages to reorder them at any time, even after publishing.",
      },
    ],
  },
  {
    category: "Selling & Payments",
    items: [
      {
        q: "How does pricing work?",
        a: "You set your own license prices. Free sellers pay a 20% platform fee; Pro sellers pay 15%. The rest goes to your wallet balance after each completed sale.",
      },
      {
        q: "When do I get paid?",
        a: "Earnings are added to your wallet instantly when a sale completes. Go to Sales → Request payout when you're ready. Add your payout email in Settings → Account first. Our team processes withdrawals manually, typically within 7 business days.",
      },
      {
        q: "What licenses can I offer buyers?",
        a: "Personal use (view and download for personal enjoyment) or Commercial use (use in their own projects). Commercial licenses typically command higher prices.",
      },
      {
        q: "Can buyers get a refund?",
        a: "Refunds are handled case by case. If a buyer reports a corrupted file or significant mismatch, our team reviews and issues a refund if appropriate.",
      },
    ],
  },
  {
    category: "Account & Privacy",
    items: [
      {
        q: "How do I change my brand color?",
        a: "Go to Settings → Studio tab → Brand Color. Pick from presets or enter a custom hex code. The change applies instantly across your entire studio.",
      },
      {
        q: "Can I make my sketchbook private?",
        a: "Yes — set visibility to 'Private' when creating or editing. Private sketchbooks are only accessible via a secret link that you share manually.",
      },
      {
        q: "How do I delete my account?",
        a: "Please contact our support team via the form below. Account deletion permanently removes all your sketchbooks, pages, and earnings and cannot be undone.",
      },
    ],
  },
  {
    category: "Storage & Plans",
    items: [
      {
        q: "How much storage do I get?",
        a: "Free plan includes 500MB. Premium plan includes 10GB. Storage is shown in your dashboard sidebar and Settings → Account tab.",
      },
      {
        q: "What happens if I exceed my storage limit?",
        a: "You'll receive a notification at 80% capacity. Once full, you won't be able to upload new pages until you upgrade or delete existing content.",
      },
    ],
  },
];

const FaqItem = ({ item, brand, isOpen, onToggle }) => (
  <div className="border-b border-gray-100 last:border-0">
    <button
      onClick={onToggle}
      className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-gray-50 transition-colors"
    >
      <span
        className="text-[13px] md:text-[14px] font-semibold transition-colors"
        style={{ color: isOpen ? brand : "#0F172A" }}
      >
        {item.q}
      </span>
      <ChevronDown
        size={16}
        className="text-[#8895A6] flex-shrink-0 transition-transform duration-200"
        style={{ transform: isOpen ? "rotate(180deg)" : "rotate(0deg)" }}
      />
    </button>
    {isOpen && (
      <div className="px-5 pb-4">
        <p className="text-[13px] text-[#8895A6] leading-relaxed">{item.a}</p>
      </div>
    )}
  </div>
);

const SupportPage = ({ brand = "#6366F1" }) => {
  const navigate = useNavigate();
  const [openItem, setOpenItem] = useState(null);
  const [search, setSearch]     = useState("");
  const [form, setForm]         = useState({ subject: "", message: "" });
  const [loading, setLoading]   = useState(false);
  const [sent, setSent]         = useState(false);

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const filtered = FAQ.map((cat) => ({
    ...cat,
    items: cat.items.filter(
      (item) =>
        !search ||
        item.q.toLowerCase().includes(search.toLowerCase()) ||
        item.a.toLowerCase().includes(search.toLowerCase())
    ),
  })).filter((cat) => cat.items.length > 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.subject.trim() || !form.message.trim()) {
      toast.error("Please fill in all fields");
      return;
    }
    setLoading(true);
    try {
      const res = await axiosInstance.post("/artist/support", form);
      toast.success(res.data.message);
      setSent(true);
      setForm({ subject: "", message: "" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send message");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full border-2 border-[#E2E8F0] rounded-xl px-4 py-3 text-[13px] outline-none transition-all text-[#0F172A] placeholder:text-[#9DAABB] bg-white font-poppins";

  return (
    <main className="flex-1 px-4 md:px-8 py-6 md:py-8 max-w-3xl mx-auto w-full">

      {/* Header */}
      <div className="mb-6 md:mb-8">
        <h2 className="text-[20px] md:text-[24px] font-bold text-[#0F172A] tracking-tight">
          Help & Support
        </h2>
        <p className="text-[#8895A6] text-[12px] md:text-[13px] mt-0.5">
          Find answers or get in touch with our team
        </p>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-8">
        {[
          {
            icon: <MessageCircle size={18} />,
            label: "Contact us",
            sub: "Avg. reply in 24hrs",
            action: () => document.getElementById("contact-form")?.scrollIntoView({ behavior: "smooth" }),
          },
          {
            icon: <Mail size={18} />,
            label: "Email support",
            sub: "sketchify@support.com",
            action: () => window.open("mailto:sketchify.platform@gmail.com"),
          },
          {
            icon: <ExternalLink size={18} />,
            label: "Documentation",
            sub: "Guides & tutorials",
            action: () => window.open("/help", "_blank", "noopener,noreferrer"),
          },
        ].map(({ icon, label, sub, action }) => (
          <button
            key={label}
            onClick={action}
            className="flex items-center gap-3 p-4 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-gray-200 transition-all text-left group"
          >
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110"
              style={{ backgroundColor: `${brand}15`, color: brand }}
            >
              {icon}
            </div>
            <div>
              <p className="text-[13px] font-semibold text-[#0F172A]">{label}</p>
              <p className="text-[11px] text-[#8895A6]">{sub}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9DAABB]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
        </svg>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search FAQs..."
          className={`${inputClass} pl-11`}
          style={{ borderColor: search ? brand : undefined }}
        />
      </div>

      {/* FAQ */}
      {filtered.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-[#8895A6] text-[14px]">No results for "{search}"</p>
          <button onClick={() => setSearch("")} className="text-[13px] font-semibold mt-2" style={{ color: brand }}>
            Clear search
          </button>
        </div>
      ) : (
        <div className="space-y-4 mb-10">
          {filtered.map((cat) => (
            <div key={cat.category} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-5 py-3 border-b border-gray-100" style={{ backgroundColor: `${brand}08` }}>
                <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: brand }}>
                  {cat.category}
                </p>
              </div>
              {cat.items.map((item, i) => (
                <FaqItem
                  key={i}
                  item={item}
                  brand={brand}
                  isOpen={openItem === `${cat.category}-${i}`}
                  onToggle={() =>
                    setOpenItem(openItem === `${cat.category}-${i}` ? null : `${cat.category}-${i}`)
                  }
                />
              ))}
            </div>
          ))}
        </div>
      )}

      {/* Contact form */}
      <div id="contact-form" className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 md:p-7">
        <h3 className="text-[16px] font-bold text-[#0F172A] mb-1">Still need help?</h3>
        <p className="text-[#8895A6] text-[13px] mb-5">
          Send us a message and we'll get back to you within 24 hours.
        </p>

        {sent ? (
          <div className="flex flex-col items-center justify-center py-8 rounded-2xl text-center" style={{ backgroundColor: `${brand}08` }}>
            <div className="w-14 h-14 rounded-full flex items-center justify-center mb-4 shadow-lg" style={{ backgroundColor: brand, boxShadow: `0 4px 14px ${brand}40` }}>
              <Send size={22} className="text-white" />
            </div>
            <p className="text-[15px] font-bold text-[#0F172A] mb-1">Message sent!</p>
            <p className="text-[13px] text-[#8895A6]">We'll reply to your email within 24 hours.</p>
            <button onClick={() => setSent(false)} className="mt-4 text-[12px] font-semibold" style={{ color: brand }}>
              Send another message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[12px] md:text-[13px] font-semibold text-[#0F172A] mb-1.5">Subject</label>
              <input
                value={form.subject}
                onChange={(e) => set("subject", e.target.value)}
                placeholder="e.g. I can't upload my pages"
                className={inputClass}
                style={{ borderColor: form.subject ? brand : undefined }}
              />
            </div>
            <div>
              <label className="block text-[12px] md:text-[13px] font-semibold text-[#0F172A] mb-1.5">Message</label>
              <textarea
                value={form.message}
                onChange={(e) => set("message", e.target.value)}
                placeholder="Describe your issue in detail..."
                rows={5}
                maxLength={2000}
                className={`${inputClass} resize-none`}
                style={{ borderColor: form.message ? brand : undefined }}
              />
              <p className="text-[10px] text-[#9DAABB] mt-1 text-right">{form.message.length}/2000</p>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 px-6 py-3 rounded-xl text-white font-bold text-[13px] transition-all disabled:opacity-60"
                style={{ backgroundColor: brand, boxShadow: `0 4px 14px ${brand}40` }}
                onMouseEnter={(e) => e.currentTarget.style.opacity = "0.88"}
                onMouseLeave={(e) => e.currentTarget.style.opacity = "1"}
              >
                {loading ? <><Loader2 size={14} className="animate-spin" /> Sending...</> : <><Send size={14} /> Send Message</>}
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
};

export default SupportPage;
