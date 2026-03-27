import React, { useEffect } from "react";

const FORMATS = [
  { value: "A4",        label: "A4",        sub: "210 × 297 mm", aspect: "3/4"  },
  { value: "A5",        label: "A5",        sub: "148 × 210 mm", aspect: "3/4"  },
  { value: "A3",        label: "A3",        sub: "297 × 420 mm", aspect: "3/4"  },
  { value: "square",    label: "Square",    sub: "Equal sides",  aspect: "1/1"  },
  { value: "landscape", label: "Landscape", sub: "Wide format",  aspect: "4/3"  },
];

const Step1BasicInfo = ({ data, setData, brand, forceErrors }) => {
  const set = (key, val) => setData((p) => ({ ...p, [key]: val }));

  const titleError =
    forceErrors && data.title.trim().length < 3
      ? data.title.trim().length === 0
        ? "Sketchbook title is required."
        : "Title must be at least 3 characters."
      : "";

  useEffect(() => {
    document.getElementById("sketchbook-title-input")?.focus();
  }, []);

  return (
    <div className="flex flex-col gap-8 py-4 animate-fadeIn">

      {/* ── Title ─────────────────────────────────────────────────────────────── */}
      <div>
        <label className="block text-[13px] font-bold text-[#0F172A] mb-2">
          Sketchbook Title <span className="text-red-400">*</span>
        </label>
        <input
          id="sketchbook-title-input"
          value={data.title}
          onChange={(e) => set("title", e.target.value)}
          placeholder="e.g. Morocco Sketchbook Vol. 1"
          maxLength={100}
          className={`w-full border-2 rounded-2xl px-5 py-4 text-[15px] font-semibold outline-none transition-all text-[#0F172A] placeholder:text-[#9DAABB] placeholder:font-normal bg-white ${
            titleError
              ? "border-red-400 focus:border-red-400 bg-red-50/30"
              : "border-[#E2E8F0] focus:border-[var(--brand)]"
          }`}
          style={{ "--brand": brand }}
        />
        {titleError ? (
          <p className="text-red-500 text-[11px] mt-1.5 ml-1 font-medium flex items-center gap-1">
            <svg className="w-3 h-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            {titleError}
          </p>
        ) : (
          <p className="text-[11px] text-[#9DAABB] mt-1.5 ml-1">
            {data.title.length}/100 characters
          </p>
        )}
      </div>

      {/* ── Format ────────────────────────────────────────────────────────────── */}
      <div>
        <label className="block text-[13px] font-bold text-[#0F172A] mb-3">
          Paper Format
        </label>
        <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
          {FORMATS.map((fmt) => {
            const active = data.paper_format === fmt.value;
            return (
              <button
                key={fmt.value}
                type="button"
                onClick={() => set("paper_format", fmt.value)}
                className="flex flex-col items-center gap-2 p-3 rounded-2xl border-2 transition-all cursor-pointer"
                style={{
                  borderColor:     active ? brand : "#E2E8F0",
                  backgroundColor: active ? `${brand}0D` : "#fff",
                }}
              >
                {/* Format preview shape */}
                <div className="flex items-center justify-center w-full" style={{ height: 44 }}>
                  <div
                    className="rounded-sm border-2 transition-all"
                    style={{
                      borderColor:     active ? brand : "#CBD5E1",
                      backgroundColor: active ? `${brand}20` : "#F8FAFC",
                      aspectRatio:     fmt.aspect,
                      maxWidth:        fmt.aspect === "4/3" ? 40 : fmt.aspect === "1/1" ? 34 : 26,
                      maxHeight:       fmt.aspect === "4/3" ? 30 : fmt.aspect === "1/1" ? 34 : 36,
                      width:           "100%",
                    }}
                  />
                </div>
                <p className={`text-[12px] font-bold ${active ? "text-[#0F172A]" : "text-[#8895A6]"}`}>
                  {fmt.label}
                </p>
                <p className="text-[10px] text-[#9DAABB] leading-tight text-center hidden sm:block">
                  {fmt.sub}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Visibility ────────────────────────────────────────────────────────── */}
      <div>
        <label className="block text-[13px] font-bold text-[#0F172A] mb-3">
          Visibility
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { value: "public",  label: "Public",  sub: "Anyone can discover and view" },
            { value: "private", label: "Private", sub: "Only visible to you" },
          ].map((opt) => {
            const active = data.visibility === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => set("visibility", opt.value)}
                className="flex items-center gap-4 p-4 rounded-2xl border-2 transition-all text-left cursor-pointer"
                style={{
                  borderColor:     active ? brand : "#E2E8F0",
                  backgroundColor: active ? `${brand}0D` : "#fff",
                }}
              >
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{
                    backgroundColor: active ? `${brand}15` : "#F8FAFC",
                    border: `1.5px solid ${active ? brand : "#E2E8F0"}`,
                  }}
                >
                  {opt.value === "public" ? (
                    <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke={active ? brand : "#94A3B8"} strokeWidth={2}>
                      <circle cx="12" cy="12" r="10" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2 12h20M12 2a15.3 15.3 0 010 20M12 2a15.3 15.3 0 000 20" />
                    </svg>
                  ) : (
                    <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke={active ? brand : "#94A3B8"} strokeWidth={2}>
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M7 11V7a5 5 0 0110 0v4" />
                    </svg>
                  )}
                </div>
                <div className="flex-1">
                  <p className={`font-bold text-[14px] ${active ? "text-[#0F172A]" : "text-[#64748B]"}`}>
                    {opt.label}
                  </p>
                  <p className="text-[12px] text-[#8895A6] mt-0.5">{opt.sub}</p>
                </div>
                {/* Radio dot */}
                <div
                  className="w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0"
                  style={{ borderColor: active ? brand : "#CBD5E1" }}
                >
                  {active && <div className="w-2 h-2 rounded-full" style={{ backgroundColor: brand }} />}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Step1BasicInfo;
