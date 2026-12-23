import { Container, Graphics, Sprite, type Texture } from "pixi.js";
import { loadPicture } from "../street/pictures";
import boxes from "../../art/girl/parts.json";
import { ease, gait, mix, TAU } from "./steps";
import type { Walker } from "./Walker";

/*
 * A paper doll: head, hair, top and skirt are cut-out pieces, arms and legs are drawn.
 * Positions are pixels in the cut-out picture (220 x 310); her feet are at (110, 297).
 * How her legs move is in steps.ts.
 */
const files = import.meta.glob<string>("../../art/girl/*.png", { query: "?url", import: "default", eager: true });
const SKIN = 0x84465a, SHOE = 0xb52f56;
const FEET = { x: 110, y: 297 }, HIP = { x: 116, y: 134 };
const THIGH = 78, SHIN = 73;

const BOUNCE = 9; // how far she rises and dips with each step
const walk = gait({
  thigh: THIGH, shin: SHIN, heel: { x: -5, y: 18 }, ball: { x: 26, y: 18 }, ground: FEET.y, scale: 1,
  step: 136, down: 0.6, land: -0.3, push: 0.72, lift: 15,
});

type Part = keyof typeof boxes;
const wave = Math.sin;

/** A cut-out piece that turns around the point (x, y). */
function piece(texture: Texture, name: Part, x: number, y: number) {
  const joint = new Container();
  const s = new Sprite(texture);
  s.position.set(boxes[name].x - x, boxes[name].y - y);
  joint.addChild(s);
  joint.position.set(x, y);
  return joint;
}

/* ---------- legs ---------- */
function leg(shade: number) {
  const hip = new Container(), knee = new Container(), foot = new Container();
  const thigh = new Graphics()
    .moveTo(-12, 0).bezierCurveTo(-12, 30, -9, 55, -7, THIGH).arc(0, THIGH, 7, Math.PI, 0, true).bezierCurveTo(9, 50, 12, 30, 12, 0).closePath().fill(SKIN);
  const shin = new Graphics()
    .moveTo(-7, 0).bezierCurveTo(-7.6, 12, -12, 34, -4, SHIN).arc(0, SHIN, 4, Math.PI, 0, true).bezierCurveTo(5, 45, 7, 22, 7, 0).arc(0, 0, 7, 0, Math.PI, true).closePath().fill(SKIN);
  // a high-heeled pump, toe to the right; the ankle is at (0, 0) and the sole at y = 18
  const shoe = new Graphics()
    .moveTo(-4, -3).lineTo(4, -3).bezierCurveTo(7, 4, 13, 10, 21, 13).lineTo(8, 16).lineTo(-4, 8).closePath().fill(SKIN)
    .moveTo(-5.5, 0).bezierCurveTo(-3, 6, 3, 11, 10, 12.5).bezierCurveTo(15, 13.4, 20, 12, 24, 13).bezierCurveTo(28, 14, 31, 16, 30, 17.3).bezierCurveTo(29, 18, 25, 18, 20, 18).lineTo(13, 18)
    .bezierCurveTo(7, 16.5, 2, 12, -2.5, 10.5).lineTo(-3.6, 18).lineTo(-6, 18).bezierCurveTo(-6.4, 12, -8, 6, -5.5, 0).closePath().fill(SHOE);
  foot.addChild(shoe);
  foot.y = SHIN;
  knee.addChild(foot, shin);
  knee.y = THIGH;
  hip.addChild(thigh, knee);
  hip.tint = shade;
  return { hip, knee, foot };
}

/* ---------- arms ---------- */
const UPPER = 42, FORE = 37;
/** Hangs straight down from the shoulder; the hand is drawn by the caller, from the wrist at (0, FORE). */
function arm(hand: Graphics) {
  const shoulder = new Container(), elbow = new Container();
  const upper = new Graphics()
    .moveTo(-8, 0).bezierCurveTo(-8, 16, -6, 30, -4.5, UPPER).arc(0, UPPER, 4.5, Math.PI, 0, true).bezierCurveTo(5.5, 28, 7.5, 14, 7.5, 0).arc(-0.25, 0, 7.75, 0, Math.PI, true).closePath().fill(SKIN);
  const fore = new Graphics()
    .moveTo(-4.5, 0).bezierCurveTo(-5.5, 10, -4, 24, -2.8, FORE).lineTo(2.8, FORE).bezierCurveTo(3.6, 24, 5, 10, 4.5, 0).arc(0, 0, 4.5, 0, Math.PI, true).closePath().fill(SKIN);
  elbow.addChild(fore, hand);
  hand.y = FORE;
  elbow.y = UPPER;
  shoulder.addChild(upper, elbow);
  return { shoulder, elbow };
}
const openHand = () => new Graphics()
  .moveTo(-2.8, -1).bezierCurveTo(-4, 5, -4, 11, -1.5, 17).bezierCurveTo(-0.5, 18.5, 1, 18, 1.2, 16).lineTo(2.2, 9).lineTo(5, 11.5).bezierCurveTo(6.5, 12, 7, 10.5, 6, 9).bezierCurveTo(4.5, 6, 3.4, 3, 2.8, -1).closePath().fill(SKIN);
/** Curled around the bottom edge of the laptop. */
const holdingHand = () => new Graphics()
  .moveTo(-2.8, -1).bezierCurveTo(-4.5, 4, -4.5, 9, -2, 13).bezierCurveTo(0, 15.5, 3, 15, 4, 12.5).bezierCurveTo(5.4, 9, 4.6, 3, 2.8, -1).closePath().fill(SKIN);

function laptop() {
  const W = 54, H = 35;
  const g = new Graphics()
    .roundRect(-W / 2 + 1.5, -H / 2 + 3, W, H, 5).fill(0x7a3a54) // the keyboard half, just showing behind
    .roundRect(-W / 2, -H / 2, W, H, 5).fill(0xfff1f1).stroke({ width: 1.4, color: 0x7a3a54 })
    .moveTo(10, 3).bezierCurveTo(2.5, -3, 3, -9, 6.7, -9).bezierCurveTo(8.5, -9, 9.6, -7.8, 10, -6.6).bezierCurveTo(10.4, -7.8, 11.5, -9, 13.3, -9).bezierCurveTo(17, -9, 17.5, -3, 10, 3).closePath().fill(0xe5789b);
  return g;
}

export async function girl(): Promise<Walker> {
  const load = (n: string) => loadPicture(files[`../../art/girl/${n}.png`]);
  const [hairT, headT, torsoT, skirtT] = await Promise.all(["hair", "head", "torso", "skirt-whole"].map(load));

  const view = new Container(), body = new Container(), legs = new Container(), upper = new Container(), top = new Container();
  const farLeg = leg(0xe2d2da), nearLeg = leg(0xffffff);
  legs.addChild(farLeg.hip, nearLeg.hip);

  const hair = piece(hairT, "hair", 86, 38), head = piece(headT, "head", 108, 62);
  const torso = piece(torsoT, "torso", 117, 116), skirt = piece(skirtT, "skirt", 117, 116);
  head.addChildAt(hair, 0);
  hair.position.set(86 - 108, 38 - 62);

  const farArm = arm(openHand()), nearArm = arm(holdingHand());
  farArm.shoulder.position.set(115, 80);
  farArm.shoulder.tint = 0xe2d2da;

  // the near arm and the laptop move as one, from the shoulder
  const carry = new Container(), lap = laptop();
  carry.position.set(106, 79);
  lap.position.set(14, 57);
  lap.rotation = -0.13;
  nearArm.shoulder.rotation = 0.2;
  nearArm.elbow.rotation = -1.02;
  carry.addChild(lap, nearArm.shoulder);

  for (const c of [upper, top]) { c.position.set(117, 116); c.pivot.set(117, 116); }
  upper.addChild(farArm.shoulder, torso, head);
  top.addChild(carry);
  body.addChild(upper, skirt, top);
  view.addChild(legs, body);
  legs.position.set(-FEET.x, -FEET.y);

  const START = 0.27; // standing on the near leg, the far one about to pass
  let p = START, idle = 0;

  function update(seconds: number, speed: number, calm: boolean) {
    const moving = calm ? 0 : speed, s = ease(moving * 1.25);
    p = moving < 0.02 ? START : (p + (seconds * moving) / walk.loop) % 1;
    idle += seconds;
    const breathe = calm ? 0 : wave(idle * 1.8) * (1 - s);

    // lowest just after a foot lands, highest as the legs pass
    const hipY = mix(128.4, 128.4 + (BOUNCE / 2) * (1 + Math.cos(2 * TAU * (p - 0.05))), s);
    const stride = Math.cos(TAU * p); // 1 when the near foot is in front
    for (const [l, at, rest, side] of [[nearLeg, p, -4, 1], [farLeg, (p + 0.5) % 1, 4, -1]] as const) {
      const w = walk.foot(at);
      const f = { x: mix(rest, w.x, s), y: mix(FEET.y - 18, w.y, s), turn: w.turn * s };
      walk.reach(l, HIP.x, mix(rest * 0.75, 4 * stride * side, s), hipY, f);
    }

    body.position.set(-FEET.x, -FEET.y + hipY - HIP.y);
    upper.rotation = top.rotation = 0.03 * s + 0.006 * breathe;
    upper.y = top.y = 116 - breathe * 0.6;
    // the far arm swings against the far leg, its elbow bending as it comes forward
    farArm.shoulder.rotation = mix(-0.06, -0.02 - 0.5 * stride, s) - 0.012 * breathe;
    farArm.elbow.rotation = mix(-0.16, -0.36 - 0.26 * Math.cos(TAU * p - 0.5), s);
    carry.rotation = 0.045 * Math.cos(TAU * p - 0.3) * s + 0.01 * breathe;
    head.rotation = -0.02 * s + 0.012 * breathe;
    const t = TAU * p;
    hair.rotation = (0.07 + 0.1 * wave(t * 2 + 0.8)) * s - 0.16 * (1 - s) + 0.03 * breathe;
    skirt.rotation = 0.035 * wave(t * 2) * s;
    skirt.scale.x = 1 + 0.035 * wave(t * 2 + 1) * s;
    // hair and hem follow a beat behind the bounce
    const spring = Math.cos(2 * TAU * (p - 0.15)) * s;
    skirt.scale.y = 1 - 0.04 * spring;
    hair.y = 38 - 62 + 1.6 * spring;
  }
  update(0, 0, false);
  return { view, update };
}
