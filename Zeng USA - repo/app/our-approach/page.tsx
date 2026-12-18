import { pageMetadata } from "@/app/site-metadata";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import InfraRuntime from "@/components/infrastructure/InfraRuntime";
import ApproachHero from "@/components/our-approach/ApproachHero";
import EngineeringPhilosophy from "@/components/our-approach/EngineeringPhilosophy";
import EngineeringJourney from "@/components/our-approach/EngineeringJourney";
import EngineeringConsiderations from "@/components/our-approach/EngineeringConsiderations";
import BusinessAlignment from "@/components/our-approach/BusinessAlignment";
import LongTermThinking from "@/components/our-approach/LongTermThinking";
import ApproachCTA from "@/components/our-approach/ApproachCTA";
import "@/components/infrastructure/infrastructure.css";
import "@/components/our-approach/our-approach.css";

const title = "Our Approach | ZenG — AI Infrastructure Planning";
const description =
  "Explore ZenG's proposed approach to AI infrastructure planning, advanced computing, integrated engineering systems, and scalable infrastructure development in the United States.";

export const metadata = pageMetadata("/our-approach", title, description);

export default function OurApproachPage() {
  return (
    <>
      {/* Shared page runtime: loader hand-off, hash landing and image-load refresh. */}
      <InfraRuntime />
      <Nav />
      <main className="ix-root oa-root">
        <ApproachHero />
        <EngineeringPhilosophy />
        <EngineeringJourney />
        <EngineeringConsiderations />
        <BusinessAlignment />
        <LongTermThinking />
        <ApproachCTA />
      </main>
      <Footer />
    </>
  );
}
