import { pageMetadata } from "@/app/site-metadata";
import InnerPage from "@/components/inner/InnerPage";
import { InnerHero, VisualSection, SplitList, Related, Inquiry } from "@/components/inner/sections";
import { DefenseRings } from "@/components/inner/visuals/Diagrams";

export const metadata = pageMetadata(
  "/cyber-security",
  "Cyber Security Services | ZenG USA",
  "Access control, segmentation, monitoring, penetration testing, virtual CISO and AI security for data centers, networks and AI systems."
);

export default function Page() {
  return (
    <InnerPage>
      <InnerHero
        eyebrow="AI solutions"
        meta="06 / Cyber security"
        title={["Security for", "sites and", "systems."]}
        lead="Protect the hall, the network and the AI that runs on them, with clear owners and checks you can repeat."
        media={{ photo: "board" }}
      />
      <VisualSection dark label="What we cover" meta="Six layers" title={["Layers of", "protection."]} lead="Each layer limits what the next one has to catch. Select a layer to see what it covers.">
        <DefenseRings />
      </VisualSection>
      <SplitList
        label="During the build"
        meta="Security from day one"
        title={["Security during", "the build."]}
        lead="Security starts while the racks go in, not after go-live."
        points={["Authorized, logged site access", "Credentials protected and handed over", "Default passwords changed", "Approved change windows only"]}
        media={{ photo: "corridor" }}
      />
      <Related hrefs={["/telecom-private-networks", "/ai-data-analytics", "/ai-agents-llms"]} title={["What it", "protects."]} />
      <Inquiry title={["When was your last", "security check?"]} lead="Start with a short review of access and network layout." />
    </InnerPage>
  );
}
