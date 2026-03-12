import React from "react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200">
      <div className="mx-auto max-w-6xl px-4 py-14">
        {/* Top grid like the picture */}
        <div className="grid gap-10 md:grid-cols-5">
          {/* Brand */}
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">Sketchify</h3>
          </div>

          {/* Product */}
          <FooterCol
            title="Product"
            links={[
              { text: "Contact Us", to: "/contact" },
              { text: "Shipping & Delivery", to: "/shipping-delivery" },
              { text: "Returns & Exchanges", to: "/returns-exchanges" },
              { text: "Size Guide", to: "/size-guide" },
              { text: "FAQ / Help Center", to: "/help-center" },
              { text: "Order Tracking", to: "/order-tracking" },
            ]}
          />

          {/* About Us */}
          <FooterCol
            title="About Us"
            links={[
              { text: "Our Story", to: "/our-story" },
              { text: "Sustainability", to: "/sustainability" },
              { text: "Careers", to: "/careers" },
              { text: "Press / Media", to: "/press-media" },
              { text: "Affiliate", to: "/affiliate" },
              { text: "Program", to: "/program" },
            ]}
          />

          {/* Legal */}
          <FooterCol
            title="Legal"
            links={[
              { text: "Privacy Policy", to: "/privacy-policy" },
              { text: "Terms of Service", to: "/terms-of-service" },
              { text: "Cookie Policy", to: "/cookie-policy" },
              { text: "Refund Policy", to: "/refund-policy" },
              { text: "Shipping Policy", to: "/shipping-policy" },
              { text: "Accessibility", to: "/accessibility" },
              { text: "Statement", to: "/statement" },
            ]}
          />

          {/* Right side: Contact info + Newsletter (same column like picture) */}
          <div className="space-y-8">
            {/* Contact Info */}
            <div>
              <h4 className="text-xs font-semibold text-slate-900">
                Contact Info
              </h4>

              <ul className="mt-4 space-y-2 text-xs text-slate-500">
                <li className="leading-5">
                  <span className="text-slate-600">Email:</span>{" "}
                  <a
                    href="mailto:sketchify.plateforme@gmail.com"
                    className="underline underline-offset-2 hover:text-slate-700"
                  >
                    sketchify.plateforme@gmail.com
                  </a>
                </li>

                <li className="leading-5">
                  <span className="text-slate-600">Phone:</span>{" "}
                  <a href="tel:+212600000000" className="hover:text-slate-700">
                    +212 6 xx xx xx xx
                  </a>
                </li>

                <li className="leading-5">
                  <span className="text-slate-600">Business Hours:</span>
                  <div className="mt-1">
                    <div>Mon–Fri, 9am–6pm</div>
                    <div>EST</div>
                    <div>Live Chat Available</div>
                  </div>
                </li>
              </ul>
            </div>

            {/* Newsletter */}
            <div>
              <h4 className="text-xs font-semibold text-slate-900">
                Subscribe To Our E-mail Newsletter
              </h4>
              <p className="mt-3 text-xs text-slate-500 leading-5">
                Be the first to know about new drops, exclusive offers, and
                style tips
              </p>

              <form
                className="mt-4 flex items-center gap-3"
                onSubmit={(e) => e.preventDefault()}
              >
                <input
                  type="email"
                  required
                  placeholder="Enter your email"
                  className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
                <button
                  type="submit"
                  className="h-9 shrink-0 rounded-md bg-[#6567f1] px-4 text-xs font-semibold text-white shadow-sm hover:bg-[#5757e8] focus:outline-none focus:ring-2 focus:ring-[#6567f1]/20"
                >
                  Subscribe
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Optional bottom line (you can remove if you want exactly the picture) */}
        <div className="mt-12 border-t border-slate-200 pt-6 text-xs text-slate-500">
          © {new Date().getFullYear()} Sketchify. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }) {
  return (
    <div>
      <h4 className="text-xs font-semibold text-slate-900">{title}</h4>

      <ul className="mt-4 space-y-2 text-xs text-slate-500">
        {links.map((item) => (
          <li key={item.text}>
            <Link to={item.to} className="hover:text-slate-700">
              {item.text}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
