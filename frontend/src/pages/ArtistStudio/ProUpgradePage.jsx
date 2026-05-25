import React, { useState } from "react";
import { Check, Star, Zap, Image as ImageIcon, Sparkles, TrendingUp, HelpCircle } from "lucide-react";
import { useSelector } from "react-redux";
import axiosInstance from "../../api/axios";
import toast from "react-hot-toast";

const ProUpgradePage = () => {
  const { user } = useSelector(state => state.auth);
  const [billing, setBilling] = useState("yearly");
  const [loading, setLoading] = useState(false);

  const isPro = user?.account_plan === "premium";

  const handleUpgrade = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.post("/pro/subscribe", {
        interval: billing
      });
      if (res.data.checkout_url) {
        window.location.href = res.data.checkout_url;
      } else {
        toast.error("Failed to generate checkout link.");
      }
    } catch {
      toast.error("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handlePortal = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.post("/pro/portal");
      window.location.href = res.data.portal_url;
    } catch {
      toast.error("Failed to open billing portal.");
    } finally {
      setLoading(false);
    }
  };

  const features = [
    { icon: <Zap size={18} className="text-amber-500" />, title: "Unlimited Sketchbooks", desc: "Upload and publish as many sketchbooks as you want." },
    { icon: <Sparkles size={18} className="text-purple-500" />, title: "Boosted Marketplace Ranking", desc: "Show up higher in browse results and get the 'Pro Artist' badge." },
    { icon: <TrendingUp size={18} className="text-green-500" />, title: "Lower Platform Fees", desc: "Keep 85% of your earnings instead of 80%." },
    { icon: <ImageIcon size={18} className="text-blue-500" />, title: "Priority AI Processing", desc: "Jump the queue for AI artwork verification and thumbnail generation." },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 mb-4 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-[12px] font-bold uppercase tracking-widest">
          <Star size={12} fill="currentColor" />
          Sketchify Pro
        </div>
        <h1 className="text-[32px] md:text-[40px] font-extrabold text-[#0F172A] leading-tight mb-4 tracking-tight">
          Level up your <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-500">art career</span>
        </h1>
        <p className="text-[15px] md:text-[17px] text-[#8895A6] leading-relaxed">
          Get unlimited uploads, lower marketplace fees, and priority features designed for professional artists who want to earn more doing what they love.
        </p>
      </div>

      {isPro ? (
        <div className="bg-white rounded-3xl p-8 border border-gray-200 shadow-sm text-center max-w-xl mx-auto">
          <div className="w-16 h-16 bg-green-100 text-green-600 rounded-2xl flex items-center justify-center mx-auto mb-5">
            <Check size={32} strokeWidth={3} />
          </div>
          <h2 className="text-[24px] font-bold text-[#0F172A] mb-2">You are a Pro Artist</h2>
          <p className="text-[#8895A6] text-[15px] mb-8">
            Thank you for being a Sketchify Pro member. Your plan gives you unlimited marketplace listings, lower fees, and all premium features.
          </p>
          <button
            onClick={handlePortal}
            disabled={loading}
            className="px-8 py-3.5 bg-[#0F172A] text-white font-bold rounded-xl hover:bg-black transition-all shadow-md active:scale-95 disabled:opacity-70"
          >
            {loading ? "Loading Portal..." : "Manage Subscription"}
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-[1fr_380px] gap-8 items-start">
          
          {/* Features Left Side */}
          <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm h-full">
            <h3 className="text-[20px] font-bold text-[#0F172A] mb-6">Everything you get</h3>
            <div className="space-y-6">
              {features.map((f, i) => (
                <div key={i} className="flex gap-4">
                  <div className="w-10 h-10 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center flex-shrink-0">
                    {f.icon}
                  </div>
                  <div>
                    <h4 className="text-[15px] font-bold text-[#0F172A] mb-1">{f.title}</h4>
                    <p className="text-[13.5px] text-[#8895A6] leading-relaxed">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="my-8 h-px bg-gray-100" />
            
            <div className="flex gap-3 items-start text-indigo-700 bg-indigo-50 p-4 rounded-2xl">
              <HelpCircle size={20} className="flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-[13px] mb-1">Make your money back</h4>
                <p className="text-[12px] opacity-90 leading-relaxed">
                  Selling just one sketchbook a month covers your subscription cost, thanks to the 5% reduction in marketplace fees.
                </p>
              </div>
            </div>
          </div>

          {/* Pricing Card */}
          <div className="bg-[#0F172A] text-white rounded-3xl p-8 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            
            {/* Billing Toggle */}
            <div className="bg-white/10 p-1 rounded-xl flex relative z-10 mb-8">
              <button
                className={`flex-1 py-2 text-[13px] font-bold rounded-lg transition-all ${billing === "monthly" ? "bg-white text-[#0F172A] shadow-sm" : "text-white/70 hover:text-white"}`}
                onClick={() => setBilling("monthly")}
              >
                Monthly
              </button>
              <button
                className={`flex-1 py-2 text-[13px] font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${billing === "yearly" ? "bg-white text-[#0F172A] shadow-sm" : "text-white/70 hover:text-white"}`}
                onClick={() => setBilling("yearly")}
              >
                Yearly <span className="px-1.5 py-0.5 bg-indigo-100 text-indigo-700 text-[9px] rounded-md uppercase tracking-wider">Save 33%</span>
              </button>
            </div>

            <div className="relative z-10 space-y-8">
              <div>
                <p className="text-white/60 text-[13px] font-bold mb-2 uppercase tracking-widest">Pricing</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-[48px] font-extrabold leading-none">
                    ${billing === "yearly" ? "6.66" : "9.99"}
                  </span>
                  <span className="text-white/50 text-[15px] font-medium">/ mo</span>
                </div>
                {billing === "yearly" && (
                  <p className="text-green-400 text-[13px] font-semibold mt-2">
                    Billed $79.99 once per year.
                  </p>
                )}
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Check size={18} className="text-green-400" />
                  <span className="text-[14.5px] font-medium">Cancel anytime</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check size={18} className="text-green-400" />
                  <span className="text-[14.5px] font-medium">Secure payment via Stripe</span>
                </div>
              </div>

              <button
                onClick={handleUpgrade}
                disabled={loading}
                className="w-full py-4 bg-indigo-500 hover:bg-indigo-400 text-white text-[15px] font-bold rounded-xl transition-all shadow-[0_4px_20px_rgba(99,102,241,0.4)] active:scale-95 disabled:opacity-70 flex items-center justify-center"
              >
                {loading ? "Preparing Checkout..." : `Get Pro ${billing === "yearly" ? "Yearly" : "Monthly"}`}
              </button>
            </div>
          </div>

        </div>
      )}
    </div>
  );
};

export default ProUpgradePage;
