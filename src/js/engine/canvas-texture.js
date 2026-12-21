import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';
export const sin = Math.sin;
export const cos = Math.cos;
export const PI = Math.PI;
export function canvasTexture(e, t, n, i = {}) {
  const o = document.createElement('canvas');
  o.width = e;
  o.height = t;
  n(o.getContext('2d'), e, t);
  const s = new CanvasTexture(o);
  s.colorSpace = SRGBColorSpace;
  s.anisotropy = 4;
  if (i.repeat) {
    s.wrapS = s.wrapT = RepeatWrapping;
    s.repeat.set(...i.repeat);
  }
  return s;
}
