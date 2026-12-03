import { TAU, rand, rnd, clamp, smooth, mix3, norm, cross, frame, resetSeed } from './math.js';

export const COLORS = {
  rose: { petal: [0.92, 0.20, 0.34], center: [0.40, 0.15, 0.25], stamen: [0.65, 0.72, 0.45] },
  tulip: { petal: [0.35, 0.65, 0.92], center: [0.20, 0.45, 0.80], stamen: [0.85, 0.92, 0.55] },
  daisy: { petal: [1.0, 0.92, 0.75], center: [1.0, 0.80, 0.35], stamen: [0.95, 0.90, 0.60] },
  orchid: { petal: [0.75, 0.35, 0.75], center: [0.55, 0.25, 0.65], stamen: [0.90, 0.70, 0.85] },
  sunflower: { petal: [1.0, 0.65, 0.15], center: [1.0, 0.85, 0.20], stamen: [0.95, 0.95, 0.10] },
};

const LIGHT = norm([-0.4, 0.6, 0.8]);

const PETAL_OPTS = {
  rose: (L) => ({ L: L * rnd(0.95, 1.04), W: L * rnd(0.14, 0.17), az: rnd(0, TAU), phi0: rnd(0.1, 0.3), a1: rnd(0.4, 0.8), a2: rnd(0.3, 1.0), tw: rnd(-0.8, 0.8), bend: rnd(-0.25, 0.25), k: rnd(0.25, 0.45), ruf: rnd(0.2, 0.4), fr: rnd(18, 30), ph: rnd(0, TAU) }),
  tulip: (L) => ({ L: L * rnd(0.92, 1.06), W: L * rnd(0.16, 0.20), az: rnd(0, TAU), phi0: rnd(0.05, 0.2), a1: rnd(0.5, 1.0), a2: rnd(1.0, 2.0), tw: rnd(-1.0, 1.0), bend: rnd(-0.2, 0.2), k: rnd(0.2, 0.4), ruf: rnd(0.18, 0.35), fr: rnd(15, 28), ph: rnd(0, TAU) }),
  daisy: (L) => ({ L: L * rnd(0.9, 1.08), W: L * rnd(0.12, 0.16), az: rnd(0, TAU), phi0: rnd(0.15, 0.35), a1: rnd(0.3, 0.7), a2: rnd(0.5, 1.3), tw: rnd(-0.6, 0.6), bend: rnd(-0.15, 0.15), k: rnd(0.18, 0.38), ruf: rnd(0.14, 0.3), fr: rnd(20, 35), ph: rnd(0, TAU) }),
  orchid: (L) => ({ L: L * rnd(0.94, 1.02), W: L * rnd(0.13, 0.18), az: rnd(0, TAU), phi0: rnd(0.08, 0.25), a1: rnd(0.4, 0.9), a2: rnd(0.6, 1.4), tw: rnd(-0.9, 0.9), bend: rnd(-0.22, 0.22), k: rnd(0.28, 0.5), ruf: rnd(0.22, 0.45), fr: rnd(16, 32), ph: rnd(0, TAU) }),
  sunflower: (L) => ({ L: L * rnd(0.96, 1.05), W: L * rnd(0.15, 0.22), az: rnd(0, TAU), phi0: rnd(0.05, 0.22), a1: rnd(0.6, 1.1), a2: rnd(1.2, 2.5), tw: rnd(-1.2, 1.2), bend: rnd(-0.3, 0.3), k: rnd(0.3, 0.55), ruf: rnd(0.25, 0.5), fr: rnd(22, 38), ph: rnd(0, TAU) }),
};

function put(arr, p, c, v, seed, flag) {
  arr.push(p[0], p[1], p[2], c[0], c[1], c[2], v[0], v[1], v[2], seed, flag);
}

function petalSurface(o) {
  const N = 120;
  const R = new Float32Array(N + 1);
  const Zt = new Float32Array(N + 1);
  const PH = new Float32Array(N + 1);
  let r = 0.04 * o.L;
  let z = 0;

  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const ph = o.phi0 + o.a1 * u + o.a2 * u * u * u;
    R[i] = r;
    Zt[i] = z;
    PH[i] = ph;
    r += (Math.sin(ph) * o.L) / N;
    z += (Math.cos(ph) * o.L) / N;
  }

  const ca = Math.cos(o.az);
  const sa = Math.sin(o.az);
  const width = (u) => o.W * Math.pow(Math.sin(Math.PI * Math.pow(clamp(u, 0, 1), 0.75)), 0.75);

  function pos(u, v) {
    const uc = clamp(u, 0, 1);
    const f = uc * N;
    const i = Math.min(N - 1, f | 0);
    const t = f - i;
    const rr = R[i] + (R[i + 1] - R[i]) * t;
    const zz = Zt[i] + (Zt[i + 1] - Zt[i]) * t;
    const ph = PH[i] + (PH[i + 1] - PH[i]) * t;
    const w = width(uc);
    const nr = -Math.cos(ph);
    const nz = Math.sin(ph);
    const tw = o.tw * uc;
    const ct = Math.cos(tw);
    const st = Math.sin(tw);
    const off =
      w *
      (-o.k * v * v +
        o.ruf * Math.sin(uc * o.fr + o.ph + v * 1.5) * v * v * smooth(0.1, 0.7, uc) +
        o.ruf * 0.5 * Math.sin(uc * o.fr * 2.5 + o.ph * 2 - v * 2.2) * Math.abs(v) * v * v * uc -
        0.12 * Math.exp(-(v * v) / 0.025));
    const sv = v * w;
    const sideAmt = sv * ct - off * st;
    const nAmt = sv * st + off * ct;
    const rad = rr + nr * nAmt;
    const zloc = zz + nz * nAmt;
    const tang = sideAmt + o.bend * uc * uc * o.L;
    return [ca * rad - sa * tang, sa * rad + ca * tang, zloc];
  }

  function inner(u) {
    const i = Math.round(clamp(u, 0, 1) * N);
    const ph = PH[i];
    return [-Math.cos(ph) * ca, -Math.cos(ph) * sa, Math.sin(ph)];
  }

  return { pos, width, inner };
}

/** Generate point-cloud and hair geometry for the mixed flower garden. */
export function buildScene() {
  resetSeed();
  const pts = [];
  const hair = [];
  const conn = [];
  const surfSamples = [];

  function addPetal(fr, o, mode, nPts, nHair, colorScheme) {
    const S = petalSurface(o);
    const spots = [];
    const spotCounts = { rose: 80, tulip: 50, daisy: 60, orchid: 45, sunflower: 70 };
    const nSpots = spotCounts[mode] || 50;

    for (let i = 0; i < nSpots; i++) {
      spots.push([0.05 + 0.55 * Math.pow(rand(), 1.3), rnd(-0.7, 0.7), rnd(0.003, 0.008) * o.L]);
    }

    const baseColor = colorScheme.petal;
    const centerColor = colorScheme.center;

    for (let i = 0; i < nPts; i++) {
      const u = Math.pow(rand(), 0.88);
      const v = rnd(-1, 1);
      const av = Math.abs(v);
      const P = S.pos(u, v);
      const e = 0.004;
      const Pu = S.pos(u + e, v);
      const Pv = S.pos(u, v + e);
      let nl = norm(cross([Pu[0] - P[0], Pu[1] - P[1], Pu[2] - P[2]], [Pv[0] - P[0], Pv[1] - P[1], Pv[2] - P[2]]));
      const ni = S.inner(u);
      if (nl[0] * ni[0] + nl[1] * ni[1] + nl[2] * ni[2] < 0) nl = [-nl[0], -nl[1], -nl[2]];
      let n = fr.dir(nl);
      const W = fr.pt(P);
      const front = n[2] > 0;
      if (!front) n = [-n[0], -n[1], -n[2]];

      let c;
      if (av < 0.05) c = mix3(baseColor, centerColor, 0.8);
      else if (av < 0.1) c = mix3(baseColor, centerColor, 0.6 + 0.4 * av);
      else c = mix3(baseColor, centerColor, 0.5 + 0.3 * av * (2 - av));

      if (av < 0.12 && u > 0.3) c = mix3(c, centerColor, 0.25 * (1 - av / 0.12));
      c = mix3(c, centerColor, Math.max(smooth(0.7, 1.0, av), smooth(0.8, 1, u) * 0.5));

      const nect = (1 - smooth(0.1, 0.5, u)) * (1 - smooth(0.05, 0.3 + 0.2 * (1 - u), av));
      c = mix3(c, centerColor, nect * 0.6);

      if (mode !== 'leaf' && (front || mode === 'wilt')) {
        const w = S.width(u);
        for (let s = 0; s < spots.length; s++) {
          const sp = spots[s];
          const du = (u - sp[0]) * o.L;
          const dv = (v - sp[1]) * w;
          if (du * du * 0.5 + dv * dv < sp[2] * sp[2]) {
            c = mix3(c, [0.35, 0.25, 0.2], 0.4);
            break;
          }
        }
      }

      const diff = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
      let sh = (0.4 + 0.8 * diff) * (0.6 + 0.4 * smooth(0, 0.3, u)) * (0.8 + 0.3 * rand());
      if (rand() < 0.03) sh *= 1.4;
      c = [Math.min(1, c[0] * sh), Math.min(1, c[1] * sh), Math.min(1, c[2] * sh)];
      put(pts, W, c, [0, 0, 0], rand(), 0);
      if (i % 12 === 0) surfSamples.push(W);
    }

    const hairBases = {
      rose: [0.55, 0.45, 0.4],
      tulip: [0.4, 0.55, 0.35],
      daisy: [0.6, 0.65, 0.45],
      orchid: [0.7, 0.55, 0.65],
      sunflower: [0.85, 0.75, 0.3],
    };
    const hairTips = {
      rose: [0.85, 0.75, 0.7],
      tulip: [0.65, 0.8, 0.5],
      daisy: [0.8, 0.85, 0.55],
      orchid: [0.9, 0.75, 0.8],
      sunflower: [1, 0.9, 0.55],
    };
    const base = hairBases[mode] || [0.7, 0.7, 0.6];
    const tip = hairTips[mode] || [1, 0.9, 0.85];

    for (let i = 0; i < nHair; i++) {
      const u = 0.05 + 0.95 * Math.pow(rand(), 0.8);
      const v = rand() < 0.5 ? -1 : 1;
      const P = S.pos(u, v);
      const Q = S.pos(Math.min(1.03, u + 0.04 * rnd(-1, 2)), v * 1.35);
      let d = norm([Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]]);
      d = norm([d[0] + rnd(-0.4, 0.4), d[1] + rnd(-0.4, 0.4), d[2] + rnd(-0.4, 0.4)]);
      const len = o.L * rnd(0.03, 0.08) * (rand() < 0.06 ? 2 : 1);
      const W = fr.pt(P);
      const V = fr.dir(d).map((x) => x * len);
      const seed = rand();
      put(hair, W, base, V, seed, 0);
      put(hair, W, tip, V, seed, 1);
    }
  }

  function addStamens(fr, L, colorScheme) {
    const base = rnd(0, TAU);
    for (let i = 0; i < 6; i++) {
      const a = base + (i * TAU) / 6 + rnd(-0.2, 0.2);
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const len = L * rnd(0.5, 0.75);
      const spread = rnd(0.2, 0.45);
      const at = (t) => {
        const r = spread * len * t * t;
        const z = len * t * (1 - 0.1 * t);
        return [ca * r, sa * r, z];
      };
      for (let k = 0; k < 400; k++) {
        const t = rand();
        const p = at(t);
        const j = 0.006 * L;
        const c = mix3(colorScheme.stamen, [0.9, 0.95, 0.6], rand() * 0.3);
        const sh = rnd(0.8, 1.2);
        put(
          pts,
          fr.pt([p[0] + rnd(-j, j), p[1] + rnd(-j, j), p[2] + rnd(-j, j)]),
          c.map((x) => Math.min(1, x * sh)),
          [0, 0, 0],
          rand(),
          0,
        );
      }
      const tip = at(1);
      const t0 = at(0.92);
      const ax = norm([tip[0] - t0[0], tip[1] - t0[1], tip[2] - t0[2]]);
      const side = norm(cross(ax, [ca, sa, 0.3]));
      for (let k = 0; k < 300; k++) {
        const s = rnd(-1, 1);
        const th = rnd(0, TAU);
        const rr = rnd(0.018, 0.03) * L * Math.sqrt(1 - s * s);
        const along = side;
        const o2 = cross(along, [ca, sa, 0.3]);
        const hl = rnd(0.015, 0.04) * L;
        const p = [0, 1, 2].map((q) => tip[q] + along[q] * s * hl + (o2[q] * Math.cos(th) + side[q] * Math.sin(th)) * rr);
        const c = mix3(colorScheme.stamen, [0.8, 0.7, 0.4], rand() * 0.2);
        put(pts, fr.pt(p), c, [0, 0, 0], rand(), 0);
      }
    }
  }

  function addFlower(fr, L, type, opts = {}) {
    const colorScheme = COLORS[type];
    const droop = !!opts.wilt;
    const n = opts.n || 12000;
    const petalCounts = { rose: 13000, tulip: 10000, daisy: 9000, orchid: 8000, sunflower: 15000 };
    const azimuths = [0, TAU / 4, TAU / 2, (3 * TAU) / 4];

    for (let azIdx = 0; azIdx < azimuths.length; azIdx++) {
      const az = azimuths[azIdx] + rnd(-0.15, 0.15);
      const po = PETAL_OPTS[type](L);
      po.az = az;
      const basePts = opts.n || petalCounts[type] || n;
      addPetal(fr, po, type, (basePts * (azIdx < 2 ? 1 : 0.8)) | 0, droop ? 350 : 500, colorScheme);
    }

    if (!droop) addStamens(fr, L, colorScheme);
  }

  function addLeaf(origin, axis, az, L) {
    const fr = frame(origin, axis);
    addPetal(
      fr,
      { L, W: L * 0.14, az, phi0: rnd(0.8, 1.4), a1: rnd(0.25, 0.7), a2: rnd(0, 0.6), tw: rnd(-0.6, 0.6), bend: rnd(-0.12, 0.12), k: 0.5, ruf: 0.06, fr: 10, ph: rnd(0, TAU) },
      'leaf',
      7000,
      180,
      COLORS.rose,
    );
  }

  function addBud(center, axis, L) {
    const fr = frame(center, axis);
    for (let i = 0; i < 8000; i++) {
      const s = rand();
      const th = rnd(0, TAU);
      const rib = Math.cos(3 * th);
      const rad = 0.18 * L * Math.pow(Math.sin(Math.PI * Math.pow(s, 0.75)), 0.75) * (1 + 0.1 * rib);
      const p = fr.pt([rad * Math.cos(th), rad * Math.sin(th), s * L]);
      let n = fr.dir(norm([Math.cos(th), Math.sin(th), 0.25 - s * 0.5]));
      if (n[2] < 0) n = n.map((x) => -x);
      let c = mix3([0.25, 0.4, 0.15], [0.5, 0.35, 0.45], smooth(0.1, 0.6, s));
      if (rib < -0.8) c = mix3(c, [0.3, 0.4, 0.2], 0.5);
      const sh = (0.35 + 0.8 * Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2])) * rnd(0.9, 1.2);
      put(pts, p, c.map((x) => Math.min(1, x * sh)), [0, 0, 0], rand(), 0);
      if (i % 14 === 0) surfSamples.push(p);
      if (i % 20 === 0) {
        const d = fr
          .dir(norm([Math.cos(th) + rnd(-0.4, 0.4), Math.sin(th) + rnd(-0.4, 0.4), rnd(-0.4, 0.4)]))
          .map((x) => x * L * rnd(0.02, 0.06));
        const seed = rand();
        put(hair, p, [0.9, 0.85, 0.6], d, seed, 0);
        put(hair, p, [1, 0.95, 0.8], d, seed, 1);
      }
    }
  }

  function addStem(a, ctrl, b, rad) {
    for (let i = 0; i < 4000; i++) {
      const t = rand();
      const m = 1 - t;
      const th = rnd(0, TAU);
      const c = [0, 1, 2].map((q) => m * m * a[q] + 2 * m * t * ctrl[q] + t * t * b[q]);
      const n = [Math.cos(th), 0, Math.sin(th)];
      const p = [c[0] + n[0] * rad, c[1], c[2] + n[2] * rad];
      const sh = (0.2 + 0.8 * Math.max(0, n[0] * LIGHT[0] + Math.abs(n[2]) * LIGHT[2])) * rnd(0.85, 1.15);
      put(pts, p, [0.25 * sh, 0.45 * sh, 0.15 * sh], [0, 0, 0], rand(), 0);
      if (i % 35 === 0) surfSamples.push(p);
    }
  }

  const root = [0.1, -2.6, -0.35];
  const F = [
    { type: 'tulip', c: [-0.55, 0.75, 0.05], a: [-0.7, 0.3, 0.7], L: 1.2 },
    { type: 'sunflower', c: [0.55, 0.2, 0.35], a: [0.4, 0.1, 1.0], L: 1.3 },
    { type: 'orchid', c: [-0.65, -0.9, 0.18], a: [-0.5, -0.6, 0.8], L: 1.15 },
  ];
  const wilt = { c: [0.82, -0.75, -0.15], a: [0.3, -0.9, 0.25], L: 1.0 };
  const bud = { c: [0.4, 1.3, -0.4], a: [0.3, 1.0, 0.2], L: 0.8 };

  for (const f of [...F, wilt, bud]) {
    const ax = norm(f.a);
    const back = [f.c[0] - ax[0] * 0.8, f.c[1] - ax[1] * 0.8 - 0.35, f.c[2] - ax[2] * 0.8];
    addStem(f.c, back, root, 0.035);
  }

  addLeaf([0.08, 0.8, -0.35], [0.3, 1.0, 0.4], 0.4, 1.0);
  addLeaf([0.15, -0.3, -0.4], [-0.2, 1.1, 0.4], 2.8, 0.9);
  addLeaf([0.25, -0.6, -0.4], [0.6, 0.8, 0.3], 0.2, 0.85);
  addLeaf([0.12, -1.5, -0.35], [-0.6, 0.8, 0.4], 3.5, 0.8);
  addLeaf([0.6, 1.0, -0.45], [0.7, 0.7, 0.3], 0.6, 0.7);

  addBud(bud.c, bud.a, bud.L);

  const frWilt = frame(wilt.c, wilt.a);
  addFlower(frWilt, wilt.L, 'rose', { wilt: true, n: 8000 });

  for (const f of F) {
    const fr = frame(f.c, f.a);
    addFlower(fr, f.L, f.type);
  }

  const bins = new Map();
  const bh = 0.02;
  surfSamples.forEach((p, i) => {
    const k = Math.floor(p[1] / bh);
    if (!bins.has(k)) bins.set(k, []);
    bins.get(k).push(i);
  });

  let made = 0;
  let guard = 0;
  while (made < 5000 && guard++ < 150000) {
    const a = surfSamples[(rand() * surfSamples.length) | 0];
    const row = bins.get(Math.floor(a[1] / bh) + ((rand() * 3) | 0) - 1);
    if (!row) continue;
    const b = surfSamples[row[(rand() * row.length) | 0]];
    const dx = Math.abs(a[0] - b[0]);
    if (dx < 0.2 || dx > 1.4) continue;
    const z = Math.min(a[2], b[2]) - rnd(0.2, 0.55);
    const g = rnd(0.35, 0.95);
    const col = [g * 0.9, g * 0.85, g];
    put(conn, [a[0], a[1], z], col, [0, 0, 0], rand(), 0);
    put(conn, [b[0], b[1], z], col, [0, 0, 0], rand(), 0);
    made++;
  }

  return { pts, hair, conn };
}
