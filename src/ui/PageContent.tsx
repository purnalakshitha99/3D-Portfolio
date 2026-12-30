import { capabilities, contact, projects, site } from '../content/site';
import EntryList from './EntryList';
import { useStore } from '../lib/store';

/**
 * The text of the current page as ordinary HTML. With the 3D scene running it is only read by
 * screen readers; without WebGL (`plain`) it becomes the visible page.
 */
export default function PageContent({ plain }: { plain: boolean }) {
  const route = useStore((s) => s.route);
  const heading = 'font-display text-5xl font-bold uppercase';
  return (
    <main className={plain ? 'mx-auto max-w-3xl px-5 pt-32 pb-20' : 'sr-only'}>
      {route === 'home' && (
        <>
          <h1 className={plain ? 'font-display text-8xl font-black text-glow' : undefined}>{site.wordmark}</h1>
          {plain && <p className="mt-4 text-soft">{site.tagline}</p>}
        </>
      )}
      {route === 'about' && (
        <>
          <h1 className={heading}>About</h1>
          {capabilities.map((c) => (
            <section key={c.title} className="mt-8">
              <h2 className="font-display text-2xl font-bold uppercase">{c.title}</h2>
              <p className="mt-2 text-soft">{c.text}</p>
              {plain && c.details && <EntryList entries={c.details} />}
            </section>
          ))}
        </>
      )}
      {route === 'work' && (
        <>
          <h1 className={heading}>Work</h1>
          {projects.map((p) => (
            <section key={p.title} className="mt-8">
              <h2 className="font-display text-2xl font-bold uppercase">{p.title}</h2>
              <p className="mt-2 text-soft">{p.kind}. {p.text} {p.tech?.join(', ')}</p>
              {plain && p.link && <a className="glass-button mt-4" href={p.link}>Visit project</a>}
            </section>
          ))}
        </>
      )}
      {route === 'contact' && (
        <>
          <h1 className={heading}>Contact</h1>
          <p className="mt-4 text-soft">{contact.lines.join(' ')}</p>
          {plain && (
            <div className="mt-8 flex flex-wrap gap-3">
              {contact.social.map((s) => <a key={s.label} className="glass-button px-6" href={s.url}>{s.label}</a>)}
            </div>
          )}
        </>
      )}
    </main>
  );
}
