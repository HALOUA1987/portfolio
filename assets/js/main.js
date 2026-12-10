(function () {
  var root = document.documentElement;

  // language toggle
  document.getElementById('lang-toggle').addEventListener('click', function () {
    var next = root.dataset.lang === 'fr' ? 'en' : 'fr';
    root.dataset.lang = next;
    root.lang = next;
    localStorage.setItem('lang', next);
  });

  // theme toggle
  document.getElementById('theme-toggle').addEventListener('click', function () {
    var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    localStorage.setItem('theme', next);
  });

  // hero: the circle of blame, then everyone points at the same person
  var art = document.querySelector('.hero-art');
  var svg = document.getElementById('circle');
  var btn = document.getElementById('reveal');
  var labels = btn.querySelectorAll('[data-alt]');
  labels.forEach(function (el) { el.dataset.base = el.textContent; });
  svg.classList.add('blame-anim');

  function setRevealed(on) {
    art.classList.toggle('revealed', on);
    svg.classList.toggle('revealed', on);
    svg.classList.toggle('blame-anim', !on);
    labels.forEach(function (el) { el.textContent = on ? el.dataset.alt : el.dataset.base; });
  }
  btn.addEventListener('click', function () { setRevealed(!art.classList.contains('revealed')); });

  // reveal automatically the first time the hero has been on screen for a moment
  var auto = setTimeout(function () { setRevealed(true); }, 4200);
  btn.addEventListener('click', function () { clearTimeout(auto); }, { once: true });
})();
