/**
 * The five scenes of the illustrative UAE to India journey. Wording keeps NxtFi's orchestration role apart from its
 * partners' regulated roles, and the coin as a symbol rather than a literal depiction of the networks.
 */
const SCENES: { title: string; body: string; note?: string }[] = [
  { title: "Every Payment Begins Somewhere.", body: "A business in the UAE initiates a payment to a recipient in India." },
  {
    title: "From Payment to Possibility.",
    body: "Payment value enters the coordinated conversion and routing process, where an authorised partner converts it into a supported stablecoin.",
  },
  {
    title: "One Journey. Coordinated Across Networks.",
    body: "NxtFi orchestrates each step between the partners, so the payment moves as one coordinated journey.",
  },
  {
    title: "Delivered in Local Currency.",
    body: "The recipient receives the local-currency payout through the applicable payment infrastructure partner.",
    note: "The travelling coin is a symbol of the orchestrated payment, not a picture of the banking network.",
  },
  {
    title: "Bringing Every Payment Layer Together.",
    body: "Sent in AED, received in INR. NxtFi coordinates the workflow; regulated partners handle the conversion and the payout.",
  },
];

/** The four roles, unchanged: who initiates, converts, orchestrates and pays out. */
const ROLES = [
  { verb: "Initiates", who: "Payment partner" },
  { verb: "Converts", who: "Conversion partner" },
  { verb: "Orchestrates", who: "NxtFi" },
  { verb: "Pays out", who: "Payout partner" },
];

/** A label the 3D scene pins to a point. It starts hidden and is moved and faded from the render loop. */
export function Pin({ id, children, className = "" }: { id: string; children: React.ReactNode; className?: string }) {
  return (
    <div aria-hidden data-pin={id} className="pointer-events-none absolute top-0 left-0 z-20 opacity-0 will-change-transform max-lg:hidden motion-reduce:hidden">
      <div className={className}>{children}</div>
    </div>
  );
}

/** Our Solution copy. It shares The Challenge's pinned frame and canvas, so the journey continues the same scene. */
export function SolutionLayer() {
  return (
    <div className="sol motion-safe:contents motion-reduce:mt-10 motion-reduce:flex motion-reduce:flex-col motion-reduce:gap-8">
      <div aria-hidden data-sol-bg className="sol-bg pointer-events-none absolute inset-0 z-[1] motion-reduce:hidden" />
      {/* Sits over the 3D but under the copy: anything travelling behind the copy column softens instead of cutting through it. */}
      <div aria-hidden data-sol-scrim className="sol-scrim pointer-events-none absolute inset-y-0 left-0 z-[15] w-[43vw] max-lg:hidden motion-reduce:hidden" />

      <div
        id="solution"
        data-rail-wrap
        className="z-20 motion-safe:absolute motion-safe:inset-x-6 motion-safe:top-[10svh] lg:motion-safe:inset-x-auto lg:motion-safe:left-[6vw] lg:motion-safe:top-[13svh] lg:motion-safe:w-[31vw]"
      >
        <p className="font-mono text-[0.74rem] font-medium tracking-[0.16em] text-[#0e6b52] uppercase">Our solution · Illustrative journey</p>
        <ol aria-hidden className="mt-4 grid grid-cols-5 gap-2 motion-reduce:hidden">
          {SCENES.map((s, i) => (
            <li key={s.title} data-rail className="sol-rail">
              <span className="block font-mono text-[0.72rem] font-medium text-(--sol-ink)">0{i + 1}</span>
              <span className="mt-2 block h-[2px] bg-[rgb(36_29_23/0.14)]">
                <span className="block h-full origin-left bg-[#0e6b52]" />
              </span>
            </li>
          ))}
        </ol>

        <ol className="relative mt-[4.5svh] motion-safe:h-[56svh] motion-reduce:flex motion-reduce:flex-col motion-reduce:gap-10">
          {SCENES.map(({ title, body, note }, i) => (
            <li key={title} data-step className="motion-safe:absolute motion-safe:inset-x-0 motion-safe:top-0">
              <p className="font-mono text-[0.76rem] font-medium tracking-[0.16em] text-[#0e6b52] uppercase">Scene 0{i + 1} · UAE to India</p>
              <h2 className="font-display mt-[2svh] text-[2.4rem] leading-[1.03] font-light tracking-[-0.025em] text-(--sol-ink) lg:text-[min(3.7vw,6.8svh)]">
                {title}
              </h2>
              <p className="mt-[2.6svh] max-w-[29rem] text-[1.05rem] leading-[1.6] text-(--sol-ink)/80 lg:text-[max(1rem,min(1.2vw,2.3svh))]">{body}</p>

              {i === 2 && (
                <ol className="mt-[2.8svh] grid gap-[1.1svh]">
                  {ROLES.map(({ verb, who }, r) => (
                    <li key={who} data-role={r} className="sol-role-row flex items-baseline gap-4 border-t border-[rgb(36_29_23/0.12)] pt-[1.1svh]">
                      <span className="w-8 font-mono text-[0.74rem] font-medium">0{r + 1}</span>
                      <span className="flex-1 text-[1rem] font-medium text-(--sol-ink) lg:text-[max(0.95rem,min(1.1vw,2.1svh))]">{who}</span>
                      <span className="font-mono text-[0.7rem] tracking-[0.14em] uppercase">{verb}</span>
                    </li>
                  ))}
                </ol>
              )}

              {note && <p className="mt-5 max-w-[28rem] border-l-2 border-[#0e6b52]/40 pl-4 text-[0.9rem] leading-relaxed text-(--sol-soft)">{note}</p>}
            </li>
          ))}
        </ol>
      </div>

      <p
        data-sol-note
        className="z-20 text-[0.72rem] leading-snug text-(--sol-soft) motion-safe:absolute motion-safe:inset-x-6 motion-safe:bottom-3 lg:motion-safe:inset-x-auto lg:motion-safe:left-[6vw] lg:motion-safe:bottom-[3svh] lg:max-w-[38vw]"
      >
        Illustrative example with demo values, not a live transaction. Partners, timing and availability depend on the corridor and applicable regulation.
        <br />
        3D: &ldquo;Gold Coin Blank&rdquo; by plaggy and &ldquo;Generic Smartphone&rdquo; by devOMAR (CC BY 4.0, materials modified).
      </p>

      {/* Labels pinned to the 3D scene, one at a time. Hidden when motion is reduced; the copy above carries the story. */}
      <Pin id="phone-a" className="sol-pin -translate-x-1/2 translate-y-3">
        UAE · Sender
      </Pin>
      <Pin id="phone-b" className="sol-pin -translate-x-1/2 translate-y-3">
        India · Receiver
      </Pin>
      {ROLES.map(({ verb, who }, i) => (
        <Pin key={who} id={`node-${i}`} className="sol-node -translate-x-1/2 translate-y-[3.6rem] text-center">
          <p className="font-mono text-[0.7rem] font-medium tracking-[0.16em] text-[#0e6b52] uppercase">
            0{i + 1} · {verb}
          </p>
          <p className="mt-1 text-[1.05rem] font-medium whitespace-nowrap text-(--sol-ink)">{who}</p>
        </Pin>
      ))}
    </div>
  );
}
