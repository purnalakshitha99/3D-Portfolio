import { site } from '../data/site.js';
import '../styles/hero.css';

export default function Hero() {
  return (
    <section id="home">
      {/* The visible letters are drawn in WebGL; this heading is for screen readers and search. */}
      <h1>{site.brand}</h1>
      <p>{site.tagline}</p>
      <a className="btn" href="#about">{site.heroButton}</a>
      {site.heroNote && <small>{site.heroNote}</small>}
    </section>
  );
}
