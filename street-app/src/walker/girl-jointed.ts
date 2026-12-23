import { Container, Graphics, Sprite, type Texture } from "pixi.js";
import { loadPicture } from "../street/pictures";
import boxes from "../../art/girl/parts.json";
import type { Walker } from "./Walker";

/*
 * A paper doll: cut-out pieces hung on joints, with drawn legs.
 * Positions are pixels in the cut-out picture (220 x 310); her feet are at (110, 297).
 */
const files = import.meta.glob<string>("../../art/girl/*.png", { query: "?url", import: "default", eager: true });
const SKIN = 0x84465a, SHOE = 0xb52f56;
const FEET = { x: 110, y: 297 };
type Part = keyof typeof boxes;

/** A cut-out piece that turns around the point (x, y). */
function piece(texture: Texture, name: Part, x: number, y: number) {
  const joint = new Container();
  const s = new Sprite(texture);
  s.position.set(boxes[name].x - x, boxes[name].y - y);
  joint.addChild(s);
  joint.position.set(x, y);
  return joint;
}

const THIGH = 78, SHIN = 73;

function leg(shade: number) {
  const hip = new Container(), knee = new Container(), foot = new Container();
  const thigh = new Graphics()
    .moveTo(-12, 0).bezierCurveTo(-12, 30, -9, 55, -7, THIGH).arc(0, THIGH, 7, Math.PI, 0, true).bezierCurveTo(9, 50, 12, 30, 12, 0).closePath().fill(SKIN);
  const shin = new Graphics()
    .moveTo(-7, 0).bezierCurveTo(-11, 16, -9, 34, -4, SHIN).lineTo(4, SHIN).bezierCurveTo(5, 45, 7, 22, 7, 0).arc(0, 0, 7, 0, Math.PI, true).closePath().fill(SKIN);
  // foot in a heel, toe to the right
  const shoe = new Graphics()
    .moveTo(-4, -6).lineTo(4, -6).bezierCurveTo(8, 4, 15, 11, 25, 14).lineTo(6, 15).closePath().fill(SKIN)
    .moveTo(-5, -3).bezierCurveTo(-1, 4, 5, 11, 13, 12).bezierCurveTo(20, 13, 26, 11, 30, 13).bezierCurveTo(32, 16, 29, 18, 24, 18).lineTo(12, 18)
    .bezierCurveTo(5, 17, 1, 11, -2, 9).lineTo(-3, 18).lineTo(-6, 18).lineTo(-8, 5).closePath().fill(SHOE);
  foot.addChild(shoe);
  foot.y = SHIN;
  knee.addChild(shin, foot);
  knee.y = THIGH;
  hip.addChild(thigh, knee);
  hip.tint = shade;
  return { hip, knee, foot };
}

const wave = (t: number) => Math.sin(t);

export async function jointedGirl(): Promise<Walker> {
  const load = (n: Part) => loadPicture(files[`../../art/girl/${n}.png`]);
  const [hairT, headT, torsoT, armT, farArmT, skirtT] = await Promise.all((["hair", "head", "torso", "arm", "farArm", "skirt"] as Part[]).map(load));

  const view = new Container(), body = new Container(), upper = new Container();
  const far = leg(0xe2d2da), near = leg(0xffffff);
  const HIP = { x: 116, y: 134 };
  far.hip.position.set(HIP.x + 4, HIP.y);
  near.hip.position.set(HIP.x - 3, HIP.y);

  const hair = piece(hairT, "hair", 86, 38);
  const head = piece(headT, "head", 108, 62);
  const torso = piece(torsoT, "torso", 117, 116);
  const arm = piece(armT, "arm", 108, 80);
  const skirt = piece(skirtT, "skirt", 117, 116);
  // the far arm's hidden top half runs behind her body
  const farArm = piece(farArmT, "farArm", 114, 82);
  farArm.addChildAt(new Graphics().moveTo(-4, 0).lineTo(9, 36).lineTo(18, 34).lineTo(6, -3).closePath().fill(SKIN), 0);

  head.addChildAt(hair, 0);
  hair.position.set(86 - 108, 38 - 62);
  upper.position.set(117, 116);
  upper.pivot.set(117, 116);
  upper.addChild(farArm, torso, head);
  const top = new Container(); // the near arm swings in front of the skirt
  top.position.set(117, 116);
  top.pivot.set(117, 116);
  top.addChild(arm);
  body.addChild(far.hip, near.hip, upper, skirt, top);
  body.position.set(-FEET.x, -FEET.y);
  view.addChild(body);

  let t = 0, idle = 0;

  /** Bends one leg; `p` is where it is in its step. Returns how far down its foot reaches. */
  function poseLeg(l: ReturnType<typeof leg>, p: number, s: number) {
    const swing = wave(p); // + = forward
    const lift = Math.max(0, Math.cos(p)); // passing forward through the air
    const hip = -0.46 * swing - 0.12 * lift - 0.02;
    const knee = 0.1 + 0.85 * lift ** 1.5 + 0.12 * Math.max(0, -swing);
    l.hip.rotation = hip * s;
    l.knee.rotation = knee * s;
    // sole flat on the ground, heel up behind, toe up in front
    l.foot.rotation = -(l.hip.rotation + l.knee.rotation) + s * (0.55 * Math.max(0, -swing) * (1 - lift) + 0.35 * lift - 0.12 * Math.max(0, swing));
    const a = l.hip.rotation, b = a + l.knee.rotation;
    return Math.cos(a) * THIGH + Math.cos(b) * SHIN;
  }

  function update(seconds: number, speed: number, calm: boolean) {
    const s = calm ? 0 : speed;
    t += seconds * 5.9 * (0.35 + 0.65 * speed);
    idle += seconds;
    if (speed < 0.02) t = 0;
    const reach = Math.max(poseLeg(near, t, s), poseLeg(far, t + Math.PI, s));
    // keep the lower foot on the ground
    body.y = -FEET.y + (THIGH + SHIN - reach) + (FEET.y - (HIP.y + THIGH + SHIN + 18));
    const breathe = calm ? 0 : wave(idle * 1.8) * (1 - s);
    const lean = 0.03 * s + 0.006 * breathe;
    upper.rotation = top.rotation = lean;
    upper.y = top.y = 116 - breathe * 0.6;
    arm.rotation = 0.24 * wave(t) * s - 0.18 * (1 - s) + 0.012 * breathe;
    farArm.rotation = -0.34 * wave(t) * s + 0.32 * (1 - s) - 0.012 * breathe;
    head.rotation = -0.02 * s + 0.012 * breathe;
    hair.rotation = (0.07 + 0.07 * wave(t * 2 + 0.8)) * s - 0.16 * (1 - s) + 0.03 * breathe;
    skirt.rotation = 0.035 * wave(t * 2) * s;
    skirt.scale.x = 1 + 0.03 * wave(t * 2 + 1) * s;
  }
  update(0, 0, false);
  return { view, update };
}
