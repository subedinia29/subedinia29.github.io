import { Application, Container, Graphics, Sprite } from "pixi.js";
import { makeWalker } from "../walker";
import type { Walker, Who } from "../walker/Walker";
import { loadPicture } from "./pictures";
import { FEET, GROUND, plan, shopLeft, START } from "./layout";
import { Paint } from "./paint";
import { petals } from "./petals";

const shopFiles = import.meta.glob<string>("../../art/shops/*.png", { query: "?url", import: "default", eager: true });
const decorFiles = import.meta.glob<string>("../../art/decor/*.png", { query: "?url", import: "default", eager: true });
// outline copies of the same art, only for the watercolor version
const lineFiles = __PAINT__ ? import.meta.glob<string>("../../art/lines/*/*.png", { query: "?url", import: "default", eager: true }) : {};
const lines = (kind: "shops" | "decor", name: string) => (__PAINT__ ? loadPicture(lineFiles[`../../art/lines/${kind}/${name}.png`]) : Promise.resolve(null));

const SPEED = 250; // walking, in street units a second
const NEAR = 105; // how close to a shop's middle counts as "there"
const EDGE = 60;

const clamp = (n: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));
const smooth = (a: number, b: number, n: number) => { const t = clamp((n - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export interface StreetOptions {
  shops: string[];
  titleMode: "fade" | "stay";
  who: Who;
  /** The free space for the street on the opening screen, in screen pixels. */
  homeBand: () => { top: number; bottom: number };
  /** Every frame: how far she has left the opening (0 to 1), the shop beside her, and where she stands on screen. */
  onFrame: (away: number, near: number, bubble: { x: number; y: number }, person: { x: number; y: number; scale: number }) => void;
  onOpen: (shop: number) => void;
  /** Watercolor version: every project has been opened and the street is fully painted. */
  onDone?: () => void;
}

interface Shop { view: Container; under: Container; left: number; width: number; mid: number; door: number; asked: boolean }

export class Street {
  private app = new Application();
  private world = new Container();
  private skyline = new Container();
  /** Colored art goes in `color`. In the watercolor version its outlines go in `outline`, underneath. */
  private outline = new Container();
  private color = __PAINT__ ? new Container() : this.world;
  private paint?: Paint;
  private steps: Graphics[] = [];
  private lastStep = START;
  private shower?: ReturnType<typeof petals>;
  private shops: Shop[] = [];
  private decor: { view: Container; mid: number }[] = [];
  /** Holds whoever is walking. */
  private person = new Container();
  private walker?: Walker;
  private who: Who;
  /** Turning around into the other person: 0 to 1. */
  private turn: { t: number; to: Walker } | null = null;
  private x = START;
  private speed = 0;
  private facing = 1;
  private target: { x: number; open?: number } | null = null;
  private held = { left: false, right: false };
  private cam: number | null = null;
  private away = 0;
  private near = -1;
  private width: number;
  private layout: ReturnType<typeof plan>;
  private calm = matchMedia("(prefers-reduced-motion: reduce)");
  private dead = false;
  private started = false;
  private wakeUps: (() => void)[] = [];
  /** While a panel is open the street stands still. */
  paused = false;
  /** Is the street the part of the page being looked at? The arrow keys only walk then. */
  inView = false;
  private awake = true;
  /** No drawing while the street is scrolled out of sight. */
  wake(on: boolean) {
    this.awake = on;
    if (this.running) on ? this.app.ticker.start() : this.app.ticker.stop();
  }
  private running = false;

  constructor(private host: HTMLElement, private o: StreetOptions) {
    this.who = o.who;
    this.layout = plan(o.shops.length);
    this.width = this.layout.width;
    if (__PAINT__) this.paint = new Paint(o.shops, this.width, () => this.finish());
  }

  async start() {
    await this.app.init({ backgroundAlpha: 0, antialias: true, autoDensity: true, resolution: Math.min(devicePixelRatio || 1, 2), resizeTo: this.host, preference: "webgl" });
    this.started = true;
    if (this.dead) return this.app.destroy(true, { children: true });
    this.host.append(this.app.canvas);
    this.app.canvas.setAttribute("aria-hidden", "true");
    // the space changes with the words above it, not only with the window
    const fit = new ResizeObserver(() => this.app.queueResize());
    fit.observe(this.host);
    this.wakeUps.push(() => fit.disconnect());
    this.app.stage.addChild(this.skyline, this.world);
    this.drawSkyline();
    if (this.paint) {
      const paper = new Graphics().rect(-1500, GROUND - 460, this.width + 3000, 530).fill(0xffffff);
      paper.filters = [this.paint.wash];
      this.color.filters = [this.paint.art];
      this.world.addChild(paper, this.outline, this.color);
      this.drawGround(this.outline, 0xe3cfd6, 0xe8d6dc);
      this.drawGround(this.color, 0xf4c6d0, 0xf4c6d0);
    } else this.drawGround(this.world, 0xf6d9dc, 0xf8dcdf);
    this.placeShops();
    this.placeDecor();
    const first = await makeWalker(this.who);
    if (this.dead) return;
    this.wear(first);
    this.world.addChild(this.person);
    this.listen();
    this.app.ticker.add((t) => this.frame(Math.min(t.deltaMS / 1000, 0.05)));
    this.running = true;
    this.wake(this.awake);
  }

  stop() {
    this.dead = true;
    this.wakeUps.forEach((f) => f());
    if (this.started) this.app.destroy(true, { children: true });
  }

  /* ---------- moving her ---------- */
  hold(side: "left" | "right", on: boolean) {
    this.held[side] = on;
    if (on) this.target = null;
  }
  letGo() { this.held.left = this.held.right = false; }
  goHome() { this.target = { x: START }; }
  goTo(shop: number, open = true) { this.target = { x: this.shops[shop].door, open: open ? shop : undefined }; }
  /** Walk to the next shop on that side, without opening it. */
  toNext(side: "left" | "right") {
    const doors = this.shops.map((s) => s.door);
    const i = side === "right" ? doors.findIndex((d) => d > this.x + 20) : doors.findLastIndex((d) => d < this.x - 20);
    if (i >= 0) this.goTo(i, false);
    else if (side === "left") this.goHome();
  }
  /** Change who is walking. */
  async setWho(who: Who) {
    if (who === this.who) return;
    this.who = who;
    const to = await makeWalker(who);
    if (this.dead || this.who !== who) return; // pressed again while it was loading
    if (this.calm.matches || !this.walker) { this.turn = null; this.wear(to); }
    else this.turn = { t: 0, to };
  }
  private wear(w: Walker) {
    this.walker?.view.destroy({ children: true });
    this.walker = w;
    this.person.addChild(w.view);
  }
  /** Put her beside a shop straight away (for direct links). */
  jumpTo(shop: number) { this.x = this.lastStep = this.shops[shop]?.door ?? this.x; this.cam = null; this.target = null; }

  /** Watercolor version: this project has been opened. */
  opened(shop: number) { this.paint?.open(shop); }
  private finish() {
    this.o.onDone?.();
    if (this.calm.matches) return;
    this.shower = petals(this.app.screen.width, this.app.screen.height);
    this.app.stage.addChild(this.shower.view);
  }
  /** Little pink marks on the paving that fade behind her. */
  private leaveSteps(dt: number) {
    if (Math.abs(this.x - this.lastStep) > 36) {
      const g = this.steps.length > 11 ? this.steps.shift()! : new Graphics().ellipse(0, 0, 11, 3).fill(0xee9ab4);
      if (!g.parent) this.world.addChildAt(g, this.world.getChildIndex(this.person));
      g.position.set(this.lastStep, GROUND + 24 + (this.steps.length % 2) * 5);
      g.alpha = 0.7;
      this.steps.push(g);
      this.lastStep = this.x;
    }
    for (const g of this.steps) g.alpha = Math.max(0, g.alpha - dt * 0.22);
  }

  /* ---------- drawing the street ---------- */
  private drawSkyline() {
    const g = new Graphics();
    let x = -100, i = 0;
    while (x < this.width * 0.4 + 2600) { // far roofs, paler than everything else
      const w = 64 + ((i * 53) % 50), h = 90 + ((i * 71) % 120);
      g.moveTo(x, GROUND).lineTo(x, GROUND - h).lineTo(x + 16, GROUND - h - 34).lineTo(x + w - 16, GROUND - h - 34).lineTo(x + w, GROUND - h).lineTo(x + w, GROUND).closePath();
      g.rect(x + w * 0.62, GROUND - h - 54, 12, 22);
      x += w + ((i * 37) % 46);
      i++;
    }
    if (this.paint) g.stroke({ width: 2, color: 0x7a3a58, alpha: 0.13 });
    else g.fill(0xfce8eb);
    this.skyline.addChild(g);
  }

  private drawGround(into: Container, curb: number, stones: number) {
    const g = new Graphics();
    g.roundRect(195 - 160, GROUND + 7, this.width - 70, 4, 2).fill(curb);
    for (let row = 0; row < 3; row++)
      for (let x = 60 + row * 27, i = row; x < this.width - 60; i++) {
        const w = 24 + ((i * 29) % 26);
        if ((i * 7 + row) % 5) g.roundRect(x, GROUND + 15 + row * 9, w, 5, 2.5);
        x += w + 18 + ((i * 17) % 30);
      }
    g.fill(stones);
    into.addChild(g);
  }

  private placeShops() {
    this.o.shops.forEach((_, i) => {
      const view = new Container();
      view.position.set(shopLeft(i), GROUND);
      view.alpha = this.paint ? 1 : 0;
      this.color.addChild(view);
      const under = new Container();
      under.position.copyFrom(view.position);
      if (this.paint) this.outline.addChild(under);
      this.shops.push({ view, under, left: shopLeft(i), width: 330, mid: shopLeft(i) + 165, door: shopLeft(i) + 165, asked: false });
    });
  }

  /** Shop pictures load when she gets close, not all at once. */
  private wantShop(i: number) {
    const shop = this.shops[i];
    if (shop.asked) return;
    shop.asked = true;
    const url = shopFiles[`../../art/shops/${this.o.shops[i]}.png`];
    if (!url) return console.warn(`No picture art/shops/${this.o.shops[i]}.png`);
    Promise.all([loadPicture(url), lines("shops", this.o.shops[i])]).then(([t, l]) => {
      if (this.dead) return;
      const s = new Sprite(t);
      s.anchor.set(0, 1);
      shop.view.addChild(s);
      s.alpha = 0;
      shop.width = t.width;
      const o = l && new Sprite(l);
      if (o) { o.anchor.set(0, 1); o.alpha = 0; shop.under.addChild(o); }
      const fade = () => { s.alpha = Math.min(1, s.alpha + 0.05); if (o) o.alpha = s.alpha; if (s.alpha === 1) this.app.ticker.remove(fade); };
      this.app.ticker.add(fade);
    }).catch(() => { shop.asked = false; });
  }

  private placeDecor() {
    for (const d of this.layout.decor) {
      const view = new Container();
      view.alpha = this.paint ? 1 : 0;
      this.color.addChild(view);
      const item = { view, mid: d.x + 80 };
      this.decor.push(item);
      Promise.all([loadPicture(decorFiles[`../../art/decor/${d.kind}.png`]), lines("decor", d.kind).catch(() => null)]).then(([t, l]) => {
        if (this.dead) return;
        const s = new Sprite(t);
        s.anchor.set(0.5, 1);
        const sharp = d.kind === "road-work" ? 3 : 1; // drawn three times as big, so its words stay crisp
        s.scale.set(1 / sharp);
        if (d.flip) s.scale.x = -1;
        view.addChild(s);
        view.position.set(d.x + t.width / sharp / 2, GROUND + (d.kind === "pot" ? 9 : 12));
        item.mid = d.kind === "road-work" ? d.x : view.x;
        if (!l) return;
        const o = new Sprite(l);
        o.anchor.set(0.5, 1);
        o.scale.x = s.scale.x;
        o.position.copyFrom(view.position);
        this.outline.addChild(o);
      }).catch(() => {});
    }
  }

  /* ---------- keys, taps and holds ---------- */
  private listen() {
    const on = (t: EventTarget, e: string, f: (e: any) => void) => { t.addEventListener(e, f); this.wakeUps.push(() => t.removeEventListener(e, f)); };
    // A and D only work while the street (or the person on it) has focus (a click gives it that), so single
    // letters can't be set off by accident by people who speak to their computer: WCAG 2.1.4
    const side = (k: string) => {
      const letters = document.activeElement === this.host || document.activeElement?.classList.contains("person");
      return k === "ArrowLeft" || (letters && /^a$/i.test(k)) ? "left" : k === "ArrowRight" || (letters && /^d$/i.test(k)) ? "right" : null;
    };
    on(window, "keydown", (e: KeyboardEvent) => {
      if (this.paused || !this.inView || e.metaKey || e.ctrlKey || e.altKey) return;
      const s = side(e.key);
      if (s) { e.preventDefault(); this.hold(s, true); }
      else if (e.key === "Enter" && this.near >= 0 && !e.repeat && !(e.target as HTMLElement).closest?.("a,button")) this.o.onOpen(this.near);
    });
    on(window, "keyup", (e: KeyboardEvent) => {
      if (/^(ArrowLeft|a)$/i.test(e.key)) this.hold("left", false);
      if (/^(ArrowRight|d)$/i.test(e.key)) this.hold("right", false);
    });
    on(window, "blur", () => this.letGo());
    on(document, "visibilitychange", () => this.letGo());
    on(this.host, "click", (e: MouseEvent) => {
      if (this.paused) return;
      const p = this.world.toLocal({ x: e.clientX - this.host.getBoundingClientRect().left, y: e.clientY - this.host.getBoundingClientRect().top });
      const i = this.shops.findIndex((s) => p.x > s.left && p.x < s.left + s.width && p.y > GROUND - 360 && p.y < GROUND && s.view.alpha > 0.3);
      if (i >= 0) this.goTo(i);
      else if (p.y > GROUND - 360) this.target = { x: clamp(p.x, EDGE, this.layout.stop) };
    });
  }

  /* ---------- every frame ---------- */
  private frame(dt: number) {
    const { width: vw, height: vh } = this.app.screen;
    if (!vw || !vh) return;

    // walk
    let dir = this.paused ? 0 : Number(this.held.right) - Number(this.held.left);
    let slow = 1;
    if (!dir && this.target && !this.paused) {
      const gap = this.target.x - this.x;
      if (Math.abs(gap) < 3) {
        const { open } = this.target;
        this.target = null;
        if (open !== undefined) this.o.onOpen(open);
      } else {
        dir = Math.sign(gap);
        slow = clamp(Math.abs(gap) / 50, 0.25, 1);
      }
    }
    this.speed += (Math.abs(dir) * slow - this.speed) * (1 - Math.exp(-dt * 10));
    if (!dir && this.speed < 0.01) this.speed = 0;
    if (dir) this.facing = dir;
    const next = clamp(this.x + this.facing * this.speed * SPEED * dt, EDGE, this.layout.stop);
    const blocked = next === this.x && this.speed > 0;
    this.x = next;
    let thin = 1;
    if (this.turn) {
      this.turn.t += dt / 0.32;
      if (this.turn.t >= 0.5 && this.walker !== this.turn.to) this.wear(this.turn.to);
      thin = Math.max(0.04, Math.abs(Math.cos(Math.min(1, this.turn.t) * Math.PI)));
      if (this.turn.t >= 1) this.turn = null;
    }
    this.walker!.update(dt, blocked ? 0 : this.speed, this.calm.matches);
    this.person.position.set(this.x, FEET);
    this.person.scale.x = this.facing * thin;

    // how far she has left the opening screen
    this.away += (smooth(START + 40, START + 300, this.x) - this.away) * (this.cam === null ? 1 : 1 - Math.exp(-dt * 5));
    const zoom = this.o.titleMode === "fade" ? this.away : 0;

    // size: the opening fits the picture's layout; walking gives the street the room
    const band = this.o.homeBand();
    // when the buttons stay on screen, keep clear air between them and the paving
    band.bottom -= this.o.titleMode === "stay" ? clamp(vh * 0.065, 34, 64) : clamp(vh * 0.05, 18, 50);
    const homeScale = Math.min((band.bottom - band.top) / 410, Math.max(vw / 1670, 0.62));
    const tall = Math.min(vh, innerHeight), above = vh - tall; // the opening can be taller than the window; walking uses its lower part
    const walkScale = clamp(Math.min((tall * 0.6) / 400, vw / 410), homeScale, 1.7);
    const scale = mix(homeScale, walkScale, zoom);
    // on tall screens, lift the street off the bottom so it isn't left with empty space above
    const homeSpare = Math.max(0, band.bottom - band.top - 430 * homeScale), walkSpare = Math.max(0, tall * 0.83 - 90 - 430 * walkScale);
    // the buttons stay on screen while walking too, so the paving always ends above them
    const walkGround = Math.min(above + tall * 0.83 - walkSpare * 0.4, band.bottom - 34 * walkScale);
    const groundY = mix(band.bottom - 32 * homeScale - homeSpare * 0.45, walkGround, zoom);
    const view = vw / scale;

    // camera: keeps her centered, except at the two ends
    const want = view >= this.width ? (this.width - view) / 2 : mix(clamp(this.x - view / 2, Math.min(0, (1670 - view) / 2), this.width - view), this.width - view, smooth(this.layout.stop - 220, this.layout.stop, this.x)); // at the end, small screens turn to the sign
    this.cam = this.cam === null || this.calm.matches ? want : mix(this.cam, want, 1 - Math.exp(-dt * 6));
    this.world.scale.set(scale);
    this.world.position.set(-this.cam * scale, groundY - GROUND * scale);
    this.skyline.scale.set(scale);
    this.skyline.position.set(-this.cam * (this.calm.matches ? 1 : 0.35) * scale, groundY - GROUND * scale); // slower = further away; no drifting with reduced motion
    this.skyline.alpha = 0.75 * this.away;

    // shops fade in ahead of her and out behind her
    const half = view / 2;
    const seen = (mid: number) => {
      const gap = (mid - this.x) * this.facing;
      if (this.paint) return 1; // here shops lose their color instead of fading away
      const a = gap >= 0 ? mix(1, 0.14, smooth(half * 0.45, half * 1.05, gap)) : 1 - smooth(half * 0.3, half * 0.95, -gap);
      return mix(1, a, this.away);
    };
    const ease = 1 - Math.exp(-dt * 6);
    this.shops.forEach((s, i) => {
      const gap = Math.abs(s.mid - this.x);
      if (gap < view * 1.1) this.wantShop(i);
      s.view.alpha += (seen(s.mid) - s.view.alpha) * ease;
      s.view.visible = s.under.visible = gap < view + 400;
    });
    for (const d of this.decor) d.view.alpha += (seen(d.mid) - d.view.alpha) * ease;

    if (this.paint) {
      this.paint.update(dt, this.x, this.away, { x: this.world.x, y: this.world.y, scale }, this.paused, this.calm.matches);
      this.leaveSteps(dt);
      if (this.shower && !this.shower.update(dt, groundY + 30 * scale)) { this.shower.view.destroy({ children: true }); this.shower = undefined; }
    }

    this.near = -1;
    this.shops.forEach((s, i) => { if (Math.abs(s.door - this.x) < NEAR) this.near = i; });
    const s = this.shops[this.near];
    this.o.onFrame(this.away, this.near, s ? { x: clamp((s.mid - this.cam) * scale, 110, vw - 110), y: groundY - 300 * scale } : { x: 0, y: 0 },
      { x: (this.x - this.cam) * scale, y: groundY + (FEET - GROUND) * scale, scale });
  }
}
