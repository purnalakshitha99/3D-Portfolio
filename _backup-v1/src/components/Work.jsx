import ProjectSection from './ProjectSection.jsx';
import { projects } from '../data/site.js';
import '../styles/work.css';

const idOf = (i) => (i === 0 ? 'work' : `project-${i + 1}`);

export default function Work() {
  return projects.map((project, i) => (
    <ProjectSection
      key={project.title}
      id={idOf(i)}
      project={project}
      previousId={i > 0 ? idOf(i - 1) : null}
      nextId={i < projects.length - 1 ? idOf(i + 1) : null}
    />
  ));
}
