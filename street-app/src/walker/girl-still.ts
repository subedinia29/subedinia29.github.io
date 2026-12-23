import { Sprite } from "pixi.js";
import { loadPicture } from "../street/pictures";
import whole from "../../art/girl/whole.png?url";
import type { Walker } from "./Walker";

/** The picture as it was drawn, with a small bob while she moves. */
export async function stillGirl(): Promise<Walker> {
  const view = new Sprite(await loadPicture(whole));
  view.anchor.set(0.5, 297 / 310);
  let t = 0;
  return {
    view,
    update(seconds, speed, calm) {
      t += seconds * 9;
      view.pivot.y = calm ? 0 : Math.abs(Math.sin(t)) * 4 * speed;
      view.rotation = calm ? 0 : Math.sin(t) * 0.015 * speed;
    },
  };
}
