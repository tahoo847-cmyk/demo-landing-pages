import { pageMetadata } from "@/app/site-metadata";
import InnerPage from "@/components/inner/InnerPage";
import { InnerHero, Capabilities, VisualSection, SplitList, Related, Inquiry } from "@/components/inner/sections";
import Stepper from "@/components/inner/visuals/Stepper";

export const metadata = pageMetadata(
  "/data-center-migration",
  "Data Center Migration & Hardware Refresh | ZenG USA",
  "Planned data center moves and hardware refresh in waves: inventory, planning, de-rack, transport, re-rack, verification and stabilization."
);

export default function Page() {
  return (
    <InnerPage>
      <InnerHero
        eyebrow="Data center services / Support"
        meta="10 / Migration & refresh"
        title={["Move, refresh", "or retire,", "in planned waves."]}
        lead="We move, replace or retire equipment in planned waves, with an agreed way back at every step."
        media={{ photo: "corridor" }}
      />
      <VisualSection label="Six phases" meta="Waves with rollback points" title={["Six phases,", "one plan."]} lead="Nothing moves until the inventory, the target racks and the rollback plan are agreed.">
        <Stepper
          kind="migration"
          steps={[
            { t: "Assess", d: "Inventory, dependencies and risks." },
            { t: "Plan", d: "Waves, target racks, ports and power." },
            { t: "Prepare", d: "Labels, staging, access and pre-checks." },
            { t: "Move", d: "De-rack, transport, re-rack and reconnect, wave by wave." },
            { t: "Verify", d: "Power, network and service health confirmed." },
            { t: "Stabilize", d: "Extra support, fixes and updated as-builts." },
          ]}
        />
      </VisualSection>
      <Capabilities
        label="Scope"
        meta="Moves · refresh · retirement"
        title={["What we can", "move or replace."]}
        groups={[
          { name: "Full moves", items: ["Room to room", "Building to building", "Data center to colocation"] },
          { name: "Hardware refresh", items: ["Old servers out, new in", "Switch and optic upgrades", "Same rack, new elevation"] },
          { name: "Retirement", items: ["Removal and packing", "Media wipe or handover", "Asset disposal records"] },
        ]}
      />
      <SplitList
        label="Agreed in advance"
        meta="Before anything moves"
        title={["Agreed before", "anything moves."]}
        points={["Outage windows", "Who can stop or roll back", "Transport and packing rules", "Tests that prove it works"]}
        media={{ photo: "hall" }}
        reverse
      />
      <Related hrefs={["/logistics-material-handling", "/rack-and-stack", "/remote-hands-support"]} />
      <Inquiry title={["Moving or", "refreshing?"]} lead="Send the inventory, even a rough one, and we will draft the waves." />
    </InnerPage>
  );
}
