import Link from "next/link";
import { ArrowUpRight } from "@/components/Nav";
import Magnetic from "@/components/ui/Magnetic";

/** "01 / Section" label with the signal square, matching the rest of the site. */
export function SectionLabel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`label flex items-center gap-2.5 ${className}`}>
      <span className="h-[7px] w-[7px] bg-signal" /> {children}
    </p>
  );
}

/** Masked headline lines (each line slides up from its own clip). */
export function MaskLines({ lines, cls, mutedFrom = 1, muted = "text-mute" }: { lines: React.ReactNode[]; cls: string; mutedFrom?: number; muted?: string }) {
  return (
    <>
      {lines.map((l, i) => (
        <span key={i} className="ix-mask">
          <span className={`${cls} ${i >= mutedFrom ? muted : ""}`}>
            {l}
            {i < lines.length - 1 ? " " : ""}
          </span>
        </span>
      ))}
    </>
  );
}

/** Primary pill (signal sweep + text roll), as used across the site. */
export function PrimaryButton({ href, children, dark = false }: { href: string; children: string; dark?: boolean }) {
  return (
    <Magnetic>
      <Link
        href={href}
        className={`group relative inline-flex h-14 items-center gap-4 overflow-hidden rounded-full pl-6 pr-2 text-[15px] font-medium ${
          dark ? "bg-paper text-ink" : "bg-ink text-paper"
        }`}
      >
        <span aria-hidden className="absolute inset-0 origin-left scale-x-0 bg-signal transition-transform duration-700 ease-out-expo group-hover:scale-x-100" />
        <span className="roll relative">
          <span>{children}</span>
          <span aria-hidden>{children}</span>
        </span>
        <span
          className={`relative grid h-10 w-10 place-items-center rounded-full bg-signal text-ink transition-colors duration-500 ${
            dark ? "group-hover:bg-ink group-hover:text-paper" : "group-hover:bg-ink group-hover:text-paper"
          }`}
        >
          <ArrowUpRight className="transition-transform duration-500 ease-out-expo group-hover:rotate-45" />
        </span>
      </Link>
    </Magnetic>
  );
}

export function GhostButton({ href, children, dark = false }: { href: string; children: string; dark?: boolean }) {
  return (
    <Magnetic>
      <Link
        href={href}
        className={`group inline-flex h-14 items-center rounded-full border px-6 text-[15px] font-medium transition-colors duration-500 ${
          dark
            ? "border-white/25 text-paper hover:border-paper hover:bg-paper hover:text-ink"
            : "border-ink/20 hover:border-ink hover:bg-ink hover:text-paper"
        }`}
      >
        <span className="roll">
          <span>{children}</span>
          <span aria-hidden>{children}</span>
        </span>
      </Link>
    </Magnetic>
  );
}
