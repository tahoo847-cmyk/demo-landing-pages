import { pageMetadata } from "@/app/site-metadata";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import InfraRuntime from "@/components/infrastructure/InfraRuntime";
import ContactHero from "@/components/contact-page/ContactHero";
import InquirySection from "@/components/contact-page/InquirySection";
import DirectConnection from "@/components/contact-page/DirectConnection";
import ContactClosing from "@/components/contact-page/ContactClosing";
import "@/components/infrastructure/infrastructure.css";
import "@/components/industries/industries.css";
import "@/components/contact-page/contact-page.css";

const title = "Contact ZenG | AI Infrastructure & Project Inquiries";
const description =
  "Connect with ZenG to discuss AI data center development, GPU computing infrastructure, high-performance computing, and potential infrastructure partnerships across the United States.";

export const metadata = pageMetadata("/contact", title, description);

export default function ContactPage() {
  return (
    <>
      {/* Shared page runtime: loader hand-off, hash landing and image-load refresh. */}
      <InfraRuntime />
      <Nav />
      <main className="ix-root cp-root">
        <ContactHero />
        <InquirySection />
        <DirectConnection />
        <ContactClosing />
      </main>
      <Footer />
    </>
  );
}
