// Opening, same beats as HOMECOMING: studio logo, headphones, warning, then the black lifts off the menu.
// A tap or any key moves on one step. Both languages show, because nobody has picked one yet.
const LOGO = 2600, FADE = 1300, WARN = 2300, READ = 4900, OUT = 1000;
export async function splash(ready, onOut) {
  const s = document.getElementById('splash'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches; let next = () => {}, at = 0;
  const skip = e => { if (e.key === 'Tab') return; if (performance.now() - at > (at ? 1000 : 0)) next(); }, wait = ms => new Promise(r => { const t = setTimeout(r, ms); next = () => { clearTimeout(t); r(); }; }), hold = ms => { next = () => {}; return new Promise(r => setTimeout(r, ms)); };
  addEventListener('keydown', skip); addEventListener('pointerdown', skip);
  await wait(calm ? 800 : LOGO); s.classList.add('load'); await Promise.race([ready, hold(45000)]); s.classList.remove('load'); s.classList.add('gone'); await hold(FADE);
  at = performance.now(); s.classList.add('note'); await wait(WARN); at = performance.now(); s.classList.add('warn'); await wait(READ);
  removeEventListener('keydown', skip); removeEventListener('pointerdown', skip); onOut?.(); s.classList.add('out'); await hold(OUT + 60); s.remove();
}
