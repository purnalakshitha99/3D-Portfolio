import { useEffect, useState } from 'react';
import SceneCanvas from './components/SceneCanvas.jsx';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import About from './components/About.jsx';
import Work from './components/Work.jsx';
import Contact from './components/Contact.jsx';

export default function App() {
  const [noWebgl, setNoWebgl] = useState(false);

  // The sections do not exist until React has rendered, so honour #work etc. here.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  return (
    <div className={noWebgl ? 'flat' : undefined}>
      <SceneCanvas onError={() => setNoWebgl(true)} />
      <Header />
      <main>
        <Hero />
        <About />
        <Work />
        <Contact />
      </main>
    </div>
  );
}
