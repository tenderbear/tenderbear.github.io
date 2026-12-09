import gsap from 'gsap';
import type Lenis from 'lenis';

interface Options {
  reduce: boolean;
  lenis: Lenis | null;
}

// Carrusel anclado: el scroll vertical recorre todos los proyectos antes de seguir con la página
export function initRail({ reduce, lenis }: Options) {
  const rail = document.querySelector<HTMLElement>('[data-rail]');
  if (!rail || reduce) {
    return;
  }
  const pin = rail.querySelector<HTMLElement>('[data-pin]')!;
  const track = rail.querySelector<HTMLElement>('[data-track]')!;
  const slides = gsap.utils.toArray<HTMLAnchorElement>('.slide', track);
  const titleOut = rail.querySelector<HTMLElement>('[data-title-out]')!;
  const subOut = rail.querySelector<HTMLElement>('[data-sub-out]')!;

  // Se mide hasta el borde del último proyecto más el padding derecho: scrollWidth no cuenta ese padding en flex
  const dist = () => {
    const last = slides[slides.length - 1];
    const padRight = parseFloat(getComputedStyle(track).paddingRight);
    return Math.max(0, last.offsetLeft + last.offsetWidth + padRight - window.innerWidth);
  };
  let current = 0;

  function setActive(i: number) {
    if (i === current) {
      return;
    }
    current = i;
    titleOut.textContent = slides[i].dataset.title ?? '';
    subOut.textContent = slides[i].dataset.sub ?? '';
    gsap.fromTo(
      [titleOut, subOut],
      { y: 8, opacity: 0, filter: 'blur(4px)' },
      { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.6, ease: 'expo.out', stagger: 0.04, overwrite: true },
    );
  }

  const scroll = gsap.to(track, {
    x: () => -dist(),
    ease: 'none',
    scrollTrigger: {
      trigger: rail,
      pin,
      start: 'top top',
      end: () => `+=${dist()}`,
      // el carrusel alcanza al scroll con un leve retraso, en vez de ir pegado a la rueda
      scrub: 0.8,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        setActive(Math.round(self.progress * (slides.length - 1)));
      },
    },
  });

  // Paralaje leve del arte dentro de cada proyecto mientras cruza la pantalla
  slides.forEach((slide) => {
    gsap.fromTo(
      slide.querySelector('[data-parallax]'),
      { xPercent: -5 },
      {
        xPercent: 5,
        ease: 'none',
        scrollTrigger: { trigger: slide, containerAnimation: scroll, start: 'left right', end: 'right left', scrub: 0.8 },
      },
    );
  });

  // Con teclado: al enfocar un proyecto, llevar el scroll hasta él
  slides.forEach((slide, i) =>
    slide.addEventListener('focus', () => {
      const st = scroll.scrollTrigger!;
      const target = st.start + (i / (slides.length - 1)) * (st.end - st.start);
      if (lenis) {
        lenis.scrollTo(target, { immediate: true });
      } else {
        window.scrollTo({ top: target });
      }
    }),
  );
}
