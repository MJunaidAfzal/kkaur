/* KKaur Transport Ltd — site interactions */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  const body = document.body;

  /* ---------- London skyline image (white on dark, black on light) ---------- */
  $$('.skyline').forEach(el => el.innerHTML = `<img class="sky-img" src="img/skyline-${el.classList.contains('ct-sky') ? 'k' : 'w'}.webp" alt="" aria-hidden="true">`);

  /* ---------- buttons: duplicate label for the roll effect ---------- */
  $$('.btn .bt').forEach(bt => { const t = bt.textContent.trim(); bt.innerHTML = `<span>${t}</span><span aria-hidden="true">${t}</span>`; });

  /* ---------- services: inline preview for phones/tablets ---------- */
  $$('.row').forEach(r => r.insertAdjacentHTML('beforeend', `<div class="rp"><div><figure class="fr"><img src="${r.dataset.img}" alt="" loading="lazy"></figure><p>${r.dataset.t}</p></div></div>`));
  const pvImgs = $('#pvImgs'), pvN = $('#pvN'), pvT = $('#pvT');
  const imgCache = {};
  $$('.row').forEach((r, i) => {
    if (!imgCache[r.dataset.img]) { const im = new Image(); im.src = r.dataset.img; im.alt = ''; imgCache[r.dataset.img] = im; if (i) pvImgs.append(im); else imgCache[r.dataset.img] = $('img', pvImgs); }
  });
  const setRow = r => {
    $$('.row').forEach(x => x.classList.toggle('on', x === r));
    $$('img', pvImgs).forEach(im => im.classList.toggle('on', im === imgCache[r.dataset.img]));
    pvN.textContent = $('.n', r).textContent; pvT.textContent = r.dataset.t;
  };
  $$('.row').forEach(r => { r.addEventListener('mouseenter', () => matchMedia('(min-width:1101px)').matches && setRow(r)); r.addEventListener('click', () => { setRow(r); hasGsap && setTimeout(() => ScrollTrigger.refresh(), 650); }); });

  /* ---------- quick quote ---------- */
  const qq = $('#quote'), step = $('#qqStep');
  const check = ids => ids.every(id => { const i = $(id), ok = i.value.trim().length > 1; i.parentElement.classList.toggle('err', !ok); return ok; });
  const shake = () => hasGsap && gsap.fromTo(qq, { x: -8 }, { x: 0, duration: .7, ease: 'elastic.out(1,.3)' });
  const show = n => { $$('.qq-s', qq).forEach(s => s.classList.toggle('on', s.dataset.s == n)); step.textContent = n + ' / 2'; hasGsap && gsap.from($$(`.qq-s[data-s="${n}"] > *`, qq), { y: 16, opacity: 0, duration: .5, stagger: .05, ease: 'power3.out' }); };
  $('#qqNext').addEventListener('click', () => check(['#qc', '#qd']) ? show(2) : shake());
  $('#qqBack').addEventListener('click', () => show(1));
  qq.addEventListener('submit', e => { e.preventDefault(); check(['#qn', '#qe']) ? qq.classList.add('sent') : shake(); });
  $$('.fld input', qq).forEach(i => i.addEventListener('input', () => i.parentElement.classList.remove('err')));

  /* ---------- mobile menu ---------- */
  let lenis = null;
  const burger = $('#burger');
  const setMenu = o => { body.classList.toggle('menu-open', o); burger.setAttribute('aria-expanded', o); if (lenis) o ? lenis.stop() : lenis.start(); };
  burger.addEventListener('click', () => setMenu(!body.classList.contains('menu-open')));

  /* ---------- fleet reel: auto-scroll + drag ---------- */
  const reel = $('#reel'), reelT = $('#reelT');
  [...reelT.children].forEach(n => { const c = n.cloneNode(true); c.setAttribute('aria-hidden', 'true'); reelT.append(c); });

  if (!hasGsap) {
    document.documentElement.classList.remove('js'); $('#loader').remove(); body.classList.remove('is-loading');
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', () => setMenu(false)));
    reel.style.overflowX = 'auto'; return;
  }
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- smooth scroll ---------- */
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); lenis.stop();
  }
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) return; const el = $(id); if (!el) return;
    e.preventDefault(); setMenu(false);
    const off = id === '#quote' ? -(parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav')) + 16) : 0;
    if (lenis) lenis.scrollTo(id === '#top' ? 0 : el, { offset: off, duration: 1.5 }); else el.scrollIntoView({ behavior: 'smooth' });
  }));

  // reel motion
  { let x = 0, half = 0, v = 1, boost = 0, down = false, sx = 0, sxv = 0;
    const measure = () => half = reelT.scrollWidth / 2; measure(); addEventListener('resize', measure); addEventListener('load', measure);
    if (lenis) lenis.on('scroll', e => boost = Math.min(5, Math.abs(e.velocity) * .3));
    reel.addEventListener('pointerdown', e => { down = true; sx = e.clientX; reel.classList.add('drag'); reel.setPointerCapture(e.pointerId); });
    reel.addEventListener('pointermove', e => { if (!down) return; const d = e.clientX - sx; sx = e.clientX; x += d; sxv = d; });
    const up = () => { down = false; reel.classList.remove('drag'); };
    reel.addEventListener('pointerup', up); reel.addEventListener('pointercancel', up);
    reel.addEventListener('mouseenter', () => v = .25); reel.addEventListener('mouseleave', () => v = 1);
    let cur = 1;
    gsap.ticker.add((t, dt) => {
      if (reduce) return;
      cur += ((v + boost) - cur) * .06; boost *= .93;
      if (!down) { x -= .05 * dt * cur; x += sxv; sxv *= .9; }
      if (half) { if (-x >= half) x += half; if (x > 0) x -= half; }
      reelT.style.transform = `translate3d(${x}px,0,0)`;
    });
  }

  /* ---------- split headings into words ---------- */
  const split = el => {
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const f = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(p => { if (!p) return; if (/^\s+$/.test(p)) return f.append(' ');
          const o = document.createElement('span'); o.className = 'wo'; const i = document.createElement('span'); i.className = 'wi'; i.textContent = p; o.append(i); f.append(o); });
        n.replaceWith(f);
      } else if (n.nodeType === 1 && n.tagName !== 'svg') walk(n);
    });
    walk(el); return $$('.wi', el);
  };
  const heads = $$('.sw').map(h => ({ h, w: split(h) }));
  heads.forEach(({ w }) => gsap.set(w, { yPercent: 110 }));
  const ups = $$('.rv, .fl-hd>p, .cv, .facts>div, .ct-list a');
  gsap.set($$('.rv, .fl-hd>p, .cv'), { opacity: 0, y: 36 });

  /* ---------- loader ---------- */
  function loader(done) {
    const num = $('#ldNum'), p = { v: 0 };
    const sky = $('.ld-sky img');
    gsap.set(sky, { clipPath: 'inset(100% 0 0 0)', y: 30 });
    gsap.set('.ld-cr', { y: -40, opacity: 0, scale: .6, rotation: -12 });
    gsap.set('.ld-m>*', { yPercent: 110 });
    let loaded = document.readyState === 'complete'; addEventListener('load', () => loaded = true, { once: true });
    const tl = gsap.timeline();
    tl.to('.ld-cr', { y: 0, opacity: 1, scale: 1, rotation: 0, duration: .8, ease: 'back.out(1.8)' }, .05)
      .to('.ld-m>*', { yPercent: 0, duration: .7, stagger: .1, ease: 'power4.out' }, .25)
      .to(sky, { clipPath: 'inset(0% 0 0 0)', y: 0, duration: 1.1, ease: 'power4.out' }, .25)
      .to(p, { v: 100, duration: 1.3, ease: 'power1.inOut', onUpdate: () => num.textContent = Math.round(p.v) }, 0)
      .add(() => { if (loaded) return; tl.pause(); const go = () => tl.resume(); addEventListener('load', go, { once: true }); setTimeout(go, 1200); })
      .to('.ld-c', { y: -30, opacity: 0, duration: .45, ease: 'power3.in' }, '+=.05')
      .to('.ld-sky', { y: 50, opacity: 0, duration: .45, ease: 'power3.in' }, '<')
      .add(() => { body.classList.remove('is-loading'); done(); }, '-=.05')
      .to('#loader', { clipPath: 'inset(0 0 100% 0)', duration: .85, ease: 'power4.inOut' }, '-=.05')
      .add(() => $('#loader').remove());
    if (reduce) tl.progress(1);
  }

  /* ---------- hero intro ---------- */
  function heroIn() {
    if (lenis) lenis.start();
    const sky = $('#heroSky img');
    gsap.set(sky, { clipPath: 'inset(100% 0 0 0)', y: 40 });
    const tl = gsap.timeline({ delay: .25, defaults: { ease: 'power4.out' } });
    tl.fromTo('.trailer', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.3, ease: 'power4.inOut' })
      .to('.h-title .ln>span', { y: 0, duration: 1.2, stagger: .1 }, .7)
      .fromTo('.hero .h-in', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1, stagger: .07 }, .85)
      .fromTo('.t-pic', { clipPath: 'inset(100% 0 0 0 round 12px)', y: 40 }, { clipPath: 'inset(0% 0 0 0 round 12px)', y: 0, duration: 1.3 }, .9)
      .from('.t-pic img', { scale: 1.25, duration: 1.8, ease: 'power3.out' }, .9)
      .to(sky, { clipPath: 'inset(0% 0 0 0)', y: 0, duration: 1.5, ease: 'power4.out' }, .8);
  }

  /* ---------- nav ---------- */
  const nav = $('#nav'); let lastY = 0;
  const onScroll = y => {
    nav.classList.toggle('scrolled', y > 20);
    if (!body.classList.contains('menu-open')) { if (y > lastY + 2 && y > 600) nav.classList.add('hide'); else if (y < lastY - 2) nav.classList.remove('hide'); }
    lastY = y;
  };
  if (lenis) lenis.on('scroll', e => onScroll(e.scroll)); else addEventListener('scroll', () => onScroll(scrollY), { passive: true });

  /* ---------- scroll effects ---------- */
  function scrollFx() {
    heads.forEach(({ h, w }) => gsap.to(w, { yPercent: 0, duration: 1.15, stagger: .04, ease: 'power4.out', scrollTrigger: { trigger: h, start: 'top 88%', once: true } }));
    ScrollTrigger.batch($$('.rv, .fl-hd>p, .cv'), { start: 'top 90%', once: true, onEnter: b => gsap.to(b, { opacity: 1, y: 0, duration: 1.1, stagger: .09, ease: 'power3.out', overwrite: true }) });
    gsap.from('.reel .fr', { y: 80, opacity: 0, duration: 1.2, stagger: .07, ease: 'power3.out', scrollTrigger: { trigger: '#reel', start: 'top 88%', once: true } });
    gsap.from('.row', { y: 24, opacity: 0, duration: .8, stagger: .05, ease: 'power3.out', scrollTrigger: { trigger: '#rows', start: 'top 85%', once: true } });
    gsap.from('.ct-list a', { x: 40, opacity: 0, duration: .9, stagger: .08, ease: 'power3.out', scrollTrigger: { trigger: '.ct-list', start: 'top 85%', once: true } });
    gsap.from('.vals>div', { y: 30, opacity: 0, duration: .9, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger: '.vals', start: 'top 88%', once: true } });

    if (reduce) return;
    const mm = gsap.matchMedia();
    // hero: skyline + ribs drift as you leave
    gsap.to('#heroSky', { y: 40, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.ribs', { x: -120, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.t-copy', { y: -50, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    // inner image parallax (stock photos sit in oversized .px wrappers)
    $$('.px').forEach(px => gsap.fromTo(px, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: px.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
    // events photos float at different speeds (desktop/tablet)
    mm.add('(min-width:761px)', () => {
      $$('[data-sp]').forEach(el => { if (el.classList.contains('ribs')) return; const sp = parseFloat(el.dataset.sp); gsap.fromTo(el, { y: () => -sp * innerHeight * .5 }, { y: () => sp * innerHeight * .5, ease: 'none', scrollTrigger: { trigger: el.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } }); });
      // services: active row follows scroll
      const rows = $$('.row');
      rows.forEach(r => ScrollTrigger.create({ trigger: r, start: 'top 55%', end: 'bottom 55%', onToggle: s => s.isActive && matchMedia('(min-width:1101px)').matches && setRow(r) }));
    });
    // statement row slides with scroll
    const st = $('#stRow');
    gsap.fromTo(st, { x: () => innerWidth * .1 }, { x: () => -(st.scrollWidth - innerWidth * .9), ease: 'none', scrollTrigger: { trigger: '.statement', start: 'top bottom', end: 'bottom top', scrub: .6, invalidateOnRefresh: true } });
    // contact skyline builds as you arrive
    const fsky = $('#footSky img');
    gsap.set(fsky, { clipPath: 'inset(100% 0 0 0)', y: 40 });
    const ftl = gsap.timeline({ paused: true })
      .to(fsky, { clipPath: 'inset(0% 0 0 0)', y: 0, duration: 1.5, ease: 'power4.out' });
    ScrollTrigger.create({ trigger: '#footSky', start: 'top 92%', once: true, onEnter: () => ftl.play() });
  }

  /* ---------- active nav link ---------- */
  ['services', 'fleet', 'events', 'warehouse', 'coverage', 'about'].forEach(id => ScrollTrigger.create({ trigger: '#' + id, start: 'top 45%', end: 'bottom 45%', refreshPriority: -1,
    onToggle: s => $$(`.links a[href="#${id}"]`).forEach(a => a.classList.toggle('on', s.isActive)) }));

  scrollFx();
  loader(heroIn);
  addEventListener('load', () => ScrollTrigger.refresh());
})();
