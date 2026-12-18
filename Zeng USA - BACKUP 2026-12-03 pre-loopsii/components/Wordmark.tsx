export default function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2.5 ${className}`}>
      {/* Mark: three offset bars — a stylised "Z" read as stacked rack units */}
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden>
        <rect x="2" y="3" width="18" height="3.2" fill="currentColor" />
        <rect x="6.5" y="9.4" width="9" height="3.2" fill="#ff5a1f" />
        <rect x="2" y="15.8" width="18" height="3.2" fill="currentColor" />
        <path d="M17.2 6.2 4.8 15.8" stroke="currentColor" strokeWidth="1.2" />
      </svg>
      <span className="flex items-baseline gap-1.5 leading-none">
        <span className="text-[17px] font-semibold tracking-[0.02em]">ZENG</span>
        <span className="font-mono text-[10px] tracking-[0.2em] text-mute">USA</span>
      </span>
    </span>
  );
}
