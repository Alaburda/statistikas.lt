// Google Analytics loads only after the visitor agrees. Used by every page of
// the site and by the free tools (/analize/, /imtis/, /planavimas/), so there is
// one choice for the whole domain. Any link to #slapukai opens the question again.
(function () {
  const GA_ID = 'G-DT3Y3KGPJQ';
  const KEY = 'slapuku-pasirinkimas';
  const MONTHS_6 = 180 * 24 * 60 * 60; // seconds
  const EN = document.documentElement.lang.toLowerCase().startsWith('en');
  const T = EN ? {
    label: 'Cookies',
    title: 'May I count your visit?',
    text: 'With Google Analytics cookies I would see which pages people read and where they come from. Google gets this data; cookies last up to 6 months. Change your mind any time: “Cookies” at the bottom of the page.',
    yes: 'Yes, count it', no: 'No, thanks',
  } : {
    label: 'Slapukai',
    title: 'Ar galiu skaičiuoti apsilankymus?',
    text: 'Su „Google Analytics“ slapukais matyčiau, kas skaitoma ir iš kur ateina lankytojai. Duomenis gauna „Google“, slapukai galioja iki 6 mėn. Persigalvoti galite bet kada: „Slapukai“ puslapio apačioje.',
    yes: 'Sutinku', no: 'Nesutinku',
  };

  let choice = read(); // 'yes', 'no' or null when not asked in the last 6 months
  let box = null;

  function read() {
    try {
      const c = JSON.parse(localStorage.getItem(KEY));
      return c && Date.now() - c.at < MONTHS_6 * 1000 && (c.choice === 'yes' || c.choice === 'no') ? c.choice : null;
    } catch (e) { return null; }
  }

  function decide(value) {
    choice = value;
    try { localStorage.setItem(KEY, JSON.stringify({ choice: value, at: Date.now() })); } catch (e) { /* asked again next time */ }
    close();
    apply();
    document.dispatchEvent(new CustomEvent('slapukai', { detail: value }));
  }

  function apply() {
    window['ga-disable-' + GA_ID] = choice !== 'yes';
    if (choice === 'yes') load(); else clearCookies();
  }

  function load() {
    if (window.gtag) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID, { cookie_expires: MONTHS_6, cookie_update: false });
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
  }

  // Also removes cookies set before the site started asking
  function clearCookies() {
    const host = location.hostname, domain = host.split('.').slice(-2).join('.');
    document.cookie.split(';').map((c) => c.split('=')[0].trim()).filter((n) => /^_ga(_|$)/.test(n)).forEach((n) => {
      ['', '; domain=' + host, '; domain=.' + domain].forEach((d) => { document.cookie = n + '=; path=/; max-age=0' + d; });
    });
  }

  function close() { if (box) box.remove(); box = null; }

  function ask(focus) {
    close();
    box = document.createElement('div');
    // A shadow root keeps the site's and the tools' styles out
    const root = box.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>
      section{position:fixed;z-index:2000;left:16px;bottom:16px;width:min(320px,calc(100vw - 32px));max-height:calc(100vh - 32px);overflow:auto;box-sizing:border-box;padding:16px 18px;background:#fff;color:#0E2235;border:1.5px solid #0E2235;border-radius:20px;font:400 14px/1.45 'Instrument Sans',system-ui,sans-serif;text-align:left}
      h2{margin:0 0 6px;font:800 18px/1.2 'Bricolage Grotesque','Instrument Sans',system-ui,sans-serif;letter-spacing:-.02em}
      p{margin:0 0 12px;color:#46586B}
      div{display:grid;grid-template-columns:1fr 1fr;gap:10px}
      button{min-height:44px;padding:0 12px;border:1.5px solid #0E2235;border-radius:999px;background:#fff;color:#0E2235;font:600 15px/1.2 'Instrument Sans',system-ui,sans-serif;cursor:pointer}
      button:hover{background:#0E2235;color:#fff}
      button:focus-visible{outline:3px solid #2747D9;outline-offset:2px}
      @media(max-width:480px){section{left:12px;bottom:12px;width:calc(100vw - 24px)}}
      @media print{section{display:none}}
    </style><section aria-label="${T.label}"><h2>${T.title}</h2><p>${T.text}</p><div><button type="button" data-c="no">${T.no}</button><button type="button" data-c="yes">${T.yes}</button></div></section>`;
    root.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => decide(b.dataset.c)));
    document.body.appendChild(box);
    if (focus) root.querySelector('button').focus();
  }

  // Capture phase: the calculator keeps its state in the address after #
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href$="#slapukai"]');
    if (!a) return;
    e.preventDefault();
    e.stopPropagation();
    ask(true);
  }, true);

  window.slapukaiLeisti = () => choice === 'yes';
  apply();
  if (choice === null) ask(false);
})();
