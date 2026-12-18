import Navbar from './components/Navbar.jsx'
import Hero from './components/Hero.jsx'

// Stage 01: navbar + opening hero only.
export default function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Navbar />
      <main id="main">
        <Hero />
      </main>
    </>
  )
}
