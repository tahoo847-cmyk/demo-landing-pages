import { useRef, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import useMeta from '../lib/useMeta'
import { fadeUpEach, useReveal } from '../lib/motion'

const subjects = ['General Questions', 'Article Feedback', 'Resource Suggestions', 'Collaboration Inquiries']

const field =
  'mt-3 w-full border-0 border-b border-ink/25 bg-transparent px-0 py-3 text-body text-ink placeholder:text-ink/40 focus:border-terracotta focus:outline-none focus:ring-0'
const label = 'text-[0.75rem] font-medium uppercase tracking-[0.16em] text-olive'

export default function Contact() {
  useMeta('Contact', 'Get in touch with The Sugar-Free Christian.')
  const ref = useRef(null)
  useReveal(ref, fadeUpEach)
  const [sent, setSent] = useState(null)

  // No backend yet: the form validates and confirms locally until a form service is connected.
  const onSubmit = (e) => {
    e.preventDefault()
    setSent(new FormData(e.currentTarget).get('name'))
  }

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title={
          <>
            Get in <em className="text-terracotta">Touch.</em>
          </>
        }
        intro="Have a question about an article, a suggestion for a future Bible study, or simply want to get in touch? I'd love to hear from you."
      />

      <section ref={ref} aria-label="Contact form" className="wrap grid gap-16 border-t border-ink/15 pb-24 pt-14 md:pb-32 lg:grid-cols-12 lg:gap-8">
        <aside className="lg:col-span-4" data-reveal>
          <h2 className="text-title">How can I help?</h2>
          <ul className="mt-8 border-t border-ink/15">
            {subjects.map((s, i) => (
              <li key={s} className="flex items-baseline gap-4 border-b border-ink/15 py-4">
                <span className="font-serif italic text-terracotta">0{i + 1}</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-ink/70">Every message is read personally. Please allow a few days for a reply.</p>
        </aside>

        <div className="lg:col-span-7 lg:col-start-6" data-reveal>
          {sent ? (
            <div role="status" className="bg-sand p-10 md:p-14">
              <p className="eyebrow !text-terracotta">Message received</p>
              <p className="mt-5 font-serif text-sub">Thank you, {sent}.</p>
              <p className="mt-4 text-ink/75">Your message has been noted. I&rsquo;ll be in touch as soon as I can.</p>
              <button type="button" onClick={() => setSent(null)} className="link-line mt-8">
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="grid gap-10 sm:grid-cols-2">
              <label className="block">
                <span className={label}>Name</span>
                <input name="name" required autoComplete="name" className={field} placeholder="Your name" />
              </label>
              <label className="block">
                <span className={label}>Email Address</span>
                <input name="email" type="email" required autoComplete="email" className={field} placeholder="you@example.com" />
              </label>
              <label className="block sm:col-span-2">
                <span className={label}>Subject</span>
                <select name="subject" required defaultValue="" className={`${field} cursor-pointer`}>
                  <option value="" disabled>
                    Choose a subject
                  </option>
                  {subjects.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <label className="block sm:col-span-2">
                <span className={label}>Message</span>
                <textarea name="message" required rows={6} className={`${field} resize-y`} placeholder="Write your message" />
              </label>
              <div className="sm:col-span-2">
                <button type="submit" className="btn">
                  Send Message <ArrowRight size={16} strokeWidth={1.5} />
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </>
  )
}
