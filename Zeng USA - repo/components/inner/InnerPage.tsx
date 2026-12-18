import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import InnerMotion from "@/components/inner/InnerMotion";
import "@/components/inner/inner.css";

/** Shared shell for every inner page: nav, motion runtime, content, footer. */
export default function InnerPage({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Nav />
      <main className="zi-root">
        <InnerMotion />
        {children}
      </main>
      <Footer />
    </>
  );
}
