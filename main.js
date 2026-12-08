(() => {
  const rail = document.querySelector('.rail');
  const track = document.getElementById('track');
  const slides = [...track.children];
  const title = document.getElementById('title'), sub = document.getElementById('sub');
  const count = document.getElementById('count'), bar = document.getElementById('bar');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) { document.documentElement.classList.add('static'); }

  let dist = 0, current = -1;

  function layout(){
    if (reduce) return;
    // recorrido horizontal = lo que el track sobresale del viewport
    dist = Math.max(0, track.scrollWidth - window.innerWidth);
    rail.style.height = (window.innerHeight + dist) + 'px';
    update();
  }

  function setActive(i){
    if (i === current) return;
    current = i;
    const s = slides[i];
    title.textContent = s.dataset.title;
    sub.textContent = s.dataset.sub;
    count.textContent = (i + 1) + '/' + slides.length;
  }

  function update(){
    const start = rail.offsetTop;
    const p = dist ? Math.min(1, Math.max(0, (window.scrollY - start) / dist)) : 0;
    track.style.transform = `translate3d(${-p * dist}px,0,0)`;
    bar.style.transform = `scaleX(${p})`;
    // proyecto activo = el más cercano a la columna de texto
    const anchor = window.innerWidth * 0.35;
    let best = 0, bestD = Infinity;
    slides.forEach((s, i) => {
      const r = s.getBoundingClientRect();
      const d = Math.abs(r.left + r.width / 2 - anchor - r.width * .15);
      if (d < bestD) { bestD = d; best = i; }
    });
    setActive(p >= 0.995 ? slides.length - 1 : best);
  }

  // con teclado: al enfocar un slide, llevar el scroll a su posición
  slides.forEach((s, i) => s.addEventListener('focus', () => {
    if (reduce || !dist) return;
    const target = rail.offsetTop + (i / (slides.length - 1)) * dist;
    window.scrollTo({ top: target });
  }));

  let ticking = false;
  addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(() => { update(); ticking = false; }); ticking = true; }
  }, { passive: true });
  addEventListener('resize', layout);
  addEventListener('load', layout);
  layout();
  setActive(0);
})();
