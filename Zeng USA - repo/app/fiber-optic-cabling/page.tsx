import { pageMetadata } from "@/app/site-metadata";
import InnerPage from "@/components/inner/InnerPage";
import { InnerHero, Capabilities, VisualSection, SplitList, Related, Inquiry } from "@/components/inner/sections";
import { SignalFlow } from "@/components/inner/visuals/Diagrams";

export const metadata = pageMetadata(
  "/fiber-optic-cabling",
  "Fiber Optic Cabling Services | ZenG USA",
  "Single-mode and multimode fiber, MPO/MTP trunks, patching and cross-connects for 100G, 400G and 800G networks in AI clusters, data halls and campuses."
);

export default function Page() {
  return (
    <InnerPage>
      <InnerHero
        variant="band"
        eyebrow="Data center services / Connect"
        meta="06 / Fiber optic cabling"
        title={["Fiber for", "fast networks."]}
        lead="Trunks, patching and cross-connects for AI clusters, data halls and campus links, inspected and cleaned before every connection."
        media={{ photo: "glow" }}
        facts={[
          { k: "100G to 800G", v: "Network speeds supported" },
          { k: "OS2 / OM4", v: "Single-mode and multimode" },
          { k: "MPO / MTP", v: "High-density trunks" },
          { k: "IEC 61300-3-35", v: "Connector inspection standard" },
        ]}
      />
      <VisualSection dark label="Where fiber goes" meta="Three environments" title={["Where", "fiber goes."]} lead="Short, dense runs inside AI clusters, trunks across the data hall, and links between buildings and carriers.">
        <SignalFlow />
      </VisualSection>
      <Capabilities
        layout="ledger"
        label="Fiber we work with"
        meta="Types · connectors · optics · work"
        title={["Fiber we", "work with."]}
        groups={[
          { name: "Fiber types", items: ["OS2 single-mode", "OM3 multimode", "OM4 multimode", "OM5 multimode"] },
          { name: "Connectors", items: ["LC", "SC", "MPO / MTP"] },
          { name: "Optics", items: ["SFP family", "QSFP family", "OSFP", "Compatibility checks"] },
          { name: "Work", items: ["Trunks", "Patching", "Cross-connects", "Panels and cassettes", "Splicing coordination"] },
        ]}
      />
      <SplitList
        label="Clean links"
        meta="Inspect first"
        title={["Clean ends.", "Clean links."]}
        lead="Contamination is a common cause of fiber faults, so every end is checked before it is mated."
        points={["Inspect both ends before mating", "Clean, then inspect again", "Keep the correct polarity", "Protect the bend radius", "Cap every unused port"]}
        media={{ photo: "fiber" }}
      />
      <Related hrefs={["/testing-certification", "/structured-cabling", "/gpu-server-installation"]} />
      <Inquiry title={["Planning a", "fiber build?"]} lead="Share the link count, distances and target speed, and we will plan the trunks and testing." />
    </InnerPage>
  );
}
