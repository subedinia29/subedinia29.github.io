import { useLayoutEffect, useRef, useState } from "react";
import type { Picture } from "../content";
import { Icon } from "./Icon";

/** A picture that opens larger over the page when pressed. Pressing anywhere, or Escape, closes it. */
export function Zoom({ pic }: { pic: Picture }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="zoom" type="button" onClick={() => setOpen(true)}><img src={pic.src} alt={pic.alt} loading="lazy" /><span className="sr">Open larger</span></button>
      {open && <Large pic={pic} onClose={() => setOpen(false)} />}
    </>
  );
}

function Large({ pic, onClose }: { pic: Picture; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const d = ref.current!;
    if (!d.open) d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog ref={ref} className="large" aria-label="Larger picture" onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={onClose}>
      <button className="close" type="button" aria-label="Close picture"><Icon name="close" /></button>
      <img src={pic.src} alt={pic.alt} />
    </dialog>
  );
}
