import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { hasWebGL, waitForFonts } from '../motion'
import { renderRoom, roomMotion } from '../scene/room/roomMotion'

// Section 08 — Executive Consultation. The approved Sketchfab meeting room
// (optimised GLB, R3F) is filmed by a slow scroll-driven camera; the copy sits
// in a dedicated navy typography field on the left. Illustrative environment —
// not a depiction of SCAS's offices.

const MeetingRoom = lazy(() => import('../scene/room/MeetingRoom'))
const CONTACT = 'https://www.scasadvisory.com/contact'
const POSTER = '/consultation/room-poster.webp'

if (import.meta.env.DEV && typeof window !== 'undefined') window.__room = roomMotion // read by scripts/validate-consultation.mjs

export default function ConsultationSection({ reduced }) {
  const root = useRef(null)
  const [webgl] = useState(() => hasWebGL())
  const [mount3d, setMount3d] = useState(false)
  const [ready, setReady] = useState(false)

  // mount the canvas (and start the 8.5 MB model download) well before arrival
  useEffect(() => {
    if (!webgl) return
    const io = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && setMount3d(true), { rootMargin: '250% 0px' })
    io.observe(root.current)
    return () => io.disconnect()
  }, [webgl])

  // render only while the section is on screen
  useEffect(() => {
    const io = new IntersectionObserver((e) => {
      roomMotion.visible = e.some((x) => x.isIntersecting)
      renderRoom()
    })
    io.observe(root.current)
    return () => {
      io.disconnect()
      roomMotion.visible = false
    }
  }, [])

  useLayoutEffect(() => {
    roomMotion.reduced = reduced
    let cancelled = false
    const cleanups = []
    const ctx = gsap.context(() => {}, root)

    waitForFonts().then(() => {
      if (cancelled) return
      ctx.add(() => {
        const q = gsap.utils.selector(root)
        const section = root.current
        const stage = q('.cx-stage')[0]
        const actions = q('.cx-actions')[0]

        // pointer: a small offset on top of the scroll path (the rig damps it)
        const move = (e) => {
          roomMotion.mx = (e.clientX / innerWidth) * 2 - 1
          roomMotion.my = (e.clientY / innerHeight) * 2 - 1
          renderRoom()
        }
        const leave = () => ((roomMotion.mx = 0), (roomMotion.my = 0), renderRoom())
        if (!reduced) {
          stage.addEventListener('pointermove', move)
          stage.addEventListener('pointerleave', leave)
          cleanups.push(() => (stage.removeEventListener('pointermove', move), stage.removeEventListener('pointerleave', leave)))
        }

        if (reduced) {
          Object.assign(roomMotion, { t: 1, light: 1, settle: 1 })
          renderRoom()
          return
        }

        Object.assign(roomMotion, { t: 0, light: 0, settle: 0 })
        const sync = () => renderRoom()

        // ---------- camera, lighting and veil: one owner, a pure function of scroll ----------
        // (the canvas rig damps the camera, so no scrub smoothing is needed here; a
        // single source means fast jumps or reverse scrolling can never leave stale values)
        const veil = q('.cx-veil')[0]
        const lerp = (a, b, k) => a + (b - a) * k
        const clamp = gsap.utils.clamp(0, 1)
        const sine = (k) => -(Math.cos(Math.PI * k) - 1) / 2
        const camAt = (p) =>
          p < 0.42 ? lerp(0.1, 0.62, sine(p / 0.42)) : p < 0.75 ? lerp(0.62, 0.94, sine((p - 0.42) / 0.33)) : lerp(0.94, 1, Math.sin((clamp((p - 0.75) / 0.15) * Math.PI) / 2))
        const story = ScrollTrigger.create({
          trigger: section,
          start: 'top bottom',
          end: 'bottom bottom',
          onUpdate: (s) => {
            const y = s.progress * (s.end - s.start)
            const intro = innerHeight
            if (y < intro) {
              const i = y / intro // State 01 — the interior emerges from Section 07's darkness
              Object.assign(roomMotion, { t: 0.1 * i, light: 0.12 * i, settle: 0 })
              veil.style.opacity = (1 - 0.65 * i).toFixed(3)
            } else {
              const p = clamp((y - intro) / (s.end - s.start - intro)) // pinned narrative 0..1
              roomMotion.t = camAt(p)
              roomMotion.light = lerp(0.12, 1, sine(clamp((p - 0.02) / 0.36)))
              roomMotion.settle = clamp((p - 0.7) / 0.2)
              veil.style.opacity = (0.35 * (1 - clamp(p / 0.25))).toFixed(3)
            }
            sync()
          },
        })
        cleanups.push(() => story.kill())

        // ---------- State 01: depth transition of the film (DOM only) ----------
        gsap
          .timeline({
            scrollTrigger: { trigger: section, start: 'top bottom', end: 'top top', scrub: 0.8 },
          })
          .fromTo(q('.cx-film'), { scale: 1.07, yPercent: 4 }, { scale: 1, yPercent: 0, duration: 1, ease: 'power2.out' }, 0)

        // ---------- States 02–05: pinned narrative ----------
        const seq = gsap.timeline({
          defaults: { ease: 'power2.inOut' },
          scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 1 },
          onUpdate: () => {
            sync()
            // CTAs join the tab order only once they are on screen
            const on = seq.progress() >= 0.58
            on ? actions.removeAttribute('inert') : actions.setAttribute('inert', '')
          },
        })
        actions.setAttribute('inert', '')
        cleanups.push(() => actions.removeAttribute('inert'))

        // State 02 — entering: the camera moves in (story trigger above), the type field deepens
        seq.fromTo(q('.cx-shade'), { opacity: 0.35 }, { opacity: 1, duration: 0.3, ease: 'none' }, 0.12)

        // State 03 — the conversation: headline by line, then the paragraph
        seq
          .fromTo(q('.cx-eyebrow'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.05, ease: 'power3.out' }, 0.3)
          .fromTo(q('.cx-hl'), { yPercent: 118 }, { yPercent: 0, duration: 0.08, stagger: 0.035, ease: 'power3.out' }, 0.32)
          .fromTo(q('.cx-lede'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.07, ease: 'power3.out' }, 0.43)

        // State 04 — consultation CTA: buttons, then the understated principle line
        seq
          .fromTo(q('.cx-btn'), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.06, stagger: 0.03, ease: 'power3.out' }, 0.53)
          .fromTo(q('.cx-support'), { opacity: 0 }, { opacity: 1, duration: 0.06, ease: 'none' }, 0.62)
          .fromTo(q('.cx-support-rule'), { scaleX: 0 }, { scaleX: 1, duration: 0.06 }, 0.62)

        // State 05 — final frame: the camera settles into stillness (story trigger above)
        seq.set({}, {}, 1)

        ScrollTrigger.refresh()
        story.update()
        sync()
      })
    })

    return () => {
      cancelled = true
      cleanups.forEach((f) => f())
      ctx.revert()
    }
  }, [reduced])

  const toExpertise = (e) => {
    const el = document.getElementById('expertise')
    if (!el) return
    e.preventDefault()
    scrollTo({ top: el.getBoundingClientRect().top + scrollY, behavior: reduced ? 'auto' : 'smooth' })
    history.replaceState(null, '', '#expertise')
  }

  return (
    <section ref={root} className="cx-scroll" id="consultation" aria-labelledby="cx-title">
      <div className={`cx-stage${ready ? ' is-ready' : ''}${webgl ? '' : ' no-webgl'}`}>
        <div className="cx-film" aria-hidden="true">
          {/* pre-rendered frame: loading state and the no-WebGL fallback */}
          <img className="cx-poster" src={POSTER} alt="" decoding="async" loading="lazy" />
          {webgl && mount3d && (
            <Suspense fallback={null}>
              <MeetingRoom onReady={() => setReady(true)} />
            </Suspense>
          )}
        </div>
        <div className="cx-veil" aria-hidden="true" />
        <div className="cx-shade" aria-hidden="true" />

        <div className="cx-copy">
          <p className="cx-eyebrow">The Next Conversation Starts Here</p>
          <h2 id="cx-title" className="cx-title" aria-label="Let's Turn Strategy Into Results.">
            <span className="cx-mask" aria-hidden="true">
              <span className="cx-hl">Let&rsquo;s Turn Strategy</span>
            </span>
            <span className="cx-mask" aria-hidden="true">
              <span className="cx-hl">
                Into <em>Results.</em>
              </span>
            </span>
          </h2>
          <p className="cx-lede">
            Work with SCAS Advisory to align strategy, operating models, governance and execution across insurance,
            reinsurance and regulated financial services.
          </p>
          <div className="cx-actions">
            <a className="cx-btn cx-btn-primary" href={CONTACT} target="_blank" rel="noopener noreferrer">
              <span>Schedule a Consultation</span>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M2.5 8h10M9 4.5 12.5 8 9 11.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
              </svg>
              <span className="cx-sr"> (opens the SCAS Advisory contact page in a new tab)</span>
            </a>
            <a className="cx-btn cx-btn-ghost" href="#expertise" onClick={toExpertise}>
              <span>Explore Our Expertise</span>
            </a>
          </div>
          <p className="cx-support">
            <span className="cx-support-rule" aria-hidden="true" />
            Clarity. Discipline. Outcomes.
          </p>
        </div>

        <p className="cx-credit">
          Illustrative 3D environment: &ldquo;A designer meeting room&rdquo; by{' '}
          <a href="https://sketchfab.com/agung.ihackstuff" target="_blank" rel="noopener noreferrer">
            AGUNG.IHACKSTUFF
          </a>{' '}
          (design: Mustafa Ahmed),{' '}
          <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">
            CC BY 4.0
          </a>
          , adapted
        </p>
      </div>
    </section>
  )
}
