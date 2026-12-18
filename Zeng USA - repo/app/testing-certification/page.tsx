import { pageMetadata } from "@/app/site-metadata";
import InnerPage from "@/components/inner/InnerPage";
import { InnerHero, Capabilities, VisualSection, SplitList, Related, Inquiry } from "@/components/inner/sections";
import { OtdrTrace } from "@/components/inner/visuals/Diagrams";

export const metadata = pageMetadata(
  "/testing-certification",
  "Fiber & Copper Testing and Certification | ZenG USA",
  "Connector inspection, OLTS and OTDR fiber testing, copper certification and clear test records for every link, including existing cabling."
);

export default function Page() {
  return (
    <InnerPage>
      <InnerHero
        eyebrow="Data center services / Connect"
        meta="08 / Testing & certification"
        title={["Find the bad link", "before your", "network does."]}
        lead="We test every link, fix what fails, retest it and hand you the proof. Our own work and existing cabling alike."
        media={{ photo: "fiber" }}
        facts={[
          { k: "Inspection", v: "Graded to IEC 61300-3-35" },
          { k: "Tier 1", v: "Loss and length (OLTS)" },
          { k: "Tier 2", v: "Trace (OTDR)" },
          { k: "Copper", v: "Cat6 and Cat6A limits" },
        ]}
      />
      <VisualSection label="Reading a trace" meta="Example OTDR trace" title={["What a fiber", "trace shows."]} lead="An OTDR sends light down the fiber and maps every event it meets along the way. Select an event to see what it means.">
        <OtdrTrace />
      </VisualSection>
      <Capabilities
        label="Tests we run"
        meta="Inspection · fiber · copper"
        title={["Tests", "we run."]}
        groups={[
          { name: "Inspection", items: ["Connector end-face check", "Clean and recheck", "Graded to IEC 61300-3-35"] },
          { name: "Fiber certification", items: ["Tier 1 loss and length (OLTS)", "Tier 2 trace (OTDR)", "Polarity and loss budget"] },
          { name: "Copper certification", items: ["Wire map and length", "Loss and crosstalk", "Cat6 and Cat6A limits"] },
          { name: "Equipment", items: ["Inspection scope and cleaning kit", "Visual fault locator and power meter", "OLTS, OTDR and cable certifier"] },
        ]}
      />
      <SplitList
        label="Records"
        meta="Usable later"
        title={["Records you", "can use later."]}
        points={["One result per link", "File names that match the labels", "Fails, fixes and retests listed", "PDF and native tester files", "Referenced to ANSI/TIA-568 and TIA-942"]}
        media={{ photo: "board" }}
        reverse
      />
      <Related hrefs={["/fiber-optic-cabling", "/structured-cabling", "/remote-hands-support"]} />
      <Inquiry title={["Need links", "certified?"]} lead="Tell us the link count and media type. We test new installs and existing cabling." />
    </InnerPage>
  );
}
