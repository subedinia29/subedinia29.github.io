/*
 * Counts visits with GoatCounter: no cookies, nothing that says who someone is.
 * The numbers are at https://niasubedi.goatcounter.com
 * To leave your own visits out, open the site once with #toggle-goatcounter at the end of the address.
 */
const SITE = "subedinia29.github.io";
const COUNTER = "https://niasubedi.goatcounter.com/count";

type Visit = { path: string; title?: string; event?: boolean };
declare global { interface Window { goatcounter?: { no_onload?: boolean; count?: (v: Visit) => void } } }

export function countVisits() {
  if (location.hostname !== SITE) return; // not while working on it, or in the copies that open with a double-click
  window.goatcounter = { no_onload: true };
  const count = (v: Visit) => window.goatcounter?.count?.(v);

  // the street, each project and each part of the page count separately
  let last = "";
  const page = () => setTimeout(() => {
    const path = "/" + location.hash.replace(/^#\/?/, "");
    if (path !== last) count({ path: (last = path), title: document.title });
  }, 300); // the title changes just after the address does

  const script = document.createElement("script");
  script.async = true;
  script.src = "https://gc.zgo.at/count.js";
  script.dataset.goatcounter = COUNTER;
  script.onload = () => { page(); addEventListener("hashchange", page); };
  document.head.append(script);

  // links that leave the page: the résumé, demos and GitHub
  document.addEventListener("click", (e) => {
    const a = (e.target as Element).closest?.("a");
    if (!a || a.getAttribute("href")?.startsWith("#")) return;
    count({ path: "opened " + (a.protocol === "mailto:" ? "email" : a.href.replace(/^https?:\/\//, "")), title: a.textContent ?? "", event: true });
  });
}
