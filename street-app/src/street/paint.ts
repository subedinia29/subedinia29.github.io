import { Color, Filter, GlProgram, Texture, UniformGroup } from "pixi.js";
import { GROUND, shopLeft } from "./layout";

/*
 * The watercolor of prototype 4. The street is drawn twice, as outlines and in
 * color, and this decides where the color shows: strongly around her and on
 * shops whose project was opened, as a pale wash wherever she has walked.
 */
const PALE = 0.42; // how strong the wash is where she only walked past
const TINT: Record<string, string> = { green: "#d9ebdf", pink: "#fbd3dd", purple: "#e6d6f0", blue: "#d5e2f3", butter: "#fbecc4" }; // the paper behind each shop
const PLAIN = "#fbdce3";

const vertex = `
in vec2 aPosition;
out vec2 vTextureCoord;
out vec2 vAt;
uniform vec4 uInputSize;
uniform vec4 uOutputFrame;
uniform vec4 uOutputTexture;
void main() {
  vAt = aPosition * uOutputFrame.zw + uOutputFrame.xy;
  vec2 p = vAt;
  p.x = p.x * (2.0 / uOutputTexture.x) - 1.0;
  p.y = p.y * (2.0 * uOutputTexture.z / uOutputTexture.y) - uOutputTexture.z;
  gl_Position = vec4(p, 0.0, 1.0);
  vTextureCoord = aPosition * (uOutputFrame.zw * uInputSize.zw);
}`;

const shared = (n: number) => `
in vec2 vTextureCoord;
in vec2 vAt;
out vec4 finalColor;
uniform sampler2D uTexture;
uniform sampler2D uGrain; // the uneven edge, worked out once (see grainPicture)
uniform vec4 uView;    // where the street is on screen: x, y, scale
uniform vec4 uHer;     // x, half width, half height
uniform vec4 uTrail;   // walked from, walked to
uniform vec4 uFinish;  // x, radius of the last bloom
uniform vec4 uShop[${n}]; // middle, how far its paint has spread
uniform vec4 uTint[${n}];
// how strongly this spot is painted (x), and how much pigment has pooled at a wet edge (y)
void soak(inout vec2 c, float d, float s) {
  float a = smoothstep(-9.0, 11.0, d) * s;
  float rim = smoothstep(-3.0, 4.0, d) * (1.0 - smoothstep(5.0, 20.0, d)) * s;
  float dry = 1.0 - smoothstep(-2.0, 24.0, d) * s; // paint laid over an old edge hides it
  c = vec2(max(a, c.x), max(c.y * dry, rim * (1.0 - c.x)));
}
vec2 cover(vec2 w, float n) {
  vec2 c = vec2(0.0);
  soak(c, min(w.x - uTrail.x, uTrail.y - w.x) + n * 80.0, ${PALE});
  soak(c, (1.0 - length((w - vec2(uHer.x, ${GROUND - 140}.0)) / uHer.yz)) * uHer.y + n * 75.0, 1.0);
  for (int i = 0; i < ${n}; i++) {
    float g = uShop[i].y;
    if (g <= 0.0) continue;
    vec2 q = abs(w - vec2(uShop[i].x, ${GROUND - 165}.0)) / (vec2(202.0, 262.0) * g);
    q *= q; q *= q;
    soak(c, (1.0 - sqrt(sqrt(q.x + q.y))) * 202.0 * g + n * mix(80.0, 28.0, g), 1.0);
  }
  if (uFinish.y > 0.0) soak(c, uFinish.y - abs(w.x - uFinish.x) + n * 90.0, 1.0);
  return c;
}
float grain(vec2 w) { return texture(uGrain, w / 1024.0).r - 0.5; }
`;

/** A repeating patch of soft noise, 1024 street units wide. */
function grainPicture() {
  const size = 512, c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!, img = ctx.createImageData(size, size);
  const layer = (cells: number) => {
    const v = Float32Array.from({ length: cells * cells }, (_, i) => { const n = Math.sin(i * 127.1 + cells * 311.7) * 43758.5453; return n - Math.floor(n); });
    return (x: number, y: number) => {
      const a = (x / size) * cells, b = (y / size) * cells, i = Math.floor(a), j = Math.floor(b), f = a - i, g = b - j;
      const u = f * f * (3 - 2 * f), w = g * g * (3 - 2 * g), i2 = (i + 1) % cells, j2 = (j + 1) % cells;
      return (v[j * cells + i] * (1 - u) + v[j * cells + i2] * u) * (1 - w) + (v[j2 * cells + i] * (1 - u) + v[j2 * cells + i2] * u) * w;
    };
  };
  const big = layer(11), mid = layer(30), fine = layer(93);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = (y * size + x) * 4;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = (big(x, y) * 0.5 + mid(x, y) * 0.3 + fine(x, y) * 0.2) * 255;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const t = Texture.from(c);
  t.source.addressMode = "repeat";
  return t.source;
}

/** The colored street: shows only where there is paint. */
const paintFragment = (n: number) => shared(n) + `
void main() {
  vec4 art = texture(uTexture, vTextureCoord);
  if (art.a == 0.0) { finalColor = vec4(0.0); return; }
  vec2 w = (vAt - uView.xy) / uView.z;
  vec2 c = cover(w, grain(w));
  art.rgb *= 1.0 - c.y * vec3(0.03, 0.09, 0.06);
  finalColor = art * c.x;
}`;

/** The stained paper behind it: each shop's own tint, blending into its neighbors'. */
const washFragment = (n: number) => shared(n) + `
void main() {
  vec2 w = (vAt - uView.xy) / uView.z;
  float g = grain(w);
  vec2 c = cover(w, g);
  vec3 tint = vec3(${new Color(PLAIN).toRgbArray().map((v) => v.toFixed(4)).join(", ")}) * 0.06;
  float sum = 0.06;
  for (int i = 0; i < ${n}; i++) { float d = (w.x - uShop[i].x) / 125.0, k = exp(-d * d); tint += uTint[i].rgb * k; sum += k; }
  tint /= sum;
  // soft at the top and bottom, so it never stops in a straight line
  float up = ${GROUND}.0 - w.y;
  float fade = (1.0 - smoothstep(170.0, 400.0, up + g * 90.0)) * smoothstep(-54.0, -14.0, up + g * 24.0);
  float a = min(1.0, c.x * (0.62 + g * 0.5) + c.y * 0.10) * fade * 0.8;
  tint *= 1.0 - c.y * vec3(0.01, 0.04, 0.03);
  finalColor = vec4(tint * a, a);
}`;

export class Paint {
  readonly art: Filter;
  readonly wash: Filter;
  private u: UniformGroup;
  private n: number;
  private grown: number[];
  private opened = new Set<number>();
  private bloom = 0;
  private told = false;
  private from = Infinity;
  private to = -Infinity;

  constructor(shops: string[], private width: number, private onDone: () => void) {
    this.n = Math.max(1, shops.length);
    this.grown = shops.map(() => 0);
    const shop = new Float32Array(this.n * 4), tint = new Float32Array(this.n * 4);
    shops.forEach((s, i) => { shop[i * 4] = shopLeft(i) + 165; tint.set(new Color(TINT[s] ?? PLAIN).toRgbArray(), i * 4); });
    const v4 = () => ({ value: new Float32Array(4), type: "vec4<f32>" as const });
    this.u = new UniformGroup({
      uView: v4(), uHer: v4(), uTrail: v4(), uFinish: v4(),
      uShop: { value: shop, type: "vec4<f32>", size: this.n },
      uTint: { value: tint, type: "vec4<f32>", size: this.n },
    });
    const grain = grainPicture();
    const make = (name: string, fragment: string, resolution: number | "inherit") => new Filter({
      glProgram: GlProgram.from({ vertex, fragment, name, preferredFragmentPrecision: "highp" }),
      resources: { paint: this.u, uGrain: grain }, resolution, antialias: "off",
    });
    this.art = make("street-paint", paintFragment(this.n), "inherit");
    this.wash = make("street-wash", washFragment(this.n), 0.5); // it is all soft edges, so half size is plenty
  }

  /** Its project was opened, so the shop gets painted in fully. */
  open(shop: number) { this.opened.add(shop); }

  /** `still` holds the paint back while a panel covers the street, so the bloom is seen. */
  update(dt: number, x: number, away: number, view: { x: number; y: number; scale: number }, still: boolean, calm: boolean) {
    this.from = Math.min(this.from, x - 130);
    this.to = Math.max(this.to, x + 40);
    if (!still) {
      for (const i of this.opened) this.grown[i] = calm ? 1 : Math.min(1, this.grown[i] + dt / 1.8);
      if (this.opened.size === this.grown.length && this.grown.every((g) => g === 1)) {
        if (!this.told) { this.told = true; this.onDone(); }
        this.bloom = calm ? this.width * 2 : Math.min(this.width * 2, this.bloom + dt * (500 + this.bloom * 0.5));
      }
    }
    const u = this.u.uniforms as Record<string, Float32Array>;
    u.uView.set([view.x, view.y, view.scale, 0]);
    u.uHer.set([x, 150 + 55 * away, 215 + 95 * away, 0]);
    u.uTrail.set([this.from, this.to, 0, 0]);
    if (this.bloom && !u.uFinish[1]) u.uFinish[0] = x;
    u.uFinish[1] = this.bloom;
    this.grown.forEach((g, i) => { u.uShop[i * 4 + 1] = g && 1 - (1 - g) ** 2; });
    this.u.update();
  }
}
