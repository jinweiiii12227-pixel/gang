// 引线标注：把生物画进一张小图，每个像素记住「这是身体的哪一点」。
// 这样箭头指的一定是画面上看得见的那个部位，转动、摆动时也准
import * as T from 'three';
import { pickMaterial } from './flesh.js';
let rt; const SZ = 4.8, mats = new Map();
const pm = m => { if (!mats.has(m)) mats.set(m, pickMaterial(m.userData.u, m.side)); return mats.get(m); };
export function pick(R, scene, cam, g, w, h, done) {
  w = Math.round(w); h = Math.round(h); rt ||= new T.WebGLRenderTarget(w, h, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false }); if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
  const ms = [], hid = [], bg = scene.background, cc = R.getClearColor(new T.Color()), ca = R.getClearAlpha(), was = R.getRenderTarget(); g.traverse(o => { if (o.isMesh) { ms.push([o, o.material]); o.material = pm(o.material); } }); for (const o of scene.children) if (o !== g && o.visible && o.isMesh) { hid.push(o); o.visible = false; }
  scene.background = null; R.setClearColor(0, 0); R.setRenderTarget(rt); R.clear(); R.render(scene, cam); const d = new Uint8Array(w * h * 4), out = { w, h, d };
  const end = () => { R.setRenderTarget(was); R.setClearColor(cc, ca); scene.background = bg; for (const [o, m] of ms) o.material = m; for (const o of hid) o.visible = true; };
  if (done && R.readRenderTargetPixelsAsync) { const p = R.readRenderTargetPixelsAsync(rt, 0, 0, w, h, d); end(); p.then(() => done(out)).catch(() => {}); return; }
  R.readRenderTargetPixels(rt, 0, 0, w, h, d); end(); if (done) done(out); return out;
}
// 找看得见、又最靠近 (x,y,z) 的像素。side：只认这一边，不然左右都可以
export function find(B, [x, y, z], side) { const { w, h, d } = B; let bd = 9, bx = 0, by = 0, n = 0; const hit = []; for (let i = 0, k = 0; i < h; i++) for (let j = 0; j < w; j++, k += 4) { if (d[k + 3] < 128) continue; const a = d[k] / 255 * SZ - SZ / 2, b = d[k + 1] / 255 * SZ - SZ / 2 - y, c = d[k + 2] / 255 * SZ - SZ / 2 - z, e = side ? a - x : Math.abs(a) - Math.abs(x), q = Math.sqrt(e * e + b * b + c * c); if (q < bd) { bd = q; bx = j; by = i; } if (q < .3) hit.push(j, i, q); } let sx = 0, sy = 0; for (let i = 0; i < hit.length; i += 3) if (hit[i + 2] < bd + .022 && Math.abs(hit[i] - bx) < 5 && Math.abs(hit[i + 1] - by) < 5) { sx += hit[i]; sy += hit[i + 1]; n++; } if (n) { bx = sx / n; by = sy / n; } return { x: (bx + .5) / w, y: 1 - (by + .5) / h, d: bd }; }
const o3 = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]), cross = (a, b, c, d) => o3(a, b, c) * o3(a, b, d) < 0 && o3(c, d, a) * o3(c, d, b) < 0;
// 排版：Q 目标点，tw 字宽，A 可用范围 {l,r,t,b,fs}，B 小图，W×H 是小图对应的画面大小
export function layout(Q, tw, A, B, W, H) {
  const rows = 5, S = []; for (const s of [-1, 1]) for (let i = 0; i < rows; i++) S.push({ s, y: A.t + (A.b - A.t) * i / (rows - 1) }); const g = A.fs * .55, on = (x, y) => { const i = Math.floor(x / W * B.w), j = Math.floor((1 - y / H) * B.h); return i >= 0 && j >= 0 && i < B.w && j < B.h && B.d[(j * B.w + i) * 4 + 3] > 128; };
  const c = Q.map((q, i) => S.map(p => { const x = p.s < 0 ? A.l + tw[i] + g : A.r - tw[i] - g, e = [x, p.y], L = Math.hypot(q[0] - x, q[1] - p.y), back = p.s < 0 ? x - q[0] : q[0] - x; let v = L + (back > -A.fs ? 900 + back * 4 : 0) + Math.abs(q[1] - p.y) * .35; for (let t = .06; t < .86; t += .04) if (on(x + (q[0] - x) * t, p.y + (q[1] - p.y) * t)) v += A.fs * 2.4; for (let u = 0; u <= 1; u += .1) for (const k of [-1.1, -.5, 0]) if (on((p.s < 0 ? A.l : A.r - tw[i]) + tw[i] * u, p.y + k * A.fs)) v += A.fs * 20; return { v, e }; }));
  let best = 1e9, m = null; const pickd = []; (function go(i, v) { if (v >= best) return; if (i === Q.length) { best = v; m = pickd.slice(); return; } for (let k = 0; k < S.length; k++) { if (pickd.includes(k)) continue; let u = v + c[i][k].v; for (let j = 0; j < i; j++) { const a = c[i][k].e, b = c[j][pickd[j]].e; if (cross(a, Q[i], b, Q[j])) u += 4000; for (const [E, P, J, K] of [[a, Q[i], j, pickd[j]], [b, Q[j], i, k]]) { const X = S[K].s < 0 ? A.l : A.r - tw[J], y = S[K].y; if (cross(E, P, [X, y - A.fs * .5], [X + tw[J], y - A.fs * .5])) u += 4000; } if (S[k].s === S[pickd[j]].s && Math.abs(k - pickd[j]) < 2) u += A.fs; } pickd.push(k); go(i + 1, u); pickd.pop(); } })(0, 0); return m.map(k => S[k]);
}
