import Hero from '../sections/Hero'
import Philosophy from '../sections/Philosophy'
import Topics from '../sections/Topics'
import Featured from '../sections/Featured'
import Resources from '../sections/Resources'
import Founder from '../sections/Founder'
import useMeta from '../lib/useMeta'

export default function Home() {
  useMeta()
  return (
    <>
      <Hero />
      <Philosophy />
      <Topics />
      <Featured />
      <Resources />
      <Founder index="06" />
    </>
  )
}
