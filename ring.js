/* Anello di telefoni: STESSO codice di app.nonaryx.it (webapp/landing.js, startRing). Non modificare qui: cambia solo il contenuto. */
(function(){
const $ = s => document.querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
/* anello 3D: trascini o scorri a destra/sinistra e i telefoni girano a 360°; si ferma sempre con uno di fronte */
function startRing(L, RING, RING_LINK){
  const ring = $('#ring'), box = $('#ringbox'), phs = $$('.l-ph', ring), N = phs.length, STEP = 360 / N;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const BASE = calm ? 0 : -0.006;            // rotazione lenta di fondo (gradi al millisecondo)
  const lift = phs.map(() => 0);             // quanto ogni telefono è venuto avanti (0..1)
  let ang = 0, vel = BASE, drag = null, hold = false, inside = false, lastMove = 0, snap = null, cur = -1, last = performance.now();
  const radius = () => Math.round((phs[0].offsetWidth / 2) / Math.tan(Math.PI / N) * 1.3);
  const front = () => ((Math.round(-ang / STEP) % N) + N) % N;
  let zs = 1.6, dy = 0;
  const paint = () => {
    const R = radius();
    if (lift.some(v => v > .01)){   // zoom grande: si legge tutto, ma sempre dentro lo schermo
      const w = phs[0].offsetWidth, h = phs[0].offsetHeight, r = ring.getBoundingClientRect();
      zs = Math.max(1.12, Math.min(1.35, Math.min(innerWidth * .94 / w, innerHeight * .92 / h) / 1.07));
      dy = Math.max(-90, Math.min(90, (innerHeight / 2 - (r.top + r.height / 2)) / zs * .4));
    }
    ring.style.transform = `translateZ(${-R}px) rotateX(-9deg) rotateY(${ang}deg)`;
    phs.forEach((p, i) => {
      p.style.transform = `rotateY(${i * STEP}deg) translateZ(${R + lift[i] * 24}px) scale(${1 + lift[i] * (zs - 1)}) translateY(${lift[i] * dy}px)`;
      const d = Math.abs((((i * STEP + ang) % 360) + 540) % 360 - 180);   // 0 = di fronte
      const k = Math.max(0, 1 - d / 110);
      // opacità e filtro vanno sulla sola immagine: sul telefono intero appiattirebbero il 3D
      p.style.cursor = i === front() ? 'pointer' : 'default';
      p.lastElementChild.style.filter = `brightness(${Math.min(1, .5 + .5 * k + lift[i] * .5).toFixed(2)})`;
    });
    const f = front();
    if (f !== cur){ cur = f; $('#rcap').textContent = (document.documentElement.lang === 'en' ? L.en : L.it)[RING[f]]; $$('#rdots i').forEach((d, i) => d.classList.toggle('on', i === f)); }
  };
  const frame = now => {
    const dt = Math.min(64, now - last); last = now;
    if (!$('#ring')) return;
    if (!drag){
      if (inside && !hold && now - lastMove > 800 && !snap) hold = true;   // ti sei fermato su un telefono: si avvicina
      if (snap !== null){ ang += (snap - ang) * Math.min(1, dt * .008); vel = 0; if (Math.abs(snap - ang) < .05){ ang = snap; snap = null; vel = BASE; } }
      else if (hold){
        vel += (0 - vel) * Math.min(1, dt * .01);                           // si ferma dolcemente
        const to = -front() * STEP; ang += (to - ang) * Math.min(1, dt * .008) + vel * dt;   // e si mette dritto di fronte
      } else {
        vel += (BASE - vel) * Math.min(1, dt * .0012);                       // l'accelerazione rientra piano nella rotazione lenta
        ang += vel * dt;
      }
    }
    const f = front();
    phs.forEach((_, i) => { lift[i] += (((hold || (drag && !drag.on)) && i === f ? 1 : 0) - lift[i]) * Math.min(1, dt * .005); });
    paint();
    requestAnimationFrame(frame);
  };
  const kick = v => { snap = null; hold = false; vel = Math.max(-.5, Math.min(.5, vel + v)); };
  $('#rprev').onclick = () => kick(.11);
  $('#rnext').onclick = () => kick(-.11);
  $$('#rdots i').forEach((d, i) => d.onclick = () => {
    const n = Math.round(-ang / STEP), dlt = ((i - front() + N + (N / 2 | 0)) % N) - (N / 2 | 0);
    hold = false; snap = -(n + dlt) * STEP;
  });
  box.addEventListener('pointerenter', () => { inside = true; lastMove = performance.now(); });
  box.addEventListener('pointerleave', () => { if (!drag){ inside = false; hold = false; } });
  box.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    inside = true; snap = null; hold = false;
    drag = {x: e.clientX, y: e.clientY, a: ang, v: 0, lx: e.clientX, lt: performance.now(), on: false};
  });
  addEventListener('pointermove', e => {
    const now = performance.now();
    if (!drag){
      if (inside && e.pointerType === 'mouse'){   // il mouse che passa sopra dà una spinta
        const dx = e.movementX || 0;
        if (dx){ kick(dx * .0035); lastMove = now; }
      }
      return;
    }
    const dx = e.clientX - drag.x;
    if (!drag.on){
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(e.clientY - drag.y)) return;
      drag.on = true; hold = false; try{ box.setPointerCapture(e.pointerId); }catch(_){}
    }
    drag.v = (e.clientX - drag.lx) * .45 / Math.max(1, now - drag.lt); drag.lx = e.clientX; drag.lt = now;
    ang = drag.a + dx * .45; vel = Math.max(-.6, Math.min(.6, drag.v));
  });
  const end = e => {
    if (!drag) return;
    const was = drag; drag = null;
    if (e && e.pointerType === 'mouse' && !box.matches(':hover')) inside = false;
    if (was.on) vel = Math.max(-.6, Math.min(.6, was.v));   // il dito molla: l'inerzia continua e poi rallenta
    else {                                                  // tocco fermo rilasciato
      const hit = e && e.target && e.target.closest ? e.target.closest('.l-ph') : null;
      if (hit && e.pointerType === 'mouse' && phs.indexOf(hit) === front() && box.contains(hit)){
        const key = RING[front()];
        if (RING_LINK && RING_LINK[key]){ location.href = RING_LINK[key]; return; }
        const go = hit.dataset.go && document.querySelector(hit.dataset.go); if (go) go.scrollIntoView({behavior: 'smooth', block: 'start'});
      }
      hold = false; lastMove = performance.now();           // altrimenti il telefono torna al suo posto
    }
  };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
  box.addEventListener('wheel', e => {   // touchpad o rotellina in orizzontale
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 4) return;
    e.preventDefault(); kick(-e.deltaX * .0008);
  }, {passive: false});
  addEventListener('keydown', e => { if (e.key === 'ArrowLeft') kick(.11); if (e.key === 'ArrowRight') kick(-.11); });
  paint();
  requestAnimationFrame(frame);
}


const phs = $$('#ring .l-ph');
if (!phs.length) return;
const RING = phs.map(p => p.dataset.name);
const L = {it: {}, en: {}};
phs.forEach(p => { L.it[p.dataset.name] = p.dataset.cap; L.en[p.dataset.name] = p.dataset.capEn || p.dataset.cap; });
startRing(L, RING, null);
})();
