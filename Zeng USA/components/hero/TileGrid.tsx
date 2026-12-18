import { PHOTOS, photoSrc } from "@/lib/photos";
import { shapeStyle, TONES, type TileSpec } from "./tiles";

/** Zeng mark — three offset bars, a stylised Z read as stacked rack units. */
export function Mark({ className = "", accent = "#ff5a1f" }: { className?: string; accent?: string }) {
  return (
    <svg viewBox="0 0 22 22" aria-hidden className={className}>
      <rect x="2" y="3" width="18" height="3.2" fill="currentColor" />
      <rect x="6.5" y="9.4" width="9" height="3.2" fill={accent} />
      <rect x="2" y="15.8" width="18" height="3.2" fill="currentColor" />
      <path d="M17.2 6.2 4.8 15.8" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

function Face({ spec }: { spec: Exclude<TileSpec, null> }) {
  switch (spec.t) {
    case "photo":
      return (
        <div className="tile-face bg-ink-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photoSrc(spec.photo, 320, 320)} alt={PHOTOS[spec.photo].alt} loading="eager" decoding="async" />
        </div>
      );
    case "shape":
      return (
        <div
          className="tile-face tile-shape"
          data-shape={spec.shape}
          style={{ background: TONES[spec.tone], ...shapeStyle(spec.shape) }}
        />
      );
    case "word":
      return (
        <div className="tile-face flex flex-col justify-between border border-line bg-card p-1.5 md:p-3">
          <span className="label self-end text-[8px] text-mute md:text-[10px]">{spec.index}</span>
          <span className="flex items-center gap-1 font-mono text-[8px] uppercase tracking-[0.04em] md:gap-1.5 md:font-sans md:text-[clamp(11px,1.05vw,15px)] md:font-medium md:normal-case md:tracking-[-0.01em]">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-signal" />
            {spec.word}
          </span>
        </div>
      );
    case "brand":
      return (
        <div className="tile-face grid place-items-center bg-ink text-paper">
          <Mark className="h-[38%] w-[38%]" />
        </div>
      );
    case "spot":
      return (
        <div className="absolute inset-[3px]">
          {/* Shown only when the shared-element orb isn't running (no JS / reduced motion) */}
          <div className="spot-static h-full w-full rounded-full bg-signal p-[26%] text-ink">
            <Mark className="h-full w-full" accent="#fff" />
          </div>
        </div>
      );
  }
}

export default function TileGrid({
  layout,
  variant,
  className = "",
}: {
  layout: TileSpec[][];
  variant: "desktop" | "mobile";
  className?: string;
}) {
  const cols = layout[0].length;
  let spot = { col: 0, row: 0 };
  layout.forEach((row, r) => row.forEach((s, c) => s?.t === "spot" && (spot = { col: c, row: r })));

  let id = 0;
  return (
    <div
      className={`tile-grid ${className}`}
      data-variant={variant}
      style={{ ["--cols" as string]: cols, ["--sc" as string]: spot.col, ["--sr" as string]: spot.row }}
    >
      {layout.flatMap((row, r) =>
        row.map((spec, c) => {
          if (!spec) return null;
          const tid = id++;
          return (
            <div
              key={`${c}-${r}`}
              className={`tile ${spec.t === "spot" ? "hero-spot" : ""}`}
              data-id={tid}
              data-kind={spec.t}
              style={{
                ["--col0" as string]: c,
                ["--row0" as string]: r,
                ["--col" as string]: c,
                ["--row" as string]: r,
              }}
            >
              <Face spec={spec} />
            </div>
          );
        })
      )}
    </div>
  );
}
