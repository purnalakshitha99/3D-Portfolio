import { goToRoute, pathOf, ROUTES } from '../lib/journey';
import { useStore } from '../lib/store';

export default function Nav() {
  const active = useStore((s) => s.route);
  return (
    <header className="fixed top-3 left-3 z-50 sm:top-6 sm:left-6">
      <nav aria-label="Main" className="glass flex h-13 items-center px-2 sm:px-3">
        {ROUTES.map((route, i) => (
          <a
            key={route}
            href={pathOf(route)}
            aria-current={active === route ? 'page' : undefined}
            onClick={(e) => {
              if (e.ctrlKey || e.metaKey || e.shiftKey) return;
              e.preventDefault();
              goToRoute(route);
            }}
            className="relative flex h-11 items-center px-3 font-display text-lg font-bold tracking-wide text-ink uppercase transition-colors -outline-offset-4 hover:text-white aria-[current]:text-glow aria-[current]:[text-shadow:0_0_14px_#3f9dff] sm:px-4"
          >
            {i > 0 && <span aria-hidden="true" className="absolute left-0 h-4 w-px bg-glow/50" />}
            {route}
          </a>
        ))}
      </nav>
    </header>
  );
}
