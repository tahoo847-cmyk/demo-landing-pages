import Nav from "@/components/Nav";
import Hero from "@/components/hero/Hero";
import About from "@/components/about/About";
import Vision from "@/components/vision/Vision";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <About />
        <Vision />
      </main>
    </>
  );
}
