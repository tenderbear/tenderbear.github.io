import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initRail } from './rail';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;

// Scroll con inercia, sincronizado con el reloj de GSAP para que ScrollTrigger no se desfase
const lenis = reduce ? null : new Lenis({ lerp: 0.075, wheelMultiplier: 0.85, touchMultiplier: 1.4 });
if (lenis) {
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

function markRoot() {
  // El router reemplaza los atributos de <html> en cada navegación
  root.classList.add('js');
  root.classList.toggle('motion', !reduce);
  root.classList.toggle('lenis', Boolean(lenis));
}

function initReveals() {
  const items = gsap.utils.toArray<HTMLElement>('[data-reveal]');
  if (reduce) {
    gsap.set(items, { opacity: 1 });
    return;
  }
  gsap.set(items, { y: 14, filter: 'blur(6px)' });
  ScrollTrigger.batch(items, {
    start: 'top 92%',
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.1, ease: 'expo.out', stagger: 0.07 }),
  });
}

// Etiqueta que sigue al puntero sobre cualquier elemento con data-cursor
function initCursor() {
  const cursor = document.querySelector<HTMLElement>('.cursor');
  if (!cursor || !matchMedia('(hover: hover)').matches) {
    return;
  }
  const x = gsap.quickTo(cursor, 'x', { duration: 0.45, ease: 'power3' });
  const y = gsap.quickTo(cursor, 'y', { duration: 0.45, ease: 'power3' });
  addEventListener('pointermove', (e) => {
    x(e.clientX);
    y(e.clientY);
  });
  document.addEventListener('pointerover', (e) => {
    const target = (e.target as Element).closest<HTMLElement>('[data-cursor]');
    cursor.classList.toggle('is-on', Boolean(target));
    if (target) {
      cursor.textContent = target.dataset.cursor ?? '';
    }
  });
  document.addEventListener('astro:before-swap', () => cursor.classList.remove('is-on'));
}

let ctx: gsap.Context | undefined;

document.addEventListener('astro:after-swap', markRoot);
document.addEventListener('astro:before-swap', () => {
  ctx?.revert();
  ScrollTrigger.getAll().forEach((t) => t.kill());
});
document.addEventListener('astro:page-load', () => {
  markRoot();
  if (lenis) {
    lenis.resize();
    lenis.scrollTo(window.scrollY, { immediate: true, force: true });
  }
  ctx = gsap.context(() => {
    initReveals();
    initRail({ reduce, lenis });
  });
  requestAnimationFrame(() => ScrollTrigger.refresh());
});

markRoot();
initCursor();
