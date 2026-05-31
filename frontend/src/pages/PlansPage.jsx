import React from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { Star, X } from "lucide-react";
import ForArtistsPlans from "../components/ForArtistsPlans";
import SketchifyWordmark from "../components/SketchifyWordmark";
import "../styles/theme.css";

export default function PlansPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, token } = useSelector((state) => state.auth);
  const isLoggedIn = Boolean(token && user);

  const handleClose = () => {
    if (window.opener) {
      window.close();
      return;
    }
    navigate("/");
  };

  const handlePlanAction = (planId) => {
    if (planId === "pro") {
      if (isLoggedIn && user?.is_artist) {
        navigate("/artist/pro");
        return;
      }
      if (isLoggedIn && !user?.is_artist) {
        navigate("/become-artist");
        return;
      }
      navigate("/auth", { state: { redirect: "/artist/pro" } });
      return;
    }

    if (isLoggedIn) {
      navigate(user?.is_artist ? "/artist" : "/user");
      return;
    }
    navigate("/auth", { state: { redirect: "/user" } });
  };

  return (
    <div className="min-h-screen w-full bg-white font-[family-name:var(--font-family)] text-[#0F172A]">
      <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-6 py-8 md:px-10 md:py-12">
        <div className="mb-10 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="text-xl font-bold tracking-tight text-[#0F172A] transition hover:opacity-80"
          >
            <SketchifyWordmark accentClassName="text-[#6f63ff]" />
          </button>
          <button
            type="button"
            onClick={handleClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-[#8895A6] transition hover:border-gray-300 hover:text-[#0F172A]"
            aria-label={t("public_landing.plans.close", { defaultValue: "Close" })}
          >
            <X size={18} />
          </button>
        </div>

        <div className="mx-auto mb-10 max-w-2xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-[12px] font-bold uppercase tracking-widest text-indigo-700">
            <Star size={12} fill="currentColor" />
            {t("public_landing.plans.badge", { defaultValue: "Artist Plans" })}
          </div>
          <h1 className="text-[32px] font-extrabold leading-tight tracking-tight text-[#0F172A] md:text-[40px]">
            {t("public_landing.plans.page_title", {
              defaultValue: "Plans for",
            })}{" "}
            <span className="bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">
              {t("public_landing.plans.page_title_accent", {
                defaultValue: "Artists",
              })}
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-[#8895A6] md:text-[17px]">
            {t("public_landing.plans.page_subtitle", {
              defaultValue:
                "Start free on Studio Basic, then upgrade to Sketchify Pro when you are ready to sell more on the marketplace.",
            })}
          </p>
        </div>

        <ForArtistsPlans variant="page" onPlanAction={handlePlanAction} />

        <section className="mx-auto mt-10 w-full max-w-3xl pb-6">
          <div className="rounded-3xl border border-gray-100 bg-[#F8FAFC] p-6 md:p-8">
            <h2 className="text-[18px] font-bold text-[#0F172A]">
              {t("public_landing.plans.faq_title", {
                defaultValue: "Common questions",
              })}
            </h2>
            <dl className="mt-5 space-y-5">
              <div>
                <dt className="text-[14px] font-bold text-[#0F172A]">
                  {t("public_landing.plans.faq_1_q", {
                    defaultValue: "Can I start for free?",
                  })}
                </dt>
                <dd className="mt-1.5 text-[13.5px] leading-relaxed text-[#8895A6]">
                  {t("public_landing.plans.faq_1_a", {
                    defaultValue:
                      "Yes. Studio Basic is free and includes 500 MB storage plus up to 2 marketplace listings.",
                  })}
                </dd>
              </div>
              <div>
                <dt className="text-[14px] font-bold text-[#0F172A]">
                  {t("public_landing.plans.faq_2_q", {
                    defaultValue: "What does Pro unlock?",
                  })}
                </dt>
                <dd className="mt-1.5 text-[13.5px] leading-relaxed text-[#8895A6]">
                  {t("public_landing.plans.faq_2_a", {
                    defaultValue:
                      "Sketchify Pro adds unlimited listings, 10 GB storage, a lower 15% platform fee, and boosted marketplace visibility.",
                  })}
                </dd>
              </div>
              <div>
                <dt className="text-[14px] font-bold text-[#0F172A]">
                  {t("public_landing.plans.faq_3_q", {
                    defaultValue: "Can I cancel anytime?",
                  })}
                </dt>
                <dd className="mt-1.5 text-[13.5px] leading-relaxed text-[#8895A6]">
                  {t("public_landing.plans.faq_3_a", {
                    defaultValue:
                      "Yes. Pro is billed monthly or yearly and you can manage or cancel your subscription from the artist studio.",
                  })}
                </dd>
              </div>
            </dl>
          </div>
        </section>
      </main>
    </div>
  );
}
