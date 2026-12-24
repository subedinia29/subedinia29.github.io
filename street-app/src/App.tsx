import { useCallback, useEffect, useRef, useState } from "react";
import { hello, links, pages, projects, tagline, title } from "./content";
import { Simple } from "./Simple";
import { AboutMe } from "./ui/AboutMe";
import { Showcase } from "./ui/Showcase";
import { Street } from "./street/Street";
import { Sparks } from "./ui/Sparks";
import { Icon, Rose, type IconName } from "./ui/Icon";
import { WalkHint } from "./ui/WalkHint";
import { Words } from "./ui/Words";
import { Panel } from "./ui/Panel";
import type { Who } from "./walker/Walker";

const MODE = __TITLE_MODE__;
const NAV: { to: string; label: string; icon: IconName }[] = [
  { to: "projects", label: "Projects", icon: "projects" },
  { to: "resume", label: "Résumé", icon: "resume" },
  { to: "contact", label: "Contact", icon: "contact" },
];

const readRoute = () => decodeURIComponent(location.hash.replace(/^#\/?/, ""));
const go = (to: string) => { location.hash = "#/" + to; };

/** Where the address points, and where it pointed just before. */
function useRoute() {
  const [at, set] = useState(() => ({ route: readRoute(), before: "" }));
  useEffect(() => {
    const f = () => set((was) => ({ route: readRoute(), before: was.route }));
    addEventListener("hashchange", f);
    return () => removeEventListener("hashchange", f);
  }, []);
  return at;
}

/** Remembers which version someone picked. Private windows may refuse, and that's fine. */
const picked = {
  get: () => { try { return localStorage.getItem("view"); } catch { return null; } },
  set: (v: "simple" | "street") => { try { localStorage.setItem("view", v); } catch { /* not remembered */ } },
};
if (picked.get() === "simple" && !readRoute().startsWith("simple")) history.replaceState(null, "", "#/simple" + (readRoute() && "/" + readRoute()));

const savedWho = {
  get: (): Who => { try { return localStorage.getItem("walker") === "boy" ? "boy" : "girl"; } catch { return "girl"; } },
  set: (w: Who) => { try { localStorage.setItem("walker", w); } catch { /* not remembered */ } },
};

function useCalm() {
  const [query] = useState(() => matchMedia("(prefers-reduced-motion: reduce)"));
  const [calm, set] = useState(query.matches);
  useEffect(() => {
    const f = () => set(query.matches);
    query.addEventListener("change", f);
    return () => query.removeEventListener("change", f);
  }, [query]);
  return calm;
}

/** The street, or the same content as a normal page at #/simple. */
export function App() {
  const { route, before } = useRoute();
  const simple = route === "simple" || route.startsWith("simple/");
  const place = simple ? route.slice(7) : route;
  const [failed, setFailed] = useState(false);
  const was = useRef(simple);

  const name = projects.find((p) => "project/" + p.id === place)?.name ?? (place === "projects" ? "Projects" : place === "about" ? "About" : pages[place as keyof typeof pages]?.title);
  useEffect(() => { document.title = name ? `${name} | ${title}` : title; }, [name]);
  useEffect(() => {
    if (was.current === simple) return;
    was.current = simple;
    if (!place) document.querySelector<HTMLElement>("h1")?.focus(); // start reading the new version from its top
  }, [simple, place]);

  if (simple) return <Simple place={place} failed={failed} onStreet={() => picked.set("street")} />;
  return <StreetPage route={route} before={before} onSimple={() => picked.set("simple")} onFail={() => { setFailed(true); location.replace("#/simple" + (readRoute() && "/" + readRoute())); }} />;
}

function StreetPage({ route, before, onSimple, onFail }: { route: string; before: string; onSimple: () => void; onFail: () => void }) {
  const calm = useCalm();
  const mode = calm ? "stay" : MODE; // with reduced motion the street doesn't zoom
  const host = useRef<HTMLDivElement>(null), street = useRef<Street>(null);
  const person = useRef<HTMLButtonElement>(null), hint = useRef<HTMLDivElement>(null), head = useRef<HTMLElement>(null), foot = useRef<HTMLElement>(null), page = useRef<HTMLDivElement>(null), bubble = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(-1);
  const [walked, setWalked] = useState(false); // the arrow hint is only for people who haven't walked yet
  const [met, setMet] = useState(false); // has the street been on screen yet?
  const [done, setDone] = useState(false); // watercolor version: the whole street is painted
  const [who, setWho] = useState(savedWho.get);
  const pressed = useRef(0);

  useEffect(() => {
    let was = -1, left = false;
    const s = new Street(host.current!, {
      shops: projects.map((p) => p.shop),
      titleMode: mode,
      who: savedWho.get(),
      homeBand: () => ({ top: head.current!.offsetTop + head.current!.offsetHeight, bottom: foot.current!.offsetTop }),
      onDone: () => setDone(true),
      onOpen: (i) => go("project/" + projects[i].id),
      onFrame: (away, n, at, p) => {
        page.current!.style.setProperty("--away", mode === "fade" ? away.toFixed(3) : "0");
        if (n !== was) setNear((was = n));
        if (away > 0.02) setWalked(true);
        // the opening can be taller than the window: walking brings the street into view, and coming home brings the greeting back
        if (away > 0.02 !== left) {
          left = !left;
          const over = head.current!.parentElement!.offsetHeight - innerHeight;
          if (over > 0 && scrollY <= over) scrollTo({ top: left ? over : 0, behavior: calm ? "instant" : "smooth" });
        }
        if (n >= 0) bubble.current!.style.transform = `translate(${at.x}px, ${at.y}px) translate(-50%, -100%)`;
        hint.current!.style.transform = `translate(${Math.max(12, p.x - 122)}px, ${p.y - 290 * p.scale}px) translateY(-100%)`;
        const b = person.current!.style;
        b.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -100%)`;
        b.width = Math.max(44, 92 * p.scale) + "px";
        b.height = 296 * p.scale + "px";
      },
    });
    street.current = s;
    s.start().then(() => {
      const i = projects.findIndex((p) => "project/" + p.id === readRoute());
      if (i >= 0) s.jumpTo(i);
    }).catch((e) => { console.error(e); onFail(); });
    const near = new IntersectionObserver(([e]) => s.wake(e.isIntersecting), { rootMargin: "200px" });
    const here = new IntersectionObserver(([e]) => {
      s.inView = e.intersectionRect.height >= 0.5 * Math.min(e.boundingClientRect.height, innerHeight);
      if (s.inView) setMet(true); else s.letGo();
    }, { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] });
    near.observe(host.current!);
    here.observe(host.current!);
    return () => { near.disconnect(); here.disconnect(); s.stop(); };
  }, [mode]);

  const project = projects.find((p) => "project/" + p.id === route);
  const open = Boolean(project || route === "projects");
  useEffect(() => { if (street.current) { street.current.paused = open; street.current.letGo(); } }, [open]);
  const at = project ? projects.indexOf(project) : -1;
  useEffect(() => { if (at >= 0) street.current?.opened(at); }, [at]);
  // a project opened from the Projects list closes back to that list, on the project they came from
  const fromList = Boolean(project) && before === "projects";
  const close = useCallback(() => go(fromList ? "projects" : ""), [fromList]);
  useEffect(() => { if (route === "projects" && before.startsWith("project/")) document.querySelector<HTMLElement>(`.list a[href="#/${before}"]`)?.focus(); }, [route, before]);

  // the page's own parts: scroll to one and move the reading place there too
  const show = useCallback((id: string, behavior: ScrollBehavior) => {
    const part = document.getElementById("part-" + id);
    if (!part) return;
    part.scrollIntoView({ behavior });
    part.querySelector<HTMLElement>("h1, h2")?.focus({ preventScroll: true });
  }, []);
  const first = useRef(true);
  useEffect(() => {
    const soft = first.current || calm ? "instant" : "smooth";
    if (first.current && project) document.getElementById("part-street")!.scrollIntoView({ behavior: "instant" });
    first.current = false;
    show(route, soft);
  }, [route]);
  // choosing the part you're already in should still take you back to it
  const to = (id: string) => ({ href: "#/" + id, onClick: () => { if (route === id) show(id, calm ? "instant" : "smooth"); } });

  const other: Who = who === "girl" ? "boy" : "girl";
  const swap = () => { setWho(other); savedWho.set(other); street.current?.setWho(other); };

  // browsers draw the focus outline once a key is pressed, even if the mouse put the focus there.
  // It's only useful to people moving by keyboard, so leave it off after a press.
  const quiet = {
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => { e.currentTarget.dataset.pressed = ""; },
    onBlur: (e: React.FocusEvent<HTMLElement>) => { delete e.currentTarget.dataset.pressed; },
  };

  const hold = (side: "left" | "right") => ({
    onPointerDown: (e: React.PointerEvent) => { pressed.current = performance.now(); e.currentTarget.setPointerCapture(e.pointerId); street.current?.hold(side, true); },
    onPointerUp: () => street.current?.hold(side, false),
    onPointerCancel: () => street.current?.hold(side, false),
    // a quick tap, Enter or Space walks her to the next shop, so holding is never needed
    onClick: (e: React.MouseEvent) => { if (!e.detail || performance.now() - pressed.current < 220) street.current?.toNext(side); },
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });

  return (
    <div ref={page} className="page">
      <main>
      <section id="part-street" className={"first-screen" + (met ? " met" : "")} aria-label="The street">
      <a className="to-simple" href="#/simple" onClick={onSimple}>View as a simple page</a>
      <nav className="me" aria-label="Find me">
        <a href={links.github} target="_blank" rel="noreferrer" aria-label="GitHub, opens in a new tab" title="GitHub"><Icon name="github" /></a>
        <a href={links.gmail} aria-label="Email me" title="Email me"><Icon name="gmail" /></a>
      </nav>
      <header ref={head}>
        <h1 tabIndex={-1}>{hello}</h1>
        <p>{tagline}</p>
      </header>

      <div ref={host} className="street" {...quiet} tabIndex={0} role="application"
        aria-label="Street. Walk with the left and right arrow keys, and press Enter to open the shop beside you. Every project is also in a list under Projects, just after the street. At the end of the street, a sign says: Road work ahead. More projects coming." />
      <WalkHint ref={hint} gone={walked || open} onWalk={() => street.current?.toNext("right")} />
      <button ref={person} type="button" className="person" {...quiet} onClick={swap} aria-label={`You are walking as the ${who}. Switch to the ${other}`}>
        <span className="tip" aria-hidden="true">Switch</span>
      </button>
      <p className="sr" role="status">{near >= 0 && !open ? `${projects[near].name} is beside you. Its Enter button opens it.` : ""}</p>

      <div ref={bubble} className="bubble-at">
        <div className={"bubble" + (near >= 0 && !open ? " show" : "")} inert={near < 0}>
          <strong>{projects[near]?.name}</strong>
          <button type="button" aria-label={`Enter ${projects[near]?.name ?? ""}`} onClick={() => near >= 0 && go("project/" + projects[near].id)}>Enter</button>
        </div>
      </div>

      <nav ref={foot} className="buttons" aria-label="Main">
        {NAV.map((n) => <a key={n.to} {...to(n.to)}><Icon name={n.icon} />{n.label}</a>)}
      </nav>

      <div className={"walk" + (walked ? "" : " new")}>
        <button type="button" aria-label="Walk left" {...hold("left")}><Icon name="left" /></button>
        <button type="button" aria-label="Walk right" {...hold("right")}><Icon name="right" /></button>
      </div>
      </section>

      <section id="part-about" className="part about-part" aria-labelledby="about-title">
        <h2 id="about-title" tabIndex={-1}>About me</h2>
        <AboutMe />
      </section>

      <div className="ends">
        {(["resume", "contact"] as const).map((id) => (
          <section key={id} id={"part-" + id} className="part" aria-labelledby={id + "-title"}>
            <h2 id={id + "-title"} tabIndex={-1}>{pages[id].title}</h2>
            <div className="part-row"><Words id={id} /></div>
          </section>
        ))}
        <div className="spark-box"><Rose />{done && <Sparks />}</div>
      </div>
      </main>

      {project && <Panel key={project.id} title={project.name} onClose={close} back={fromList ? { to: "#/projects", label: "All projects" } : undefined}><Showcase p={project} /></Panel>}
      {route === "projects" && (
        <Panel key="projects" title="Projects" onClose={close}>
          <ul className="list">{projects.map((p) => <li key={p.id}><a href={"#/project/" + p.id}><img src={p.cover ?? p.images[0].src} alt="" /><div><strong>{p.name}</strong><span>{p.summary}</span></div></a></li>)}</ul>
        </Panel>
      )}
    </div>
  );
}
