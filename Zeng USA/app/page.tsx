import Loader from "@/components/Loader";
import Nav from "@/components/Nav";
import Hero from "@/components/hero/Hero";
import Vision from "@/components/vision/Vision";
import Services from "@/components/services/Services";
import Approach from "@/components/approach/Approach";
import Industries from "@/components/industries/Industries";
import Ecosystem from "@/components/ecosystem/Ecosystem";
import Contact from "@/components/contact/Contact";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Loader />
      <Nav />
      <main>
        <Hero />
        <Vision />
        <Services />
        <Approach />
        <Industries />
        <Ecosystem />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
