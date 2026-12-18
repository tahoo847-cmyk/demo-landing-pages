export default function HeroCopy({ onExplore, contactHref }) {
  return (
    <div className="hero-copy">
      <div className="exit-a">
        <p className="eyebrow">
          <span className="eyebrow-line" data-intro />
          <span className="eyebrow-text" data-intro>
            Strategy &amp; Transformation Advisory
          </span>
        </p>
        <p className="lede" data-intro>
          Helping insurance, reinsurance, and financial-services organizations translate strategy into measurable
          operational results.
        </p>
      </div>

      <h1 className="headline exit-b" aria-label="Turning Strategy Into Execution.">
        <span className="line" aria-hidden="true">
          <span className="word w-turning" data-intro>
            Turning
          </span>
          <span className="word w-strategy" data-intro>
            Strategy
          </span>
        </span>
        <span className="line" aria-hidden="true">
          <span className="word w-into" data-intro>
            Into
          </span>
          <span className="word w-execution" data-intro>
            Execution.
          </span>
        </span>
      </h1>

      <div className="ctas exit-c">
        <a className="btn btn-primary" href="#expertise" onClick={onExplore} data-intro>
          Explore Our Expertise
          <span className="arrow" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 17 17 7" />
              <path d="M8.5 7H17v8.5" />
            </svg>
          </span>
        </a>
        <a className="btn btn-secondary" href={contactHref} data-intro>
          Contact Us
        </a>
      </div>
    </div>
  )
}
