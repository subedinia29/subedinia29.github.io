import { Container, Graphics } from "pixi.js";

/** One shower of petals for a finished street. */
export function petals(width: number, height: number) {
  const view = new Container();
  const all = Array.from({ length: Math.round(Math.min(70, 24 + width / 28)) }, (_, i) => {
    const g = new Graphics().moveTo(0, -9).bezierCurveTo(8, -6, 7, 5, 0, 9).bezierCurveTo(-7, 5, -8, -6, 0, -9).fill([0xf4a3bd, 0xf8c3d2, 0xee8dac][i % 3]);
    g.scale.set(0.7 + Math.random() * 0.8);
    g.alpha = 0.9;
    view.addChild(g);
    return { g, x: Math.random() * width, y: -20 - Math.random() * height * 1.3, fall: 55 + Math.random() * 45, sway: Math.random() * 6, turn: Math.random() * 2 - 1 };
  });
  let time = 0;
  return {
    view,
    /** Returns false once they have all landed. */
    update(dt: number, floor: number) {
      time += dt;
      let left = false;
      for (const p of all) {
        p.y += p.fall * dt;
        p.g.position.set(p.x + Math.sin(time * 0.9 + p.sway) * 34, p.y);
        p.g.rotation += p.turn * dt;
        p.g.alpha = Math.max(0, Math.min(0.9, (floor - p.y) / 60));
        if (p.y < floor) left = true;
      }
      return left;
    },
  };
}
