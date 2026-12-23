/*
 * Cuts art/source/reference.webp into separate transparent pictures in art/.
 *   npm run cut
 * This is the rough first cut. To replace a piece by hand, save your own PNG over
 * the one in art/shops, art/decor or art/girl (and don't run this again).
 */
import sharp from "sharp";
import fs from "node:fs";

const { data: SRC, info } = await sharp("art/source/reference.webp").removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, BG = [254, 244, 242];
for (const d of ["shops", "decor", "girl"]) fs.mkdirSync("art/" + d, { recursive: true });

const at = (b, x, y) => { const i = (y * W + x) * 3; return [b[i], b[i + 1], b[i + 2]]; };
const put = (b, x, y, c) => { const i = (y * W + x) * 3; b[i] = c[0]; b[i + 1] = c[1]; b[i + 2] = c[2]; };
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const inPoly = (poly, x, y) => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};

/** Saves the box {x,y,w,h} of a picture, see-through where mask() is 0. Edges are softened a touch. */
async function save(file, buf, box, mask) {
  const m = Buffer.alloc(box.w * box.h);
  for (let y = 0; y < box.h; y++) for (let x = 0; x < box.w; x++) m[y * box.w + x] = Math.round(255 * mask(x + box.x, y + box.y));
  const soft = await sharp(m, { raw: { width: box.w, height: box.h, channels: 1 } }).blur(0.6).extractChannel(0).raw().toBuffer();
  const out = Buffer.alloc(box.w * box.h * 4);
  for (let y = 0; y < box.h; y++) for (let x = 0; x < box.w; x++) {
    const p = y * box.w + x;
    out.set(at(buf, x + box.x, y + box.y), p * 4);
    out[p * 4 + 3] = Math.min(soft[p], m[p]);
  }
  await sharp(out, { raw: { width: box.w, height: box.h, channels: 4 } }).png().toFile(file);
}

/** What the plain background can reach from the edges of a box = outside. */
function outside(buf, box, blocked = () => false) {
  const seen = new Uint8Array(W * H), q = [];
  for (let x = box.x; x < box.x + box.w; x++) q.push([x, box.y], [x, box.y + box.h - 1]);
  for (let y = box.y; y < box.y + box.h; y++) q.push([box.x, y], [box.x + box.w - 1, y]);
  while (q.length) {
    const [x, y] = q.pop();
    if (x < box.x || y < box.y || x >= box.x + box.w || y >= box.y + box.h || seen[y * W + x] || blocked(x, y)) continue;
    const c = at(buf, x, y);
    if (Math.abs(c[0] - BG[0]) + Math.abs(c[1] - BG[1]) + Math.abs(c[2] - BG[2]) >= 20) continue;
    seen[y * W + x] = 1;
    q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
  return seen;
}

/* ---------- shops ---------- */
const BASE = 714; // where the shops meet the ground
async function shop(name, buf, box, left, right) {
  const b = Buffer.from(buf);
  // clear the neighbours at the foot of the walls
  for (let y = box.y; y < box.y + box.h; y++) for (let x = box.x; x < box.x + box.w; x++)
    if (y >= BASE || (y > 600 && (x < left || x > right)) || x <= box.x + 1 || x >= box.x + box.w - 2) put(b, x, y, BG);
  const out = outside(b, box, (x, y) => y >= BASE - 2 && x >= left && x <= right);
  // keep only the shop itself, not stray bits of its neighbours
  const keep = new Uint8Array(W * H), q = [[Math.round((left + right) / 2), 600]];
  while (q.length) {
    const [x, y] = q.pop();
    if (x < box.x || y < box.y || x >= box.x + box.w || y >= BASE || keep[y * W + x] || out[y * W + x]) continue;
    keep[y * W + x] = 1;
    q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
  await save(`art/shops/${name}.png`, b, { ...box, h: BASE - box.y }, (x, y) => keep[y * W + x]);
  return b;
}

const green = Buffer.from(SRC);
for (let y = 644; y < BASE; y++) {
  for (let x = 361; x < 385; x++) put(green, x, y, at(SRC, x, 640));
  for (let x = 385; x < 400; x++) put(green, x, y, at(SRC, 907 - x, y));
}
const greenBox = { x: 341, y: 338, w: 330, h: 380 };
await shop("green", green, greenBox, 361, 651);

const purple = Buffer.from(SRC);
for (let y = 637; y < BASE; y++) for (let x = 1023; x < 1046; x++) put(purple, x, y, at(SRC, x, 634));
for (let y = 645; y < BASE; y++) for (let x = 1258; x < 1312; x++) put(purple, x, y, at(purple, 2334 - x, y));
const purpleBox = { x: 1003, y: 360, w: 326, h: 358 };
await shop("purple", purple, purpleBox, 1023, 1311);

// The pink shop: she stood in front of it, so its middle is rebuilt from its clean edges.
const pink = Buffer.from(SRC);
for (let y = 385; y < 495; y++) for (let x = 778; x < 1003; x++) {
  if (y < 448 && x < 837) continue;
  put(pink, x, y, at(SRC, x > 896 || y < 448 ? 1675 - x : 775, y));
}
for (let y = 495; y < BASE; y++) {
  const a = at(SRC, 700, Math.min(y, 503)), z = y < 640 ? at(SRC, 982, y) : lerp(at(SRC, 982, 636), [250, 190, 204], y < 668 ? 0 : 0.45);
  if (y < 531) for (let x = 745; x < 981; x++) put(pink, x, y, lerp(a, z, (x - 745) / 236));
  else for (let x = 792; x < (y < 640 ? 983 : 986); x++) put(pink, x, y, z);
  if (y >= 640) for (let x = 986; x < 1003; x++) put(pink, x, y, at(SRC, x, 636)); // the pot covered this corner
}
for (const dy of [0, 87]) for (let y = 496; y < 535; y++) for (let x = 938; x < 976; x++) put(pink, x, y + dy, at(SRC, x, y));
for (let y = 531; y < BASE; y++) for (let x = 743; x < 821; x++) {
  const c = at(SRC, 1485 - x, y);
  const bare = Math.abs(c[0] - BG[0]) + Math.abs(c[1] - BG[1]) + Math.abs(c[2] - BG[2]) < 20 && 1485 - x < 682;
  if (!bare && !(y > 600 && 1485 - x < 680)) put(pink, x, y, c);
}
for (let y = 504; y < 570; y++) for (let x = 742; x < 793; x++)
  if (((x - 742.7) / 49.5) ** 2 + ((y - 536) / 31.5) ** 2 <= 1) put(pink, x, y, at(SRC, x, y));
// a door, borrowed from the purple shop and turned pink
for (let y = 592; y < BASE; y++) for (let x = 1127; x < 1183; x++) {
  let c = at(SRC, x, y);
  if (c[2] > c[1] + 8 && c[2] > c[0] - 45) { const l = (c[0] + c[1] + c[2]) / 3 / 200; c = [Math.min(255, 266 * l), Math.min(255, 190 * l), Math.min(255, 207 * l)]; }
  put(pink, x - 1127 + 850, y, c);
}
const pinkBox = { x: 661, y: 385, w: 344, h: 333 };
await shop("pink", pink, pinkBox, 680, 990);

// Two stand-ins for future projects: same shops, new colors, blank signs with a new icon.
const clamp = (n) => Math.max(0, Math.min(1, n));
async function recolor(from, to, box, shift, sign, icon) {
  const { data, info: i } = await sharp(`art/shops/${from}.png`).raw().toBuffer({ resolveWithObject: true });
  for (let p = 0; p < data.length; p += 4) {
    const c = shift(data[p], data[p + 1], data[p + 2]);
    for (let k = 0; k < 3; k++) data[p + k] = Math.max(0, Math.min(255, c[k]));
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${i.width}" height="${i.height}"><g transform="translate(${sign[0] - box.x} ${sign[1] - box.y})"><ellipse rx="${sign[2]}" ry="${sign[3]}" fill="#fff6f3"/>${icon}</g></svg>`;
  await sharp(data, { raw: { width: i.width, height: i.height, channels: 4 } }).composite([{ input: Buffer.from(svg) }]).png().toFile(`art/shops/${to}.png`);
}
// greens become blue; leaves, windows and flowers stay
const toBlue = (r, g, b) => { const w = clamp((g - r + 2) / 8) * clamp((b - r + 14) / 10); return [r - 2 * w, g - 6 * w, b + 34 * w]; };
// purples become butter yellow; the pink awning stays
const toButter = (r, g, b) => { const w = clamp((b - r + 32) / 10) * clamp((b - g - 4) / 6); return [r + 34 * w, g + 32 * w, b - 34 * w]; };
await recolor("green", "blue", greenBox, toBlue, [508, 536, 41, 23], '<path d="M0 15C-14 5-18-2-18-8a9 9 0 0 1 18-3 9 9 0 0 1 18 3C18-2 14 5 0 15Z" fill="#b5486e"/>');
await recolor("purple", "butter", purpleBox, toButter, [1163, 535, 46, 24], '<path d="M0-18 5-6 18-5 8 4 11 16 0 9-11 16-8 4-18-5-5-6Z" fill="#b5486e"/>');

/* ---------- lamps and flowers ---------- */
const outAll = outside(SRC, { x: 200, y: 440, w: 143, h: 280 }), outR = outside(SRC, { x: 1326, y: 440, w: 140, h: 280 });
const lampPlanter = [[250, 450], [350, 450], [350, 560], [324, 570], [324, 640], [332, 664], [340, 654], [352, 650], [371, 653], [375, 666], [391, 676], [398, 687], [397, 707], [386, 711], [382, 726], [230, 726], [230, 560], [308, 560], [290, 520]];
const softOut = (o, x, y) => (o[y * W + x] ? 0 : 1);
await save("art/decor/lamp-flowers.png", SRC, { x: 238, y: 472, w: 164, h: 254 }, (x, y) => (inPoly(lampPlanter, x, y) && (x >= 342 ? y > 640 : softOut(outAll, x, y)) && !(y < 600 && x < 285) && !(y > 721 && (x < 272 || x > 380)) ? 1 : 0));
const lamp = [[286, 505], [300, 494], [310, 489], [317, 476], [325, 489], [334, 494], [342, 506], [335, 510], [331, 538], [331, 556], [323, 558], [322, 638], [328, 642], [327, 663], [328, 668], [331, 708], [336, 712], [336, 725.5], [300, 725.5], [300, 712], [305, 708], [308, 668], [307, 642], [313, 638], [313, 558], [304, 556], [304, 538], [299, 510]];
await save("art/decor/lamp.png", SRC, { x: 282, y: 472, w: 64, h: 254 }, (x, y) => (inPoly(lamp, x, y) && !(outAll[y * W + x] && y < 640) ? 1 : 0));
const pot = [[975, 674], [980, 657], [989, 647], [1002, 645], [1006, 642], [1016, 641], [1024, 648], [1038, 656], [1041, 672], [1041, 688], [1031, 698], [1027, 722], [993, 722], [989, 692], [979, 688]];
await save("art/decor/pot.png", SRC, { x: 972, y: 638, w: 73, h: 85 }, (x, y) => (inPoly(pot, x, y) ? 1 : 0));

/* ---------- the girl's parts (cut coordinates are 4x the picture, from 770,440) ---------- */
const G = { x: 770, y: 440, w: 220, h: 310 };
const g4 = (poly) => (x, y) => inPoly(poly, (x - G.x) * 4 + 2, (y - G.y) * 4 + 2);
const solid = (x, y) => { const c = at(SRC, x, y); return Math.max(0, Math.min(1, (212 - c[1]) / 34)); };
const skirtPoly = [[443, 462], [495, 462], [520, 492], [606, 590], [707, 703], [655, 748], [590, 780], [520, 786], [450, 786], [345, 778], [280, 745], [226, 664], [330, 568], [410, 490]];
const parts = {
  hair: [[110, 170], [225, 70], [330, 80], [352, 130], [360, 175], [362, 330], [330, 430], [230, 455], [110, 400]],
  head: [[346, 60], [525, 60], [530, 200], [500, 236], [458, 240], [456, 285], [408, 285], [412, 236], [372, 215], [346, 175]],
  torso: [[404, 266], [462, 262], [530, 330], [530, 380], [500, 440], [502, 470], [440, 470], [440, 440], [428, 392], [394, 392], [390, 300]],
  arm: [[395, 300], [430, 280], [470, 300], [472, 345], [432, 395], [395, 480], [335, 575], [326, 632], [285, 632], [262, 625], [262, 690], [292, 705], [245, 840], [75, 775], [125, 640], [165, 640], [180, 600], [230, 590], [310, 548], [350, 460], [392, 390]],
  farArm: [[492, 466], [520, 462], [625, 545], [628, 604], [600, 600], [580, 570], [520, 500]],
};
const manifest = {};
async function girlPart(name, buf, mask) {
  let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
  for (let y = G.y; y < G.y + G.h; y++) for (let x = G.x; x < G.x + G.w; x++) if (mask(x, y) > 0.05) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const box = { x: x0 - 1, y: y0 - 1, w: x1 - x0 + 3, h: y1 - y0 + 3 };
  await save(`art/girl/${name}.png`, buf, box, mask);
  manifest[name] = { x: box.x - G.x, y: box.y - G.y, w: box.w, h: box.h };
}
for (const [name, poly] of Object.entries(parts)) { const inside = g4(poly); await girlPart(name, SRC, (x, y) => (inside(x, y) ? solid(x, y) : 0)); }
// skirt: paint over the hand and bag that covered its left side
const skirt = Buffer.from(SRC), inSkirt = g4(skirtPoly);
for (let y = G.y; y < G.y + G.h; y++) {
  let good = [243, 150, 182];
  for (let x = G.x + G.w - 1; x >= G.x; x--) {
    if (!inSkirt(x, y)) continue;
    const c = at(SRC, x, y), X = (x - G.x) * 4, Y = (y - G.y) * 4;
    if (c[0] < 205 || (X < 335 && Y > 540 && (c[1] > 205 || Y < 640 || X < 292))) put(skirt, x, y, good);
    else if (c[1] < 185) good = lerp(good, c, 0.3);
  }
}
await girlPart("skirt", skirt, (x, y) => (inSkirt(x, y) ? 1 : 0));
// the whole figure, uncut, for the simple "still" girl
const seen = new Uint8Array(W * H), stack = [[880, 480], [860, 660], [905, 660], [800, 620], [840, 520], [835, 470], [880, 600], [905, 725], [825, 725]];
while (stack.length) {
  const [x, y] = stack.pop();
  if (x < G.x || y < G.y || x >= G.x + G.w || y >= G.y + G.h || seen[y * W + x] || at(SRC, x, y)[1] > 186) continue;
  seen[y * W + x] = 1;
  stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
}
await save("art/girl/whole.png", SRC, G, (x, y) => (seen[y * W + x] || inSkirt(x, y) ? 1 : 0));
fs.writeFileSync("art/girl/parts.json", JSON.stringify(manifest, null, 1) + "\n");
console.log("cut", fs.readdirSync("art/shops").length, "shops,", fs.readdirSync("art/decor").length, "decorations and the girl; leg color", at(SRC, 832, 690), "shoe", at(SRC, 952, 728));
