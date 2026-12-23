import { Container, Graphics, Sprite } from "pixi.js";
import { loadPicture } from "../street/pictures";
import { ease, gait, mix, TAU } from "./steps";
import type { Walker } from "./Walker";

/*
 * A paper doll: his body, scarf and boots are cut from frame 7 of the walk sheet, the trousers
 * and far arm are drawn. Positions are pixels in the cut-out picture (270 x 430).
 * How his legs move is in steps.ts.
 */
const files = import.meta.glob<string>("../../art/boy/{body,scarf,boot}.png", { query: "?url", import: "default", eager: true });
const INK = 0x59354c, FAR = 0xcfc0c9; // FAR darkens the limbs on his other side
const FEET = { x: 147, y: 415 }, SCALE = 0.735;
const HIP = { x: 150, y: 214 }, ANKLE = { x: 123, y: 376 }, SOLE = FEET.y - ANKLE.y;
const THIGH = 78, SHIN = 84;
const BOUNCE = 9; // how far he rises and dips with each step, in picture pixels

const walk = gait({
  thigh: THIGH, shin: SHIN, heel: { x: -10, y: SOLE }, ball: { x: 37, y: SOLE }, ground: FEET.y, scale: SCALE,
  step: 158, down: 0.56, land: -0.28, push: 0.62, lift: 16,
});

export async function boy(): Promise<Walker> {
  const load = (n: string) => loadPicture(files[`../../art/boy/${n}.png`]);
  const [bodyT, scarfT, bootT] = await Promise.all(["body", "scarf", "boot"].map(load));

  /** A picture that turns around the point (x, y). */
  const piece = (t: typeof bodyT, x: number, y: number) => {
    const s = new Sprite(t);
    s.pivot.set(x, y);
    s.position.set(x, y);
    return s;
  };

  function leg(shade: number) {
    const hip = new Container(), knee = new Container(), foot = new Container();
    const thigh = new Graphics()
      .moveTo(-24, 0).bezierCurveTo(-24, 28, -17, 52, -14.5, THIGH).arc(0, THIGH, 14.5, Math.PI, 0, true).bezierCurveTo(18, 52, 25, 28, 25, 0).closePath().fill(INK);
    const shin = new Graphics()
      .moveTo(-14.5, 0).bezierCurveTo(-16, 24, -15, 52, -12, SHIN - 4).lineTo(12.5, SHIN - 4).bezierCurveTo(13, 52, 14.5, 24, 14.5, 0).arc(0, 0, 14.5, 0, Math.PI, true).closePath().fill(INK)
      .roundRect(-13, SHIN - 12, 26.5, 11, 5).fill(INK); // the turned-up cuff
    const boot = new Sprite(bootT);
    boot.position.set(-ANKLE.x, -ANKLE.y);
    foot.addChild(boot);
    foot.y = SHIN;
    knee.addChild(foot, shin);
    knee.y = THIGH;
    hip.addChild(thigh, knee);
    hip.tint = shade;
    return { hip, knee, foot };
  }

  // the far arm swings free; the near one holds his books
  const UPPER = 54, FORE = 47;
  const shoulder = new Container(), elbow = new Container();
  const sleeve = new Graphics()
    .moveTo(-10, 0).bezierCurveTo(-10, 20, -9, 38, -7.5, UPPER).arc(0, UPPER, 7.5, Math.PI, 0, true).bezierCurveTo(9, 38, 10, 20, 10, 0).arc(0, 0, 10, 0, Math.PI, true).closePath().fill(INK);
  const cuffAndHand = new Graphics()
    .moveTo(-7.5, 0).bezierCurveTo(-8, 16, -7, 32, -6, FORE).lineTo(6, FORE).bezierCurveTo(7, 32, 8, 16, 7.5, 0).arc(0, 0, 7.5, 0, Math.PI, true).closePath().fill(INK)
    .moveTo(-4.5, FORE - 1).bezierCurveTo(-6.5, FORE + 7, -5, FORE + 15, -1, FORE + 19).bezierCurveTo(2, FORE + 20, 4, FORE + 17, 4.5, FORE + 13).lineTo(7.5, FORE + 12).bezierCurveTo(8.5, FORE + 8, 6, FORE + 4, 4.5, FORE - 1).closePath().fill(INK);
  elbow.addChild(cuffAndHand);
  elbow.y = UPPER;
  shoulder.addChild(sleeve, elbow);
  shoulder.position.set(153, 102);
  shoulder.tint = FAR;

  const view = new Container(), art = new Container(), legs = new Container(), upper = new Container();
  const farLeg = leg(FAR), nearLeg = leg(0xffffff);
  legs.addChild(farLeg.hip, nearLeg.hip);
  const scarf = piece(scarfT, 128, 88), body = piece(bodyT, 150, 225);
  upper.position.set(150, 225);
  upper.pivot.set(150, 225);
  const seat = new Graphics().moveTo(126, 205).lineTo(126, 222).bezierCurveTo(126, 246, 134, 256, 150, 256).bezierCurveTo(168, 256, 175.5, 246, 175.5, 222).lineTo(175.5, 205).closePath().fill(INK);
  upper.addChild(scarf, seat, body);
  const back = new Container(); // behind his legs, but leaning with his body
  back.position.set(150, 225);
  back.pivot.set(150, 225);
  back.addChild(shoulder);
  art.addChild(back, legs, upper);
  art.scale.set(SCALE);
  art.position.set(-FEET.x * SCALE, -FEET.y * SCALE);
  view.addChild(art);

  const START = 0.27; // standing on the near leg, the far one about to pass
  const TOP = HIP.y; // hips at their highest
  let p = START, idle = 0;

  function update(seconds: number, speed: number, calm: boolean) {
    const moving = calm ? 0 : speed, s = ease(moving * 1.25);
    p = moving < 0.02 ? START : (p + (seconds * moving) / walk.loop) % 1;
    idle += seconds;
    const breathe = calm ? 0 : Math.sin(idle * 1.7) * (1 - s);

    // lowest just after a foot lands, highest as the legs pass
    const dip = mix(0, (BOUNCE / 2) * (1 + Math.cos(2 * TAU * (p - 0.05))), s);
    const stride = Math.cos(TAU * p); // 1 when the near foot is in front
    for (const [l, at, rest, side] of [[nearLeg, p, -9, 1], [farLeg, (p + 0.5) % 1, 9, -1]] as const) {
      const w = walk.foot(at);
      const f = { x: mix(rest - 5, w.x, s), y: mix(ANKLE.y, w.y, s), turn: w.turn * s };
      walk.reach(l, HIP.x, mix(rest * 0.3, 4 * stride * side, s), TOP + dip, f);
    }

    upper.y = back.y = 225 + dip - breathe * 0.7;
    upper.rotation = back.rotation = 0.025 * s + 0.004 * breathe;
    shoulder.rotation = mix(0.02, -0.04 - 0.46 * stride, s);
    elbow.rotation = mix(-0.14, -0.34 - 0.24 * Math.cos(TAU * p - 0.5), s);
    // the scarf lifts as he goes and settles when he stops; it follows a beat behind the bounce
    scarf.rotation = mix(-0.3, 0.05 * Math.sin(2 * TAU * p + 0.6), s) + 0.02 * breathe;
    scarf.scale.y = 1 + 0.05 * Math.sin(2 * TAU * p + 2) * s;
  }
  update(0, 0, false);
  return { view, update };
}
