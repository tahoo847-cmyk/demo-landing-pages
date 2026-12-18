import { pageMetadata } from "@/app/site-metadata";
import InnerPage from "@/components/inner/InnerPage";
import { InnerHero, Capabilities, VisualSection, SplitList, Statement, Related, Inquiry } from "@/components/inner/sections";
import { PanelMap } from "@/components/inner/visuals/Diagrams";

export const metadata = pageMetadata(
  "/structured-cabling",
  "Structured Cabling Services | ZenG USA",
  "Cat6 and Cat6A structured cabling for data centers and enterprise sites: planned, pulled, dressed, labeled on both ends and tested to ANSI/TIA-568."
);

export default function Page() {
  return (
    <InnerPage>
      <InnerHero
        eyebrow="Data center services / Connect"
        meta="05 / Structured cabling"
        title={["Structured", "cabling that", "stays tidy."]}
        lead="Copper systems planned, pulled, dressed, labeled and tested, so they are easy to read today and easy to change later."
        media={{ photo: "cable" }}
        facts={[
          { k: "Cat6 / Cat6A", v: "Copper systems" },
          { k: "ANSI/TIA-568", v: "Installed and tested to" },
          { k: "Both ends", v: "Labeled on every cable" },
          { k: "Every link", v: "Tested before handover" },
        ]}
      />
      <Capabilities
        label="What we do"
        meta="Six disciplines"
        title={["From pathway", "to paperwork."]}
        groups={[
          { name: "Copper cabling", items: ["Cat6 and Cat6A runs", "Patch panels and jacks", "Patch cords cut to plan"] },
          { name: "Pathways", items: ["Ladder rack and basket tray", "Vertical and horizontal managers", "Routes agreed before the pull"] },
          { name: "Cross-connects", items: ["Main and zone distribution areas", "Meet-me room connections", "Port maps kept current"] },
          { name: "Testing", items: ["Wire map, length and loss", "Pass/fail report per link", "Fails fixed and retested"] },
        ]}
      />
      <VisualSection
        label="Labels"
        meta="One naming plan"
        title={["Every port", "has a name."]}
        lead="One naming plan across halls, cabinets, panels and ports, printed on both ends of every cable. Never handwritten."
      >
        <PanelMap />
      </VisualSection>
      <SplitList
        label="Workmanship"
        meta="Built for the next change"
        title={["Built for the", "next change."]}
        points={["Hook-and-loop wraps, never tight plastic ties", "Bend radius protected at every turn", "Slack stored where it can be reached", "Old cable removed on request", "As-built drawings, cable schedule and test files"]}
        media={{ photo: "fiber" }}
        reverse
      />
      <Statement text="Data halls, server rooms, offices, campuses, warehouses, plants and telecom rooms." sub="Where we install structured cabling." />
      <Related hrefs={["/fiber-optic-cabling", "/testing-certification", "/telecom-private-networks"]} />
      <Inquiry title={["Need a cabling", "quote?"]} lead="Send a floor plan or a port count, and we will scope the pathways, runs and testing." />
    </InnerPage>
  );
}
