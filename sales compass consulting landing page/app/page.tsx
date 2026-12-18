import Header from "../components/layout/Navbar";
import Gallery from "../components/sections/InteractiveGallery";
import Hero from "../components/sections/Hero";
import Approach from "../components/sections/Expertise";
import Testimonials from "../components/sections/Testimonials";
import CaseStudies from "../components/sections/CaseStudies";
import Programs from "../components/sections/Programs";
import Contact from "../components/sections/Contact";
import OpeningAnimation from "../components/animations/OpeningAnimation";
import ScrollAnimations from "../components/animations/ScrollAnimations";

export default function Page() {
  return <>
    <svg className="symbols" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <symbol id="rose" viewBox="0 0 64 64">
      <circle cx="32" cy="32" r="21" fill="none" stroke="currentColor" strokeWidth=".9"/>
      <path d="M16 16 32 27 48 16 37 32 48 48 32 37 16 48 27 32Z" fill="currentColor" opacity=".7"/>
      <path d="M32 1 37 27 62 32 37 37 32 63 27 37 2 32 27 27Z" fill="currentColor"/>
      <path d="M32 6V32L36 28ZM58 32H32L36 36ZM32 58V32L28 36ZM6 32H32L28 28Z" fill="#182d37"/>
    </symbol>
    <symbol id="arrow" viewBox="0 0 24 24">
      <path d="M4 20 20 4M5 4h15v15" stroke="currentColor" strokeWidth="1.6" fill="none"/>
    </symbol>
  </svg>
    <OpeningAnimation />
    <ScrollAnimations />
    <Header />
    <main>
      <Hero />
      <Approach />
      <Gallery />
      <Testimonials />
      <CaseStudies />
      <Programs />
      <Contact />
    </main>
  </>;
}
