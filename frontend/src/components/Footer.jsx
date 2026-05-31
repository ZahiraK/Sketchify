import React from "react";
import { useTranslation } from "react-i18next";
import SketchifyWordmark from "./SketchifyWordmark";

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="bg-white pb-12 pt-24">
      <div className="mx-auto max-w-7xl px-4">
        <SketchifyWordmark
          className="mb-14 block text-3xl font-bold tracking-tight text-[#0F172A]"
          accentClassName="text-[#6f63ff]"
        />
        <div className="mb-16 grid gap-10 sm:grid-cols-2 md:grid-cols-5">
          <div>
            <h5 className="mb-6 text-sm font-bold uppercase tracking-widest text-gray-900">{t("footer.product")}</h5>
            <ul className="space-y-4 text-sm text-gray-500">
              <li><a href="/contact" className="hover:text-[#6f63ff]">{t("footer.contact_us")}</a></li>
              <li><a href="/shipping-delivery" className="hover:text-[#6f63ff]">{t("footer.shipping")}</a></li>
              <li><a href="/shipping-delivery" className="hover:text-[#6f63ff]">{t("footer.returns")}</a></li>
              <li><a href="/size-guide" className="hover:text-[#6f63ff]">{t("footer.size_guide")}</a></li>
              <li><a href="/help" className="hover:text-[#6f63ff]">{t("footer.faq")}</a></li>
            </ul>
          </div>
          <div>
            <h5 className="mb-6 text-sm font-bold uppercase tracking-widest text-gray-900">{t("footer.about")}</h5>
            <ul className="space-y-4 text-sm text-gray-500">
              <li><a href="/our-story" className="hover:text-[#6f63ff]">{t("footer.our_story")}</a></li>
              <li><a href="/sustainability" className="hover:text-[#6f63ff]">{t("footer.sustainability")}</a></li>
              <li><a href="/careers" className="hover:text-[#6f63ff]">{t("footer.careers")}</a></li>
              <li><a href="/press" className="hover:text-[#6f63ff]">{t("footer.press")}</a></li>
              <li><a href="/affiliate" className="hover:text-[#6f63ff]">{t("footer.affiliates")}</a></li>
            </ul>
          </div>
          <div>
            <h5 className="mb-6 text-sm font-bold uppercase tracking-widest text-gray-900">{t("footer.legal")}</h5>
            <ul className="space-y-4 text-sm text-gray-500">
              <li><a href="/privacy" className="hover:text-[#6f63ff]">{t("footer.privacy")}</a></li>
              <li><a href="/terms" className="hover:text-[#6f63ff]">{t("footer.terms")}</a></li>
              <li><a href="/cookies" className="hover:text-[#6f63ff]">{t("footer.cookies")}</a></li>
              <li><a href="/shipping" className="hover:text-[#6f63ff]">{t("footer.shipping_policy")}</a></li>
              <li><a href="/accessibility" className="hover:text-[#6f63ff]">{t("footer.accessibility")}</a></li>
            </ul>
          </div>
          <div>
            <h5 className="mb-6 text-sm font-bold uppercase tracking-widest text-gray-900">{t("footer.contact_info")}</h5>
            <ul className="space-y-4 text-sm text-gray-500">
              <li>{t("footer.email")}: sketchify.plateform@gmail.com</li>
              <li>{t("footer.phone")}: +212 6 xx xx xx xx</li>
              <li>{t("footer.hours")}</li>
              <li>{t("footer.live_chat")}</li>
            </ul>
          </div>
          <div>
            <h5 className="mb-6 text-sm font-bold uppercase tracking-widest text-gray-900">{t("footer.newsletter")}</h5>
            <p className="mb-6 text-sm text-gray-500">
              {t("footer.newsletter_desc")}
            </p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder={t("footer.email_placeholder")}
                className="flex-1 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm outline-none focus:border-[#6f63ff]"
              />
              <button className="rounded-lg bg-[#6f63ff] px-5 py-2 text-sm font-bold text-white hover:bg-[#5a45d1]">
                {t("footer.subscribe")}
              </button>
            </div>
          </div>
        </div>
        <div className="border-t border-gray-100 pt-8 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} Sketchify. {t("footer.rights")}
        </div>
      </div>
    </footer>
  );
}
