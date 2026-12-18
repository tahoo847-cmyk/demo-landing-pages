import { Arrow } from './Nav'

// Line-based reveal: each headline line is one masked block — words are never
// split into separately positioned spans, so word spacing stays native.
export default function HeroCopy({ onExplore }) {
  return (
    <div className="copy">
      <p className="eyebrow" data-intro>
        <span>Strategy</span>
        <i aria-hidden="true">/</i>
        <span>Transformation</span>
        <i aria-hidden="true">/</i>
        <span className="eyebrow-soft">Execution</span>
      </p>

      <h1 className="headline" aria-label="Turning Strategy Into Execution.">
        <span className="hl-mask" aria-hidden="true">
          <span className="hl-line">Turning Strategy</span>
        </span>
        <span className="hl-mask" aria-hidden="true">
          <span className="hl-line">
            Into <em>Execution.</em>
          </span>
        </span>
      </h1>

      <p className="lede" data-intro>
        Helping insurance, reinsurance, and financial-services organizations translate strategy into measurable
        operational results.
      </p>

      <a className="cta" href="#explore" onClick={onExplore} data-intro>
        Explore Our Expertise
        <Arrow />
      </a>
    </div>
  )
}
