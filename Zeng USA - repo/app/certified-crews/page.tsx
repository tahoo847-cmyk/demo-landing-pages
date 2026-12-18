import { pageMetadata } from "@/app/site-metadata";
import InnerPage from "@/components/inner/InnerPage";
import { InnerHero, VisualSection, Compare, Statement, Related, Inquiry } from "@/components/inner/sections";
import { LevelMatrix } from "@/components/inner/visuals/Diagrams";

export const metadata = pageMetadata(
  "/certified-crews",
  "Data Center Technician Crews | ZenG USA",
  "Supervised cabling, fiber and server crews at three skill levels for operators, integrators and general contractors. Add a crew or let ZenG run the job."
);

export default function Page() {
  return (
    <InnerPage>
      <InnerHero
        variant="band"
        eyebrow="Data center services / Support"
        meta="11 / Workforce & certified crews"
        title={["Crews ready for", "the data hall."]}
        lead="Supervised teams for cabling, fiber and servers. Add them to your project, or let us run the whole job."
        cta="Request a Crew"
        media={{ photo: "array" }}
      />
      <VisualSection label="Skill levels" meta="Three levels · three disciplines" title={["Three levels.", "Three disciplines."]} lead="Every technician is assessed at Level I, II or III. Pick a discipline to see what each level does.">
        <LevelMatrix
          sets={[
            {
              discipline: "Structured cabling",
              levels: [
                ["Pull, dress and label Cat6A and fiber", "Terminate and patch at panels and top-of-rack switches", "Follow bend radius, slack and port maps on every run"],
                ["Cable GPU clusters and spine-leaf networks", "Install and certify MPO/MTP trunks for 100G to 800G", "Make moves, adds and changes in live halls"],
                ["Plan cabling for large AI data halls", "Own TIA-942 procedures and quality audits", "Direct several crews through as-built turnover"],
              ],
            },
            {
              discipline: "Fiber testing",
              levels: [
                ["Inspect and clean connectors to IEC 61300-3-35", "Check continuity and polarity", "Find faults, report them and update records"],
                ["Certify links with OLTS and OTDR", "Check loss budgets for 400G and 800G", "Repair, then certify again"],
                ["Set fiber quality rules and acceptance criteria", "Diagnose reflectance, splice and loss problems", "Audit work and close punch lists"],
              ],
            },
            {
              discipline: "Server installation",
              levels: [
                ["Rack and stack to the elevation drawing", "Connect A/B power and balance the load", "Tag assets, check power-on, report faulty units"],
                ["Install GPU servers and 800G optics", "Connect top-of-rack and management ports", "Update firmware, run burn-in, wipe media to NIST 800-88"],
                ["Plan cluster rollouts across several halls", "Agree rack power and heat limits with facilities", "Own deployment quality and maker escalation"],
              ],
            },
          ]}
        />
      </VisualSection>
      <Compare
        label="Difference"
        meta="Crew vs. staffing"
        title={["More than", "headcount."]}
        head={["Topic", "Typical staffing firm", "ZenG crew"]}
        rows={[
          ["Supervision", "You manage each person", "Led by a ZenG field lead"],
          ["Quality", "Checked by you, later", "Checked daily, tested before handover"],
          ["Skills", "Based on a resume", "Assessed at Level I, II or III"],
          ["Tools", "Often not included", "Install and test kits agreed up front"],
          ["Result", "Hours worked", "Racks, links and records delivered"],
        ]}
      />
      <Statement text="Data center operators, system integrators, general contractors, equipment makers and partners who need extra capacity." sub="Who we work with." />
      <Related hrefs={["/rack-and-stack", "/structured-cabling", "/remote-hands-support"]} title={["What our", "crews deliver."]} />
      <Inquiry title={["How many", "technicians?"]} lead="Send the skill level, location and dates, and we will confirm crew size and start." cta="Request a Crew" />
    </InnerPage>
  );
}
