/*
 * Cuts art/source/male-walk.webp (the 8-frame walk sheet) into art/boy/.
 *   npm run cut-walk
 * To replace a frame by hand, save your own PNG over art/boy/1.png to 7.png or stand.png
 * (same size: 270 x 430, ground at y 415) and don't run this again.
 */
import sharp from "sharp";
import fs from "node:fs";

const { data: src, info } = await sharp("art/source/male-walk.webp").ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height;
const BOX = { w: 270, h: 430, headX: 158, ground: 415 }, GROUND = 643;
// a spot inside each head. Frame 8 is frame 1 again, so the loop leaves it out.
const HEADS = [[172, 280], [400, 280], [616, 276], [832, 266], [1048, 280], [1263, 280], [1467, 280]];
fs.mkdirSync("art/boy", { recursive: true });

// drop the faint haze, and the pink shadow under the feet (the soles are much darker)
const alpha = new Uint8Array(W * H);
for (let p = 0; p < W * H; p++) {
  let a = Math.max(0, Math.min(1, (src[p * 4 + 3] - 50) / 170));
  if (p / W > 632) a *= Math.max(0, Math.min(1, (128 - src[p * 4]) / 20));
  alpha[p] = Math.round(a * 255);
}

/** One figure: everything joined to its head. */
function figure([hx, hy]) {
  const seen = new Uint8Array(W * H), q = [hy * W + hx];
  while (q.length) {
    const p = q.pop();
    if (seen[p] || !alpha[p]) continue;
    seen[p] = 1;
    q.push(p + 1, p - 1, p + W, p - W);
  }
  // line the frames up by the middle of the head
  let sum = 0, n = 0;
  for (let y = 230; y < hy + 14; y++) for (let x = hx - 45; x < hx + 45; x++) if (seen[y * W + x]) { sum += x; n++; }
  const left = Math.round(sum / n) - BOX.headX, top = GROUND - BOX.ground;
  const out = Buffer.alloc(BOX.w * BOX.h * 4);
  for (let y = 0; y < BOX.h; y++) for (let x = 0; x < BOX.w; x++) {
    const X = x + left, p = (y + top) * W + X;
    if (X < 0 || X >= W || !seen[p]) continue;
    src.copy(out, (y * BOX.w + x) * 4, p * 4, p * 4 + 3);
    out[(y * BOX.w + x) * 4 + 3] = alpha[p];
  }
  return { out, left, top };
}
const raw = { raw: { width: BOX.w, height: BOX.h, channels: 4 } };
const frames = HEADS.map(figure);
for (const [i, f] of frames.entries()) await sharp(f.out, raw).png().toFile(`art/boy/${i + 1}.png`);

// Standing still: the sheet has no such drawing, so frame 7 gets its lifted leg taken away
// and a second copy of the leg it stands on, a little ahead.
const seven = frames[6], INK = "#59354c", LINE = "#f0c3d6";
const at = (x, y) => `${(1330 + x / 3 - seven.left).toFixed(1)} ${(235 + y / 3 - seven.top).toFixed(1)}`; // measured on a 3x picture of frame 7
const cutY = Math.round(235 + 1030 / 3 - seven.top), hipY = Math.round(235 + 800 / 3 - seven.top);
const cut = (top, height) => sharp(seven.out, raw).extract({ left: 0, top, width: BOX.w, height }).png().toBuffer();
// the lifted boot hangs beside the shin, so only take what is right of it
const shinX = Math.round(1330 + 262 / 3 - seven.left);
const shin = await sharp(seven.out, raw).extract({ left: shinX, top: cutY, width: BOX.w - shinX, height: BOX.h - cutY }).png().toBuffer();
const STEP = 19;
// thigh to ankle: the near leg, and the far one showing in front of it
const near = `<path d="M${at(322, 770)} L${at(440, 770)} C${at(440, 850)} ${at(400, 870)} ${at(385, 930)} C${at(376, 965)} ${at(366, 995)} ${at(358, 1036)} L${at(287, 1036)} C${at(292, 970)} ${at(322, 880)} ${at(322, 770)}Z" fill="${INK}"/>`;
const far = `<path d="M${at(322, 770)} L${at(471, 770)} C${at(473, 840)} ${at(452, 880)} ${at(442, 930)} C${at(433, 965)} ${at(423, 995)} ${at(415, 1036)} L${at(344, 1036)} L${at(322, 850)}Z" fill="${INK}"/>`;
const svg = (body) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${BOX.w}" height="${BOX.h}">${body}</svg>`);
const crease = `<path d="M${at(425, 850)} C${at(405, 885)} ${at(390, 905)} ${at(385, 930)} C${at(376, 965)} ${at(366, 995)} ${at(358, 1036)}" fill="none" stroke="${LINE}" stroke-width="1.1" stroke-linecap="round"/>`;
await sharp({ create: { width: BOX.w, height: BOX.h, channels: 4, background: "#0000" } }).composite([
  { input: await sharp(shin).extract({ left: 0, top: 0, width: BOX.w - shinX - STEP, height: BOX.h - cutY }).toBuffer(), left: shinX + STEP, top: cutY },
  { input: svg(far), left: 0, top: 0 },
  { input: shin, left: shinX, top: cutY },
  { input: svg(near + crease), left: 0, top: 0 },
  { input: await cut(0, hipY), left: 0, top: 0 },
]).png().toFile("art/boy/stand.png");
// The parts for the smooth walk: all from frame 7, each saved at full size so they line up.
const box = (x, y) => [1330 + x / 3 - seven.left, 235 + y / 3 - seven.top];
const inside = (poly, x, y) => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
const scarf = [[-60, 150], [330, 150], [337, 222], [318, 262], [298, 276], [255, 350], [225, 450], [-60, 480]].map(([x, y]) => box(x, y));
const farHand = [[470, 500], [540, 500], [540, 640], [471, 640]].map(([x, y]) => box(x, y));
const [, waist] = box(0, 625), [, ankle] = box(0, 1092), [heel] = box(250, 0);
async function part(name, keep) {
  const out = Buffer.from(seven.out);
  for (let y = 0; y < BOX.h; y++) for (let x = 0; x < BOX.w; x++) if (!keep(x + 0.5, y + 0.5)) out[(y * BOX.w + x) * 4 + 3] = 0;
  await sharp(out, raw).png().toFile(`art/boy/${name}.png`);
}
await part("scarf", (x, y) => inside(scarf, x, y));
await part("body", (x, y) => y < waist && !inside(scarf, x, y) && !inside(farHand, x, y));
await part("boot", (x, y) => y > ankle && x > heel);
console.log("parts: waist", waist, "ankle", box(312, 1092), "sole", box(275, 1222), box(440, 1222), "hips", box(322, 690), box(470, 690));
console.log("cut 7 walking frames and a standing one into art/boy");
