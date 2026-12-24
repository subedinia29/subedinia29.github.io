import { useEffect } from "react";
import { hello, pages, projects } from "./content";
import { Rose } from "./ui/Icon";
import { AboutMe } from "./ui/AboutMe";
import { Words } from "./ui/Words";
import { Showcase } from "./ui/Showcase";

const shopFiles = import.meta.glob<string>("../art/shops/*.png", { query: "?url", import: "default", eager: true });
const SECTIONS = [["projects", "Projects"], ["about", "About"], ["resume", "Résumé"], ["contact", "Contact"]] as const;

/** Everything on the street as one normal page that scrolls. It reads the same content.ts, so it can't fall behind. */
export function Simple({ place, failed, onStreet }: { place: string; failed: boolean; onStreet: () => void }) {
  const show = (id: string) => {
    const h = document.getElementById("s-" + id);
    h?.scrollIntoView();
    h?.focus({ preventScroll: true });
  };
  useEffect(() => { if (place) show(place); else scrollTo(0, 0); }, [place]);
  // choosing the section you're already in should still take you back to it
  const to = (id: string) => ({ href: "#/simple/" + id, onClick: () => { if (place === id) show(id); } });

  return (
    <div className="simple">
      <a className="skip" {...to("projects")}>Skip to projects</a>
      <header>
        <h1 tabIndex={-1}>{hello}</h1>
        {failed && <p>The street couldn't be drawn in this browser, so here is everything as a page.</p>}
        <nav aria-label="Main">
          {SECTIONS.map(([id, label]) => <a key={id} {...to(id)}>{label}</a>)}
        </nav>
        <a className="to-street" href="#/" onClick={onStreet}>Walk the street instead</a>
      </header>
      <main>
        <section aria-labelledby="s-projects">
          <h2 id="s-projects" tabIndex={-1}>Projects</h2>
          {projects.map((p) => (
            <article key={p.id} aria-labelledby={"s-project/" + p.id}>
              <div className="shop-head">
                <img src={shopFiles[`../art/shops/${p.shop}.png`]} alt="" />
                <h3 id={"s-project/" + p.id} tabIndex={-1}>{p.name}</h3>
              </div>
              <Showcase p={p} />
            </article>
          ))}
        </section>
        {SECTIONS.slice(1).map(([id]) => {
          return (
            <section key={id} aria-labelledby={"s-" + id}>
              <h2 id={"s-" + id} tabIndex={-1}>{SECTIONS.find((s) => s[0] === id)![1]}</h2>
              {id === "about" ? <AboutMe /> : <Words id={id as keyof typeof pages} />}
            </section>
          );
        })}
      </main>
      <Rose />
    </div>
  );
}
