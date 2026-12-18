import { pageMetadata } from "@/app/site-metadata";
import InnerPage from "@/components/inner/InnerPage";
import { InnerHero, VisualSection, Capabilities, SplitList, Related, Inquiry } from "@/components/inner/sections";
import { PipelineFlow } from "@/components/inner/visuals/Diagrams";

export const metadata = pageMetadata(
  "/ai-data-analytics",
  "Data, Analytics & Cloud Platforms | ZenG USA",
  "Data pipelines, dashboards and cloud platforms that give your teams and AI tools one reliable source of truth."
);

export default function Page() {
  return (
    <InnerPage>
      <InnerHero
        variant="band"
        eyebrow="AI solutions"
        meta="05 / Data, analytics & cloud"
        title={["Clean data", "for AI."]}
        lead="AI is only as good as the data behind it. We bring yours together, clean it up and make it easy to see."
        media={{ photo: "city" }}
      />
      <VisualSection label="From raw data to a decision" meta="Five stages" title={["From raw data", "to a decision."]}>
        <PipelineFlow />
      </VisualSection>
      <Capabilities
        label="What we set up"
        meta="Pipelines · dashboards · cloud"
        title={["What we", "set up."]}
        groups={[
          { name: "Data pipelines", items: ["Connect your systems", "Clean and match records", "Refresh on schedule"] },
          { name: "Dashboards", items: ["One view of the numbers", "Filters by site or team", "Alerts when something changes"] },
          { name: "Cloud platforms", items: ["Storage and databases", "Backups and access rules", "Cost checks"] },
        ]}
      />
      <SplitList
        label="For data center teams"
        meta="Built from our own work"
        title={["Useful for data", "center teams."]}
        points={["Asset and inventory records", "Rack power and capacity", "Deployment progress by hall", "Ticket and response trends", "Test results in one place"]}
        media={{ photo: "hall" }}
        reverse
      />
      <Related hrefs={["/ai-solutions", "/rag-chatbots", "/cyber-security"]} title={["Built on", "good data."]} />
      <Inquiry title={["Numbers in too", "many places?"]} lead="Show us two reports that never match. We will find out why." />
    </InnerPage>
  );
}
