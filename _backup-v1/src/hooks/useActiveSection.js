import { useEffect, useState } from 'react';
import { getProgress } from './scrollProgress.js';
import { projects } from '../data/site.js';

export function useActiveSection() {
  const [active, setActive] = useState('home');

  useEffect(() => {
    const update = () => {
      const n = Math.round(getProgress());
      if (n < 1) setActive('home');
      else if (n < 2) setActive('about');
      else if (n < 2 + projects.length) setActive('work');
      else setActive('contact');
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return active;
}
