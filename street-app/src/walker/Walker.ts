import type { Container } from "pixi.js";

/** Who can walk the street. Pressing the person switches to the other one. */
export type Who = "girl" | "boy";

/*
 * What the street needs from a person, and nothing more.
 * To swap one for something else (a sprite sheet, new drawings):
 *   1. make a file like boy.ts that returns a Walker
 *   2. pick it in index.ts
 */
export interface Walker {
  /** The feet are at (0, 0), the person is about 280 tall and looks right. */
  view: Container;
  /** Called every frame. `speed` is 0 (standing) to 1 (full walk). */
  update(seconds: number, speed: number, calm: boolean): void;
}
