// 在后台捏生物，画面不会卡
import { sculpt } from './sculpt.js';
import { spec } from './species.js';
export function make(type, v, q) { const s = spec(type, v), body = sculpt({ ...s, cell: s.cell * q }), inner = s.inner ? sculpt({ prims: s.inner, disp: s.innerDisp, eyes: s.innerEyes, cell: .018 * q }) : null; return { body, inner, clear: s.clear || 0, hinge: s.hinge || 0, axis: s.axis || 0 }; }
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) onmessage = e => { const { id, type, v, q } = e.data; try { const r = make(type, v, q), t = []; for (const g of [r.body, r.inner]) if (g) for (const k in g) t.push(g[k].buffer); postMessage({ id, r }, t); } catch (x) { postMessage({ id, err: String(x) }); } };
