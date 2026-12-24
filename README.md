# Portfolio

Nia's portfolio: a walkable pastel street where each shop is a project.

- `street-app/`: the site (React, TypeScript, PixiJS). Words and projects are in `street-app/src/content.ts`.
- `prototypes/`: built versions that open with a double-click. `02-pink-street-title-fades` is the one on the front page.
- `index.html`, `app.js` and `Nia-Subedi-Resume.pdf`: the front page, copied from that build. Change `street-app/`, not these.

To rebuild the front page, with Node.js installed:

```
cd street-app
npm ci
npm run prototypes 02
node ../tools/prototype.js use 02
```
