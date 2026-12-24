#!/usr/bin/env node
/*
 * Prototypes: full, separate copies of the site to try designs on.
 *
 *   node tools/prototype.js new "Name" [--from 01] [--note "what's different"]
 *   node tools/prototype.js use 02      make that prototype the real site
 *   node tools/prototype.js list        rebuild and print the list
 *
 * Each lives in prototypes/<nn-name>/ with its own index.html, css/ and js/.
 * Pictures are shared from assets/; put new art for one in assets/<nn-name>/.
 * Look at them all in prototypes.html.
 */
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), DIR = path.join(ROOT, "prototypes");
const PARTS = ["index.html", "css", "js"];
const [cmd, arg, ...rest] = process.argv.slice(2);
const opt = (n) => { const i = rest.indexOf("--" + n); return i < 0 ? "" : rest[i + 1] || ""; };
const fail = (m) => { console.error(m); process.exit(1); };

const all = () => fs.readdirSync(DIR).filter((d) => fs.existsSync(path.join(DIR, d, "about.json"))).sort()
  .map((id) => ({ id, ...JSON.parse(fs.readFileSync(path.join(DIR, id, "about.json"), "utf8")) }));
const find = (q) => all().find((p) => p.id === q || p.id.split("-")[0] === String(q).padStart(2, "0")) || fail(`No prototype "${q}".`);
const writeList = () => fs.writeFileSync(path.join(DIR, "list.js"), "// made by tools/prototype.js\nwindow.PROTOTYPES = " + JSON.stringify(all(), null, 2) + ";\n");

// The site sits next to assets/; a prototype sits two folders deeper.
const deeper = (f, s) => f.endsWith(".css") ? s.replaceAll("(../assets/", "(../../../assets/") : s.replace(/(?<![\w./])assets\//g, "../../assets/");
const higher = (f, s) => f.endsWith(".css") ? s.replaceAll("(../../../assets/", "(../assets/") : s.replaceAll("../../assets/", "assets/");

function copy(from, to, fix) {
  for (const part of PARTS) {
    fs.cpSync(path.join(from, part), path.join(to, part), { recursive: true });
    const files = part === "index.html" ? [part] : fs.readdirSync(path.join(to, part)).map((f) => path.join(part, f));
    for (const f of files.filter((f) => /\.(html|css|js)$/.test(f))) {
      const p = path.join(to, f);
      fs.writeFileSync(p, fix(f, fs.readFileSync(p, "utf8")));
    }
  }
}

if (cmd === "new") {
  if (!arg) fail('Give it a name: node tools/prototype.js new "Name"');
  const last = Math.max(0, ...all().map((p) => parseInt(p.id, 10)));
  const slug = arg.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "prototype";
  const id = String(last + 1).padStart(2, "0") + "-" + slug, to = path.join(DIR, id);
  const from = opt("from") ? find(opt("from")) : null;
  if (from && from.app) fail("That one is built from street-app/. Add a version in street-app/tools/build-prototypes.mjs instead.");
  copy(from ? path.join(DIR, from.id) : ROOT, to, from ? (f, s) => s : deeper);
  fs.writeFileSync(path.join(to, "about.json"), JSON.stringify({ name: arg, note: opt("note"), from: from ? from.id : "main site" }, null, 2) + "\n");
  writeList();
  console.log("Made prototypes/" + id);
} else if (cmd === "use") {
  const p = find(arg), old = path.join(ROOT, "backup", new Date().toISOString().slice(0, 19).replace(/[T:]/g, "-"));
  fs.mkdirSync(old, { recursive: true });
  copy(ROOT, old, (f, s) => s);
  if (p.app) { // a finished build: everything but its card in prototypes.html
    for (const f of fs.readdirSync(path.join(DIR, p.id)).filter((f) => f !== "about.json")) fs.copyFileSync(path.join(DIR, p.id, f), path.join(ROOT, f));
    console.log(`The site is now "${p.name}". The old one is in ${path.relative(ROOT, old)}`);
    process.exit();
  }
  for (const part of PARTS) fs.rmSync(path.join(ROOT, part), { recursive: true });
  copy(path.join(DIR, p.id), ROOT, higher);
  console.log(`The site is now "${p.name}". The old one is in ${path.relative(ROOT, old)}`);
} else if (cmd === "list") {
  writeList();
  all().forEach((p) => console.log(p.id + "  " + p.name + (p.note ? ": " + p.note : "")));
} else fail("Use: new, use or list (see the top of tools/prototype.js)");
