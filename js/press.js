// 所有按钮的手感：按下缩一下、手指处一圈光、轻轻一声、会震的手机震一下；放开弹回来
import * as snd from './sound.js';
export function press() {
  let b = null, t0 = 0; const up = () => { if (!b) return; const q = b; b = null; setTimeout(() => q.classList.remove('dn'), Math.max(0, 110 - (performance.now() - t0))); };
  addEventListener('pointerdown', e => { const q = e.target.closest?.('button,a.bt'); if (!q || q.disabled) return; b = q; t0 = performance.now(); q.classList.add('dn'); const off = q.getAttribute('aria-disabled') === 'true'; if (off) { q.classList.remove('nope'); void q.offsetWidth; q.classList.add('nope'); snd.deny(); snd.buzz([12, 40, 12]); return; } snd.tap(); snd.buzz(9); const r = document.createElement('i'), k = q.getBoundingClientRect(), paper = !!q.closest('#book,.let,#tip,#ask'); r.className = 'rip' + (paper ? ' pa' : ''); r.style.left = Math.min(k.right, Math.max(k.left, e.clientX || k.left + k.width / 2)) + 'px'; r.style.top = Math.min(k.bottom, Math.max(k.top, e.clientY || k.top + k.height / 2)) + 'px'; document.body.append(r); setTimeout(() => r.remove(), 520); }, { capture: true, passive: true });
  for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, up, true);
  // 键盘
  addEventListener('keydown', e => { if (!e.repeat && (e.key === 'Enter' || e.key === ' ') && document.activeElement?.tagName === 'BUTTON') { const q = document.activeElement; q.classList.add('dn'); snd.tap(); setTimeout(() => q.classList.remove('dn'), 140); } });
}
