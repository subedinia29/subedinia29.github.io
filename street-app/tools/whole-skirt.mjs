/*
 * The purse used to cover the left side of the skirt. This rebuilds that side from the clean right one.
 *   node tools/whole-skirt.mjs   (after npm run cut)
 */
import sharp from "sharp";
const { data, info: { width: w, height: h } } = await sharp("art/girl/skirt.png").raw().toBuffer({ resolveWithObject: true });
const out = Buffer.from(data), FULL = 54, SOFT = 6; // mirrored up to FULL, then blended over SOFT pixels
for (let y = 0; y < h; y++) for (let x = 0; x < FULL + SOFT; x++) {
  const t = x < FULL ? 1 : 1 - (x - FULL) / SOFT, p = (y * w + x) * 4, m = (y * w + (w - 1 - x)) * 4;
  for (let k = 0; k < 4; k++) out[p + k] = Math.round(data[p + k] + (data[m + k] - data[p + k]) * t);
}
await sharp(out, { raw: { width: w, height: h, channels: 4 } }).png().toFile("art/girl/skirt-whole.png");
