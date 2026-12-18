import { pageMetadata } from "@/app/site-metadata";
import InnerPage from "@/components/inner/InnerPage";
import { InnerHero, Capabilities, VisualSection, SplitList, Related, Inquiry } from "@/components/inner/sections";
import Stepper from "@/components/inner/visuals/Stepper";

export const metadata = pageMetadata(
  "/logistics-material-handling",
  "Data Center Logistics & Material Handling | ZenG USA",
  "Receiving, inspection, asset tagging, staging, rack moves and packaging removal, so the right equipment reaches the right rack on time."
);

export default function Page() {
  return (
    <InnerPage>
      <InnerHero
        variant="band"
        eyebrow="Data center services / Deploy"
        meta="04 / Logistics & material handling"
        title={["Dock to rack,", "accounted for."]}
        lead="We receive, check, tag, stage and move equipment so the right box reaches the right rack position on schedule."
        media={{ photo: "aerial" }}
      />
      <VisualSection label="Material flow" meta="Six stops" title={["From the dock to", "the rack position."]}>
        <Stepper
          kind="route"
          steps={[
            { t: "Receive", d: "Every delivery matched to the purchase order." },
            { t: "Inspect", d: "Tilt, shock and carton damage checked and photographed." },
            { t: "Tag", d: "Serials scanned and asset tags applied." },
            { t: "Stage", d: "Equipment sorted by hall, row and rack." },
            { t: "Move", d: "Lifted and rolled safely into position." },
            { t: "Clear", d: "Crates and packaging removed from the floor." },
          ]}
        />
      </VisualSection>
      <Capabilities
        label="What we handle"
        meta="Racks · hardware · parts"
        title={["What we", "handle."]}
        groups={[
          { name: "Racks and cabinets", items: ["Crated and loaded racks", "Pallet jacks and rack movers", "Floor and door protection"] },
          { name: "Servers and GPUs", items: ["High-value item tracking", "Locked staging where provided", "Serial check at each move"] },
          { name: "Cable and parts", items: ["Reels, trunks and patch cords", "Optics, rails and spares", "Kits packed per rack"] },
        ]}
      />
      <SplitList
        label="Visibility"
        meta="Records you can check"
        title={["You always know", "where it is."]}
        points={["Receiving log with photos", "Serial numbers and asset tags", "Damage reported the same day", "Daily stock and shortage list"]}
        media={{ photo: "vWires" }}
      />
      <Related hrefs={["/rack-and-stack", "/gpu-server-installation", "/data-center-migration"]} />
      <Inquiry title={["Deliveries", "landing soon?"]} lead="Share the delivery schedule and site rules, and we will set up receiving before the first truck." />
    </InnerPage>
  );
}
