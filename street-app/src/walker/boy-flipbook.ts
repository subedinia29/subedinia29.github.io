import { Sprite } from "pixi.js";
import { loadPicture } from "../street/pictures";
import type { Walker } from "./Walker";

/* A flip book: 7 drawings from the walk sheet (its 8th repeats the 1st) and one standing still. */
const files = import.meta.glob<string>("../../art/boy/*.png", { query: "?url", import: "default", eager: true });
const load = (n: number | "stand") => loadPicture(files[`../../art/boy/${n}.png`]);

/** When each drawing starts, as a part of the whole loop. Drawings 1 to 4 are one step, 5 to 7 the other. */
const STARTS = [0, 0.125, 0.25, 0.375, 0.5, 0.667, 0.833];
const LOOP = 0.96; // seconds for two steps at full speed, so his feet keep up with the ground

export async function flipbookBoy(): Promise<Walker> {
  const [stand, ...steps] = await Promise.all([load("stand"), ...STARTS.map((_, i) => load(i + 1))]);
  const view = new Sprite(stand);
  view.anchor.set(147 / 270, 415 / 430);
  view.scale.set(0.735);
  let t = 0;
  return {
    view,
    update(seconds, speed, calm) {
      // from standing, the first drawing is a leg passing the other, not a full stride
      if (speed < 0.12 || calm) { t = 0.18; view.texture = stand; return; }
      t = (t + (seconds * Math.max(speed, 0.35)) / LOOP) % 1;
      view.texture = steps[STARTS.findLastIndex((s) => t >= s)];
    },
  };
}
