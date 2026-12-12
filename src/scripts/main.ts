/**
 * Client-side behaviour: scroll reveals, header state, theme, mobile menu,
 * lightbox gallery and the contact form. Runs on every page load, including
 * navigations handled by Astro's view transitions.
 */

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let cleanups: (() => void)[] = [];

function onPageLoad() {
  cleanups.forEach((fn) => fn());
  cleanups = [];
  setupReveal();
  setupHeader();
  setupTheme();
  setupMenu();
  setupCounters();
  setupParallax();
  setupLightbox();
  setupContactForm();
  setupScenes();
  trackView();
}

/* ---------------- Reveal on scroll ---------------- */
function setupReveal() {
  const els = document.querySelectorAll<HTMLElement>('[data-reveal], [data-wipe], [data-draw], [data-split]');
  if (reduceMotion() || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('in'));
    return;
  }
  /*
   * Elements hidden with clip-path (image wipes) have a zero-size intersection
   * in Chromium, so they would never be reported as visible. Observe their
   * unclipped parent instead and reveal the element when the parent shows up.
   */
  const targetFor = new Map<Element, HTMLElement>();
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          (targetFor.get(e.target) ?? e.target).classList.add('in');
          io.unobserve(e.target);
        }
      }
    },
    { threshold: 0.15, rootMargin: '0px 0px -8% 0px' },
  );
  els.forEach((el) => {
    const watch = el.hasAttribute('data-wipe') && el.parentElement ? el.parentElement : el;
    targetFor.set(watch, el);
    io.observe(watch);
  });
  // Safety net: never leave content hidden if an observer callback is missed.
  const fallback = window.setTimeout(() => {
    els.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('in');
    });
  }, 2500);
  cleanups.push(() => {
    io.disconnect();
    clearTimeout(fallback);
  });
}

/* ---------------- Header, progress bar, active section ---------------- */
function setupHeader() {
  const header = document.getElementById('site-header');
  const bar = document.getElementById('scroll-progress');
  let ticking = false;
  const update = () => {
    ticking = false;
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? h.scrollTop / max : 0})`;
    header?.toggleAttribute('data-scrolled', h.scrollTop > 30);
  };
  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  update();
  cleanups.push(() => window.removeEventListener('scroll', onScroll));

  const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-nav]')];
  const sections = links
    .map((l) => document.getElementById(l.dataset.nav!))
    .filter((s): s is HTMLElement => !!s);
  if (!sections.length) return;
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        links.forEach((l) => l.toggleAttribute('data-active', l.dataset.nav === e.target.id));
      }
    },
    { rootMargin: '-45% 0px -50% 0px' },
  );
  sections.forEach((s) => io.observe(s));
  cleanups.push(() => io.disconnect());
}

/* ---------------- Theme ---------------- */
function setupTheme() {
  document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach((btn) => {
    const onClick = () => {
      const root = document.documentElement;
      const next = root.dataset.theme === 'light' ? 'dark' : 'light';
      const apply = () => {
        root.dataset.theme = next;
        try {
          localStorage.setItem('theme', next);
        } catch {}
      };
      const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
      if (doc.startViewTransition && !reduceMotion()) doc.startViewTransition(apply);
      else apply();
    };
    btn.addEventListener('click', onClick);
    cleanups.push(() => btn.removeEventListener('click', onClick));
  });
}

/* ---------------- Mobile menu ---------------- */
function setupMenu() {
  const menu = document.getElementById('mobile-menu');
  const openBtn = document.querySelector<HTMLButtonElement>('[data-menu-open]');
  const closeBtn = document.querySelector<HTMLButtonElement>('[data-menu-close]');
  if (!menu || !openBtn || !closeBtn) return;
  const set = (open: boolean) => {
    menu.toggleAttribute('data-open', open);
    openBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) closeBtn.focus();
  };
  const onKey = (e: KeyboardEvent) => e.key === 'Escape' && menu.hasAttribute('data-open') && set(false);
  openBtn.addEventListener('click', () => set(true));
  closeBtn.addEventListener('click', () => set(false));
  menu.querySelectorAll('[data-menu-link]').forEach((a) => a.addEventListener('click', () => set(false)));
  document.addEventListener('keydown', onKey);
  cleanups.push(() => {
    document.removeEventListener('keydown', onKey);
    document.body.style.overflow = '';
  });
}

/* ---------------- Number counters ---------------- */
function setupCounters() {
  const els = document.querySelectorAll<HTMLElement>('[data-count]');
  if (reduceMotion()) return;
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      const el = e.target as HTMLElement;
      const raw = el.dataset.count ?? '';
      const n = parseInt(raw, 10);
      if (Number.isNaN(n)) continue;
      const suffix = raw.slice(String(n).length);
      const start = performance.now();
      const step = (now: number) => {
        const p = Math.min((now - start) / 1600, 1);
        el.textContent = Math.round(n * (1 - Math.pow(1 - p, 4))) + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
  });
  els.forEach((el) => io.observe(el));
  cleanups.push(() => io.disconnect());
}

/* ---------------- Subtle parallax ---------------- */
function setupParallax() {
  const els = [...document.querySelectorAll<HTMLElement>('[data-parallax]')];
  if (!els.length || reduceMotion() || !window.matchMedia('(min-width: 1024px)').matches) return;
  let ticking = false;
  const update = () => {
    ticking = false;
    const vh = window.innerHeight;
    for (const el of els) {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) continue;
      const speed = parseFloat(el.dataset.parallax || '0.08');
      const offset = (r.top + r.height / 2 - vh / 2) * -speed;
      el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    }
  };
  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  update();
  cleanups.push(() => window.removeEventListener('scroll', onScroll));
}

/* ---------------- Lightbox gallery ---------------- */
function setupLightbox() {
  const dialog = document.getElementById('lightbox') as HTMLDialogElement | null;
  if (!dialog) return;
  const img = dialog.querySelector<HTMLImageElement>('[data-lb-img]')!;
  const caption = dialog.querySelector<HTMLElement>('[data-lb-caption]')!;
  const count = dialog.querySelector<HTMLElement>('[data-lb-count]')!;
  const prev = dialog.querySelector<HTMLButtonElement>('[data-lb-prev]')!;
  const next = dialog.querySelector<HTMLButtonElement>('[data-lb-next]')!;
  let items: HTMLElement[] = [];
  let index = 0;
  let opener: HTMLElement | null = null;

  const show = (i: number) => {
    index = (i + items.length) % items.length;
    const item = items[index];
    img.style.opacity = '0';
    const src = item.dataset.full ?? item.querySelector('img')?.currentSrc ?? '';
    const loader = new Image();
    loader.onload = () => {
      img.src = src;
      img.alt = item.dataset.caption ?? '';
      img.style.opacity = '1';
    };
    loader.src = src;
    caption.textContent = item.dataset.caption ?? '';
    count.textContent = `${String(index + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
    const multi = items.length > 1;
    prev.hidden = !multi;
    next.hidden = !multi;
  };

  const onTrigger = (e: Event) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-lightbox]');
    if (!t || !t.dataset.lightbox) return;
    e.preventDefault();
    items = [...document.querySelectorAll<HTMLElement>(`[data-lightbox="${CSS.escape(t.dataset.lightbox)}"]`)];
    opener = t;
    dialog.showModal();
    show(items.indexOf(t));
  };
  const onKey = (e: KeyboardEvent) => {
    if (!dialog.open) return;
    if (e.key === 'ArrowRight') show(index + 1);
    if (e.key === 'ArrowLeft') show(index - 1);
  };
  let touchX = 0;
  const onTouchStart = (e: TouchEvent) => (touchX = e.touches[0].clientX);
  const onTouchEnd = (e: TouchEvent) => {
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
  };
  const onClose = () => opener?.focus();
  const onBackdrop = (e: MouseEvent) => {
    if (e.target === dialog || (e.target as HTMLElement).hasAttribute('data-lb-stage')) dialog.close();
  };

  document.addEventListener('click', onTrigger);
  document.addEventListener('keydown', onKey);
  prev.onclick = () => show(index - 1);
  next.onclick = () => show(index + 1);
  dialog.querySelector<HTMLButtonElement>('[data-lb-close]')!.onclick = () => dialog.close();
  dialog.addEventListener('click', onBackdrop);
  dialog.addEventListener('close', onClose);
  dialog.addEventListener('touchstart', onTouchStart, { passive: true });
  dialog.addEventListener('touchend', onTouchEnd);
  cleanups.push(() => {
    document.removeEventListener('click', onTrigger);
    document.removeEventListener('keydown', onKey);
    if (dialog.open) dialog.close();
  });
}

/* ---------------- Contact form ---------------- */
function setupContactForm() {
  const form = document.querySelector<HTMLFormElement>('[data-contact-form]');
  if (!form) return;
  const status = form.querySelector<HTMLElement>('[data-form-status]')!;
  const submit = form.querySelector<HTMLButtonElement>('[type="submit"]')!;
  const msg = (key: string) => form.dataset[key] ?? '';
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const validate = (field: HTMLInputElement | HTMLTextAreaElement) => {
    const value = field.value.trim();
    let error = '';
    if (field.required && !value) error = msg('required');
    else if (field.type === 'email' && value && !emailRe.test(value)) error = msg('invalidEmail');
    else if (field.name === 'message' && value.length > 0 && value.length < 10) error = msg('tooShort');
    const out = form.querySelector<HTMLElement>(`[data-error-for="${field.name}"]`);
    if (out) out.textContent = error;
    field.setAttribute('aria-invalid', String(!!error));
    return !error;
  };

  const fields = [...form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input:not([type=hidden]), textarea')];
  fields.forEach((f) => {
    f.addEventListener('blur', () => f.value && validate(f));
    f.addEventListener('input', () => f.getAttribute('aria-invalid') === 'true' && validate(f));
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const honeypot = form.querySelector<HTMLInputElement>('[name="_gotcha"]');
    if (honeypot?.value) return;
    const results = fields.map(validate);
    if (results.includes(false)) {
      fields[results.indexOf(false)].focus();
      return;
    }
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    delete data._gotcha;
    const endpoint = form.dataset.endpoint;

    if (!endpoint) {
      const body = `${data.message}\n\n— ${data.name} <${data.email}>`;
      window.location.href = `mailto:${form.dataset.to}?subject=${encodeURIComponent(data.subject || 'Portfolio')}&body=${encodeURIComponent(body)}`;
      status.textContent = msg('mailto');
      status.dataset.state = 'ok';
      return;
    }

    submit.disabled = true;
    const label = submit.querySelector('[data-label]');
    const original = label?.textContent;
    if (label) label.textContent = msg('sending');
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      status.textContent = msg('success');
      status.dataset.state = 'ok';
    } catch {
      status.textContent = msg('error');
      status.dataset.state = 'error';
    } finally {
      submit.disabled = false;
      if (label && original) label.textContent = original;
    }
  });
}

/* ---------------- 3D scenes (three.js, loaded on demand) ---------------- */
function setupScenes() {
  const hosts = [...document.querySelectorAll<HTMLElement>('[data-scene]')];
  if (!hosts.length || !('IntersectionObserver' in window)) return;
  const disposers: (() => void)[] = [];
  let alive = true;
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        const host = e.target as HTMLElement;
        import('./scenes').then(({ mount }) => {
          type Kind = Parameters<typeof mount>[1];
          if (!alive) return;
          disposers.push(mount(host, host.dataset.scene as Kind, reduceMotion()));
        });
      }
    },
    { rootMargin: '300px' },
  );
  hosts.forEach((h) => io.observe(h));
  cleanups.push(() => {
    alive = false;
    io.disconnect();
    disposers.forEach((d) => d());
  });
}

/* ---------------- Visit metrics (see /admin) ---------------- */
let entry = true;
function track(event: Record<string, unknown>) {
  navigator.sendBeacon?.('/api/track', JSON.stringify(event));
}
function trackView() {
  // document.referrer stays the same across view transitions, so it only counts once
  track({ type: 'view', path: location.pathname, entry, referrer: entry ? document.referrer : '' });
  entry = false;
}
document.addEventListener('click', (e) => {
  const link = (e.target as Element).closest?.('a[href^="/cv/"]');
  if (link) track({ type: 'cv', lang: document.documentElement.lang });
});

document.addEventListener('astro:page-load', onPageLoad);
