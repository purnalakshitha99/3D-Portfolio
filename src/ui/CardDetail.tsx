import { capabilities } from '../content/site';
import { setState, useStore } from '../lib/store';
import Dialog from './Dialog';
import EntryList from './EntryList';

/** Panel with the longer details of an about card. */
export default function CardDetail() {
  const info = useStore((s) => s.info);
  const card = info === null ? null : capabilities[info];
  if (!card?.details) return null;
  const close = () => setState({ info: null });
  return (
    <Dialog labelledBy="card-title" onClose={close}
      className="inset-x-4 top-20 bottom-20 mx-auto flex max-w-xl flex-col bg-abyss/75 md:top-1/2 md:bottom-auto md:max-h-[78vh] md:-translate-y-1/2">
      <div className="min-h-0 flex-1 overflow-y-auto p-7 pb-3 md:p-9 md:pb-3" tabIndex={0} role="group" aria-labelledby="card-title">
        <h2 id="card-title" className="font-display text-4xl font-bold uppercase md:text-5xl">{card.title}</h2>
        <EntryList entries={card.details} />
      </div>
      <div className="p-7 pt-4 md:px-9">
        <button type="button" className="glass-button px-6" onClick={close}>Close</button>
      </div>
    </Dialog>
  );
}
