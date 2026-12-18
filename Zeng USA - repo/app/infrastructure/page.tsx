import { pageMetadata } from "@/app/site-metadata";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import InfraRuntime from "@/components/infrastructure/InfraRuntime";
import InfraHero from "@/components/infrastructure/InfraHero";
import Ecosystem from "@/components/infrastructure/Ecosystem";
import DataCenters from "@/components/infrastructure/DataCenters";
import ComputeScale from "@/components/infrastructure/ComputeScale";
import DataFlow from "@/components/infrastructure/DataFlow";
import CriticalSystems from "@/components/infrastructure/CriticalSystems";
import ScaleOut from "@/components/infrastructure/ScaleOut";
import InfraCTA from "@/components/infrastructure/InfraCTA";
import "@/components/infrastructure/infrastructure.css";

const description =
  "Explore ZenG's AI infrastructure focus: AI data center development, GPU computing, high-performance computing, AI and machine learning infrastructure, power, cooling and networking, and scalable computing for the United States.";

export const metadata = pageMetadata("/infrastructure", "Infrastructure | ZenG — The Architecture of Intelligence", description);

export default function InfrastructurePage() {
  return (
    <>
      <InfraRuntime />
      <Nav />
      <main className="ix-root">
        <InfraHero />
        <Ecosystem />
        <DataCenters />
        <ComputeScale />
        <DataFlow />
        <CriticalSystems />
        <ScaleOut />
        <InfraCTA />
      </main>
      <Footer />
    </>
  );
}
