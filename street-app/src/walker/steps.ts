import type { Container } from "pixi.js";

/*
 * How the legs move, shared by the girl and the boy.
 * The feet lead: each one lands on its heel, stays put on the ground while the body passes over it,
 * then rolls off its toe. The hips and knees are worked out from where the feet are.
 */
export type Foot = { x: number; y: number; turn: number };
export interface Leg { hip: Container; knee: Container; foot: Container }

export const clamp = (n: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));
export const ease = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const TAU = Math.PI * 2;

const WALK = 250; // how fast the street moves under them

export interface Build {
  /** Lengths, in the drawing's own pixels. */
  thigh: number; shin: number;
  /** Two spots on the sole, measured from the ankle. */
  heel: { x: number; y: number }; ball: { x: number; y: number };
  /** How high the ground is in the drawing, and how big the drawing is shown. */
  ground: number; scale: number;
  /** How far a foot travels on the ground, and which part of the loop that takes. */
  step: number; down: number;
  /** Turn of the foot: toe up when landing, heel up when leaving. */
  land: number; push: number;
  /** How high a foot swings through. */
  lift: number;
}

export function gait(b: Build) {
  /** Where the ankle is when the foot is turned around a spot of its sole that rests on the ground at `x`. */
  function resting(x: number, spot: { x: number; y: number }, turn: number): Foot {
    const c = Math.cos(turn), s = Math.sin(turn);
    return { x: x + spot.x - (spot.x * c - spot.y * s), y: b.ground - (spot.x * s + spot.y * c), turn };
  }

  return {
    /** Seconds for two steps: exactly fast enough that the feet never slide. */
    loop: (b.step * b.scale) / b.down / WALK,

    /** A foot at `p` (0 to 1) of the loop; x is measured from the hips. */
    foot(p: number): Foot {
      const x = b.step * 0.47;
      if (p < b.down) {
        const at = x - (b.step * p) / b.down;
        if (p < 0.1) return resting(at, b.heel, b.land * (1 - ease(p / 0.1)));
        return resting(at, b.ball, b.push * clamp((p - 0.32) / (b.down - 0.32)) ** 1.7);
      }
      const t = (p - b.down) / (1 - b.down), from = resting(x - b.step, b.ball, b.push), to = resting(x, b.heel, b.land);
      // leaves and lands at the speed of the ground, so nothing jerks
      const pull = -(b.step / b.down) * (1 - b.down) * 0.55, t2 = t * t, t3 = t2 * t;
      return {
        x: (2 * t3 - 3 * t2 + 1) * from.x + (t3 - 2 * t2 + t) * pull + (3 * t2 - 2 * t3) * to.x + (t3 - t2) * pull,
        y: mix(from.y, to.y, ease(t)) - b.lift * Math.sin(Math.PI * t ** 0.8),
        turn: t < 0.2 ? b.push + 0.1 * Math.sin((Math.PI * t) / 0.4) : mix(b.push + 0.1, b.land, ease((t - 0.2) / 0.75)),
      };
    },

    /** Turns hip and knee so the ankle lands on `f`, which is measured from `middle`. The knee always bends forward. */
    reach(l: Leg, middle: number, hipX: number, hipY: number, f: Foot) {
      const T = b.thigh, S = b.shin, dx = f.x - hipX, far = T + S - 0.4;
      // if the leg is a touch short, its top slips down a little behind the clothes
      const y = Math.max(hipY, f.y - Math.sqrt(Math.max(0, far * far - dx * dx)));
      const dy = f.y - y, d = Math.min(far, Math.hypot(dx, dy)), line = Math.atan2(-dx, dy);
      const thigh = line - Math.acos(clamp((T * T + d * d - S * S) / (2 * T * d), -1));
      const shin = line + Math.acos(clamp((S * S + d * d - T * T) / (2 * S * d), -1));
      l.hip.position.set(middle + hipX, y);
      l.hip.rotation = thigh;
      l.knee.rotation = shin - thigh;
      l.foot.rotation = f.turn - shin;
    },
  };
}
