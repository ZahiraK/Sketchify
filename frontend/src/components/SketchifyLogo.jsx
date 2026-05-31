import React, { useState } from "react";
import { Link } from "react-router-dom";

const LOGO_SRC = "/sketchify_logo.png";

const HEADER_LOGO_STYLE = {
  width: "auto",
  maxWidth: "none",
};

const VARIANTS = {
  header: {
    imgClass: "sketchify-logo-img sketchify-logo-img--header",
    imgStyle: HEADER_LOGO_STYLE,
    wordmark: "header",
  },
  default: {
    imgClass: "sketchify-logo-img h-10 w-auto md:h-11",
    wordmark: "md",
  },
  sm: {
    imgClass: "sketchify-logo-img h-8 w-auto",
    wordmark: "sm",
  },
};

function Wordmark({ size = "md" }) {
  const sizeClass = {
    sm: "text-lg",
    md: "text-2xl",
    lg: "text-3xl",
    header: "text-[1.75rem] md:text-[2rem]",
  }[size] ?? "text-2xl";

  return (
    <span
      className={`sketchify-logo-wordmark font-bold italic tracking-tight text-[#0F172A] whitespace-nowrap leading-none ${sizeClass}`}
    >
      Sketchify
    </span>
  );
}

export default function SketchifyLogo({
  className = "",
  variant = "default",
  wordmarkSize,
  to,
  onClick,
  ariaLabel = "Sketchify",
}) {
  const [useWordmark, setUseWordmark] = useState(false);
  const preset = VARIANTS[variant] ?? VARIANTS.default;
  const resolvedWordmark = wordmarkSize ?? preset.wordmark;
  const imgClass = [preset.imgClass, className].filter(Boolean).join(" ");

  const content = useWordmark ? (
    <Wordmark size={resolvedWordmark} />
  ) : (
    <img
      src={LOGO_SRC}
      alt="Sketchify"
      className={imgClass}
      style={preset.imgStyle}
      onError={() => setUseWordmark(true)}
    />
  );

  if (to) {
    return (
      <Link
        to={to}
        onClick={onClick}
        className="inline-flex shrink-0 items-center"
        aria-label={ariaLabel}
      >
        {content}
      </Link>
    );
  }

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="inline-flex shrink-0 cursor-pointer items-center border-none bg-transparent p-0"
        aria-label={ariaLabel}
      >
        {content}
      </button>
    );
  }

  return <span className="inline-flex items-center">{content}</span>;
}
