import PageHeader from '../components/PageHeader'
import TopicIndex from '../components/TopicIndex'
import useMeta from '../lib/useMeta'

export default function TopicsPage() {
  useMeta('Explore Topics', 'Foundational Christian doctrines explored directly from Scripture.')
  return (
    <>
      <PageHeader
        eyebrow="Explore Topics"
        title={
          <>
            Understand what <em className="text-terracotta">you</em> believe.
          </>
        }
        intro="Explore biblical teachings, examine difficult questions, and build a deeper understanding of Christian doctrine."
      />
      <div className="wrap pb-24 md:pb-32">
        <TopicIndex headingLevel={2} />
      </div>
    </>
  )
}
