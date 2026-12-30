import { useSyncExternalStore } from 'react';
import type { Route } from './journey';

export type Quality = 'high' | 'low';

interface State {
  route: Route;
  stop: number;
  /** Index of the project whose detail panel is open. */
  detail: number | null;
  /** Index of the about card whose detail panel is open. */
  info: number | null;
  quality: Quality;
  /** True until the visitor picks a quality; only then may the site lower it by itself. */
  autoQuality: boolean;
}

const KEY = 'portfolio-quality';
const readSaved = (): Quality | null => {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'high' || v === 'low' ? v : null;
  } catch {
    return null;
  }
};
const saved = readSaved();

let state: State = { route: 'home', stop: -1, detail: null, info: null, quality: saved ?? 'high', autoQuality: !saved };
const listeners = new Set<() => void>();

export const getState = () => state;
export const panelOpen = () => state.detail !== null || state.info !== null;
export function setState(patch: Partial<State>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}
export function chooseQuality(quality: Quality) {
  try {
    localStorage.setItem(KEY, quality);
  } catch {
    // Private mode: the choice simply lasts until reload.
  }
  setState({ quality, autoQuality: false });
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
export const useStore = <T,>(pick: (s: State) => T): T => useSyncExternalStore(subscribe, () => pick(state));
