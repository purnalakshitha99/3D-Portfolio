import { site } from '../content/site';
import { goToRoute } from '../lib/journey';
import { useStore } from '../lib/store';

/** Tagline and call to action. The wordmark itself is drawn in Backdrop.tsx. */
export default function HomeOverlay() {
  const on = useStore((s) => s.route === 'home');
  return (
    <div
      inert={!on}
      className={`pointer-events-none fixed inset-0 z-20 transition duration-700 motion-reduce:transition-none ${on ? '' : 'scale-150 opacity-0'}`}
    >
      <p className="absolute inset-x-6 top-[61%] text-center text-sm text-soft sm:text-base">{site.tagline}</p>
      <div className="absolute inset-x-0 top-[76%] flex justify-center">
        <button type="button" onClick={() => goToRoute('about')} className={`glass-button ${on ? 'pointer-events-auto' : ''}`}>
          {site.cta}
        </button>
      </div>
    </div>
  );
}
