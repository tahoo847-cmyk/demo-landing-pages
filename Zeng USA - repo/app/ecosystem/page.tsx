import { pageMetadata } from "@/app/site-metadata";
import InnerPage from "@/components/inner/InnerPage";
import { InnerHero, VisualSection, Related, Inquiry } from "@/components/inner/sections";
import { EcosystemLayers, EcosystemOpportunity } from "@/components/ecosystem/EcosystemLayers";

export const metadata = pageMetadata(
  "/ecosystem",
  "Data Center Ecosystem | ZenG USA",
  "How the data center industry is layered, from hyperscalers and AI companies to colocation developers, contractors and staffing partners, and where ZenG supplies skilled technical people."
);

export default function Page() {
  return (
    <InnerPage>
      <InnerHero
        variant="band"
        eyebrow="Company"
        meta="Ecosystem"
        title={["One workforce partner,", "every layer of the build."]}
        lead="The data center industry runs through several layers. Each one is an opportunity for ZenG to supply the skilled technical people projects depend on."
        cta="Talk to an Expert"
        media={{ photo: "aerial" }}
      />
      <VisualSection
        label="Across the supply chain"
        meta="Five layers"
        title={["How the data center", "ecosystem works."]}
        lead="Who funds, who builds, who operates and who staffs. Open a layer to see the kinds of organizations in it."
      >
        <EcosystemLayers />
      </VisualSection>
      <EcosystemOpportunity />
      <Related hrefs={["/certified-crews", "/job-roles", "/data-center-deployment"]} title={["Where our people", "do the work."]} label="Related" />
      <Inquiry
        title={["Need skilled", "technicians on site?"]}
        lead="Contractors, developers and staffing partners: tell us your project, headcount and timeline, and we will scope the crew."
      />
    </InnerPage>
  );
}
