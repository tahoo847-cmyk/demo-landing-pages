import { PHOTOS, photoSrc } from "@/lib/photos";
import ZengMark from "@/components/ZengMark";
import { shapeStyle, TONES, type TileSpec } from "./tiles";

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
    case "spot":
      return (
        <div className="absolute inset-[3px]">
          {/* Shown only when the shared-element orb isn't running (no JS / reduced motion) */}
          <div className="spot-static h-full w-full rounded-full bg-white shadow-[0_0_0_2px_#ff5a1f,0_14px_40px_-12px_rgba(255,90,31,0.6)] p-[22%]">
            <ZengMark className="h-full w-full" />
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
