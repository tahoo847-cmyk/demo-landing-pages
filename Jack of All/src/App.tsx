import { useEffect } from 'react'
import Nav from './components/Nav'
import Loader from './components/Loader'
import Hero from './components/Hero'
import About from './components/About'
import Ecosystem from './components/Ecosystem'
import Expertise from './components/Expertise'
import Advises from './components/Advises'
import Process from './components/Process'
import Reviews from './components/Reviews'
import Story from './components/Story'
import Contact from './components/Contact'
import { ScrollTrigger, startSmoothScroll } from './lib/motion'

export default function App() {
  useEffect(() => {
    startSmoothScroll()
    // Recalculate pin positions once webfonts settle.
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
  }, [])

  return (
    <>
      <Loader />
      <a className="skip" href="#main">Skip to content</a>
      <Nav />
      <main id="main">
        <Hero />
        <About />
        <Ecosystem />
        <Expertise />
        <Advises />
        <Process />
        <Reviews />
        <Story />
        <Contact />
      </main>
    </>
  )
}
