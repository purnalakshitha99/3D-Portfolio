import { site } from '../data/site.js';

export default function Footer() {
  return (
    <footer>
      <span>{site.footer}</span>
      <a href="#home">Back to the surface</a>
    </footer>
  );
}
