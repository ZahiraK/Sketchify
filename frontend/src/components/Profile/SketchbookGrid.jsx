import React from "react";
import { BookOpen } from "lucide-react";
import { useNavigate } from "react-router-dom";

const fmt = (url) => {
  if (!url) return null;
  if (url.startsWith('http://localhost')) {
    return url
      .replace('http://localhost:8000', 'http://127.0.0.1:8000')
      .replace('http://localhost:80', 'http://127.0.0.1:8000')
      .replace('http://localhost/', 'http://127.0.0.1:8000/')
      .replace('http://localhost', 'http://127.0.0.1:8000');
  }
  if (url.startsWith('http')) return url;
  // Relative paths like /storage/... from Laravel's Storage::url()
  if (url.startsWith('/storage/')) return `http://127.0.0.1:8000${url}`;
  if (url.startsWith('/')) return `http://127.0.0.1:8000${url}`;
  return `http://127.0.0.1:8000/storage/${url}`;
};



/* ── Card ─────────────────────────────────────────── */

const SketchbookCard = ({ sketchbook, username, brand, baseViewerPath }) => {
  const navigate = useNavigate();
  const coverImg = fmt(sketchbook.cover?.image);
  const coverColor = sketchbook.cover?.color ?? brand ?? "#6366F1";
  const created = sketchbook.created_at || sketchbook.updated_at;

  const go = () => {
    const base = baseViewerPath || "";
    const targetUsername = sketchbook.artist?.username || username;
    navigate(`${base}/profile/${targetUsername}/sketchbook/${sketchbook.id}/read`);
  };

  return (
    <div
      onClick={go}
      className="flex flex-col cursor-pointer group"
    >
      <div
        className="w-full bg-white rounded-xl border-[1.5px] border-slate-400 mb-3.5 overflow-hidden transition-all duration-200 group-hover:shadow-lg flex flex-col items-center"
        style={{ aspectRatio: "288 / 384" }}
      >
        <div style={{ height: "9.1%" }} />
        <div
          className="w-[77.8%] rounded-[10px] overflow-hidden flex-shrink-0"
          style={{ height: "83.3%" }}
        >
          {coverImg ? (
            <img
              src={coverImg}
              alt={sketchbook.title}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div
              className="w-full h-full relative flex items-end p-3"
              style={{ backgroundColor: coverColor }}
            >
              <div
                style={{
                  position: "absolute", inset: 0,
                  backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.07'/%3E%3C/svg%3E")`,
                  backgroundSize: "150px", opacity: 0.5,
                }}
              />
              <span
                className="relative font-black text-white/25 leading-none select-none"
                style={{ fontSize: "clamp(2.5rem, 8vw, 5rem)" }}
              >
                {sketchbook.title?.[0]?.toUpperCase() ?? "S"}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* ── Title ─────────────────────────────── */}
      <p
        className="text-black text-[14px] md:text-[15px] font-normal leading-snug mb-0.5 truncate px-0.5"
        style={{ fontFamily: "'Poppins', sans-serif" }}
      >
        {sketchbook.title}
      </p>

      {/* ── Meta row ──────────────────────────────────────────────────── */}
      <div
        className="flex items-center gap-1.5 md:gap-2 text-[#94a3b8] text-[12px] md:text-[13px] font-light px-0.5 truncate"
        style={{ fontFamily: "'Poppins', sans-serif" }}
      >
        <BookOpen size={14} strokeWidth={1.5} className="flex-shrink-0 relative -top-[1px]" />
        <span className="whitespace-nowrap">{sketchbook.page_count ?? 0} page</span>
        {created && (
          <>
            <span className="w-1 h-1 rounded-full flex-shrink-0" style={{ backgroundColor: "#94a3b8" }} />
            <span className="whitespace-nowrap truncate">{created}</span>
          </>
        )}
      </div>
    </div>


  );
};

/* ── Grid ──────────────────────────────────────────────────────────────────── */
const SketchbookGrid = ({ sketchbooks, username, brand, baseViewerPath = "" }) => {
  if (sketchbooks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 bg-gray-100">
          <BookOpen size={28} className="text-gray-300" />
        </div>
        <p className="text-[#8895A6] text-[14px] font-medium">No sketchbooks yet</p>
        <p className="text-[#CBD5E1] text-[12px] mt-1">
          This artist hasn't published any sketchbooks
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
      {sketchbooks.map((sketchbook) => (
        <SketchbookCard
          key={sketchbook.id}
          sketchbook={sketchbook}
          username={username}
          brand={brand}
          baseViewerPath={baseViewerPath}
        />
      ))}
    </div>
  );
};

export default SketchbookGrid;
