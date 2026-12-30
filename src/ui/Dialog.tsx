import { useEffect, useRef, type ReactNode } from 'react';

interface Props {
  labelledBy: string;
  className: string;
  onClose: () => void;
  children: ReactNode;
}

/** Glass panel over the scene. Closes with Escape or a click outside, and gives focus back. */
export default function Dialog({ labelledBy, className, onClose, children }: Props) {
  const panel = useRef<HTMLElement>(null);
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; });

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    panel.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close.current();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      // The opener is hidden until the scene has brought it back.
      requestAnimationFrame(() => requestAnimationFrame(() => opener?.focus({ preventScroll: true })));
    };
  }, []);

  return (
    <div className="fixed inset-0 z-30" onClick={onClose}>
      <section
        ref={panel}
        role="dialog"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className={`glass absolute animate-[rise_.6s_.15s_both] outline-none motion-reduce:animate-none ${className}`}
      >
        {children}
      </section>
    </div>
  );
}
