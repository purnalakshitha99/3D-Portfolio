import { useActiveSection } from '../hooks/useActiveSection.js';
import { site } from '../data/site.js';
import '../styles/header.css';

const links = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'contact', label: 'Contact' },
];

export default function Header() {
  const active = useActiveSection();
  return (
    <header>
      <a className="brand" href="#home">{site.brand}</a>
      <nav aria-label="Main">
        {links.map((l) => (
          <a key={l.id} href={`#${l.id}`} aria-current={active === l.id ? 'true' : undefined}>
            {l.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
