import React, { useState } from "react";
import { Share2, Copy, Check, X } from "lucide-react";
import toast from "react-hot-toast";

export default function ShareMenu({ sketchbook, username, brand }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const url = `${window.location.origin}/profile/${username}/sketchbook/${sketchbook?.id}/read`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy");
    }
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-4 py-2 rounded-xl border-2 text-[13px] font-bold transition-all"
        style={{ borderColor: brand, color: brand, backgroundColor: `${brand}08` }}
      >
        <Share2 size={14} /> Share
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2 bg-white border-2 rounded-xl px-3 py-1.5 shadow-md" style={{ borderColor: brand }}>
      <p className="text-[11px] text-gray-400 font-mono truncate max-w-[180px]">{url}</p>
      <button
        onClick={copy}
        className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-[12px] font-bold transition-all flex-shrink-0 text-white"
        style={{ backgroundColor: copied ? "#22C55E" : brand }}
      >
        {copied ? <Check size={12} /> : <Copy size={12} />}
        {copied ? "Copied!" : "Copy"}
      </button>
      <button onClick={() => setOpen(false)} className="text-gray-300 hover:text-gray-500 transition-colors ml-1">
        <X size={14} />
      </button>
    </div>
  );
}
