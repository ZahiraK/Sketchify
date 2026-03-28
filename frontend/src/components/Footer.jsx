import React from "react";

export default function Footer() {
  return (
    <footer className="bg-white pb-12 pt-24">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-14 text-3xl font-bold tracking-tight">Sketchify</div>
        <div className="mb-16 grid gap-10 sm:grid-cols-2 md:grid-cols-5">
          <div>
            <h5 className="mb-6 text-sm font-bold uppercase tracking-widest text-gray-900">Product</h5>
            <ul className="space-y-4 text-sm text-gray-500">
              <li><a href="/contact-us" className="hover:text-[#6f63ff]">Contact Us</a></li>
              <li><a href="/shipping-delivery" className="hover:text-[#6f63ff]">Shipping &amp; Delivery</a></li>
              <li><a href="/shipping-delivery" className="hover:text-[#6f63ff]">Returns &amp; Exchanges</a></li>
              <li><a href="/size-guide" className="hover:text-[#6f63ff]">Size Guide</a></li>
              <li><a href="/help-center" className="hover:text-[#6f63ff]">FAQ / Help Center</a></li>
            </ul>
          </div>
          <div>
            <h5 className="mb-6 text-sm font-bold uppercase tracking-widest text-gray-900">About Us</h5>
            <ul className="space-y-4 text-sm text-gray-500">
              <li><a href="/our-story" className="hover:text-[#6f63ff]">Our Story</a></li>
              <li><a href="/sustainability" className="hover:text-[#6f63ff]">Sustainability</a></li>
              <li><a href="/careers" className="hover:text-[#6f63ff]">Careers</a></li>
              <li><a href="/press" className="hover:text-[#6f63ff]">Press / Media</a></li>
              <li><a href="/affiliates" className="hover:text-[#6f63ff]">Affiliate Program</a></li>
            </ul>
          </div>
          <div>
            <h5 className="mb-6 text-sm font-bold uppercase tracking-widest text-gray-900">Legal</h5>
            <ul className="space-y-4 text-sm text-gray-500">
              <li><a href="/privacy" className="hover:text-[#6f63ff]">Privacy Policy</a></li>
              <li><a href="/terms" className="hover:text-[#6f63ff]">Terms of Service</a></li>
              <li><a href="/cookies" className="hover:text-[#6f63ff]">Cookie Policy</a></li>
              <li><a href="/shipping-policy" className="hover:text-[#6f63ff]">Shipping Policy</a></li>
              <li><a href="/accessibility" className="hover:text-[#6f63ff]">Accessibility Statement</a></li>
            </ul>
          </div>
          <div>
            <h5 className="mb-6 text-sm font-bold uppercase tracking-widest text-gray-900">Contact Info</h5>
            <ul className="space-y-4 text-sm text-gray-500">
              <li>Email: sketchify.plateforme@gmail.com</li>
              <li>Phone: +212 6 xx xx xx xx</li>
              <li>Mon–Fri, 9am–6pm EST</li>
              <li>Live Chat Available</li>
            </ul>
          </div>
          <div>
            <h5 className="mb-6 text-sm font-bold uppercase tracking-widest text-gray-900">Newsletter</h5>
            <p className="mb-6 text-sm text-gray-500">
              Be first to know about new drops, exclusive offers, and style tips
            </p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm outline-none focus:border-[#6f63ff]"
              />
              <button className="rounded-lg bg-[#6f63ff] px-5 py-2 text-sm font-bold text-white hover:bg-[#5a45d1]">
                Subscribe
              </button>
            </div>
          </div>
        </div>
        <div className="border-t border-gray-100 pt-8 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} Sketchify. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
