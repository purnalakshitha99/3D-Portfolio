import { projects } from '../content/site';
import { FIRST_STOP, goToStop } from '../lib/journey';
import { setState, useStore } from '../lib/store';
import Dialog from './Dialog';

/** Glass panel that opens beside a project once it has zoomed in. */
export default function ProjectDetail() {
  const detail = useStore((s) => s.detail);
  if (detail === null) return null;
  const project = projects[detail];
  const close = () => setState({ detail: null });
  return (
    <Dialog labelledBy="project-title" onClose={close}
      className="inset-x-4 bottom-18 p-6 md:inset-x-auto md:top-1/2 md:right-[max(2.5rem,8vw)] md:bottom-auto md:w-[25rem] md:-translate-y-1/2 md:p-9">
      <p className="text-sm text-glow">{project.kind}</p>
      <h2 id="project-title" className="mt-1 font-display text-4xl font-bold uppercase md:text-5xl">{project.title}</h2>
      <p className="mt-3 text-sm leading-relaxed text-soft md:mt-4 md:text-base">{project.text}</p>
      {project.tech && <p className="mt-3 text-sm leading-relaxed text-ink md:mt-4">{project.tech.join(', ')}</p>}
      <div className="mt-5 flex flex-wrap gap-3 md:mt-7">
        {project.link && (
          <a className="glass-button px-5" href={project.link} target="_blank" rel="noreferrer">
            {project.link.includes('github.com') ? 'View code' : 'Visit project'}
          </a>
        )}
        {detail < projects.length - 1 && (
          <button type="button" className="glass-button px-5" onClick={() => goToStop(FIRST_STOP.work + detail + 1, false)}>Next</button>
        )}
        <button type="button" className="glass-button px-5" onClick={close}>Close</button>
      </div>
    </Dialog>
  );
}
