import Link from "next/link";
import { pageMetadata } from "@/app/site-metadata";
import InnerPage from "@/components/inner/InnerPage";
import { InnerHero, Wrap, LabelRow, Lines, Inquiry } from "@/components/inner/sections";
import { DC_GROUPS, AI_GROUP } from "@/lib/site-map";
import { ArrowUpRight } from "@/components/Nav";

export const metadata = pageMetadata(
  "/services",
  "All Services | ZenG USA",
  "Every ZenG service in one place: data center deployment, rack and stack, GPU installation, cabling, fiber, testing, logistics, support, crews and AI solutions."
);

const GROUPS = [
  ...DC_GROUPS.map((g) => ({ ...g, links: g.links.filter((l) => l.href !== "/services") })),
  { ...AI_GROUP, label: "AI solutions" },
];
const INTRO: Record<string, string> = {
  deploy: "Turning white space into working racks.",
  connect: "Copper, fiber and networks, tested.",
  support: "Keeping halls running after go-live.",
  ai: "Applied AI on the infrastructure we build.",
};

export default function Page() {
  let n = 0;
  return (
    <InnerPage>
      <InnerHero
        eyebrow="Services"
        meta="Eleven data center services · one AI practice"
        title={["Everything between", "the dock and day two."]}
        lead="Book a single service, or let one team run the full scope from receiving to support."
        media={{ photo: "hall" }}
        variant="band"
      />
      <section className="relative py-[12vh] md:py-[14vh]">
        <Wrap>
          <LabelRow label="Service index" meta="Choose a service" />
          <div className="mt-6">
            {GROUPS.map((g) => (
              <div key={g.id} className="grid gap-6 border-b border-line py-12 lg:grid-cols-12 lg:gap-6 md:py-16">
                <div className="lg:col-span-4">
                  <h2 data-zr="lines" className="text-[clamp(2.4rem,4.6vw,5rem)] font-medium leading-[0.95] tracking-[-0.055em]">
                    <Lines lines={[g.label + "."]} accent="none" />
                  </h2>
                  <p data-zr="up" className="mt-4 max-w-[30ch] text-[16px] leading-[1.5] text-ink/65">{INTRO[g.id]}</p>
                </div>
                <ul data-zr="stagger" className="grid gap-px overflow-hidden rounded-[20px] border border-line bg-line sm:grid-cols-2 lg:col-span-8">
                  {g.links.map((l) => {
                    n += 1;
                    return (
                      <li key={l.href} className="bg-paper">
                        <Link href={l.href} className="group flex h-full min-h-[150px] flex-col justify-between gap-6 p-6 transition-colors duration-500 hover:bg-card">
                          <span className="flex items-start justify-between">
                            <span className="font-mono text-[11px] text-mute">{String(n).padStart(2, "0")}</span>
                            <span className="grid h-9 w-9 place-items-center rounded-full border border-ink/15 transition-colors duration-500 group-hover:border-signal group-hover:bg-signal group-hover:text-white">
                              <ArrowUpRight className="transition-transform duration-500 ease-out-expo group-hover:rotate-45" />
                            </span>
                          </span>
                          <span>
                            <span className="block text-[clamp(1.3rem,1.7vw,1.7rem)] font-medium leading-[1.05] tracking-[-0.035em]">{l.label}</span>
                            <span className="mt-1.5 block text-[14.5px] text-ink/60">{l.blurb}</span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </Wrap>
      </section>
      <Inquiry title={["Not sure what", "to book?"]} lead="Describe the job in your own words. We will map it to a scope and a crew." />
    </InnerPage>
  );
}
