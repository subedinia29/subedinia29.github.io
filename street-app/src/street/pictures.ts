import { Texture } from "pixi.js";

const cache = new Map<string, Promise<Texture>>();

/** Loads a picture once, the first time it's needed. */
export function loadPicture(url: string): Promise<Texture> {
  let p = cache.get(url);
  if (!p) {
    p = new Promise<Texture>((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const t = Texture.from(img);
        t.source.autoGenerateMipmaps = true;
        resolve(t);
      };
      img.onerror = () => { cache.delete(url); reject(new Error("Couldn't load a picture")); };
      img.src = url;
    });
    cache.set(url, p);
  }
  return p;
}
