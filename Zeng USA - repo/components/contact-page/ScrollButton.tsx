"use client";

import { scrollToTarget } from "@/components/SmoothScroll";

/** Site primary pill (signal sweep + text roll) that scrolls to an in-page target. */
export default function ScrollButton({ target, children }: { target: string; children: string }) {
  return (
    <button
      type="button"
      onClick={() => scrollToTarget(target)}
      className="ind-focus group relative inline-flex h-14 items-center gap-4 overflow-hidden rounded-full bg-ink pl-6 pr-2 text-[15px] font-medium text-paper"
    >
      <span aria-hidden className="absolute inset-0 origin-left scale-x-0 bg-signal transition-transform duration-700 ease-out-expo group-hover:scale-x-100" />
      <span className="roll relative whitespace-nowrap">
        <span>{children}</span>
        <span aria-hidden>{children}</span>
      </span>
      <span className="relative grid h-10 w-10 place-items-center rounded-full bg-signal text-ink transition-colors duration-500 group-hover:bg-ink group-hover:text-paper">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
          <path d="M7 1v12M1.5 7.5 7 13l5.5-5.5" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </span>
    </button>
  );
}
