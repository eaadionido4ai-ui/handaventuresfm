import { Color, DataTexture, FrontSide, LinearFilter, MeshToonMaterial, RedFormat, Vector3 } from 'three';
export const shared = {
  time: { value: 0 },
  rim: { value: new Color('#ffd7a3') },
  rimAmt: { value: 0.35 },
  wind: { value: 1 },
  night: { value: 0 },
  power: { value: 1 },
  cam: { value: new Vector3(0, 1, 9) },
};
export const smoothstep = (e, t, n) => {
  n = Math.min(1, Math.max(0, (n - e) / (t - e)));
  return n * n * (3 - 2 * n);
};
const toonRamp = (() => {
  const t = new Uint8Array(128);
  for (let i = 0; i < 128; i++) {
    const o = i / 127;
    let s = 0.2 + 0.12 * smoothstep(0, 0.42, o);
    s += (0.92 - s) * smoothstep(0.4, 0.62, o);
    s += (1 - s) * smoothstep(0.62, 1, o);
    t[i] = Math.round(s * 255);
  }
  const n = new DataTexture(t, 128, 1, RedFormat);
  n.minFilter = n.magFilter = LinearFilter;
  n.needsUpdate = true;
  return n;
})();
export function toonMaterial(e = {}) {
  const t = new MeshToonMaterial({
    color: e.color ?? '#ffffff',
    map: e.map ?? null,
    vertexColors: !!e.vc,
    gradientMap: toonRamp,
    side: e.side ?? FrontSide,
    transparent: !!e.transparent,
    opacity: e.opacity ?? 1,
    emissive: e.emissive ?? '#000000',
    emissiveIntensity: e.ei ?? 1,
  });
  const n = e.rim ?? 1;
  const i = e.wind ?? 0;
  const o = e.hook;
  t.onBeforeCompile = (s) => {
    s.uniforms.uTime = shared.time;
    s.uniforms.uRim = shared.rim;
    s.uniforms.uRimAmt = shared.rimAmt;
    s.uniforms.uWind = shared.wind;
    if (o?.uniforms) {
      Object.assign(s.uniforms, o.uniforms);
    }
    let a = `uniform float uTime; uniform float uWind;
`;
    let r = '';
    let l = `uniform vec3 uRim; uniform float uRimAmt; uniform float uTime;
`;
    if (o?.vpars) {
      a += o.vpars;
    }
    if (o?.vmain) {
      r += o.vmain;
    }
    if (o?.fpars) {
      l += o.fpars;
    }
    if (i) {
      a += `attribute float aSway;
`;
      r += `{ float w = aSway * uWind * ${i.toFixed(3)};
        vec3 wp = position;
        transformed.x += w*(sin(uTime*1.3 + wp.x*0.9 + wp.z*0.7)*0.6 + sin(uTime*2.7 + wp.y*1.7 + wp.x*2.1)*0.25);
        transformed.y += w*sin(uTime*1.9 + wp.x*1.4 + wp.z)*0.18;
        transformed.z += w*(cos(uTime*1.1 + wp.x*0.8)*0.35); }
`;
    }
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
` + a,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
` + r,
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
` + l,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
` + (o?.fcolor ?? ''),
      )
      .replace(
        '#include <opaque_fragment>',
        (n
          ? `{
          vec3 vd = normalize(vViewPosition);
          float f = pow(1.0 - clamp(dot(vd, normal), 0.0, 1.0), 2.4);
          float up = 0.35 + 0.65 * smoothstep(-0.35, 0.7, normal.y + normal.x*0.35);
          outgoingLight += uRim * f * up * uRimAmt * ${n.toFixed(2)} * (0.35 + 0.65*diffuseColor.rgb);
        }
`
          : '') +
          (o?.fend ?? '') +
          '#include <opaque_fragment>',
      );
  };
  t.customProgramCacheKey = () => `t${n}|${i}|${o?.key ?? ''}`;
  return t;
}
