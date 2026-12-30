import type { Entry } from '../content/site';

export default function EntryList({ entries }: { entries: Entry[] }) {
  return (
    <ul className="mt-5 space-y-5">
      {entries.map((e) => (
        <li key={e.title}>
          <h3 className="font-semibold text-ink">{e.title}</h3>
          {e.meta && <p className="mt-0.5 text-sm text-glow">{e.meta}</p>}
          {e.text && <p className="mt-1 text-sm leading-relaxed text-soft">{e.text}</p>}
          {e.link && (
            <a className="inline-flex min-h-8 items-center text-sm underline underline-offset-4 hover:text-glow" href={e.link} target="_blank" rel="noreferrer"
              aria-label={`View certificate: ${e.title}`}>
              View certificate
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}
