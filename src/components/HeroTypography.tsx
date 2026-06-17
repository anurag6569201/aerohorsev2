import './HeroTypography.css'

type HeroTypographyProps = {
  visible: boolean
}

export default function HeroTypography({ visible }: HeroTypographyProps) {
  return (
    <div
      className={`hero-typography${visible ? ' hero-typography--visible' : ''}`}
      aria-hidden={!visible}
    >
      <div className="hero-typography__block hero-typography__block--top">
        <div
          className="hero-typography__accent hero-typography__reveal hero-typography__reveal--1"
          aria-hidden="true"
        />
        <p className="hero-typography__line hero-typography__line--headline hero-typography__reveal hero-typography__reveal--2">
          <span className="hero-typography__word hero-typography__word--outline">THE </span>
          <span className="hero-typography__word hero-typography__word--solid">FUTURE</span>
        </p>
      </div>

      <div className="hero-typography__block hero-typography__block--bottom">
        <p className="hero-typography__line hero-typography__line--sub hero-typography__reveal hero-typography__reveal--3">
          <span className="hero-typography__word hero-typography__word--outline">WILL HAVE A</span>
        </p>
        <p className="hero-typography__line hero-typography__line--headline hero-typography__reveal hero-typography__reveal--4">
          <span className="hero-typography__word hero-typography__word--solid">
            NERVOUS SYSTEM
          </span>
        </p>
        <div
          className="hero-typography__accent hero-typography__reveal hero-typography__reveal--5"
          aria-hidden="true"
        />
      </div>
    </div>
  )
}
