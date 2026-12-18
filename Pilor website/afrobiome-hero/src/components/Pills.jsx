import { Html } from '@react-three/drei'

const Icon = {
  microscope: (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 5l6 3-5 10-6-3z" />
      <path d="M20.5 6.5l1.5-3 3 1.5-1.5 3" />
      <path d="M15 16l-2 4" />
      <circle cx="13" cy="22" r="2" />
      <path d="M22 14a9 9 0 0 1-2 17" />
      <path d="M9 35h22M14 31h12" />
    </svg>
  ),
  apple: (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 12c-3-2-9-2-11 3-2 6 2 16 6 18 2 1 3 0 5 0s3 1 5 0c4-2 8-12 6-18-2-5-8-5-11-3z" />
      <path d="M20 12c0-3 1-6 4-7" />
      <path d="M21 9c2-3 6-3 7-2-1 2-4 4-7 2z" />
      <path d="M13 18c-1 3 0 6 1 8" />
    </svg>
  ),
  people: (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="20" cy="13" r="4.5" />
      <circle cx="10.5" cy="16" r="3.5" />
      <circle cx="29.5" cy="16" r="3.5" />
      <path d="M12 32v-3a8 8 0 0 1 16 0v3z" />
      <path d="M5 30v-2a6 6 0 0 1 8.5-5.4M35 30v-2a6 6 0 0 0-8.5-5.4" />
    </svg>
  ),
  group: (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="13" cy="11" r="3.5" />
      <circle cx="27" cy="11" r="3.5" />
      <circle cx="20" cy="19" r="3.5" />
      <path d="M7 24v-2a6 6 0 0 1 10-4.5M33 24v-2a6 6 0 0 0-10-4.5" />
      <path d="M12 33v-2a8 8 0 0 1 16 0v2z" />
    </svg>
  ),
}

const PILLS = [
  // [desktop position, stacked position] in intestine-local units (traced from the reference)
  { label: ['Microbiome', 'Testing'], icon: 'microscope', pos: [-2.05, 1.2, 0.3], m: [-2.3, 1.45, 0.3] },
  { label: ['Personalised', 'Nutrition'], icon: 'apple', pos: [-2.0, -0.7, 0.6], m: [-2.3, -1.2, 0.6] },
  { label: ['Expert', 'Consultations'], icon: 'people', pos: [2.25, 0.95, -0.1], m: [2.3, 1.45, -0.1] },
  { label: ['Community', 'Workshops'], icon: 'group', pos: [2.2, -0.95, 0.4], m: [2.3, -1.2, 0.4] },
]

// Glass bubbles anchored in 3D so they share the scene's parallax
export default function Pills({ stacked }) {
  return PILLS.map((p, i) => (
    <Html key={i} position={stacked ? p.m : p.pos} center zIndexRange={[20, 10]} wrapperClass="pill-anchor">
      <button className="glass-pill" style={{ '--d': `${0.9 + i * 0.12}s` }}>
        <span className="glass-pill__icon">{Icon[p.icon]}</span>
        <span className="glass-pill__label">
          {p.label[0]}
          <br />
          {p.label[1]}
        </span>
      </button>
    </Html>
  ))
}
