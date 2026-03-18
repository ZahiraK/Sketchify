import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";

/**
 * CustomDropdown — replaces native <select> everywhere in the studio.
 *
 * Props:
 *  - options: [{ label: string, value: string }]
 *  - value: current selected value
 *  - onChange: (value) => void
 *  - brand: hex color string
 *  - prefix: optional label shown before selected value e.g. "Sort By :"
 *  - align: "left" | "right" — which side the menu opens from (default: "left")
 */
const CustomDropdown = ({
  options = [],
  value,
  onChange,
  brand = "#6366F1",
  prefix = "",
  align = "left",
  variant = "inline",  // "inline" = sort trigger | "field" = form input style
  className = "",
}) => {
  const [open, setOpen]     = useState(false);
  const containerRef        = useRef(null);

  const selected = options.find((o) => o.value === value);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  return (
    <div ref={containerRef} className={`relative ${className}`}>

      {/* Trigger button */}
      {variant === "field" ? (
        // Form field style — looks like the other inputs
        <button
          type="button"
          onClick={() => setOpen((p) => !p)}
          className="w-full flex items-center justify-between gap-2 border-2 rounded-xl px-3 md:px-4 py-2.5 md:py-3 text-[13px] font-semibold transition-all bg-white select-none"
          style={{
            borderColor: open ? brand : "#E2E8F0",
            color: selected?.value ? "#0F172A" : "#9DAABB",
          }}
        >
          <span>{selected?.label ?? "Select"}</span>
          <ChevronDown
            size={14}
            className="text-[#8895A6] transition-transform duration-200 flex-shrink-0"
            style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)" }}
          />
        </button>
      ) : (
        // Inline style — for sort by, filters etc.
        <button
          type="button"
          onClick={() => setOpen((p) => !p)}
          className="flex items-center gap-1.5 text-[13px] font-semibold transition-colors select-none"
          style={{ color: open ? brand : undefined }}
        >
          <svg className="w-4 h-4 text-[#8895A6]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 7h18M6 12h12M9 17h6" />
          </svg>
          {prefix && <span className="text-[#8895A6]">{prefix}</span>}
          <span style={{ color: open ? brand : "#0F172A" }}>
            {selected?.label ?? "Select"}
          </span>
          <ChevronDown
            size={14}
            className="text-[#8895A6] transition-transform duration-200"
            style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)" }}
          />
        </button>
      )}

      {/* Dropdown menu */}
      {open && (
        <div
          className={`absolute top-full mt-2 z-50 bg-white border border-gray-100 rounded-2xl shadow-xl overflow-hidden min-w-[180px] ${
            align === "right" ? "right-0" : "left-0"
          }`}
          style={{ boxShadow: "0 8px 30px rgba(0,0,0,0.10)" }}
        >
          {options.map((opt) => {
            const isActive = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => { onChange(opt.value); setOpen(false); }}
                className="w-full flex items-center justify-between gap-3 px-4 py-2.5 text-[13px] font-semibold transition-all text-left"
                style={
                  isActive
                    ? { color: brand, backgroundColor: `${brand}08` }
                    : { color: "#0F172A" }
                }
                onMouseEnter={(e) => {
                  if (!isActive) e.currentTarget.style.backgroundColor = "#F8FAFC";
                }}
                onMouseLeave={(e) => {
                  if (!isActive) e.currentTarget.style.backgroundColor = "";
                }}
              >
                <span>{opt.label}</span>
                {isActive && <Check size={14} style={{ color: brand }} strokeWidth={2.5} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CustomDropdown;