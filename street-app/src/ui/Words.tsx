import { pages } from "../content";

/** The words of the About, Résumé or Contact part, with its buttons if it has any. */
export function Words({ id }: { id: keyof typeof pages }) {
  const { text, buttons } = pages[id];
  return (
    <>
      {text.map((t) => <p key={t}>{t}</p>)}
      {buttons && <div className="pills">{buttons.map(({ label, link }) => link ? <a key={label} className="pill" href={link}>{label}</a> : <span key={label} className="pill soon">{label} (coming soon)</span>)}</div>}
    </>
  );
}
