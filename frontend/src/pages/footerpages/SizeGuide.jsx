import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

export default function SizeGuide() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("apparel");
  const [measurementSystem, setMeasurementSystem] = useState("inches");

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
                {t('footer_pages.size_guide.title')}
              </h1>
              <p className="text-white/80 text-lg font-medium">
                {t('footer_pages.size_guide.subtitle')}
              </p>
            </div>
          </section>

          {/* Navigation Controls */}
          <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
            <div className="flex overflow-x-auto pb-2 w-full sm:w-auto gap-2 border-b border-slate-200">
              {[
                { id: "apparel", label: t('footer_pages.size_guide.tab_apparel') },
                { id: "prints", label: t('footer_pages.size_guide.tab_prints') },
                { id: "accessories", label: t('footer_pages.size_guide.tab_accessories') },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 font-bold whitespace-nowrap transition-colors ${
                    activeTab === tab.id
                      ? "text-[#6567f1] border-b-2 border-[#6567f1]"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex bg-slate-200 p-1 rounded-lg w-full sm:w-auto">
              {["inches", "cm"].map((sys) => (
                <button
                  key={sys}
                  onClick={() => setMeasurementSystem(sys)}
                  className={`flex-1 sm:flex-none px-4 py-1.5 rounded-md text-sm font-bold uppercase transition-all ${
                    measurementSystem === sys
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  {sys === "inches" ? t('footer_pages.size_guide.unit_inches') : t('footer_pages.size_guide.unit_cm')}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-8 shadow-sm">
            {activeTab === "apparel" && (
              <div className="space-y-8 animate-fadeIn">
                <div className="grid md:grid-cols-2 gap-8 items-center mb-8">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900 mb-4">
                      {t('footer_pages.size_guide.how_to_measure')}
                    </h2>
                    <ul className="space-y-4">
                      <li className="flex gap-4">
                        <div className="w-8 h-8 rounded-full bg-[#6567f1]/10 text-[#6567f1] flex items-center justify-center font-bold flex-shrink-0">
                          A
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900">{t('footer_pages.size_guide.measurement_length')}</h4>
                          <p className="text-sm text-slate-600">
                            {t('footer_pages.size_guide.measurement_length_desc')}
                          </p>
                        </div>
                      </li>
                      <li className="flex gap-4">
                        <div className="w-8 h-8 rounded-full bg-[#6567f1]/10 text-[#6567f1] flex items-center justify-center font-bold flex-shrink-0">
                          B
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900">{t('footer_pages.size_guide.measurement_width')}</h4>
                          <p className="text-sm text-slate-600">
                            {t('footer_pages.size_guide.measurement_width_desc')}
                          </p>
                        </div>
                      </li>
                    </ul>
                    <div className="mt-6 p-4 bg-slate-50 rounded-lg text-sm text-slate-600 border border-slate-100">
                      {t('footer_pages.size_guide.pro_tip')}
                    </div>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-8 flex items-center justify-center border border-slate-100">
                    {/* Placeholder for measurement illustration */}
                    <div className="text-center text-slate-400">
                      <svg
                        className="w-32 h-32 mx-auto mb-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      >
                        <path d="M7 4V20M17 4V20M4 7H20M4 17H20" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                      <p className="font-medium">{t('footer_pages.size_guide.measurement_illustration')}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-4">
                    {t('footer_pages.size_guide.unisex_classic_tee')}
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b-2 border-slate-200">
                          <th className="p-4 font-bold text-slate-900">{t('footer_pages.size_guide.table_size')}</th>
                          <th className="p-4 font-bold text-slate-900">
                            {t('footer_pages.size_guide.table_length')} ({measurementSystem})
                          </th>
                          <th className="p-4 font-bold text-slate-900">
                            {t('footer_pages.size_guide.table_width')} ({measurementSystem})
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {[
                          { size: "S", l_in: "28", w_in: "18", l_cm: "71.1", w_cm: "45.7" },
                          { size: "M", l_in: "29", w_in: "20", l_cm: "73.7", w_cm: "50.8" },
                          { size: "L", l_in: "30", w_in: "22", l_cm: "76.2", w_cm: "55.9" },
                          { size: "XL", l_in: "31", w_in: "24", l_cm: "78.7", w_cm: "61.0" },
                          { size: "2XL", l_in: "32", w_in: "26", l_cm: "81.3", w_cm: "66.0" },
                          { size: "3XL", l_in: "33", w_in: "28", l_cm: "83.8", w_cm: "71.1" },
                        ].map((row) => (
                          <tr key={row.size} className="hover:bg-slate-50 transition-colors">
                            <td className="p-4 font-bold text-slate-900">
                              {row.size}
                            </td>
                            <td className="p-4 text-slate-600">
                              {measurementSystem === "inches" ? row.l_in : row.l_cm}
                            </td>
                            <td className="p-4 text-slate-600">
                              {measurementSystem === "inches" ? row.w_in : row.w_cm}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "prints" && (
              <div className="space-y-8 animate-fadeIn">
                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-slate-900 mb-4">
                    {t('footer_pages.size_guide.standard_print_sizes')}
                  </h2>
                  <p className="text-slate-600">
                    {t('footer_pages.size_guide.print_sizes_desc')}
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[
                    { name: t('footer_pages.size_guide.small_art_print'), in: "8 x 10", cm: "20.3 x 25.4" },
                    { name: t('footer_pages.size_guide.medium_poster'), in: "16 x 20", cm: "40.6 x 50.8" },
                    { name: t('footer_pages.size_guide.large_gallery'), in: "24 x 36", cm: "61.0 x 91.4" },
                  ].map((size) => (
                    <div
                      key={size.name}
                      className="border border-slate-200 rounded-xl p-6 text-center hover:border-[#6567f1]/40 transition-colors"
                    >
                      <div className="aspect-[4/5] bg-slate-50 rounded-lg border-2 border-dashed border-slate-200 mb-4 flex items-center justify-center">
                        <span className="text-slate-400 font-medium">
                          {size.name}
                        </span>
                      </div>
                      <h3 className="font-bold text-slate-900 mb-1">
                        {size.name}
                      </h3>
                      <p className="text-[#6567f1] font-bold text-lg">
                        {measurementSystem === "inches" ? `${size.in}"` : `${size.cm} cm`}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "accessories" && (
              <div className="space-y-8 animate-fadeIn text-center py-12">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                  <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-slate-900 mb-2">{t('footer_pages.size_guide.one_size_fits_all')}</h2>
                <p className="text-slate-500 max-w-md mx-auto">
                    {t('footer_pages.size_guide.accessories_desc')}
                </p>
              </div>
            )}
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}
