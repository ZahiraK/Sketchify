import React from "react";
import {
  ShieldCheck, Cpu, Scissors, RotateCcw, Sparkles,
  ImagePlus, Tag, ScanFace, Layers, Wand2,
  CheckCircle2, Clock, AlertTriangle,
} from "lucide-react";

const Section = ({ title, subtitle, children }) => (
  <div className="mb-10">
    <div className="mb-5">
      <h2 className="text-[17px] font-bold text-[#0F172A]">{title}</h2>
      {subtitle && <p className="text-[13px] text-[#8895A6] mt-0.5">{subtitle}</p>}
    </div>
    {children}
  </div>
);

const FeatureCard = ({ icon: Icon, title, description, status, brand, badges = [] }) => (
  <div className="bg-white rounded-2xl border border-gray-100 p-5 flex gap-4 shadow-sm hover:shadow-md transition-shadow">
    {/* Icon */}
    <div
      className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
      style={{ backgroundColor: `${brand}12` }}
    >
      <Icon size={20} style={{ color: brand }} />
    </div>

    {/* Content */}
    <div className="flex-1 min-w-0">
      <div className="flex items-start justify-between gap-3 mb-1">
        <p className="text-[14px] font-bold text-[#0F172A]">{title}</p>
        {status && (
          <span
            className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${
              status === "live"
                ? "bg-emerald-50 text-emerald-600"
                : status === "beta"
                ? "bg-amber-50 text-amber-600"
                : "bg-gray-100 text-gray-400"
            }`}
          >
            {status === "live" && <CheckCircle2 size={9} />}
            {status === "beta" && <Clock size={9} />}
            {status === "soon" && <AlertTriangle size={9} />}
            {status === "live" ? "Live" : status === "beta" ? "Beta" : "Coming soon"}
          </span>
        )}
      </div>
      <p className="text-[12px] text-[#8895A6] leading-relaxed">{description}</p>
      {badges.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3">
          {badges.map((b) => (
            <span
              key={b}
              className="text-[10px] font-semibold px-2 py-0.5 rounded-full border"
              style={{ color: brand, borderColor: `${brand}30`, backgroundColor: `${brand}08` }}
            >
              {b}
            </span>
          ))}
        </div>
      )}
    </div>
  </div>
);

const StatPill = ({ value, label, brand }) => (
  <div className="bg-white rounded-2xl border border-gray-100 p-5 text-center shadow-sm">
    <p className="text-[28px] font-black text-[#0F172A] leading-none mb-1" style={{ color: brand }}>
      {value}
    </p>
    <p className="text-[11px] text-[#8895A6] font-semibold uppercase tracking-wider">{label}</p>
  </div>
);

const AIToolsPage = ({ brand = "#6366F1" }) => {
  return (
    <main className="flex-1 px-4 md:px-8 py-6 md:py-10 max-w-5xl mx-auto w-full">

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: `${brand}15` }}
          >
            <Cpu size={20} style={{ color: brand }} />
          </div>
          <div>
            <h1 className="text-[22px] font-black text-[#0F172A] leading-tight">AI Tools</h1>
            <p className="text-[12px] text-[#8895A6] font-medium">Powered by Sketchify's intelligent art analysis engine</p>
          </div>
        </div>
      </div>

      {/* ── Stats row ────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-3 gap-3 mb-10">
        <StatPill value="5" label="Active features" brand={brand} />
        <StatPill value="100%" label="Auto-verified uploads" brand={brand} />
        <StatPill value="< 30s" label="Avg. processing time" brand={brand} />
      </div>

      {/* ── Upload Guard ──────────────────────────────────────────────────────── */}
      <Section
        title="Smart Upload Guard"
        subtitle="AI scans every image before it's accepted — keeping your sketchbooks 100% artwork."
      >
        <div className="grid md:grid-cols-2 gap-4">
          <FeatureCard
            icon={ShieldCheck}
            brand={brand}
            title="Artwork Validation"
            status="live"
            description="Every page you upload is analysed by a vision AI before storage. Non-artwork images (screenshots, selfies, documents) are rejected with a clear reason — no junk ever reaches your sketchbook."
            badges={["Upload wizard", "SketchbookOverview", "Per-file reasons"]}
          />
          <FeatureCard
            icon={AlertTriangle}
            brand={brand}
            title="Rejection Modal"
            status="live"
            description="When one or more files fail validation, a styled modal lists every rejected file alongside the AI's specific reason. Accepted files continue uploading normally — nothing is blocked unnecessarily."
            badges={["422 error handling", "Bulk upload safe", "Fail-open mode"]}
          />
        </div>
      </Section>

      {/* ── Background Processing ──────────────────────────────────────────── */}
      <Section
        title="Background AI Processing"
        subtitle="After upload, a background job enriches every page automatically — no waiting required."
      >
        <div className="grid md:grid-cols-2 gap-4">
          <FeatureCard
            icon={ImagePlus}
            brand={brand}
            title="Thumbnail Generation"
            status="live"
            description="A compressed, web-optimised thumbnail is generated from each page. Used in gallery grids, share previews, and the flipbook loading skeleton — keeps the viewer fast even for high-res artwork."
            badges={["ProcessSketchbookPageJob", "JPEG 85%", "Auto resize"]}
          />
          <FeatureCard
            icon={Tag}
            brand={brand}
            title="Technique Tag Extraction"
            status="live"
            description="The AI analyses the visual style of each page and suggests technique tags (e.g. 'watercolour', 'ink', 'charcoal'). Tags appear on your sketchbook's info panel and improve discoverability in search."
            badges={["Auto-tagging", "Viewer info tab", "Search indexing"]}
          />
        </div>
        <div className="mt-4">
          <FeatureCard
            icon={Layers}
            brand={brand}
            title="Display Image Processing"
            status="live"
            description="Beyond thumbnails, a full-resolution display-ready version is produced and cached. The flipbook viewer always loads the sharpest version available while avoiding unnecessary bandwidth waste."
            badges={["High-DPI ready", "Viewer flip card", "Lazy loading"]}
          />
        </div>
      </Section>

      {/* ── Image Editor ──────────────────────────────────────────────────────── */}
      <Section
        title="Built-in Image Editor"
        subtitle="Non-destructive page editing directly inside the studio — no external tools needed."
      >
        <div className="grid md:grid-cols-2 gap-4">
          <FeatureCard
            icon={RotateCcw}
            brand={brand}
            title="Rotate with Cadre Clipping"
            status="live"
            description="Rotate any page by 90° increments or freehand angle. A visible frame boundary (cadre) clips the image so nothing overflows — the final export is always perfectly contained within the original dimensions."
            badges={["Clip frame", "Canvas export", "Scale(1/cos+sin)"]}
          />
          <FeatureCard
            icon={Wand2}
            brand={brand}
            title="Crop & Adjust"
            status="live"
            description="Drag crop handles to trim any part of a page. Brightness and contrast sliders let you correct scanned or photographed artwork. All edits are non-destructive until you confirm — full undo/redo history included."
            badges={["Non-destructive", "Undo / redo", "Brightness & contrast"]}
          />
          <FeatureCard
            icon={Scissors}
            brand={brand}
            title="Page Split"
            status="live"
            description="If a scan contains two pages side-by-side, the split tool lets you divide it vertically or horizontally with a draggable split line. Each half is saved as a separate page in the correct order — no re-upload needed."
            badges={["Vertical split", "Horizontal split", "Creates 2 pages"]}
          />
          <FeatureCard
            icon={ScanFace}
            brand={brand}
            title="In-Place Replace"
            status="live"
            description="Editing an existing page replaces it in-place — same page ID, same order, no duplicate entry created. Old image files are deleted from storage automatically. The AI reprocesses the new version immediately."
            badges={["PUT /replace", "Old files deleted", "Re-queues AI job"]}
          />
        </div>
      </Section>

      {/* ── Viewer AI UX ───────────────────────────────────────────────────── */}
      <Section
        title="Viewer Intelligence"
        subtitle="AI-informed decisions that make the flipbook experience smoother."
      >
        <div className="grid md:grid-cols-2 gap-4">
          <FeatureCard
            icon={Sparkles}
            brand={brand}
            title="Blurred Fill Rendering"
            status="live"
            description="When a page's aspect ratio doesn't perfectly fill the viewer frame (e.g. a portrait sketch in a landscape window), a blurred, darkened version of the same artwork fills the background. No white bars, no quality loss, no cropping."
            badges={["objectFit: contain", "Blur 22px", "Desktop & mobile"]}
          />
          <FeatureCard
            icon={Layers}
            brand={brand}
            title="Watermark Protection"
            status="live"
            description="A subtle, repeating 'sketchify — @artist' watermark is overlaid on every page in the viewer using CSS mix-blend-mode. It's invisible during normal reading but appears in screenshots, protecting your intellectual property."
            badges={["SVG pattern", "mix-blend-mode overlay", "Screenshot detection"]}
          />
        </div>
      </Section>

      {/* ── Coming Soon ─────────────────────────────────────────────────────── */}
      <Section
        title="On the Roadmap"
        subtitle="Features currently being designed or in early development."
      >
        <div className="grid md:grid-cols-2 gap-4 opacity-75">
          <FeatureCard
            icon={Cpu}
            brand={brand}
            title="Style Transfer"
            status="soon"
            description="Apply artistic style presets (impressionist, comic, sketch) to any uploaded page using a diffusion model. Preview before applying."
          />
          <FeatureCard
            icon={Wand2}
            brand={brand}
            title="Auto-Enhance"
            status="soon"
            description="One-tap AI enhancement that corrects exposure, sharpens lines, and removes scanning artifacts — ideal for photographed sketchbook pages."
          />
        </div>
      </Section>

    </main>
  );
};

export default AIToolsPage;
