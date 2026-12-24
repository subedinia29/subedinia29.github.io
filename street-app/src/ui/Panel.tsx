import { useLayoutEffect, useRef, type ReactNode } from "react";
import { Icon } from "./Icon";

/** The large panel that opens over the street. The browser's own dialog keeps focus inside and closes on Escape. */
export function Panel({ title, onClose, back, children }: { title: string; onClose: () => void; back?: { to: string; label: string }; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  // a layout effect closes it before it leaves the page, which hands focus back to where it was
  useLayoutEffect(() => {
    const d = ref.current!;
    if (!d.open) d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog ref={ref} className="panel" aria-labelledby="panel-title"
      onCancel={(e) => { if (e.target !== ref.current) return; e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      <div className="panel-in">
        <button className="close" type="button" onClick={onClose} aria-label={back ? `Back to ${back.label}` : "Close"}><Icon name="close" /></button>
        {back && <a className="back" href={back.to}><Icon name="left" />{back.label}</a>}
        <h2 id="panel-title">{title}</h2>
        {children}
      </div>
    </dialog>
  );
}
