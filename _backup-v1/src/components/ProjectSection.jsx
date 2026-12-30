export default function ProjectSection({ id, project, previousId, nextId }) {
  return (
    <section className="job" id={id}>
      <div>
        <p className="kind">{project.kind}</p>
        <h2>{project.title}</h2>
        <p>{project.text}</p>
        <div className="steps">
          {project.link && <a className="btn visit" href={project.link}>Visit project</a>}
          {previousId && <a className="btn" href={`#${previousId}`}>Previous</a>}
          <a className="btn" href={`#${nextId ?? 'contact'}`}>{nextId ? 'Next project' : 'Get in touch'}</a>
        </div>
      </div>
    </section>
  );
}
