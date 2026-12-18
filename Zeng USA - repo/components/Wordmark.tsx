import ZengMark from "@/components/ZengMark";

export default function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2.5 ${className}`}>
      <ZengMark className="h-[26px] w-[26px]" />
      <span className="flex items-baseline gap-1.5 leading-none">
        <span className="text-[17px] font-semibold tracking-[0.02em]">ZENG</span>
        <span className="font-mono text-[10px] tracking-[0.2em] text-mute">USA</span>
      </span>
    </span>
  );
}
