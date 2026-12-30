import { about } from '../data/site.js';
import '../styles/about.css';

export default function About() {
  return (
    <section id="about">
      <div>
        <h2>{about.title}</h2>
        <p>{about.text}</p>
        <dl>
          {about.facts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
