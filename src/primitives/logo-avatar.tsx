import { useEffect, useState } from "react";
import hdfcBankMark from "@/assets/logos/hdfc-bank-mark.svg";

/**
 * Logo for an external entity (bank, payment partner, SaaS vendor),
 * resolved from a bundled source logo where available, then favicon services.
 *
 * Sources are tried in order and the component falls back to a monogram
 * tile once they're exhausted, so an unmapped or logo-less entity still
 * renders something deliberate rather than a broken image.
 *
 * Google leads on *correctness*, which beats resolution: DuckDuckGo serves
 * a higher-res icon for some domains but the wrong mark — hdfcbank.com
 * comes back as a generic grey arrow at 48px where Google returns the real
 * HDFC logo at 16px. DDG stays as a fallback for domains Google misses.
 *
 * A favicon service can only serve what a site publishes, so banks that
 * ship nothing above 16px will look soft at 2x. The per-account `domain`
 * override is the escape hatch for those.
 */
const LOGO_SOURCES: ((domain: string, size: number) => string)[] = [
  (domain, size) =>
    `https://www.google.com/s2/favicons?domain=${domain}&sz=${size <= 32 ? 64 : 128}`,
  (domain) => `https://icons.duckduckgo.com/ip3/${domain}.ico`,
];

export function LogoAvatar({
  domain,
  fallback,
  size = 24,
  imageSize,
  transparent = false,
  rounded = "rounded-card",
  className = "",
}: {
  /** e.g. "hdfcbank.com". Omit to render the monogram directly. */
  domain?: string;
  /** Monogram text — first character is used. */
  fallback: string;
  /** Rendered box size in px. */
  size?: number;
  /** Optional artwork size inside the outer tile, preserving source proportions. */
  imageSize?: number;
  /** Render the artwork without a white tile behind it. */
  transparent?: boolean;
  rounded?: string;
  className?: string;
}) {
  // Try the bundled mark first, then remote sources, then the monogram.
  const [sourceIndex, setSourceIndex] = useState(0);
  useEffect(() => setSourceIndex(0), [domain]);

  const box = { width: size, height: size };
  const artworkSize = imageSize ?? size;
  const sources = domain
    ? [
        ...(["hdfcbank.com", "hdfc.bank.in"].includes(domain.toLowerCase()) ? [hdfcBankMark] : []),
        ...LOGO_SOURCES.map((source) => source(domain, size)),
      ]
    : [];
  const exhausted = sourceIndex >= sources.length;

  if (!domain || exhausted) {
    return (
      <span
        style={box}
        aria-hidden="true"
        className={`inline-flex items-center justify-center shrink-0 bg-neutral-100 text-neutral-700 font-semibold ${rounded} ${className}`}
      >
        <span style={{ fontSize: Math.max(9, Math.round(size * 0.45)) }}>
          {fallback.trim().charAt(0).toUpperCase()}
        </span>
      </span>
    );
  }

  return (
    <span
      style={box}
      className={`inline-flex items-center justify-center shrink-0 overflow-hidden ${transparent ? "bg-transparent" : "bg-white"} ${rounded} ${className}`}
    >
      <img
        src={sources[sourceIndex]}
        alt=""
        width={artworkSize}
        height={artworkSize}
        loading="lazy"
        onError={() => setSourceIndex((i) => i + 1)}
        // object-contain, never fill: a non-square favicon must letterbox
        // rather than stretch. Slight inset keeps round marks off the edge.
        className="object-contain"
        style={{
          width: artworkSize,
          height: artworkSize,
          padding: imageSize === undefined && size >= 32 ? 2 : 0,
        }}
      />
    </span>
  );
}
