// ============================================
// Statistikas.lt - Main JavaScript
// ============================================

document.addEventListener('DOMContentLoaded', function() {
  initClouds();
  initTopicFromUrl();
  initFormHandling();
  initFooterYear();
  initInviewVideos();
});

// ============================================
// Demo videos load and play only while on screen; reduced motion gets controls
// ============================================
function initInviewVideos() {
  const videos = document.querySelectorAll('video[data-inview]');
  if (videos.length === 0) return;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still || !('IntersectionObserver' in window)) {
    videos.forEach((v) => { v.controls = true; });
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) target.play().catch(() => { target.controls = true; });
      else target.pause();
    });
  }, { threshold: 0.35 });
  videos.forEach((v) => observer.observe(v));
}

// ============================================
// Footer year stays current without a re-render
// ============================================
function initFooterYear() {
  document.querySelectorAll('.footer-year').forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
}

// ============================================
// Shape clouds: small shapes in four inks plus decomposed chart parts
// (empty axes, plain table grids, line series, legends) floating around
// the copy of heroes and the closing call to action. They only bob in place:
// no pointer push, no scroll link. Still for reduced motion.
// ============================================
const CLOUDS = [
  { sel: '.s-hero', density: 1 },
  { sel: '.page-hero', density: 0.55 },
  { sel: '.cta-band', density: 0.6 },
];

function initClouds() {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  CLOUDS.forEach(({ sel, density }) => {
    document.querySelectorAll(sel).forEach((el, n) => makeCloud(el, density, 7 + n * 13 + sel.length, still));
  });
}

function makeCloud(host, density, seed, still) {
  const COLORS = ['#2747D9', '#F2553D', '#FFC62E', '#2BB59A'];
  const INK = '#0E2235';
  const cv = document.createElement('canvas');
  cv.className = 'shape-cloud';
  cv.setAttribute('aria-hidden', 'true');
  host.classList.add('has-cloud');
  host.prepend(cv);
  const ctx = cv.getContext('2d');
  const rng = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };

  function shape(k, s) {
    const h = s / 2;
    ctx.beginPath();
    if (k === 0) ctx.arc(0, 0, h, 0, Math.PI * 2);
    else if (k === 1) ctx.rect(-h, -h, s, s);
    else if (k === 2) { ctx.moveTo(0, -h); ctx.lineTo(h, h * 0.8); ctx.lineTo(-h, h * 0.8); ctx.closePath(); }
    else if (k === 3) { ctx.arc(0, h * 0.4, h, Math.PI, 0); ctx.closePath(); }
    else if (k === 4) { ctx.moveTo(-h, h); ctx.arc(-h, h, s, -Math.PI / 2, 0); ctx.closePath(); }
    else { const r = s * 0.2; ctx.moveTo(-h + r, -r); ctx.arc(-h + r, 0, r, -Math.PI / 2, Math.PI / 2, true); ctx.lineTo(h - r, r); ctx.arc(h - r, 0, r, Math.PI / 2, -Math.PI / 2, true); ctx.closePath(); }
    ctx.fill();
  }

  // Chart parts as navy line art: 6 axes, 7 table grid, 9 line series, 10 legend
  function part(k, s, col) {
    const h = s / 2;
    ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.fillStyle = col;
    ctx.beginPath();
    if (k === 6) {
      ctx.moveTo(-h, -h); ctx.lineTo(-h, h); ctx.lineTo(h, h);
      for (let i = 1; i <= 3; i++) { const t = -h + i * s / 4; ctx.moveTo(t, h); ctx.lineTo(t, h + 5); ctx.moveTo(-h, t); ctx.lineTo(-h - 5, t); }
      ctx.stroke();
    } else if (k === 7) {
      const w = s, ht = s * 0.72, x0 = -w / 2, y0 = -ht / 2, row = ht / 4;
      ctx.rect(x0, y0, w, ht);
      for (let i = 1; i < 4; i++) { ctx.moveTo(x0, y0 + i * row); ctx.lineTo(x0 + w, y0 + i * row); }
      ctx.moveTo(x0 + w * 0.38, y0); ctx.lineTo(x0 + w * 0.38, y0 + ht);
      ctx.stroke();
    } else if (k === 9) {
      const pts = [[-h, h * 0.5], [-h * 0.35, -h * 0.1], [h * 0.25, h * 0.25], [h, -h * 0.6]];
      ctx.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach((q) => ctx.lineTo(q[0], q[1])); ctx.stroke();
      pts.forEach((q) => { ctx.beginPath(); ctx.arc(q[0], q[1], 4, 0, Math.PI * 2); ctx.fill(); });
    } else {
      for (let i = 0; i < 2; i++) {
        const y = -s * 0.18 + i * s * 0.36;
        ctx.fillStyle = i ? COLORS[(COLORS.indexOf(col) + 2) % 4] : col;
        ctx.fillRect(-h, y - 6, 12, 12); ctx.moveTo(-h + 20, y); ctx.lineTo(h, y);
      }
      ctx.stroke();
    }
  }

  let P = [], W = 0, H = 0, raf = 0, visible = true;

  function layout() {
    const dpr = Math.min(2, window.devicePixelRatio || 1), r = host.getBoundingClientRect();
    W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Keep clear of everything readable or clickable
    const pad = 16;
    const boxes = Array.from(host.querySelectorAll('h1, h2, p, nav, .eyebrow, .hero-actions, .cta-actions, a, img'))
      .map((e) => e.getBoundingClientRect())
      .filter((b) => b.width && b.height)
      .map((b) => ({ l: b.left - r.left - pad, r: b.right - r.left + pad, t: b.top - r.top - pad, b: b.bottom - r.top + pad }));
    const R = rng(seed), big = W < 700 ? 0.7 : 1;
    const N = Math.round(Math.max(24, Math.min(128, (W * H) / 7800)) * density);
    P = [];
    for (let i = 0; i < N; i++) {
      const isPart = R() < 0.2, s = (isPart ? 38 + R() * 26 : 14 + R() * 30) * big;
      let x, y, tries = 0, hit;
      do {
        x = W * (0.02 + 0.96 * R()); y = H * (0.03 + 0.94 * R()); tries++;
        hit = boxes.some((b) => x > b.l - s / 2 && x < b.r + s / 2 && y > b.t - s / 2 && y < b.b + s / 2);
      } while (hit && tries < 60);
      const k = isPart ? [6, 7, 9, 10][Math.floor(R() * 4)] : Math.floor(R() * 6);
      const rot = isPart ? (R() - 0.5) * 0.7 : R() * 6.28, ph = R() * 6.28, sp = 0.75 + R() * 0.5;
      if (!hit) P.push({ k, c: i % 4, x, y, s, r: rot, ph, sp });
    }
  }

  function draw(t) {
    const time = t / 1000, wob = still ? 0 : 6;
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'multiply';
    for (const p of P) {
      const x = p.x + Math.sin(time * 0.7 * p.sp + p.ph) * wob;
      const y = p.y + Math.cos(time * 0.6 * p.sp + p.ph) * wob;
      const r = p.r + (still ? 0 : Math.sin(time * 0.25 * p.sp + p.ph) * 0.18);
      ctx.save(); ctx.translate(x, y); ctx.rotate(r);
      if (p.k >= 6) part(p.k, p.s, COLORS[p.c]); else { ctx.fillStyle = COLORS[p.c]; shape(p.k, p.s); }
      ctx.restore();
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  function frame(t) { draw(t); if (!still && visible && !document.hidden) raf = requestAnimationFrame(frame); }
  function start() { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); }

  layout(); start();
  let rt = 0;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { layout(); start(); }, 150); });
  if (document.fonts) document.fonts.ready.then(() => { layout(); start(); });
  document.addEventListener('visibilitychange', start);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); else cancelAnimationFrame(raf); }).observe(host);
  }
}

// ============================================
// Contact page: preselect topic from ?tema=...
// ============================================
function initTopicFromUrl() {
  const params = new URLSearchParams(window.location.search);

  // Where the visitor came from (e.g. "analize-cta" from the free analysis tool,
  // or utm_* tags on Facebook links). Kept for the session so it survives the
  // visitor browsing a few pages before reaching the contact form.
  let source = params.get('saltinis') ||
    [params.get('utm_source'), params.get('utm_campaign')].filter(Boolean).join('-');
  // Stored only with consent (theme/consent.js); otherwise this page's URL is used.
  const remember = () => {
    try {
      if (!window.slapukaiLeisti?.()) sessionStorage.removeItem('saltinis');
      else if (source) sessionStorage.setItem('saltinis', source);
      else source = sessionStorage.getItem('saltinis');
    } catch (e) { /* storage blocked: use the URL value only */ }
  };
  remember();
  document.addEventListener('slapukai', remember);
  const sourceInput = document.querySelector('input[name="saltinis"]');
  if (source && sourceInput) sourceInput.value = source.slice(0, 60);

  const topic = params.get('tema');
  if (!topic) return;

  const input = document.querySelector(`input[name="tema"][value="${CSS.escape(topic)}"]`);
  if (input) input.checked = true;
}

// ============================================
// Contact form (Formspark) with inline feedback
// ============================================
function initFormHandling() {
  const forms = document.querySelectorAll('form[action*="submit-form.com"]');

  forms.forEach(form => {
    form.addEventListener('submit', async function(e) {
      e.preventDefault();

      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;

      submitBtn.innerHTML = '<span class="loading-spinner"></span> Siunčiama...';
      submitBtn.disabled = true;

      const data = new FormData(form);
      const topicLabel = form.querySelector('input[name="tema"]:checked')?.dataset.label;
      const fromTool = (data.get('saltinis') || '').toString().includes('analize');
      // Formspark takes JSON from scripts. The email settings (_email.*) must be nested
      // there, and empty fields would only clutter the message.
      const body = { _email: {} };
      data.forEach((value, name) => {
        if (value === '') return;
        if (name.startsWith('_email.')) body._email[name.slice(7)] = value;
        else body[name] = value;
      });
      if (topicLabel) body._email.subject = `Statistikas.lt užklausa: ${topicLabel}${fromTool ? ' (iš Analizės įrankio)' : ''}`;

      try {
        const response = await fetch(form.action, {
          method: 'POST',
          body: JSON.stringify(body),
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }
        });

        if (!response.ok) throw new Error('Form submission failed');

        showFormMessage(form, 'success', 'Ačiū! Žinutė gauta – netrukus su jumis susisieksiu.');
        form.reset();
      } catch (error) {
        showFormMessage(form, 'error', 'Nepavyko išsiųsti žinutės. Bandykite dar kartą arba rašykite info@statistikas.lt.');
      } finally {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
      }
    });
  });
}

function showFormMessage(form, type, message) {
  form.querySelectorAll('.form-message').forEach(el => el.remove());

  const messageEl = document.createElement('div');
  messageEl.className = `form-message form-message-${type}`;
  messageEl.setAttribute('role', 'status');
  messageEl.textContent = message;
  form.appendChild(messageEl);
}
