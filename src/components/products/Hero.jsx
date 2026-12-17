import { ArrowUpRight } from 'lucide-react'

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-heading">
      <div className="hero-copy">
        <p className="eyebrow">LACEYARD / EVERYDAY ORIGINALS</p>
        <h1 id="hero-heading"><span>THE STREET</span><span>IS YOURS.</span></h1>
        <p className="hero-subtitle">Find your next pair.</p>
        <a className="button button-primary" href="#catalogue">Explore sneakers <ArrowUpRight size={20} aria-hidden="true" /></a>
      </div>
      <div className="hero-photo">
        <img src="/images/banners/street-is-yours.jpg" alt="Cream, black and orange sneaker on a sunlit concrete ledge" width="1536" height="1024" fetchPriority="high" />
      </div>
    </section>
  )
}
