import { capabilities, projects, site } from '../content/site';
import { getState, panelOpen, setState } from './store';

/**
 * The whole site is one line of "stops":
 *   0 home | 1..A about cards | A+1..A+P projects | A+P+1 contact
 * `journey.pos` glides along it. The 3D scene reads it every frame, so it is a plain object.
 */
export const ROUTES = ['home', 'about', 'work', 'contact'] as const;
export type Route = (typeof ROUTES)[number];

const A = capabilities.length;
const P = projects.length;
export const FIRST_STOP: Record<Route, number> = { home: 0, about: 1, work: A + 1, contact: A + P + 1 };
const LAST = FIRST_STOP.contact;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
export const pathOf = (route: Route) => (route === 'home' ? '/' : `/${route}`);
const routeFromPath = (): Route =>
  ROUTES.find((r) => r === window.location.pathname.replace(/^\/|\/$/g, '')) ?? 'home';
const routeOfStop = (stop: number): Route =>
  stop < 1 ? 'home' : stop <= A ? 'about' : stop <= A + P ? 'work' : 'contact';

export const journey = {
  pos: FIRST_STOP[routeFromPath()],
  target: FIRST_STOP[routeFromPath()],
  velocity: 0,
  /** 1 = fully visible. Dips to 0 when reduced motion swaps scenes with a fade. */
  fade: 1,
  tween: null as null | { from: number; to: number; t: number; duration: number },
};

/** Splits a position into scene (0 home, 1 about, 2 work, 3 contact) and local indices. */
export function readPosition(pos: number) {
  const workStart = A + 1;
  const workEnd = A + P;
  let scene: number;
  if (pos <= 1) scene = pos;
  else if (pos <= A) scene = 1;
  else if (pos <= workStart) scene = 1 + (pos - A);
  else if (pos <= workEnd) scene = 2;
  else scene = 2 + (pos - workEnd);
  return { scene, card: clamp(pos - 1, 0, A - 1), project: clamp(pos - workStart, 0, P - 1) };
}

function syncRoute(stop: number, push: boolean) {
  const route = routeOfStop(stop);
  if (getState().stop !== stop) setState({ stop, route });
  if (window.location.pathname.replace(/\/$/, '') !== pathOf(route).replace(/\/$/, ''))
    window.history[push ? 'pushState' : 'replaceState'](null, '', pathOf(route));
  document.title = route === 'home' ? site.title : `${route[0].toUpperCase()}${route.slice(1)} | ${site.title}`;
}

/** Fly to a stop. Longer trips get a little more time, up to three seconds. */
export function goToStop(stop: number, push = true) {
  const to = clamp(stop, 0, LAST);
  setState({ detail: null, info: null });
  journey.target = to;
  const distance = Math.abs(to - journey.pos);
  journey.tween = distance > 0.001
    ? { from: journey.pos, to, t: 0, duration: reducedMotion.matches ? 0.5 : Math.min(3, 1.3 + distance * 0.17) }
    : null;
  syncRoute(to, push);
}
export const goToRoute = (route: Route, push = true) => goToStop(FIRST_STOP[route], push);

const smoother = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

/** Called once per frame by the scene. */
export function stepJourney(dt: number) {
  const before = journey.pos;
  const { tween } = journey;
  if (tween) {
    tween.t = Math.min(1, tween.t + dt / tween.duration);
    if (reducedMotion.matches) {
      journey.fade = Math.abs(1 - tween.t * 2);
      if (tween.t >= 0.5) journey.pos = tween.to;
    } else {
      journey.pos = tween.from + (tween.to - tween.from) * smoother(tween.t);
    }
    if (tween.t >= 1) journey.tween = null;
  } else {
    journey.fade = 1;
    journey.pos += (journey.target - journey.pos) * (1 - Math.exp(-dt * 3.6));
    syncRoute(Math.round(journey.pos), false);
  }
  const v = dt > 0 && !reducedMotion.matches ? (journey.pos - before) / dt : 0;
  journey.velocity += (v - journey.velocity) * (1 - Math.exp(-dt * 8));
}

/** Wheel, touch and keyboard control. Returns a cleanup function. */
export function bindInput() {
  let idle = 0;
  let base = Math.round(journey.target);
  let touchY: number | null = null;

  const push = (amount: number) => {
    if (panelOpen() || journey.tween) return;
    if (reducedMotion.matches) {
      if (Math.abs(amount) > 0.03) goToStop(Math.round(journey.pos) + Math.sign(amount), false);
      return;
    }
    if (!idle) base = Math.round(journey.target);
    journey.target = clamp(journey.target + amount, Math.max(0, journey.pos - 1.3), Math.min(LAST, journey.pos + 1.3));
    window.clearTimeout(idle);
    idle = window.setTimeout(() => {
      idle = 0;
      // A small nudge is enough to move on to the next stop.
      const moved = journey.target - base;
      const next = moved > 0.1 ? Math.ceil(journey.target - 0.1) : moved < -0.1 ? Math.floor(journey.target + 0.1) : base;
      journey.target = clamp(next, 0, LAST);
    }, 150);
  };

  const onWheel = (e: WheelEvent) => {
    if (e.ctrlKey) return; // browser zoom
    const px = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
    push(clamp(px, -90, 90) * 0.0026);
  };
  const onTouchStart = (e: TouchEvent) => { touchY = e.touches[0].clientY; };
  const onTouchMove = (e: TouchEvent) => {
    if (touchY === null) return;
    const y = e.touches[0].clientY;
    push(((touchY - y) / window.innerHeight) * 2.4);
    touchY = y;
  };
  const onKey = (e: KeyboardEvent) => {
    if (panelOpen() || e.altKey || e.ctrlKey || e.metaKey) return;
    const step = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 }[e.key];
    if (step) goToStop(Math.round(journey.target) + step, false);
    else if (e.key === 'Home') goToStop(0, false);
    else if (e.key === 'End') goToStop(LAST, false);
    else return;
    e.preventDefault();
  };
  const onPop = () => goToRoute(routeFromPath(), false);

  window.addEventListener('wheel', onWheel, { passive: true });
  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('touchmove', onTouchMove, { passive: true });
  window.addEventListener('keydown', onKey);
  window.addEventListener('popstate', onPop);
  return () => {
    window.clearTimeout(idle);
    window.removeEventListener('wheel', onWheel);
    window.removeEventListener('touchstart', onTouchStart);
    window.removeEventListener('touchmove', onTouchMove);
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('popstate', onPop);
  };
}

export const initialStop = journey.pos;
