import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Euler,
  LatheGeometry,
  Matrix4,
  Quaternion,
  SphereGeometry,
  SplineCurve,
  Vector2,
  Vector3,
} from 'three';
import { smoothstep } from './toon.js';
export const clamp = (e, t = 0, n = 1) => Math.min(n, Math.max(t, e));
export const lerp = (e, t, n) => e + (t - e) * n;
export const smooth = smoothstep;
export const damp = (e, t, n, i) => t + (e - t) * Math.exp(-n * i);
export function mergeGeometries(e, t = false) {
  const n = e[0].index !== null;
  const i = new Set(Object.keys(e[0].attributes));
  const o = new Set(Object.keys(e[0].morphAttributes));
  const s = {};
  const a = {};
  const r = e[0].morphTargetsRelative;
  const l = new BufferGeometry();
  let c = 0;
  for (let h = 0; h < e.length; ++h) {
    const u = e[h];
    let p = 0;
    if (n !== (u.index !== null)) {
      console.error(
        'THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ' +
          h +
          '. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.',
      );
      return null;
    }
    for (const f in u.attributes) {
      if (!i.has(f)) {
        console.error(
          'THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ' +
            h +
            '. All geometries must have compatible attributes; make sure "' +
            f +
            '" attribute exists among all geometries, or in none of them.',
        );
        return null;
      }
      if (s[f] === undefined) {
        s[f] = [];
      }
      s[f].push(u.attributes[f]);
      p++;
    }
    if (p !== i.size) {
      console.error(
        'THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ' +
          h +
          '. Make sure all geometries have the same number of attributes.',
      );
      return null;
    }
    if (r !== u.morphTargetsRelative) {
      console.error(
        'THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ' +
          h +
          '. .morphTargetsRelative must be consistent throughout all geometries.',
      );
      return null;
    }
    for (const f in u.morphAttributes) {
      if (!o.has(f)) {
        console.error(
          'THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ' +
            h +
            '.  .morphAttributes must be consistent throughout all geometries.',
        );
        return null;
      }
      if (a[f] === undefined) {
        a[f] = [];
      }
      a[f].push(u.morphAttributes[f]);
    }
    if (t) {
      let f;
      if (n) {
        f = u.index.count;
      } else if (u.attributes.position !== undefined) {
        f = u.attributes.position.count;
      } else {
        console.error(
          'THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index ' +
            h +
            '. The geometry must have either an index or a position attribute',
        );
        return null;
      }
      l.addGroup(c, f, h);
      c += f;
    }
  }
  if (n) {
    let h = 0;
    const u = [];
    for (let p = 0; p < e.length; ++p) {
      const f = e[p].index;
      for (let d = 0; d < f.count; ++d) {
        u.push(f.getX(d) + h);
      }
      h += e[p].attributes.position.count;
    }
    l.setIndex(u);
  }
  for (const h in s) {
    const u = mergeAttributes(s[h]);
    if (!u) {
      console.error(
        'THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the ' + h + ' attribute.',
      );
      return null;
    }
    l.setAttribute(h, u);
  }
  for (const h in a) {
    const u = a[h][0].length;
    if (u === 0) {
      break;
    }
    l.morphAttributes = l.morphAttributes || {};
    l.morphAttributes[h] = [];
    for (let p = 0; p < u; ++p) {
      const f = [];
      for (let m = 0; m < a[h].length; ++m) {
        f.push(a[h][m][p]);
      }
      const d = mergeAttributes(f);
      if (!d) {
        console.error(
          'THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the ' + h + ' morphAttribute.',
        );
        return null;
      }
      l.morphAttributes[h].push(d);
    }
  }
  return l;
}
function mergeAttributes(e) {
  let t;
  let n;
  let i;
  let o = -1;
  let s = 0;
  for (let c = 0; c < e.length; ++c) {
    const h = e[c];
    if (t === undefined) {
      t = h.array.constructor;
    }
    if (t !== h.array.constructor) {
      console.error(
        'THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.',
      );
      return null;
    }
    if (n === undefined) {
      n = h.itemSize;
    }
    if (n !== h.itemSize) {
      console.error(
        'THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.',
      );
      return null;
    }
    if (i === undefined) {
      i = h.normalized;
    }
    if (i !== h.normalized) {
      console.error(
        'THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.',
      );
      return null;
    }
    if (o === -1) {
      o = h.gpuType;
    }
    if (o !== h.gpuType) {
      console.error(
        'THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.',
      );
      return null;
    }
    s += h.count * n;
  }
  const a = new t(s);
  const r = new BufferAttribute(a, n, i);
  let l = 0;
  for (let c = 0; c < e.length; ++c) {
    const h = e[c];
    if (h.isInterleavedBufferAttribute) {
      const u = l / n;
      for (let p = 0, f = h.count; p < f; p++) {
        for (let d = 0; d < n; d++) {
          const m = h.getComponent(p, d);
          r.setComponent(p + u, d, m);
        }
      }
    } else {
      a.set(h.array, l);
    }
    l += h.count * n;
  }
  if (o !== undefined) {
    r.gpuType = o;
  }
  return r;
}
export function mergeVertices(e, t = 1e-4) {
  t = Math.max(t, Number.EPSILON);
  const n = {};
  const i = e.getIndex();
  const o = e.getAttribute('position');
  const s = i ? i.count : o.count;
  let a = 0;
  const r = Object.keys(e.attributes);
  const l = {};
  const c = {};
  const h = [];
  const u = ['getX', 'getY', 'getZ', 'getW'];
  const p = ['setX', 'setY', 'setZ', 'setW'];
  for (let x = 0, b = r.length; x < b; x++) {
    const w = r[x];
    const T = e.attributes[w];
    l[w] = new T.constructor(new T.array.constructor(T.count * T.itemSize), T.itemSize, T.normalized);
    const S = e.morphAttributes[w];
    if (S) {
      if (!c[w]) {
        c[w] = [];
      }
      S.forEach((E, R) => {
        const v = new E.array.constructor(E.count * E.itemSize);
        c[w][R] = new E.constructor(v, E.itemSize, E.normalized);
      });
    }
  }
  const f = t * 0.5;
  const d = Math.log10(1 / t);
  const m = Math.pow(10, d);
  const g = f * m;
  for (let x = 0; x < s; x++) {
    const b = i ? i.getX(x) : x;
    let w = '';
    for (let T = 0, S = r.length; T < S; T++) {
      const E = r[T];
      const R = e.getAttribute(E);
      const v = R.itemSize;
      for (let _ = 0; _ < v; _++) {
        w += `${~~(R[u[_]](b) * m + g)},`;
      }
    }
    if (w in n) {
      h.push(n[w]);
    } else {
      for (let T = 0, S = r.length; T < S; T++) {
        const E = r[T];
        const R = e.getAttribute(E);
        const v = e.morphAttributes[E];
        const _ = R.itemSize;
        const L = l[E];
        const k = c[E];
        for (let U = 0; U < _; U++) {
          const I = u[U];
          const B = p[U];
          L[B](a, R[I](b));
          if (v) {
            for (let O = 0, q = v.length; O < q; O++) {
              k[O][B](a, v[O][I](b));
            }
          }
        }
      }
      n[w] = a;
      h.push(a);
      a++;
    }
  }
  const y = e.clone();
  for (const x in e.attributes) {
    const b = l[x];
    y.setAttribute(x, new b.constructor(b.array.slice(0, a * b.itemSize), b.itemSize, b.normalized));
    if (x in c) {
      for (let w = 0; w < c[x].length; w++) {
        const T = c[x][w];
        y.morphAttributes[x][w] = new T.constructor(T.array.slice(0, a * T.itemSize), T.itemSize, T.normalized);
      }
    }
  }
  y.setIndex(h);
  return y;
}
export function capsule(e, t, n, i = 14) {
  const o = [];
  for (let s = 0; s <= 5; s++) {
    const a = -Math.PI / 2 + ((s / 5) * Math.PI) / 2;
    o.push(new Vector2(Math.max(1e-4, Math.cos(a) * e), Math.sin(a) * e));
  }
  for (let s = 0; s <= 5; s++) {
    const a = ((s / 5) * Math.PI) / 2;
    o.push(new Vector2(Math.max(1e-4, Math.cos(a) * t), n + Math.sin(a) * t));
  }
  return new LatheGeometry(o, i);
}
export function latheProfile(e, { seg: t = 28, sx: n = 1, sz: i = 1, smoothN: o = 24 } = {}) {
  const s = new SplineCurve(e.map(([r, l]) => new Vector2(Math.max(5e-4, r), l)));
  const a = new LatheGeometry(
    s.getPoints(o).map((r) => new Vector2(Math.max(5e-4, r.x), r.y)),
    t,
  );
  a.scale(n, 1, i);
  a.computeVertexNormals();
  return a;
}
export function roundedBox(e, t, n, i = 0.04, o = 3) {
  const s = new BoxGeometry(e, t, n, o * 2, o * 2, o * 2);
  const a = s.attributes.position;
  const r = new Vector3();
  const l = new Vector3();
  for (let c = 0; c < a.count; c++) {
    r.fromBufferAttribute(a, c);
    l.set(
      Math.max(-e / 2 + i, Math.min(e / 2 - i, r.x)),
      Math.max(-t / 2 + i, Math.min(t / 2 - i, r.y)),
      Math.max(-n / 2 + i, Math.min(n / 2 - i, r.z)),
    );
    r.sub(l);
    if (r.lengthSq() > 1e-9) {
      r.normalize().multiplyScalar(i);
    }
    r.add(l);
    a.setXYZ(c, r.x, r.y, r.z);
  }
  s.computeVertexNormals();
  return s;
}
export const placeGeometry = (e, t = 0, n = 0, i = 0, o = 0, s = 0, a = 0, r = 1) => {
  const l = new Matrix4().compose(
    new Vector3(t, n, i),
    new Quaternion().setFromEuler(new Euler(o, s, a)),
    typeof r === 'number' ? new Vector3(r, r, r) : new Vector3(...r),
  );
  e.applyMatrix4(l);
  return e;
};
export function headSurface(e, t, n = new Vector3()) {
  const i = Math.atan2(e.x, e.z);
  const o = Math.asin(Math.max(-1, Math.min(1, e.y)));
  const s = smooth(0.05, 1, -e.y);
  let a = 1 + t.cheek * Math.exp(-((Math.abs(i) - 0.6) ** 2) / 0.16 - (o + 0.34) ** 2 / 0.1);
  a += (t.chin ?? 0) * Math.exp(-(i * i) / 0.1 - (o + 0.86) ** 2 / 0.05);
  const r = 1 - t.jaw * s;
  return n.set(e.x * t.w * r * a, e.y * t.h * a, e.z * t.d * (1 - t.jaw * 0.35 * s) * a);
}
function unitSphere(e, t) {
  return new SphereGeometry(1, e, t);
}
export function headGeometry(e, t) {
  const n = unitSphere(64, 48);
  const i = n.attributes.position;
  const o = i.count;
  const s = new Float32Array(o * 3);
  const a = new Vector3();
  const r = new Vector3();
  for (let c = 0; c < o; c++) {
    a.fromBufferAttribute(i, c).normalize();
    s.set([a.x, a.y, a.z], c * 3);
    headSurface(a, t, r);
    i.setXYZ(c, r.x * e, r.y * e, r.z * e);
  }
  n.setAttribute('aDir', new BufferAttribute(s, 3));
  n.deleteAttribute('uv');
  n.deleteAttribute('normal');
  const l = mergeVertices(n, 1e-5);
  l.computeVertexNormals();
  return l;
}
export function hairShell(e, t, n, i = 112, o = 72) {
  const s = unitSphere(i, o);
  const a = s.attributes.position;
  const r = new Vector3();
  const l = new Vector3();
  for (let h = 0; h < a.count; h++) {
    r.fromBufferAttribute(a, h).normalize();
    headSurface(r, t, l);
    const u = Math.atan2(r.x, r.z);
    const p = Math.asin(Math.max(-1, Math.min(1, r.y)));
    const f = n(u, p, r);
    l.multiplyScalar(e * (Array.isArray(f) ? f[0] : f));
    if (Array.isArray(f)) {
      l.y += f[1] * e;
    }
    a.setXYZ(h, l.x, l.y, l.z);
  }
  s.deleteAttribute('uv');
  s.deleteAttribute('normal');
  const c = mergeVertices(s, 1e-5);
  c.computeVertexNormals();
  return c;
}
export function seededRandom(e) {
  let t = e >>> 0;
  return () => {
    t = (t + 1831565813) | 0;
    let n = Math.imul(t ^ (t >>> 15), 1 | t);
    n = (n + Math.imul(n ^ (n >>> 7), 61 | n)) ^ n;
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
  };
}
