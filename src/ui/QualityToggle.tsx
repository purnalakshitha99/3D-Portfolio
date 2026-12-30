import { chooseQuality, useStore } from '../lib/store';

export default function QualityToggle() {
  const quality = useStore((s) => s.quality);
  return (
    <button
      type="button"
      role="switch"
      aria-checked={quality === 'high'}
      aria-label="High quality graphics"
      onClick={() => chooseQuality(quality === 'high' ? 'low' : 'high')}
      className="glass fixed right-3 bottom-3 z-40 flex h-11 items-center gap-2 px-5 font-display text-base font-bold tracking-wide uppercase -outline-offset-4 sm:right-6 sm:bottom-6"
    >
      <span className="text-soft">Quality</span>
      <span className={quality === 'high' ? 'text-glow' : 'text-ink'}>{quality}</span>
    </button>
  );
}
