import React, { useState } from "react";
import { Edit2, Trash2, Archive, BookOpen, Heart } from "lucide-react";

const fmt = (url) => url && !url.startsWith("http") ? `http://127.0.0.1:8000${url}` : url;

// ── Visibility badge ──────────────────────────────────────────────────────────
const VisibilityBadge = ({ visibility }) => {
  if (visibility === "public") return null;
  return (
    <span
      className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider"
      style={{
        backgroundColor: "rgba(0,0,0,0.55)",
        color: "rgba(255,255,255,0.85)",
        backdropFilter: "blur(4px)",
      }}
    >
      {visibility === "private" ? "🔒 Private" : "🔗 Link"}
    </span>
  );
};

// ── The Card ──────────────────────────────────────────────────────────────────
const SketchbookCard = ({
  sketchbook,
  brand = "#6366F1",
  onArchive,
  onDelete,
  onEdit,
  onClick,
}) => {
  const [hovered, setHovered] = useState(false);

  const handleCardClick = (e) => {
    // Don't navigate if clicking an action button
    if (e.target.closest("[data-action]")) return;
    if (onClick) onClick();
  };

  // Derive a slightly darker spine color from the brand/cover color
  const coverColor = sketchbook.cover?.color ?? "#3B82F6";

  return (
    <div
      className="flex flex-col cursor-pointer group"
      onClick={handleCardClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* ── Notebook Block ──────────────────────────────────────────────── */}
      <div
        className="relative w-full mb-2 md:mb-3"
        style={{
          aspectRatio: "3/4",
          // The 3D lift transition
          transform: hovered
            ? "perspective(800px) translateY(-10px) rotateX(3deg)"
            : "perspective(800px) translateY(0px) rotateX(0deg)",
          transition: "transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1), filter 0.32s ease",
          filter: hovered
            ? "drop-shadow(0 22px 28px rgba(0,0,0,0.28))"
            : "drop-shadow(0 4px 8px rgba(0,0,0,0.14))",
          transformOrigin: "center bottom",
        }}
      >
        {/* ── Spine (left edge illusion) ───────────────────────────────── */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: "3px",
            bottom: "3px",
            width: "10px",
            borderRadius: "3px 0 0 3px",
            background: `linear-gradient(to right, rgba(0,0,0,0.35), rgba(0,0,0,0.12))`,
            backgroundColor: coverColor,
            zIndex: 1,
          }}
        />

        {/* ── Page stack (right edge pages) ───────────────────────────── */}
        {[6, 4, 2].map((offset, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              right: -offset,
              top: "6px",
              bottom: "6px",
              width: "100%",
              borderRadius: "2px 4px 4px 2px",
              backgroundColor: i === 0 ? "#e8e4de" : i === 1 ? "#ede9e3" : "#f2efe9",
              zIndex: 0,
              boxShadow: "1px 0 2px rgba(0,0,0,0.06)",
            }}
          />
        ))}

        {/* ── Cover ────────────────────────────────────────────────────── */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{
            borderRadius: "2px 6px 6px 2px",
            zIndex: 2,
            // Subtle hardcover top/bottom edge highlights
            boxShadow: `
              inset 0 1px 0 rgba(255,255,255,0.25),
              inset 0 -1px 0 rgba(0,0,0,0.15),
              inset -1px 0 0 rgba(0,0,0,0.08)
            `,
          }}
        >
          {sketchbook.cover?.image ? (
            <img
              src={fmt(sketchbook.cover.image)}
              alt={sketchbook.title}
              className="w-full h-full object-cover"
              style={{
                transition: "transform 0.4s ease",
                transform: hovered ? "scale(1.04)" : "scale(1)",
              }}
            />
          ) : (
            /* Color cover with paper texture + oversized initial */
            <div
              className="w-full h-full relative flex items-end"
              style={{ backgroundColor: coverColor }}
            >
              {/* Paper grain texture */}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.08'/%3E%3C/svg%3E")`,
                  backgroundSize: "150px",
                  opacity: 0.6,
                }}
              />
              {/* Cover gradient sheen */}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "linear-gradient(135deg, rgba(255,255,255,0.18) 0%, transparent 50%, rgba(0,0,0,0.12) 100%)",
                }}
              />
              {/* Giant initial */}
              <span
                className="relative px-3 pb-3 font-black text-white/20 select-none leading-none"
                style={{ fontSize: "clamp(3rem, 10vw, 5.5rem)" }}
              >
                {sketchbook.title?.[0]?.toUpperCase() ?? "S"}
              </span>
              {/* Title on cover (bottom strip) */}
              <div
                className="absolute bottom-0 left-0 right-0 px-3 py-2"
                style={{ background: "linear-gradient(to top, rgba(0,0,0,0.45), transparent)" }}
              >
                <p
                  className="text-white/90 font-bold leading-tight truncate"
                  style={{ fontSize: "10px", letterSpacing: "0.03em" }}
                >
                  {sketchbook.title}
                </p>
              </div>
            </div>
          )}

          {/* Subtle cover sheen overlay (always present) */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(135deg, rgba(255,255,255,0.10) 0%, transparent 40%)",
              pointerEvents: "none",
            }}
          />

          {/* Visibility badge */}
          <VisibilityBadge visibility={sketchbook.visibility} />

          {/* Price badge for public profiles */}
          {sketchbook.is_for_sale && sketchbook.price && (
            <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-0.5 rounded-lg shadow-sm" style={{ zIndex: 10 }}>
              <p className="text-[10px] font-bold text-[#0F172A]">
                {sketchbook.price} MAD
              </p>
            </div>
          )}
        </div>

        {/* ── Hover Action Buttons (Only if actions provided) ────── */}
        {(onEdit || onArchive || onDelete) && (
          <div
            className="card-controls absolute inset-0 flex items-end justify-center gap-2 pb-3"
            style={{ zIndex: 10 }}
          >
            <div
              style={{
                display: "flex",
                gap: "8px",
                opacity: hovered ? 1 : 0,
                transform: hovered ? "translateY(0)" : "translateY(8px)",
                transition: "opacity 0.22s ease, transform 0.22s ease",
              }}
            >
              {onEdit && (
                <button
                  data-action="edit"
                  onClick={(e) => { e.stopPropagation(); onEdit(sketchbook); }}
                  title="Edit sketchbook"
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: "50%",
                    backgroundColor: "rgba(255,255,255,0.95)",
                    border: "1px solid rgba(0,0,0,0.08)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backdropFilter: "blur(6px)",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.18)",
                    cursor: "pointer",
                    transition: "transform 0.15s ease, box-shadow 0.15s ease",
                    color: "#374151",
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.12)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; }}
                >
                  <Edit2 size={13} />
                </button>
              )}

              {onArchive && (
                <button
                  data-action="archive"
                  onClick={(e) => { e.stopPropagation(); onArchive(sketchbook.id); }}
                  title="Archive sketchbook"
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: "50%",
                    backgroundColor: "rgba(255,255,255,0.95)",
                    border: "1px solid rgba(0,0,0,0.08)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backdropFilter: "blur(6px)",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.18)",
                    cursor: "pointer",
                    transition: "transform 0.15s ease",
                    color: "#374151",
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.12)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; }}
                >
                  <Archive size={13} />
                </button>
              )}

              {onDelete && (
                <button
                  data-action="delete"
                  onClick={(e) => { e.stopPropagation(); onDelete(sketchbook); }}
                  title="Delete sketchbook"
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: "50%",
                    backgroundColor: "rgba(254,226,226,0.97)",
                    border: "1px solid rgba(239,68,68,0.2)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backdropFilter: "blur(6px)",
                    boxShadow: "0 4px 12px rgba(239,68,68,0.2)",
                    cursor: "pointer",
                    transition: "transform 0.15s ease, background-color 0.15s ease",
                    color: "#EF4444",
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.12)"; e.currentTarget.style.backgroundColor = "rgba(254,202,202,0.98)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.backgroundColor = "rgba(254,226,226,0.97)"; }}
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── Info below card ──────────────────────────────────────────────── */}
      <div>
        <h3
          className="font-bold text-[#0F172A] truncate"
          style={{ fontSize: "13px", marginBottom: "2px" }}
        >
          {sketchbook.title}
        </h3>
        <div
          className="flex items-center gap-1.5 text-[#94A3B8]"
          style={{ fontSize: "11px" }}
        >
          <BookOpen size={10} />
          <span>{sketchbook.page_count} pg</span>
          {(sketchbook.likes_count ?? 0) > 0 && (
            <>
              <span>·</span>
              <Heart size={10} className="ml-0.5" />
              <span>{sketchbook.likes_count}</span>
            </>
          )}
          {sketchbook.updated_at && (
            <>
              <span>·</span>
              <span className="truncate">{sketchbook.updated_at}</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SketchbookCard;
