// 数字雕塑：把多个形状像黏土一样融合成一整块肉，再变成网格
const V = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
// 形状：m = [透光, 血管, 硬度, 肢体摆动]，part = 上颚
const base = (o, d) => ({ col: [.8, .6, .55], m: [.3, .3, 0, 0], k: .06, part: 0, ...o, ...d });
export const ball = (c, r, o) => base(o, { t: 0, c, r: typeof r === 'number' ? [r, r, r] : r });
export const bone = (a, b, r1, r2, o) => base(o, { t: 1, a, b, r1, r2 });
export const cut = p => ({ ...p, sub: true });
export function chain(pts, rs, o) { const r = []; for (let i = 0; i < pts.length - 1; i++) r.push(bone(pts[i], pts[i + 1], Array.isArray(rs) ? rs[i] : rs, Array.isArray(rs) ? rs[i + 1] : rs, o)); return r; }
export const mix = V;
function dist(p, x, y, z) {
  if (p.t === 0) { const r = p.r, a = (x - p.c[0]) / r[0], b = (y - p.c[1]) / r[1], c = (z - p.c[2]) / r[2], k0 = Math.sqrt(a * a + b * b + c * c); if (r[0] === r[1] && r[1] === r[2]) return (k0 - 1) * r[0]; const u = a / r[0], v = b / r[1], w = c / r[2], k1 = Math.sqrt(u * u + v * v + w * w); return k1 < 1e-6 ? -Math.min(...r) : k0 * (k0 - 1) / k1; }
  const a = p.a, b = p.b, dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2]; let h = (px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz + 1e-9); h = h < 0 ? 0 : h > 1 ? 1 : h; const q = px - dx * h, w = py - dy * h, e = pz - dz * h; return Math.sqrt(q * q + w * w + e * e) - (p.r1 + (p.r2 - p.r1) * h);
}
function field(prims, disp, dispH) {
  for (const p of prims) if (p.bc === undefined) { if (p.t) { p.bc = V(p.a, p.b, .5); p.br = Math.hypot(p.b[0] - p.a[0], p.b[1] - p.a[1], p.b[2] - p.a[2]) / 2 + Math.max(p.r1, p.r2); } else { p.bc = p.c; p.br = Math.max(...p.r); } }
  const out = { col: [0, 0, 0], m: [0, 0, 0, 0], part: 0 };
  let cur = prims; const f = (x, y, z, full) => {
    let d = 1e9;
    for (const p of cur) {
      const k = p.k; if (d < 1e8) { const u = x - p.bc[0], v = y - p.bc[1], w = z - p.bc[2], lb = (Math.sqrt(u * u + v * v + w * w) - p.br) * .75; if (p.sub ? lb + d >= k : lb >= d + k) continue; } const e = dist(p, x, y, z);
      if (p.sub) { const h = Math.max(0, Math.min(1, .5 - .5 * (d + e) / k)); d = d + (-e - d) * h + k * h * (1 - h); if (full && p.tint && h > 0) for (let i = 0; i < 3; i++) out.col[i] += (p.col[i] - out.col[i]) * h * p.tint; continue; }
      if (d > 1e8) { d = e; if (full) { out.col = [...p.col]; out.m = [...p.m]; out.part = p.part; } continue; }
      const h = Math.max(0, Math.min(1, .5 + .5 * (d - e) / k)); if (h <= 0) continue;
      d = d + (e - d) * h - k * h * (1 - h);
      if (full) { for (let i = 0; i < 3; i++) out.col[i] += (p.col[i] - out.col[i]) * h; for (let i = 0; i < 4; i++) out.m[i] += (p.m[i] - out.m[i]) * h; out.part += (p.part - out.part) * h; }
    }
    if (d > 1e8) return 1; if (dispH) d += dispH(x, y, z); return disp ? d + disp(x, y, z) * (1 - (full ? out.m[2] : 0)) : d;
  };
  f.out = out; f.use = l => { cur = l || prims; }; return f;
}
function bounds(prims, pad) { const lo = [9, 9, 9], hi = [-9, -9, -9]; for (const p of prims) if (!p.sub) for (const [c, r] of p.t ? [[p.a, p.r1], [p.b, p.r2]] : [[p.c, p.r]]) for (let i = 0; i < 3; i++) { const q = Array.isArray(r) ? r[i] : r; lo[i] = Math.min(lo[i], c[i] - q - pad); hi[i] = Math.max(hi[i], c[i] + q + pad); } return [lo, hi]; }
// fine：[{ lo, hi, cell }] 这个盒子里面用更细的格子（脸、手、牙齿）
export function sculpt({ prims, disp, dispH, eyes = [], tubes = [], cell = .03, fine = [] }) {
  const f = field(prims, disp, dispH), P = [], I = [], nor = [], col = [], M = [], Q = [], Ey = [], [LO, HI] = bounds(prims, cell * 2.5); run(LO, HI, cell, fine); for (const b of fine) run(b.lo, b.hi, b.cell, []);
  function run(lo, hi, cell, holes) {
  const n = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / cell) + 1), [nx, ny, nz] = n, g = new Float32Array(nx * ny * nz);
  // 隔点采样加速：离表面远的格子直接跳过
  // 再切成大格：每一格只算附近的形状
  const BL = 6, bl = n.map(v => Math.ceil(v / BL)), near = new Map(), pad = BL * cell * .87, listAt = (a, b, c) => { const key = a + bl[0] * (b + bl[1] * c); let l = near.get(key); if (!l) { const x = lo[0] + (a + .5) * BL * cell, y = lo[1] + (b + .5) * BL * cell, z = lo[2] + (c + .5) * BL * cell; l = prims.filter(p => Math.hypot(x - p.bc[0], y - p.bc[1], z - p.bc[2]) - p.br < pad + .16 + p.k); near.set(key, l); } return l; };
  const step = 3; for (let c0 = 0; c0 < bl[2]; c0++) for (let b0 = 0; b0 < bl[1]; b0++) for (let a0 = 0; a0 < bl[0]; a0++) { f.use(listAt(a0, b0, c0)); for (let k = c0 * BL; k < Math.min(nz, (c0 + 1) * BL); k += step) for (let j = b0 * BL; j < Math.min(ny, (b0 + 1) * BL); j += step) for (let i = a0 * BL; i < Math.min(nx, (a0 + 1) * BL); i += step) {
    const d = f(lo[0] + (i + 1) * cell, lo[1] + (j + 1) * cell, lo[2] + (k + 1) * cell), far = Math.abs(d) > cell * step * 1.9;
    for (let c = k; c < Math.min(nz, k + step); c++) for (let b = j; b < Math.min(ny, j + step); b++) for (let a = i; a < Math.min(nx, i + step); a++) g[a + nx * (b + ny * c)] = far ? d : f(lo[0] + a * cell, lo[1] + b * cell, lo[2] + c * cell);
  } }
  const id = new Int32Array(nx * ny * nz).fill(-1), B0 = P.length / 3, inH = (x, y, z) => holes.some(h => x > h.lo[0] + cell && y > h.lo[1] + cell && z > h.lo[2] + cell && x < h.hi[0] - cell && y < h.hi[1] - cell && z < h.hi[2] - cell), at = (a, b, c) => a + nx * (b + ny * c), E = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]], q = new Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let s = 0; for (let c = 0; c < 8; c++) { q[c] = g[at(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]; if (q[c] < 0) s++; } if (!s || s === 8) continue; let x = 0, y = 0, z = 0, m = 0;
    for (const [a, b] of E) if (q[a] < 0 !== q[b] < 0) { const t = q[a] / (q[a] - q[b]); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; m++; }
    id[at(i, j, k)] = P.length / 3; P.push(lo[0] + (i + x / m) * cell, lo[1] + (j + y / m) * cell, lo[2] + (k + z / m) * cell);
  }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const a = g[at(i, j, k)] < 0; const quad = (b, p, q, r, s) => { if (a === b) return; if (p < 0 || q < 0 || r < 0 || s < 0) return; if (holes.length && [p, q, r, s].every(v => inH(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]))) return; a ? I.push(p, q, r, p, r, s) : I.push(p, r, q, p, s, r); };
    quad(g[at(i + 1, j, k)] < 0, id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)]);
    quad(g[at(i, j + 1, k)] < 0, id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)]);
    quad(g[at(i, j, k + 1)] < 0, id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)]);
  }
  const N = P.length / 3, e = cell * .6;
  for (let v = B0; v < N; v++) {
    let x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2]; f.use(listAt(...[x, y, z].map((q, i) => Math.max(0, Math.min(bl[i] - 1, (q - lo[i]) / cell / BL | 0))))); let gx = f(x + e, y, z) - f(x - e, y, z), gy = f(x, y + e, z) - f(x, y - e, z), gz = f(x, y, z + e) - f(x, y, z - e); const l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l;
    const d = f(x, y, z, true), o = f.out; x -= gx * d * .8; y -= gy * d * .8; z -= gz * d * .8; P[v * 3] = x; P[v * 3 + 1] = y; P[v * 3 + 2] = z; nor.push(gx, gy, gz); col.push(...o.col); M.push(...o.m); const h = .14, pt = o.part, th = Math.min(1, Math.max(0, -f(x - gx * h, y - gy * h, z - gz * h) / h)), ao = Math.min(1, Math.max(0, f(x + gx * .1, y + gy * .1, z + gz * .1) / .1)); Q.push(th, .35 + ao * .65, pt); Ey.push(0, 0, 0, 0);
  }
  }
  for (const y of eyes) { const b = P.length / 3, U = y.r < .06 ? 18 : 30, W = y.r < .06 ? 12 : 20; for (let j = 0; j <= W; j++) for (let i = 0; i <= U; i++) { const a = i / U * 6.2832, c = j / W * 3.1416, s = Math.sin(c), d = [Math.cos(a) * s, Math.cos(c), Math.sin(a) * s]; P.push(y.c[0] + d[0] * y.r, y.c[1] + d[1] * y.r, y.c[2] + d[2] * y.r); nor.push(...d); col.push(...(y.col || [.3, .12, .05])); M.push(y.kind || 0, 0, 1, y.limb || 0); Q.push(1, 1, y.part || 0); Ey.push(...y.c, y.r); } for (let j = 0; j < W; j++) for (let i = 0; i < U; i++) { const p = b + j * (U + 1) + i; I.push(p, p + 1, p + U + 1, p + 1, p + U + 2, p + U + 1); } }
  // 细长的腿、触角、刺：直接拉成管子
  for (const t of tubes) { const b = P.length / 3, n = t.pts.length, U = t.sides || 7; for (let i = 0; i < n; i++) { const p = t.pts[i], a = t.pts[Math.max(0, i - 1)], c = t.pts[Math.min(n - 1, i + 1)]; let d = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], l = Math.hypot(...d) || 1; d = d.map(v => v / l); const up = Math.abs(d[1]) > .85 ? [1, 0, 0] : [0, 1, 0]; let s = [d[1] * up[2] - d[2] * up[1], d[2] * up[0] - d[0] * up[2], d[0] * up[1] - d[1] * up[0]]; l = Math.hypot(...s) || 1; s = s.map(v => v / l); const w = [s[1] * d[2] - s[2] * d[1], s[2] * d[0] - s[0] * d[2], s[0] * d[1] - s[1] * d[0]], r = Array.isArray(t.r) ? t.r[i] : t.r * (1 - .75 * i / (n - 1)), co = t.cols ? t.cols[i % t.cols.length] : t.col, lm = t.limb === undefined ? 0 : Array.isArray(t.limb) ? t.limb[i] : t.limb * i / (n - 1); for (let k = 0; k <= U; k++) { const an = k / U * 6.2832, x = Math.cos(an), y = Math.sin(an), q = [s[0] * x + w[0] * y, s[1] * x + w[1] * y, s[2] * x + w[2] * y]; P.push(p[0] + q[0] * r, p[1] + q[1] * r, p[2] + q[2] * r); nor.push(...q); col.push(...co); M.push(t.tr ?? .25, t.ve ?? .1, t.hd ?? .7, lm); Q.push(.2, 1, t.ph ? -t.ph : 0); Ey.push(0, 0, 0, 0); } if (i) for (let k = 0; k < U; k++) { const a0 = b + (i - 1) * (U + 1) + k, b0 = a0 + U + 1; I.push(a0, b0, a0 + 1, a0 + 1, b0, b0 + 1); } } }
  return { position: new Float32Array(P), normal: new Float32Array(nor), aCol: new Float32Array(col), aM: new Float32Array(M), aQ: new Float32Array(Q), aE: new Float32Array(Ey), index: new Uint32Array(I) };
}
