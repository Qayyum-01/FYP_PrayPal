import { Link } from 'react-router-dom'

function DotMark({ className = '' }) {
  const dots = []
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      dots.push(<circle key={`${row}-${col}`} cx={2.2 + col * 4.5} cy={2.2 + row * 4.5} r="1.35" />)
    }
  }
  return (
    <svg className={className} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      {dots}
    </svg>
  )
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 18 18 6M8 6h10v10" />
    </svg>
  )
}

export function HomeHero() {
  return (
    <section className="pp-home-hero" aria-labelledby="home-hero-headline">
      <div className="pp-home-hero-main">
        <h1 id="home-hero-headline" className="pp-landing-headline">
          <span>Motion.</span>
          <span className="pp-landing-accent">Discipline.</span>
          <span>Result.</span>
        </h1>
      </div>

      <div className="pp-landing-bottom">
        <Link to="/ask" className="pp-home-ask">
          <span className="pp-home-ask-head">
            <span>
              Ask us
              <br />
              a question
            </span>
            <DotMark className="pp-landing-spot-mark" />
          </span>
          <span className="pp-home-ask-foot">
            <span>Ask about salah</span>
            <ArrowIcon />
          </span>
        </Link>

        <p className="pp-landing-tagline">
          Your success story
          <br />
          begins here
        </p>
      </div>
    </section>
  )
}
