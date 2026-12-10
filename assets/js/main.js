(function () {
  var root = document.documentElement;

  /* ---------- language & theme ---------- */
  function setLang(l) {
    root.dataset.lang = l; root.lang = l; localStorage.setItem('lang', l);
    updateLabels();
  }
  document.querySelectorAll('[data-set-lang]').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.dataset.setLang); });
  });
  document.getElementById('theme-toggle').addEventListener('click', function () {
    var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next; localStorage.setItem('theme', next);
  });

  /* ---------- hero: three hats, one person ---------- */
  var NS = 'http://www.w3.org/2000/svg';
  var layer = document.getElementById('figures');
  var portrait = document.getElementById('portrait');
  var caption = document.getElementById('caption');
  var CENTER = { x: 260, y: 210 };

  var figs = [
    { x: 260, y: 118, cap: '--cap-1', fr: 'le client', en: 'the client', target: 2, freq: 0.85, phase: 0.0 },
    { x: 136, y: 318, cap: '--cap-2', fr: 'le conseil', en: 'the consultant', target: 0, freq: 1.05, phase: 0.35 },
    { x: 384, y: 318, cap: '--cap-3', fr: "l'éditeur", en: 'the vendor', target: 1, freq: 0.7, phase: 0.7 }
  ];

  function el(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  figs.forEach(function (f) {
    f.g = el('g', {}, layer);
    f.body = el('g', { 'class': 'fig-body' }, f.g);
    f.cap_ = el('path', { d: 'M-12,-46 A12,11 0 0 1 12,-46 Z', 'class': 'fig-cap', style: 'fill:var(' + f.cap + ')' }, f.body);
    f.brim = el('line', { y1: -46, y2: -45, 'class': 'fig-brim', style: 'stroke:var(' + f.cap + ')' }, f.body);
    el('circle', { cx: 0, cy: -40, r: 11 }, f.body);
    el('line', { x1: 0, y1: -29, x2: 0, y2: 0 }, f.body);
    el('line', { x1: 0, y1: 0, x2: -11, y2: 28 }, f.body);
    el('line', { x1: 0, y1: 0, x2: 11, y2: 28 }, f.body);
    f.back = el('line', { x1: 0, y1: -21 }, f.body);
    f.arm = el('line', { x1: 0, y1: -21, 'class': 'fig-arm' }, f.g);
    f.label = el('text', { x: 0, y: 54, 'class': 'fig-label' }, f.g);
  });

  function updateLabels() {
    var l = root.dataset.lang;
    figs.forEach(function (f) { f.label.textContent = f[l]; });
  }
  updateLabels();

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(t) { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function seg(t, a, b) { return ease((t - a) / (b - a)); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function angleTo(fx, fy, tx, ty) { return Math.atan2(ty - (fy - 21), tx - fx); }
  // keep the pointing arm clear of the head and torso: never steeper than ~50 degrees
  function natural(a) {
    var side = Math.cos(a) >= 0 ? 1 : -1;
    var elev = Math.atan2(Math.sin(a), Math.abs(Math.cos(a)));
    elev = Math.max(-0.55, Math.min(0.95, elev));
    return side > 0 ? elev : Math.PI - elev;
  }
  function lerpAngle(a, b, k) {
    var d = b - a;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    return a + d * k;
  }

  var LOOP = 12.5;

  function render(time) {
    var t = time % LOOP;
    // phase weights, all eased
    var turn = seg(t, 3.8, 4.7) * (1 - seg(t, 11.3, 12.1));       // arms swing from blaming to the centre and back
    var merge = seg(t, 4.7, 6.1) * (1 - seg(t, 9.9, 11.3));       // figures walk to the centre and back
    var photo = seg(t, 5.3, 6.3) * (1 - seg(t, 9.4, 10.1));
    var cap = seg(t, 6.0, 6.8) * (1 - seg(t, 9.2, 9.8));

    figs.forEach(function (f, i) {
      var tgt = figs[f.target];
      var blameA = angleTo(f.x, f.y, tgt.x, tgt.y - 40);
      var centerA = angleTo(f.x, f.y, CENTER.x, CENTER.y);
      var a = natural(lerpAngle(natural(blameA), natural(centerA), turn));

      // a jab now and then while blaming, with its own rhythm
      var pulse = Math.max(0, Math.sin(2 * Math.PI * (time * f.freq + f.phase)));
      pulse = Math.pow(pulse, 6) * (1 - turn);
      var len = 27 + 7 * pulse;
      var lean = 2.5 * pulse;
      var bob = 1.3 * Math.sin(time * 1.7 + i * 2.1);

      var x = lerp(f.x, CENTER.x, merge) + Math.cos(a) * lean;
      var y = lerp(f.y, CENTER.y + 20, merge) + bob;
      var s = lerp(1.4, .6, merge);
      f.g.setAttribute('transform', 'translate(' + x.toFixed(2) + ',' + y.toFixed(2) + ') scale(' + s.toFixed(3) + ')');
      f.g.setAttribute('opacity', (1 - clamp(merge * 1.25)).toFixed(3));

      var ax = Math.cos(a), ay = Math.sin(a);
      f.arm.setAttribute('x2', (ax * len).toFixed(2));
      f.arm.setAttribute('y2', (-21 + ay * len).toFixed(2));
      f.arm.classList.toggle('toward', turn > .5);

      var side = ax >= 0 ? 1 : -1;
      f.back.setAttribute('x2', -12 * side); f.back.setAttribute('y2', -1);
      f.brim.setAttribute('x1', 10 * side); f.brim.setAttribute('x2', 21 * side);
      f.label.setAttribute('opacity', (1 - clamp(merge * 2)).toFixed(3));
    });

    portrait.setAttribute('opacity', photo.toFixed(3));
    var ps = lerp(.8, 1, photo);
    portrait.setAttribute('transform', 'translate(260 210) scale(' + ps.toFixed(3) + ') translate(-260 -210)');
    caption.setAttribute('opacity', cap.toFixed(3));
  }

  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) { render(7.5); return; }

  var clock = 0, last = null, visible = true;
  var stage = document.getElementById('stage');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(stage);
  }
  function frame(now) {
    if (last === null) last = now;
    var dt = Math.min(.05, (now - last) / 1000);
    last = now;
    if (visible && !document.hidden) { clock += dt; render(clock); }
    requestAnimationFrame(frame);
  }
  render(0);
  requestAnimationFrame(frame);
})();
