import React from "react";

export default function YouTubeEmbed({ embedUrl, title = "Live stream" }) {
  if (!embedUrl) {
    return (
      <div className="aspect-video w-full rounded-2xl bg-gray-900 flex items-center justify-center text-gray-400 text-sm">
        Stream unavailable
      </div>
    );
  }

  return (
    <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black shadow-lg">
      <iframe
        src={embedUrl}
        title={title}
        className="w-full h-full border-0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
    </div>
  );
}
