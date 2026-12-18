import { pageMetadata } from "@/app/site-metadata";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import AboutRuntime from "@/components/about/AboutRuntime";
import AboutHero from "@/components/about/AboutHero";
import AboutOrigin from "@/components/about/AboutOrigin";
import InfrastructureAnatomy from "@/components/about/InfrastructureAnatomy";
import MissionVision from "@/components/about/MissionVision";
import CorePrinciples from "@/components/about/CorePrinciples";
import USMarketFocus from "@/components/about/USMarketFocus";
import AboutCTA from "@/components/about/AboutCTA";
import Brands from "@/components/brands/Brands";
import "@/components/about/about.css";

export const metadata = pageMetadata("/about", "About ZenG | Building the Future of AI Infrastructure", "Discover ZenG's vision for advanced AI infrastructure, scalable computing environments, and the future of high-performance computing in the United States.");

export default function AboutPage() {
  return (
    <>
      <AboutRuntime />
      <Nav />
      <main className="ab-root">
        <AboutHero />
        <AboutOrigin />
        <InfrastructureAnatomy />
        <MissionVision />
        <CorePrinciples />
        <USMarketFocus />
        <Brands className="pt-[8vh] md:pt-[10vh]" />
        <AboutCTA />
      </main>
      <Footer />
    </>
  );
}
