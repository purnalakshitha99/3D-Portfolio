import { capabilities, contact, projects } from '../content/site';
import { FIRST_STOP, goToStop } from '../lib/journey';
import { hotspotRef, hoverProps } from '../lib/hotspots';
import { getState, setState } from '../lib/store';

const base = 'pointer-events-auto absolute top-0 left-0 block';
const hidden = { visibility: 'hidden' } as const; // the 3D scene shows them when they are in view

/** Invisible links and buttons that track the 3D cards. See lib/hotspots.ts. */
export default function Hotspots() {
  const openProject = (i: number) => {
    const stop = FIRST_STOP.work + i;
    if (getState().stop === stop) setState({ detail: i });
    else goToStop(stop, false);
  };
  const openCard = (i: number) => {
    const stop = FIRST_STOP.about + i;
    if (getState().stop !== stop) goToStop(stop, false);
    else if (capabilities[i].details) setState({ info: i });
  };
  return (
    <div className="pointer-events-none fixed inset-0 isolate z-10 overflow-hidden">
      {capabilities.map((c, i) => (
        <button key={c.title} ref={hotspotRef(`card-${i}`)} style={hidden} type="button" className={base}
          aria-label={`Show ${c.title}`} onClick={() => openCard(i)} {...hoverProps(`card-${i}`)} />
      ))}
      {projects.map((p, i) => (
        <div key={p.title} className="contents">
          <button ref={hotspotRef(`project-${i}`)} style={hidden} type="button" className={base}
            aria-label={`Open ${p.title}`} onClick={() => openProject(i)} {...hoverProps(`project-${i}`)} />
          <button ref={hotspotRef(`project-${i}-label`)} style={hidden} type="button" className={base} tabIndex={-1} aria-hidden="true"
            onClick={() => openProject(i)} {...hoverProps(`project-${i}-label`)} />
        </div>
      ))}
      {contact.social.map((s, i) => (
        <a key={s.label} ref={hotspotRef(`social-${i}`)} style={hidden} className={base} href={s.url} aria-label={s.label}
          {...(s.url.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})} {...hoverProps(`social-${i}`)} />
      ))}
    </div>
  );
}
