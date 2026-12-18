// La lingua scelta col tasto viene ricordata.
document.querySelectorAll('a[data-setlang]').forEach(function (a) {
  a.addEventListener('click', function () { try { localStorage.setItem('nx-lang', a.dataset.setlang); } catch (e) {} });
});

// Italiano o inglese: segue il telefono, e il tasto in alto cambia al volo.
(function () {
  var els = document.querySelectorAll('[data-en]'), alts = document.querySelectorAll('[data-en-alt]');
  var button = document.getElementById('nx-lang');
  if (!button) return;
  els.forEach(function (e) { e.dataset.it = e.textContent; });
  alts.forEach(function (e) { e.dataset.itAlt = e.alt; });
  var alternate = document.querySelector('link[rel="alternate"][hreflang="en"]');
  if (alternate) {
    // La pagina ha un indirizzo inglese tutto suo: niente traduzione sul posto.
    var path = new URL(alternate.href).pathname;
    var go = function () { location.assign(path + location.search + location.hash); };
    var choice = null;
    try { choice = localStorage.getItem('nx-lang'); } catch (e) {}
    if (choice === 'en') { location.replace(path + location.search + location.hash); return; }
    button.hidden = false;
    button.onclick = function () { try { localStorage.setItem('nx-lang', 'en'); } catch (e) {} go(); };
    return;
  }
  var saved = null;
  try { saved = localStorage.getItem('nx-lang'); } catch (e) {}
  var lang = saved || (/^it|^sc/i.test(navigator.language || 'it') ? 'it' : 'en');
  function apply() {
    var en = lang === 'en';
    els.forEach(function (e) { e.textContent = en ? e.dataset.en : e.dataset.it; });
    alts.forEach(function (e) { e.alt = en ? e.dataset.enAlt : e.dataset.itAlt; });
    document.querySelectorAll('[data-en-src]').forEach(function (e) { if (!e.dataset.itSrc) e.dataset.itSrc = e.getAttribute('src'); e.setAttribute('src', en ? e.dataset.enSrc : e.dataset.itSrc); });
    document.documentElement.lang = lang;
    button.textContent = en ? 'IT' : 'EN';
    button.setAttribute('aria-label', en ? 'Passa all\u2019italiano' : 'Switch to English');
  }
  button.hidden = false;
  button.onclick = function () {
    lang = lang === 'en' ? 'it' : 'en';
    try { localStorage.setItem('nx-lang', lang); } catch (e) {}
    apply();
  };
  apply();
})();

// Schermate a scorrimento: vanno da sole finché il visitatore non le tocca.
document.querySelectorAll('.slider').forEach(function (box) {
  var track = box.querySelector('.slides'), dots = box.querySelector('.dots'), count = track.children.length, timer = 0;
  function current() { return Math.round(track.scrollLeft / track.clientWidth); }
  function go(i) { track.scrollTo({ left: ((i + count) % count) * track.clientWidth, behavior: 'smooth' }); }
  function mark() { Array.prototype.forEach.call(dots.children, function (d, i) { d.setAttribute('aria-current', i === current()); }); }
  function stop() { clearInterval(timer); }
  Array.prototype.forEach.call(track.children, function (_, i) {
    var d = document.createElement('button');
    d.type = 'button'; d.setAttribute('aria-label', 'Schermata ' + (i + 1));
    d.onclick = function () { stop(); go(i); };
    dots.appendChild(d);
  });
  box.querySelectorAll('[data-step]').forEach(function (b) { b.onclick = function () { stop(); go(current() + Number(b.dataset.step)); }; });
  track.addEventListener('scroll', mark, { passive: true });
  track.addEventListener('pointerdown', stop);
  track.addEventListener('wheel', stop, { passive: true });
  mark();
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setInterval(function () { go(current() + 1); }, 3500);
});
