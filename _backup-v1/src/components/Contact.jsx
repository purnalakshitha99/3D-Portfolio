import { useEffect, useRef, useState } from 'react';
import Footer from './Footer.jsx';
import { contact, site } from '../data/site.js';
import '../styles/contact.css';

const IDLE = 'Copy email address';

export default function Contact() {
  const [label, setLabel] = useState(IDLE);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setLabel('Email address copied');
    } catch {
      setLabel('Select the address above to copy');
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setLabel(IDLE), 2200);
  };

  return (
    <section id="contact">
      <div className="in">
        <h2>{contact.title}</h2>
        <p>{contact.text}</p>
        <a className="mail" href={`mailto:${site.email}`}>{site.email}</a>
        <button type="button" className="btn" onClick={copy}>{label}</button>
        <div className="social">
          {contact.social.map((s) => (
            <a key={s.label} href={s.url} target="_blank" rel="noreferrer">{s.label}</a>
          ))}
        </div>
      </div>
      <Footer />
    </section>
  );
}
