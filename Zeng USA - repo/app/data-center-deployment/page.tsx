import { pageMetadata } from "@/app/site-metadata";
import InnerPage from "@/components/inner/InnerPage";
import { InnerHero, Capabilities, VisualSection, SplitList, Statement, Related, Inquiry } from "@/components/inner/sections";
import Stepper from "@/components/inner/visuals/Stepper";

export const metadata = pageMetadata(
  "/data-center-deployment",
  "Data Center Deployment Services | ZenG USA",
  "One ZenG crew takes white space from an empty floor to live racks: rack rows, pathways, copper, fiber, hardware, testing and as-built records."
);

export default function Page() {
  return (
    <InnerPage>
      <InnerHero
        variant="band"
        eyebrow="Data center services / Deploy"
        meta="01 / Data center deployment"
        title={["From empty floor", "to live racks."]}
        lead="We take a data hall from bare white space to energized, connected racks, with one crew on site and one point of contact for the whole scope."
        media={{ photo: "floor" }}
        facts={[
          { k: "One crew", v: "Racks, cabling, fiber and hardware" },
          { k: "100G to 800G", v: "Cabling for AI networks" },
          { k: "ANSI/TIA-568", v: "The standard we install to" },
          { k: "As-builts", v: "Records handed over at sign-off" },
        ]}
      />
      <VisualSection
        label="How a row comes together"
        meta="Six layers · tap a step"
        title={["What goes into", "a rack row."]}
        lead="Every row is built in the same order, so nothing is pulled twice and every layer can be checked before the next one covers it."
      >
        <Stepper
          kind="hall"
          steps={[
            { t: "Rack row", d: "Cabinets placed to the layout, leveled, joined and grounded." },
            { t: "Servers and switches", d: "Equipment mounted on rails to the rack elevation." },
            { t: "A/B power", d: "Both feeds connected from the rack PDUs to every device." },
            { t: "Copper cabling", d: "Cat6A and management links dressed on the ladder tray." },
            { t: "Fiber", d: "Trunks run in their own raceway and dropped to each rack." },
            { t: "Labels and records", d: "Every port, cord and device named, tested and recorded." },
          ]}
        />
      </VisualSection>
      <Capabilities
        layout="ledger"
        label="Scope"
        meta="One contract · fewer handoffs"
        title={["One crew.", "Fewer handoffs."]}
        lead="Splitting a hall across several trades adds gaps and finger-pointing. We carry the physical layer end to end."
        groups={[
          { name: "Layout", items: ["Rack layout and placement", "Leveling and bonding", "Hot and cold aisle alignment"] },
          { name: "Pathways", items: ["Overhead ladder tray", "Fiber raceway", "Vertical and horizontal managers"] },
          { name: "Cabling", items: ["Copper runs", "Fiber trunks and patching", "Port maps kept current"] },
          { name: "Hardware", items: ["Servers and storage", "Switches and routers", "A/B power connections"] },
          { name: "Proof", items: ["Testing and certification", "Labels on both ends", "As-built documentation"] },
        ]}
      />
      <SplitList
        label="Where we work"
        meta="New halls and live halls"
        title={["New builds or", "working halls."]}
        lead="We plan around the state of the room, whether it is a fresh build or a hall already carrying production load."
        points={["New builds and expansions", "Customer cages and suites", "Additional rows in working halls", "Planned change windows", "Daily progress reports"]}
        media={{ photo: "hall" }}
        reverse
      />
      <Statement text="Racks, pathways, cabling and hardware delivered by one team, tested before handover, documented for the next change." sub="Ask for the scope sheet we use to price a hall." />
      <Related hrefs={["/rack-and-stack", "/structured-cabling", "/logistics-material-handling"]} />
      <Inquiry title={["Have a hall", "to fill?"]} lead="Send the layout, rack count and target date. We will come back with a plan and a crew." />
    </InnerPage>
  );
}
