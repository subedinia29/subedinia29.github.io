import type { Project } from "../content";
import { Icon } from "./Icon";

/** A project's thinking first, then questions that open for the details. Used by the panel on the street and by the simple page. */
export function Showcase({ p }: { p: Project }) {
  const link = (url: string | undefined, text: string) =>
    url ? <a className="pill" href={url} target="_blank" rel="noreferrer">{text}<span className="sr"> for {p.name}, opens in a new tab</span></a> : <span className="pill soon">{text} (coming soon)</span>;
  return (
    <>
      <div className="why">
        {(p.why ?? [p.summary]).map((w) => <p key={w}>{w}</p>)}
        {(p.github !== false || p.demo !== false) && <div className="links">{p.demo !== false && link(p.demo, "Live demo")}{p.github !== false && link(p.github, "GitHub")}</div>}
      </div>
      <div className="showcase">
        <div className="questions">
          {p.questions.map(({ q, a, image }, n) => (
            <details key={q}>
              <summary>{q}<Icon name="plus" /></summary>
              <div className="answer">
                {a.map((t) => <p key={t}>{t}</p>)}
                {image && <img src={image.src} alt={image.alt} loading="lazy" />}
                {n === p.questions.length - 1 && <ul className="stack" aria-label="Built with">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>}
              </div>
            </details>
          ))}
        </div>
        <div className="shots">{p.images.map((i) => <img key={i.src} src={i.src} alt={i.alt} loading="lazy" />)}</div>
      </div>
      {p.stages && (
        <section className="stages">
          <h3>{p.stages.title}</h3>
          {p.stages.text?.map((t) => <p key={t}>{t}</p>)}
          {p.stages.note && <p className="note">{p.stages.note}</p>}
          <ol className={p.stages.columns === 3 ? "three" : undefined}>
            {p.stages.steps.map((s) => (
              <li key={s.name}>
                <strong>{s.name}</strong>
                <a href={s.src} target="_blank" rel="noreferrer"><img src={s.src} alt={s.alt} loading="lazy" /><span className="sr">Open larger, in a new tab</span></a>
              </li>
            ))}
          </ol>
        </section>
      )}
    </>
  );
}
