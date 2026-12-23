/*
 * npm run lines: makes the uncolored outline copy of every shop and decoration
 * (art/lines) from the colored ones. Run it again whenever that art changes.
 * To use a hand-drawn outline instead, put it in art/lines-by-hand/<shops|decor>/<name>.png
 * at the same size, and it's copied in place of the made one.
 */
import fs from "node:fs";
import sharp from "sharp";
const PAPER = [254, 244, 242], PLUM = [122, 58, 88];
// the round shop signs keep most of their color: middle x, distance above the ground, half sizes
const SIGN = { green: [167, 178, 50, 33], pink: [82, 178, 50, 33], purple: [160, 179, 54, 32], blue: [167, 178, 50, 33], butter: [160, 179, 54, 32] };
const step = (a, b, n) => { const t = Math.max(0, Math.min(1, (n - a) / (b - a))); return t * t * (3 - 2 * t); };
for (const kind of ["shops", "decor"]) {
  fs.mkdirSync(`art/lines/${kind}`, { recursive: true });
  for (const file of fs.readdirSync(`art/${kind}`).filter((f) => f.endsWith(".png"))) {
    const out = `art/lines/${kind}/${file}`, own = `art/lines-by-hand/${kind}/${file}`;
    if (fs.existsSync(own)) { fs.copyFileSync(own, out); continue; }
    const { data, info: { width: w, height: h } } = await sharp(`art/${kind}/${file}`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const P = 12, W = w + P * 2, H = h + P * 2, dark = Buffer.alloc(W * H, 255 - 246);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4, a = data[i + 3] / 255;
      const c = (k) => data[i + k] * a + PAPER[k] * (1 - a);
      dark[(y + P) * W + x + P] = 255 - Math.min(255, 0.3 * c(0) + 0.59 * c(1) + 0.11 * c(2));
    }
    const soft = await sharp(dark, { raw: { width: W, height: H, channels: 1 } }).blur(3).extractChannel(0).raw().toBuffer();
    const o = Buffer.from(data), s = kind === "shops" && SIGN[file.slice(0, -4)];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4, p = (y + P) * W + x + P;
      const ink = Math.min(0.8, (1 - Math.min(1, (255 - dark[p]) / Math.max(1, 255 - soft[p]))) * 3.3);
      const keep = s ? 0.85 * (1 - step(0.94, 1.04, Math.hypot((x - s[0]) / s[2], (h - y - s[1]) / s[3]))) : 0;
      for (let k = 0; k < 3; k++) { const line = PAPER[k] * (1 - ink) + PLUM[k] * ink; o[i + k] = Math.round(line + (data[i + k] - line) * keep); }
    }
    await sharp(o, { raw: { width: w, height: h, channels: 4 } }).png({ palette: true, quality: 90 }).toFile(out);
  }
}
