import { HeroSection } from './sections/hero/HeroSection';

/** Landing page shell. Stage 01 contains only the cinematic hero. */
export function App() {
  return (
    <main>
      <HeroSection />
      {/* Later stages add their sections below. */}
    </main>
  );
}
