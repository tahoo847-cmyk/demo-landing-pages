import { pageMetadata } from "@/app/site-metadata";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import InfraRuntime from "@/components/infrastructure/InfraRuntime";
import IndustriesHero from "@/components/industries/IndustriesHero";
import IndustryPerspective from "@/components/industries/IndustryPerspective";
import AIIndustry from "@/components/industries/AIIndustry";
import EnterpriseIndustry from "@/components/industries/EnterpriseIndustry";
import CloudIndustry from "@/components/industries/CloudIndustry";
import ResearchIndustry from "@/components/industries/ResearchIndustry";
import IndustryExplorer from "@/components/industries/IndustryExplorer";
import IndustriesCTA from "@/components/industries/IndustriesCTA";
import "@/components/infrastructure/infrastructure.css";
import "@/components/industries/industries.css";

const title = "Industries | ZenG — AI Infrastructure for America's Technology Sectors";
const description =
  "Explore ZenG's AI infrastructure focus for artificial intelligence companies, technology enterprises, cloud computing providers, machine learning organizations, and research institutions across the United States.";

export const metadata = pageMetadata("/industries", title, description);

export default function IndustriesPage() {
  return (
    <>
      {/* Shared page runtime: loader hand-off, hash landing and image-load refresh. */}
      <InfraRuntime />
      <Nav />
      <main className="ix-root ind-root">
        <IndustriesHero />
        <IndustryPerspective />
        <AIIndustry />
        <EnterpriseIndustry />
        <CloudIndustry />
        <ResearchIndustry />
        <IndustryExplorer />
        <IndustriesCTA />
      </main>
      <Footer />
    </>
  );
}
