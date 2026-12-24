import type { Project } from "../content";
import { Icon } from "./Icon";
import { Zoom } from "./Zoom";

/** A project's pictures beside its thinking, then questions that open for the details. Used by the panel on the street and by the simple page. */
export function Showcase({ p }: { p: Project }) {
  const link = (url: string | undefined, text: string) =>
    url ? <a className="pill" href={url} target="_blank" rel="noreferrer">{text}<span className="sr"> for {p.name}, opens in a new tab</span></a> : <span className="pill soon">{text} (coming soon)</span>;
  const story = p.why ?? [p.summary], lead = p.lead ?? story.length;
  const rest = [...story.slice(lead), ...(p.stages?.text ?? [])];
  return (
    <>
      <div className="top">
        <div className="shots">{p.images.map((i) => <Zoom key={i.src} pic={i} />)}</div>
        <div className="why">
          {story.slice(0, lead).map((w) => <p key={w}>{w}</p>)}
          {(p.github !== false || p.demo !== false) && <div className="links">{p.demo !== false && link(p.demo, "Live demo")}{p.github !== false && link(p.github, "GitHub")}</div>}
        </div>
      </div>
      {p.stages && (
        <section className="stages">
          <h3>{p.stages.title}</h3>
          {p.stages.note && <p className="note">{p.stages.note}</p>}
          <ol className={p.stages.columns === 3 ? "three" : undefined}>
            {p.stages.steps.map((s) => (
              <li key={s.name}>
                <strong>{s.name}</strong>
                <Zoom pic={s} />
              </li>
            ))}
          </ol>
        </section>
      )}
      {rest.length > 0 && <div className="more">{rest.map((w) => <p key={w}>{w}</p>)}</div>}
      <div className="questions">
        {p.questions.map(({ q, a, image }, n) => (
          <details key={q}>
            <summary>{q}<Icon name="plus" /></summary>
            <div className="answer">
              {a.map((t) => <p key={t}>{t}</p>)}
              {image && <Zoom pic={image} />}
              {n === p.questions.length - 1 && <ul className="stack" aria-label="Built with">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>}
            </div>
          </details>
        ))}
      </div>
    </>
  );
}
