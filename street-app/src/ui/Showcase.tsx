import type { Project } from "../content";

/** A project's pictures, story and links. Used by the panel on the street and by the simple page. */
export function Showcase({ p, sub: Sub = "h3" }: { p: Project; sub?: "h3" | "h4" }) {
  const link = (url: string | undefined, text: string) =>
    url ? <a className="pill" href={url} target="_blank" rel="noreferrer">{text}<span className="sr"> for {p.name}, opens in a new tab</span></a> : <span className="pill soon">{text} (coming soon)</span>;
  return (
    <div className="showcase">
      <div className="shots">
        {p.images.length ? p.images.map((i) => <img key={i.src} src={i.src} alt={i.alt} loading="lazy" />) : <div className="no-shot">Screenshots go here</div>}
      </div>
      <div className="story">
        <p className="lead">{p.summary}</p>
        {p.description.map((d) => <p key={d}>{d}</p>)}
        <Sub>Built with</Sub>
        <ul className="stack">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
        <div className="links">{p.github !== false && link(p.github, "GitHub")}{p.demo !== false && link(p.demo, "Live demo")}</div>
      </div>
    </div>
  );
}
