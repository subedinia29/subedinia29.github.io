/* npm run prototypes: rebuilds the double-click copies that prototypes.html shows.
   npm run prototypes 04: only that one. */
import { execSync } from "node:child_process";
import fs from "node:fs";
const list = [
  ["02-pink-street-title-fades", "prototype-fade", "Pink street, title fades", "Your picture as a walkable street. The title and buttons fade away as she walks, and the street grows."],
  ["03-pink-street-title-stays", "prototype-stay", "Pink street, title stays", "The same street, but the title and buttons stay put while it scrolls between them."],
  ["04-watercolor-street", "prototype-paint", "Watercolor street", "The street starts as outlines and paints itself as she walks. Open a project to color its shop in fully; open all of them to finish the street."],
];
execSync("npx tsc", { stdio: "inherit" });
for (const [id, mode, name, note] of list.filter(([id]) => !process.argv[2] || id.startsWith(process.argv[2]))) {
  const dir = "../prototypes/" + id;
  execSync(`npx vite build --mode ${mode} --outDir ${dir} --emptyOutDir --logLevel error`, { stdio: "inherit" });
  fs.writeFileSync(dir + "/about.json", JSON.stringify({ name, note, from: "street-app", app: true }, null, 2) + "\n");
}
execSync("node ../tools/prototype.js list", { stdio: "inherit" });
