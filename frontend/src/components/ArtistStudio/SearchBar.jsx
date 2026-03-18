import React, { useState, useRef, useEffect, useCallback } from "react";
import { Search, BookOpen, FileImage, X, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../api/axios";

// ── Debounce hook ─────────────────────────────────────────────────────────────
const useDebounce = (value, delay = 300) => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
};

// ── Result Item ───────────────────────────────────────────────────────────────
const ResultItem = ({ result, brand, onSelect }) => {
  const isSketchbook = result.type === "sketchbook";

  return (
    <button
      onClick={() => onSelect(result)}
      className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition-colors text-left group"
    >
      {/* Thumbnail / Icon */}
      <div className="w-9 h-9 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100 flex items-center justify-center">
        {isSketchbook ? (
          result.cover?.image ? (
            <img src={result.cover.image} alt={result.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full" style={{ backgroundColor: result.cover?.color ?? "#3B82F6" }} />
          )
        ) : (
          result.thumbnail ? (
            <img src={result.thumbnail} alt={`Page ${result.order_index + 1}`} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: `${brand}15` }}>
              <FileImage size={14} style={{ color: brand }} />
            </div>
          )
        )}
      </div>

      {/* Text */}
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-semibold text-[#0F172A] truncate group-hover:text-[var(--brand)] transition-colors">
          {isSketchbook
            ? result.title
            : `Page ${result.order_index + 1} — ${result.sketchbook_title}`
          }
        </p>
        <p className="text-[11px] text-[#8895A6] truncate">
          {isSketchbook
            ? `${result.page_count} page${result.page_count !== 1 ? "s" : ""}${result.category ? ` · ${result.category}` : ""}`
            : result.sketchbook_title
          }
        </p>
      </div>

      {/* Type badge */}
      <span
        className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full flex-shrink-0"
        style={{ backgroundColor: `${brand}15`, color: brand }}
      >
        {isSketchbook ? "Book" : "Page"}
      </span>
    </button>
  );
};

// ── Section Header ────────────────────────────────────────────────────────────
const SectionHeader = ({ label, count }) => (
  <div className="flex items-center justify-between px-4 py-2 bg-gray-50 border-b border-gray-100">
    <span className="text-[10px] font-bold text-[#8895A6] uppercase tracking-wider">{label}</span>
    <span className="text-[10px] font-semibold text-[#8895A6]">{count}</span>
  </div>
);

// ── Main Component ────────────────────────────────────────────────────────────
const SearchBar = ({ brand = "#6366F1", className = "", placeholder = "Search sketchbooks..." }) => {
  const navigate   = useNavigate();
  const inputRef   = useRef(null);
  const wrapperRef = useRef(null);

  const [query, setQuery]       = useState("");
  const [results, setResults]   = useState(null);   // null = not searched yet
  const [loading, setLoading]   = useState(false);
  const [open, setOpen]         = useState(false);

  const debouncedQuery = useDebounce(query, 300);

  // ── Fetch results ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults(null);
      setOpen(false);
      return;
    }

    const fetch = async () => {
      setLoading(true);
      try {
        const res = await axiosInstance.get("/artist/search", { params: { q: debouncedQuery } });
        setResults(res.data);
        setOpen(true);
      } catch {
        setResults(null);
      } finally {
        setLoading(false);
      }
    };

    fetch();
  }, [debouncedQuery]);

  // ── Close on outside click ─────────────────────────────────────────────────
  useEffect(() => {
    const handler = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // ── Close on Escape ────────────────────────────────────────────────────────
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "Escape") { setOpen(false); inputRef.current?.blur(); }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  const handleSelect = (result) => {
    navigate(result.url);
    setQuery("");
    setOpen(false);
    setResults(null);
  };

  const handleClear = () => {
    setQuery("");
    setResults(null);
    setOpen(false);
    inputRef.current?.focus();
  };

  const hasResults = results && (results.sketchbooks?.length > 0 || results.pages?.length > 0);
  const isEmpty    = results && results.total === 0;

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>

      {/* Input */}
      <div
        className="flex items-center gap-2 bg-gray-50 border-2 rounded-xl px-3 py-2 transition-all"
        style={{ borderColor: open ? brand : "#E5E7EB" }}
      >
        {loading
          ? <Loader2 size={14} className="text-[#9DAABB] animate-spin flex-shrink-0" />
          : <Search size={14} className="text-[#9DAABB] flex-shrink-0" />
        }
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results && setOpen(true)}
          placeholder={placeholder}
          className="bg-transparent text-[13px] outline-none text-[#0F172A] placeholder:text-[#9DAABB] w-full font-poppins"
        />
        {query && (
          <button onClick={handleClear} className="flex-shrink-0 text-[#9DAABB] hover:text-[#0F172A] transition-colors">
            <X size={13} />
          </button>
        )}
      </div>

      {/* Dropdown */}
      {open && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl border border-gray-100 shadow-xl z-50 overflow-hidden max-h-[400px] overflow-y-auto">

          {/* No results */}
          {isEmpty && (
            <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center mb-3"
                style={{ backgroundColor: `${brand}15` }}
              >
                <Search size={16} style={{ color: brand }} />
              </div>
              <p className="text-[13px] font-semibold text-[#0F172A] mb-1">
                No results for "{results.query}"
              </p>
              <p className="text-[11px] text-[#8895A6]">
                Try searching by title or technique
              </p>
            </div>
          )}

          {/* Sketchbooks section */}
          {hasResults && results.sketchbooks?.length > 0 && (
            <div>
              <SectionHeader label="Sketchbooks" count={results.sketchbooks.length} />
              {results.sketchbooks.map((result) => (
                <ResultItem
                  key={`sketchbook-${result.id}`}
                  result={result}
                  brand={brand}
                  onSelect={handleSelect}
                />
              ))}
            </div>
          )}

          {/* Divider between sections */}
          {hasResults && results.sketchbooks?.length > 0 && results.pages?.length > 0 && (
            <div className="border-t border-gray-100" />
          )}

          {/* Pages section */}
          {hasResults && results.pages?.length > 0 && (
            <div>
              <SectionHeader label="Pages" count={results.pages.length} />
              {results.pages.map((result) => (
                <ResultItem
                  key={`page-${result.id}`}
                  result={result}
                  brand={brand}
                  onSelect={handleSelect}
                />
              ))}
            </div>
          )}

          {/* Footer — total count */}
          {hasResults && (
            <div className="px-4 py-2.5 border-t border-gray-100 bg-gray-50">
              <p className="text-[11px] text-[#8895A6] text-center">
                {results.total} result{results.total !== 1 ? "s" : ""} for
                <span className="font-semibold text-[#0F172A]"> "{results.query}"</span>
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
