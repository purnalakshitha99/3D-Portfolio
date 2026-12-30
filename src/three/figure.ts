// Samples points on an abstract human bust. The shape is a small signed distance field,
// so there is no model file to load. Units: head is about 2 high, face looks along +z.
type V3 = [number, number, number];
const { abs, hypot, max, min, sin } = Math;

const ellipsoid = (p: V3, c: V3, r: V3) => {
  const x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2];
  const k0 = hypot(x / r[0], y / r[1], z / r[2]);
  const k1 = hypot(x / r[0] ** 2, y / r[1] ** 2, z / r[2] ** 2) || 1e-6;
  return (k0 * (k0 - 1)) / k1;
};
const capsule = (p: V3, a: V3, b: V3, r: number) => {
  const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const ap = [p[0] - a[0], p[1] - a[1], p[2] - a[2]];
  const t = max(0, min(1, (ap[0] * ab[0] + ap[1] * ab[1] + ap[2] * ab[2]) / (ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2)));
  return hypot(ap[0] - ab[0] * t, ap[1] - ab[1] * t, ap[2] - ab[2] * t) - r;
};
const join = (a: number, b: number, k: number) => {
  const h = max(k - abs(a - b), 0) / k;
  return min(a, b) - h * h * k * 0.25;
};
const carve = (a: number, b: number, k: number) => -join(-a, b, k);

function bust(q: V3) {
  const p: V3 = [abs(q[0]), q[1], q[2]]; // left and right mirror each other
  let d = ellipsoid(p, [0, 0.27, -0.14], [0.7, 0.72, 0.86]); // skull
  d = join(d, ellipsoid(p, [0, -0.32, 0.2], [0.5, 0.66, 0.54]), 0.3); // face
  d = join(d, ellipsoid(p, [0, -0.84, 0.46], [0.2, 0.13, 0.17]), 0.25); // chin
  d = join(d, capsule(p, [0, 0.14, 0.68], [0.3, 0.13, 0.6], 0.09), 0.14); // brow
  d = join(d, ellipsoid(p, [0.32, -0.2, 0.52], [0.16, 0.14, 0.14]), 0.18); // cheekbones
  d = carve(d, ellipsoid(p, [0.23, -0.03, 0.82], [0.15, 0.1, 0.13]), 0.12); // eye sockets
  d = join(d, capsule(p, [0, 0.03, 0.72], [0, -0.27, 0.86], 0.065), 0.1); // nose
  d = join(d, ellipsoid(p, [0.08, -0.3, 0.77], [0.07, 0.05, 0.07]), 0.06);
  d = join(d, ellipsoid(p, [0, -0.52, 0.71], [0.19, 0.06, 0.07]), 0.07); // lips
  d = join(d, ellipsoid(p, [0.7, -0.08, -0.06], [0.06, 0.2, 0.13]), 0.06); // ears
  const strands = 0.035 * sin(q[0] * 9 + q[2] * 4) * sin(q[2] * 7 + q[1] * 5);
  d = join(d, ellipsoid(p, [0, 0.42, -0.2], [0.75, 0.68, 0.86]) + strands, 0.04); // hair
  d = join(d, capsule(p, [0, -0.7, -0.22], [0, -1.8, -0.3], 0.41), 0.16); // neck
  d = join(d, capsule(p, [0, -1.75, -0.34], [1.35, -2.2, -0.34], 0.33), 0.5); // shoulders
  d = join(d, capsule(p, [1.38, -2.25, -0.34], [1.72, -3.7, -0.3], 0.32), 0.3); // arms
  d = join(d, ellipsoid(p, [0, -2.9, -0.24], [1.5, 1.05, 0.62]), 0.45); // chest
  return d;
}

/** Returns `count` surface points with normals as flat xyz arrays. */
export function sampleBust(count: number) {
  const points = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  const e = 0.004;
  for (let i = 0; i < count; i++) {
    const head = i % 100 < 58;
    const p: V3 = head
      ? [(Math.random() - 0.5) * 1.9, Math.random() * 2.3 - 1.15, (Math.random() - 0.5) * 2.2]
      : [(Math.random() - 0.5) * 4.4, -1.1 - Math.random() * 2.3, (Math.random() - 0.5) * 1.8 - 0.3];
    let n: V3 = [0, 1, 0];
    for (let step = 0; step < 7; step++) {
      const d = bust(p);
      const g: V3 = [
        bust([p[0] + e, p[1], p[2]]) - d,
        bust([p[0], p[1] + e, p[2]]) - d,
        bust([p[0], p[1], p[2] + e]) - d,
      ];
      const l = hypot(...g) || 1;
      n = [g[0] / l, g[1] / l, g[2] / l];
      for (let k = 0; k < 3; k++) p[k] -= n[k] * d * 0.95;
      if (abs(d) < 0.002) break;
    }
    points.set(p, i * 3);
    normals.set(n, i * 3);
  }
  return { points, normals };
}
