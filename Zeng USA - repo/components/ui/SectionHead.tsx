type Props = {
  id: string;
  label: string;
  index: string;
  lines: string[];
  accent?: string; // word to colour with the signal tone
  description: string;
  tone?: "light" | "dark";
};

export default function SectionHead({ id, label, index, lines, accent, description, tone = "light" }: Props) {
  const dark = tone === "dark";
  return (
    <div className="mx-auto max-w-[1680px] px-5 md:px-10">
      <div className={`sh-row flex items-center justify-between border-t pt-4 ${dark ? "border-white/15" : "border-line"}`}>
        <p className="sh-fade label flex items-center gap-2.5">
          <span className="h-[7px] w-[7px] bg-signal" /> {label}
        </p>
        <p className={`sh-fade label ${dark ? "text-white/50" : "text-mute"}`}>{index}</p>
      </div>
      <div className="mt-10 grid gap-6 md:mt-14 lg:grid-cols-12 lg:items-end">
        <h2
          id={id}
          className="sh-title text-[clamp(2.3rem,5.2vw,5.8rem)] font-medium leading-[0.96] tracking-[-0.048em] lg:col-span-8"
        >
          {lines.map((line, li) => (
            <span key={li} className="block">
              {line.split(" ").map((w, wi) => (
                <span key={wi}>
                  <span className={`sh-word inline-block ${w === accent ? "text-signal" : ""}`}>{w}</span>{" "}
                </span>
              ))}
            </span>
          ))}
        </h2>
        <p
          className={`sh-fade max-w-[40ch] text-[clamp(15px,1.2vw,18px)] leading-[1.5] lg:col-span-4 lg:col-start-9 lg:pb-2 ${
            dark ? "text-white/70" : "text-ink/75"
          }`}
        >
          {description}
        </p>
      </div>
    </div>
  );
}
