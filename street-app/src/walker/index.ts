import type { Walker, Who } from "./Walker";
import { boy } from "./boy";
import { flipbookBoy } from "./boy-flipbook";
import { girl } from "./girl";
import { jointedGirl } from "./girl-jointed";
import { stillGirl } from "./girl-still";

/** Which drawing of each person walks. Add ?girl=jointed or ?boy=flipbook to the address to compare. */
const GIRL: string = "laptop"; // or "jointed" (the first one, with the purse) or "still" (the uncut picture, gliding)
const BOY: string = "smooth"; // or "flipbook" (the walk sheet, frame by frame)

export function makeWalker(who: Who): Promise<Walker> {
  const asked = new URLSearchParams(location.search).get(who) ?? (who === "boy" ? BOY : GIRL);
  if (who === "boy") return asked === "flipbook" ? flipbookBoy() : boy();
  return asked === "still" ? stillGirl() : asked === "jointed" ? jointedGirl() : girl();
}
