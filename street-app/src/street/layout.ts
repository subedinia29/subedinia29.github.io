/*
 * Where things stand on the street. Units are pixels of the reference picture,
 * so the first screen lines up with it. Add a project and the street gets longer.
 */
export const GROUND = 714; // foot of the shops
export const FEET = 736; // where she walks
export const START = 175;

/** The first three shops stand exactly where the picture has them; later ones follow. */
const FIRST = [341, 661, 1003];
const NEXT = 1730, STEP = 440;

export interface Decor { kind: "lamp-flowers" | "lamp" | "pot"; x: number; flip?: boolean }

export const shopLeft = (i: number) => FIRST[i] ?? NEXT + (i - FIRST.length) * STEP;

export function plan(shops: number) {
  const decor: Decor[] = [
    { kind: "lamp-flowers", x: 238 },
    { kind: "pot", x: 972 },
    { kind: "lamp-flowers", x: 1266, flip: true },
  ];
  for (let i = FIRST.length; i < shops; i++) {
    const x = shopLeft(i);
    decor.push({ kind: "pot", x: x - 36 });
    decor.push(i % 2 ? { kind: "lamp", x: x + 352 } : { kind: "lamp-flowers", x: x + 268, flip: true });
  }
  const last = shopLeft(Math.max(shops, 1) - 1) + 330;
  return { decor, width: Math.max(1670, last + 420) };
}
