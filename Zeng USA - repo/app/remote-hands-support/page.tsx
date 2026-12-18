import { pageMetadata } from "@/app/site-metadata";
import InnerPage from "@/components/inner/InnerPage";
import { InnerHero, Capabilities, VisualSection, Related, Inquiry } from "@/components/inner/sections";
import Stepper from "@/components/inner/visuals/Stepper";

export const metadata = pageMetadata(
  "/remote-hands-support",
  "Remote Hands & Data Center Support | ZenG USA",
  "Trained technicians on site when your engineers are not: remote hands, IMAC, break/fix coordination, preventive checks and decommissioning under an agreed scope."
);

export default function Page() {
  return (
    <InnerPage>
      <InnerHero
        variant="band"
        eyebrow="Data center services / Support"
        meta="09 / Remote hands & support"
        title={["Hands on site,", "when yours aren't."]}
        lead="Trained technicians in your hall when your engineers are not, working from a clear ticket and leaving photos and records behind."
        media={{ photo: "aisle" }}
        facts={[
          { k: "Ticket based", v: "Clear task, clear result" },
          { k: "Photos", v: "Before and after" },
          { k: "Agreed SLA", v: "Response set in your contract" },
          { k: "Same team", v: "That built the hall" },
        ]}
      />
      <Capabilities
        layout="ledger"
        label="What you can ask for"
        meta="Six service lines"
        title={["What you can", "ask for."]}
        groups={[
          { name: "Remote hands", items: ["Visual and LED checks", "Power cycle and console help", "Cable checks and reseats"] },
          { name: "IMAC", items: ["Install, move, add, change", "Approved procedure first", "Records updated after"] },
          { name: "Break/fix", items: ["First diagnosis on site", "Maker escalation", "Part swap and retest"] },
          { name: "Preventive checks", items: ["Racks, cabling and labels", "Inventory check", "Housekeeping list"] },
          { name: "Monitoring handoff", items: ["Alarm acknowledgment", "Event escalation", "Regular reports"] },
          { name: "Decommissioning", items: ["Asset check and removal", "Approved media handling", "NIST 800-88 wipe records"] },
        ]}
      />
      <VisualSection label="How a ticket runs" meta="Five stages" title={["How a", "ticket runs."]} lead="Every request follows the same path, so you always know what was done, by whom and with what result.">
        <Stepper
          kind="ticket"
          steps={[
            { t: "Request", d: "You send the task and the window." },
            { t: "Confirm", d: "We check access, parts and risk before anyone moves." },
            { t: "Do the work", d: "A technician follows your approved steps." },
            { t: "Verify", d: "You confirm on the call or from the photos." },
            { t: "Close", d: "Notes, photos and records filed against the ticket." },
          ]}
        />
      </VisualSection>
      <Capabilities
        label="Coverage"
        meta="Four engagement options"
        title={["Ways to cover", "your site."]}
        groups={[
          { name: "On call", items: ["Billed by the ticket", "For occasional tasks"] },
          { name: "Scheduled visits", items: ["Planned days on site", "Batched work lists"] },
          { name: "Dedicated technicians", items: ["Named people on site", "Your procedures"] },
          { name: "Managed service", items: ["Agreed coverage and SLA", "Regular reporting"] },
        ]}
      />
      <Related hrefs={["/data-center-migration", "/testing-certification", "/certified-crews"]} />
      <Inquiry title={["Need hands", "on site?"]} lead="Tell us the location and how often you need cover. We will suggest the right model." />
    </InnerPage>
  );
}
