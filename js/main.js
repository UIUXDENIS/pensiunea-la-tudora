/* Pensiunea „La Tudora” */
(() => {
const GAZDA = { telefon: '+37368196250', email: 'dorsidor2020@gmail.com' };
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const linistit = matchMedia('(prefers-reduced-motion: reduce)');
const strans = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const amestec = (a, b, k) => a + (b - a) * k;
const lin = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
/* o singură animație de valoare, care poate fi întreruptă oricând */
function trece(dela, la, ms, pas, gata) {
  let id, t0; if (linistit.matches || !ms) { pas(la); gata?.(); return () => {}; }
  const f = t => { t0 ??= t; const k = strans((t - t0) / ms); pas(amestec(dela, la, 1 - (1 - k) ** 4)); if (k < 1) id = requestAnimationFrame(f); else gata?.(); };
  id = requestAnimationFrame(f); return () => cancelAnimationFrame(id);
}

/* ───────── meniul de pe telefon ───────── */
{
  const b = $('.meniu'), m = $('#legaturi');
  const pune = d => { b.setAttribute('aria-expanded', d); m.classList.toggle('deschis', d); };
  b.addEventListener('click', () => pune(b.getAttribute('aria-expanded') !== 'true'));
  m.addEventListener('click', e => e.target.closest('a') && pune(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && m.classList.contains('deschis')) { pune(false); b.focus(); } });
  document.addEventListener('pointerdown', e => { if (!e.target.closest('.cap')) pune(false); });
}

/* ───────── soarele la Tudora (formulele NOAA) ───────── */
const RAD = Math.PI / 180, LAT = 46.4404, LON = 30.0339;
function cerul(an, luna, zi) {
  const utc = Date.UTC(an, luna - 1, zi), n = Math.floor((utc - Date.UTC(an, 0, 0)) / 864e5), g = 2 * Math.PI / 365 * (n - 1);
  const ec = 229.18 * (.000075 + .001868 * Math.cos(g) - .032077 * Math.sin(g) - .014615 * Math.cos(2 * g) - .040849 * Math.sin(2 * g));
  const de = .006918 - .399912 * Math.cos(g) + .070257 * Math.sin(g) - .006758 * Math.cos(2 * g) + .000907 * Math.sin(2 * g) - .002697 * Math.cos(3 * g) + .00148 * Math.sin(3 * g);
  const amiaza = new Date(utc + 432e5), loc = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Chisinau', hour: '2-digit', hourCycle: 'h23' }).format(amiaza);
  const fus = (Number(loc) - 12) * 60;
  const ha = Math.acos(Math.cos(90.833 * RAD) / (Math.cos(LAT * RAD) * Math.cos(de)) - Math.tan(LAT * RAD) * Math.tan(de)) / RAD;
  return {
    rasarit: 720 - 4 * (LON + ha) - ec + fus, apus: 720 - 4 * (LON - ha) - ec + fus,
    inaltime: min => { const h = ((min - fus + ec + 4 * LON) / 4 - 180) * RAD; return Math.asin(Math.sin(LAT * RAD) * Math.sin(de) + Math.cos(LAT * RAD) * Math.cos(de) * Math.cos(h)) / RAD; }
  };
}
const ora = m => { m = Math.round(m); return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
const aziLaTudora = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Chisinau', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()).split('-').map(Number);
{ const e = $('[data-soare-azi]'); $('[data-apus-azi]').textContent = ora(cerul(...aziLaTudora()).apus); e.hidden = false; }

/* ───────── râul și curtea ───────── */
{
  const sectiune = $('[data-rau]'), scena = $('[data-scena]'), img = $('[data-foto]'), nume = $('[data-nume]'), bara = $('[data-bara]'), harta = $('[data-harta]'), cap = $('[data-cap]');
  const LOCURI = {
    nistru: { uv: [.52, .51], z: 1.05, foto: ['duboaie', 700, 1500], poz: '50% 88%', titlu: 'Nistrul', text: 'Barca de lemn de aici se numește duboaie. Pescuitul e gratuit.' },
    foisor: { uv: [.496, .647], z: 1.55, foto: ['vale', 800, 1600], poz: '50% 70%', titlu: 'Foișorul', text: 'Are acoperiș de stuf și stă în luncă, aproape de apă, lângă gardul de nuiele.' },
    claia: { uv: [.5456, .795], z: 1.65, foto: ['cununi', 800, 1600], poz: '50% 60%', titlu: 'Claia de fân', text: 'Lângă claie, în iarbă, se împletesc coronițe din flori de câmp.' },
    casa: { uv: [.597, .779], z: 1.65, foto: ['casa', 700, 1600], poz: '50% 60%', titlu: 'Casa cu mese', text: 'Aici se mănâncă, sub acoperiș de stuf, cu geamuri mari spre luncă.' },
    cerdac: { uv: [.591, .829], z: 1.8, foto: ['cerdac', 700, 1400], poz: '50% 42%', titlu: 'Căsuța cu mansardă', text: 'Din bârne, cu cerdac și perdele albe. Costă 2 000 de lei pe noapte pentru doi.' },
    iaz: { uv: [.575, .842], z: 1.95, foto: ['nuferi', 600, 1024], poz: '50% 80%', titlu: 'Iazul cu nuferi', text: 'Contururile albe de lângă căsuță sunt marginile lui de piatră. Vara înfloresc nuferii.' }
  };
  const ordine = Object.keys(LOCURI), ace = Object.fromEntries($$('[data-loc]').map(b => [b.dataset.loc, b]));
  let W = 1, H = 1, s0 = 1, hFisa = 190, ales = null, apa = null, cadru = 0, tAnt = 0, inVedere = true, inHarta = false, litera = 1, primul = true;
  const cam = { x: .5, y: .4, s: 1 };

  const limiteaza = c => { const hw = W / 2 / c.s, hh = H / 2 / (c.s * .5625); c.x = strans(c.x, hw, 1 - hw); c.y = strans(c.y, hh, 1 - hh); return c; };
  const pe = (uv, s, ax, ay) => limiteaza({ s, x: uv[0] - (ax - .5) * W / s, y: uv[1] - (ay - .5) * H / (s * .5625) });
  const inalt = () => W / H < .9;
  const sus = () => ({ s: s0, x: .5, y: .3 + .2 * H / (s0 * .5625) });
  const sCurte = () => inalt() ? Math.max(Math.min(Math.max((hFisa + 34) / .0889, H / .5625 / .62), (H - 28) / .2745), W / .24) : Math.max(Math.min(W / .47, H / .28), H / .5625 / .62, s0 * 1.12);
  const curte = () => inalt() ? pe([.545, .70], sCurte(), .5, .36) : pe([.545, .655], sCurte(), .60, .5);
  const locul = k => { const l = LOCURI[k]; return inalt() ? pe(l.uv, sCurte() * l.z, .5, .34) : pe(l.uv, sCurte() * l.z, .62, .5); };
  const cobor = () => { const t = sectiune.offsetHeight - scena.offsetHeight; return t > 0 ? strans((scrollY - sectiune.offsetTop) / t) : 0; };

  function tinta() {
    const p = cobor(), k = lin(strans((p - .04) / .56)), a = sus(), b = curte();
    const h = p > .5; if (h !== inHarta) { inHarta = h; harta.classList.toggle('sus-e', h); harta.inert = !h; if (!h && ales) alege(null); }
    bara.style.transform = `translateY(${strans(p / .14) * 105}%)`; bara.style.visibility = p > .15 ? 'hidden' : ''; cap.classList.toggle('la-inceput', p < .1);
    litera = 1 - strans((p - .16) / .26);
    if (ales) return locul(ales);
    const s = Math.exp(amestec(Math.log(a.s), Math.log(b.s), k));
    /* centrul se mișcă odată cu scara, ca o cameră care coboară drept spre curte */
    const f = Math.abs(b.s - a.s) < 1 ? k : (1 / a.s - 1 / s) / (1 / a.s - 1 / b.s);
    return limiteaza({ s, x: amestec(a.x, b.x, f), y: amestec(a.y, b.y, f) });
  }
  function aseaza() {
    for (const k of ordine) { const l = LOCURI[k]; ace[k].parentNode.style.transform = `translate(${(W / 2 + (l.uv[0] - cam.x) * cam.s).toFixed(1)}px,${(H / 2 + (l.uv[1] - cam.y) * cam.s * .5625).toFixed(1)}px)`; }
    if (!apa) {
      const a = sus(), z = cam.s / a.s, w = a.s, h = w * .5625;
      img.style.cssText = `position:absolute;max-width:none;object-fit:fill;width:${w}px;height:${h}px;left:0;top:0;transform-origin:0 0;transform:translate(${W / 2 - cam.x * cam.s}px,${H / 2 - cam.y * cam.s * .5625}px) scale(${z})`;
      nume.style.opacity = litera;
    }
  }
  const lent = [];
  let dprMax = Math.min(devicePixelRatio || 1, innerWidth < 700 ? 2 : 1.6);
  function deseneaza(t) {
    cadru = 0; const dt = Math.min((t - tAnt) / 1000 || .016, .05), brut = t - tAnt; tAnt = t;
    const q = tinta(), k = primul || linistit.matches ? 1 : 1 - Math.exp(-dt * (ales || zbor > t ? 4.2 : 11)); primul = false;
    cam.s = Math.exp(amestec(Math.log(cam.s), Math.log(q.s), k)); cam.x = amestec(cam.x, q.x, k); cam.y = amestec(cam.y, q.y, k);
    aseaza();
    if (apa) {
      unda(t);
      if (!linistit.matches || miscat > t) apa.pas(dt);
      apa.deseneaza(cam, linistit.matches ? 0 : t / 1000, litera, dt);
      /* pe un telefon slab scade întâi rezoluția, apoi trece la fotografia fixă */
      if (brut < 400) lent.push(brut);
      if (lent.length === 50) {
        const m = lent.sort((a, b) => a - b)[25]; lent.length = 0;
        if (m > 24 && dprMax > .8) { dprMax = Math.max(.75, dprMax * .7); masoara(); }
        else if (m > 120) { opreste(); }
      }
    }
    const linga = Math.abs(cam.s / q.s - 1) < .0004 && Math.abs(cam.x - q.x) < 1e-5 && Math.abs(cam.y - q.y) < 1e-5;
    if (inVedere && !document.hidden && (!linga || (apa && (!linistit.matches || miscat > t)))) porneste();
  }
  const porneste = () => { cadru ||= requestAnimationFrame(deseneaza); };
  let zbor = 0, miscat = 0;

  /* atingerea apei */
  let ultim = null, peste = 1800;
  const inFoto = (x, y) => { const r = scena.getBoundingClientRect(); return [cam.x + (x - r.left - W / 2) / cam.s, cam.y + (y - r.top - H / 2) / (cam.s * .5625)]; };
  function atinge(x, y, apas) {
    if (!apa || (linistit.matches && !apas)) return;
    const p = inFoto(x, y), t = performance.now(), v = ultim && t - ultim.t < 120 ? Math.hypot(x - ultim.x, y - ultim.y) : 0;
    const f = apas ? .55 : strans(v / 34) * (inalt() ? .11 : .17); if (f > .01) apa.atinge(v ? ultim.p : p, p, apas ? 3.4 : 2.3, f);
    ultim = { x, y, p, t }; miscat = t + 4000; porneste();
  }
  scena.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') atinge(e.clientX, e.clientY); }, { passive: true });
  scena.addEventListener('pointerdown', e => { if (!e.target.closest('button,a,.fisa,.bara')) atinge(e.clientX, e.clientY, true); }, { passive: true });
  scena.addEventListener('touchmove', e => atinge(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  /* o barcă nevăzută trece o dată printre litere, apoi peștii mai sparg oglinda apei */
  let barca = null;
  function unda(t) {
    if (linistit.matches) return;
    if (barca && t > barca.t0) {
      const k = (t - barca.t0) / 1900;
      if (k < 1) { const p = [amestec(-.02, .86, k), .418 - .055 * Math.sin(k * 2.7)]; const u = [W / 2, 0]; const uv = [cam.x + (p[0] * W - u[0]) / cam.s, p[1]]; if (barca.p) apa.atinge(barca.p, uv, 2.6, inalt() ? .062 : .15); barca.p = uv; }
      else { barca = null; peste = t + 1600; }
    } else if (!barca && t > peste) {
      peste = t + 1300 + Math.random() * 2300; const l = Math.min(.46, W / 2 / cam.s);
      const p = [cam.x + (Math.random() * 2 - 1) * l * .9, .29 + Math.random() * .17]; apa.atinge(p, p, 2.2, .34);
    }
  }

  /* numele, desenat exact peste titlul din pagină */
  async function litere() {
    if (!apa) return;
    const st = getComputedStyle(nume), px = parseFloat(st.fontSize);
    try { await document.fonts.load(`${st.fontWeight} ${px}px Geologica`, 'La Tudora'); } catch {}
    const r = scena.getBoundingClientRect(), d = Math.min(2, dprMax * 1.25), c = document.createElement('canvas'), x = c.getContext('2d');
    const cutii = $$('span', nume).map(s => s.getBoundingClientRect()), pad = px * .16;
    const L = Math.min(...cutii.map(b => b.left)) - pad, T = Math.min(...cutii.map(b => b.top)) - pad, R = Math.max(...cutii.map(b => b.right)) + pad, B = Math.max(...cutii.map(b => b.bottom)) + pad;
    c.width = Math.round((R - L) * d); c.height = Math.round((B - T) * d); x.scale(d, d); x.fillStyle = '#fff'; x.textBaseline = 'alphabetic';
    x.font = `${st.fontWeight} ${px}px Geologica, "Segoe UI", sans-serif`; if ('letterSpacing' in x) x.letterSpacing = st.letterSpacing;
    $$('span', nume).forEach((s, i) => {
      const f = document.createElement('i'); f.style.cssText = 'display:inline-block;width:0;height:0'; s.append(f); const y = f.getBoundingClientRect().bottom; f.remove();
      x.fillText(s.textContent, cutii[i].left - L, y - T);
    });
    const a = sus(), u = (X, Y) => [a.x + (X - r.left - W / 2) / a.s, a.y + (Y - r.top - H / 2) / (a.s * .5625)];
    apa.litere(c, [...u(L, T), ...u(R, B)]);
  }
  function masoara() {
    W = scena.clientWidth; H = scena.clientHeight; s0 = Math.max(W, H / .5625) * 1.35; primul = true; if (!ales) hFisa = $('[data-fisa]').offsetHeight + 10;
    if (apa) { apa.marime(W, H, Math.min(dprMax, Math.sqrt(2.6e6 / (W * H)))); litere(); }
    porneste();
  }
  function opreste() { apa = null; sectiune.classList.remove('viu'); $('source', img.parentNode).srcset = 'assets/img/aer-2400.avif'; img.srcset = 'assets/img/aer-2400.webp'; masoara(); }

  /* fișa locului */
  const fT = $('[data-fisa-titlu]'), fP = $('[data-fisa-text]'), fF = $('[data-fisa-foto]'), t0 = [fT.textContent, fP.innerHTML];
  const incepe = $('[data-plimbare]'), pasi = $$('[data-pas]'), iesi = $('[data-iesi]');
  const poza = ([n, a, b], poz) => { const p = document.createElement('picture'), f = e => `assets/img/${n}-${a}.${e} ${a}w, assets/img/${n}-${b}.${e} ${b}w`; p.innerHTML = `<source type="image/avif" srcset="${f('avif')}" sizes="22rem"><img src="assets/img/${n}-${a}.webp" srcset="${f('webp')}" sizes="22rem" alt="" style="object-position:${poz}">`; return p; };
  function alege(k) {
    ales = k; zbor = performance.now() + 900; const l = LOCURI[k];
    for (const o of ordine) ace[o].setAttribute('aria-pressed', o === k);
    fT.textContent = l ? l.titlu : t0[0]; if (l) fP.textContent = l.text; else fP.innerHTML = t0[1];
    if (l) { const vechi = [...fF.children]; fF.append(poza(l.foto, l.poz)); setTimeout(() => vechi.forEach(v => v.remove()), 280); } else fF.replaceChildren();
    incepe.hidden = !!l; iesi.hidden = !l; pasi.forEach(b => b.hidden = !l); porneste();
  }
  ordine.forEach(k => { ace[k].setAttribute('aria-pressed', 'false'); ace[k].addEventListener('click', () => alege(ales === k ? null : k)); });
  incepe.addEventListener('click', () => { alege(ordine[0]); pasi[1].focus({ preventScroll: true }); });
  iesi.addEventListener('click', () => { alege(null); incepe.focus({ preventScroll: true }); });
  pasi.forEach(b => b.addEventListener('click', () => alege(ordine[(ordine.indexOf(ales) + Number(b.dataset.pas) + ordine.length) % ordine.length])));
  harta.addEventListener('keydown', e => { if (e.key === 'Escape' && ales) { alege(null); incepe.focus({ preventScroll: true }); } });

  /* pornirea: întâi fotografia, apoi apa */
  const incarca = src => new Promise((da, nu) => { const i = new Image(); i.onload = () => i.decode().then(() => da(i), () => da(i)); i.onerror = nu; i.src = src; });
  const localScript = () => new Promise((da, nu) => { const s = document.createElement('script'); s.src = 'js/foto-local.js'; s.onload = da; s.onerror = nu; document.head.append(s); });
  async function aprinde() {
    masoara();
    try {
      const L = location.protocol === 'file:' ? (await localScript(), window.FOTO_LOCAL) : null;
      if (!L && !img.complete) await new Promise((da, nu) => { img.addEventListener('load', da, { once: true }); img.addEventListener('error', nu, { once: true }); });
      const [f, m] = await Promise.all([L ? incarca(L.aer) : img, incarca(L ? L.apa : 'assets/img/aer-apa.png')]);
      const a = new window.Apa($('[data-apa]')); a.fotografii(f, m); apa = a; masoara(); await litere();
      a.panza.addEventListener('webglcontextlost', e => { e.preventDefault(); opreste(); });
      a.deseneaza(cam, 0, litera, 0); sectiune.classList.add('viu'); nume.style.opacity = ''; barca = { t0: performance.now() + 350 }; porneste();
      /* fotografia mică se vede imediat; varianta clară și curtea de aproape vin după ea */
      const oricare = n => incarca(`assets/img/${n}.avif`).catch(() => incarca(`assets/img/${n}.webp`));
      const am = async () => { try { if (!L) a.clar(await oricare('aer-2400')); a.amanunt(await (L ? incarca(L.curte) : oricare('aer-curte-1600'))); porneste(); } catch {} };
      (window.requestIdleCallback || setTimeout)(am, { timeout: 2500 });
    } catch (e) { console.info('Apa rămâne o fotografie:', e.message || e); opreste(); }
  }
  new ResizeObserver(() => { if (scena.clientWidth !== W || scena.clientHeight !== H) masoara(); }).observe(scena);
  new IntersectionObserver(([e]) => { inVedere = e.isIntersecting; if (inVedere) porneste(); else tinta(); }).observe(scena);
  addEventListener('scroll', () => inVedere && porneste(), { passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && inVedere) porneste(); });
  aprinde();
}

/* ───────── taburi (poveste, căsuțe) ───────── */
function taburi(lista, laAlegere) {
  const t = $$('[role=tab]', lista), p = t.map(b => document.getElementById(b.getAttribute('aria-controls')));
  const pune = (i, foc) => { t.forEach((b, j) => { b.setAttribute('aria-selected', i === j); b.tabIndex = i === j ? 0 : -1; p[j].classList.toggle('ales', i === j); }); if (foc) t[i].focus(); laAlegere?.(p[i]); };
  t.forEach((b, i) => {
    b.addEventListener('click', () => pune(i));
    b.addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; const n = d ? (i + d + t.length) % t.length : e.key === 'Home' ? 0 : e.key === 'End' ? t.length - 1 : null; if (n !== null) { e.preventDefault(); pune(n, true); } });
  });
  pune(0);
}
taburi($('[data-comutator]'));

/* ───────── o zi aici: dealul are forma drumului soarelui, fotografiile sunt feliile lui ───────── */
{
  const zi = $('[data-zi]'), camp = $('[data-camp]'), inp = $('[data-timp]'), soare = $('[data-soare]'), out = $('[data-ora]');
  const eRas = $('[data-ras]'), eAp = $('[data-ap]'), eDur = $('[data-durata]'), raza = $('[data-raza]'), indiciu = $('[data-indiciu]');
  const an = aziLaTudora()[0], T0 = 240, T1 = 1360, N = 113;
  const ZILE = { vara: [cerul(an, 6, 21), 630, 'pe 21 iunie'], toamna: [cerul(an, 10, 10), 870, 'pe 10 octombrie'], iarna: [cerul(an, 12, 25), 780, 'pe 25 decembrie'] };
  $$('[data-apus]').forEach(e => { e.textContent = ora(ZILE[e.dataset.apus][0].apus); });
  const FELII = {};
  $$('[data-clipe]').forEach(ol => { FELII[ol.dataset.clipe] = $$('li', ol).map(li => ({ li, poza: $('picture', li), img: $('img', li), pana: li.dataset.pana * 60, la: li.dataset.la * 60, foc: +li.dataset.foc, w: 0 })); });

  let data = 'vara', timp = 630, inalt = null, capete = [0, 0], W = 0, H = 0, peste = -1, atins = false, cadru = 0, tInainte = 0, oprZi = () => {}, oprT = () => {};
  const inaltimi = d => Array.from({ length: N }, (_, i) => ZILE[d][0].inaltime(T0 + (T1 - T0) * i / (N - 1)));
  const creasta = h => H * (1 - (h > 0 ? .61 + .39 * h / 67 : .61 - .09 * (1 - Math.exp(h / 15))));
  const laX = x => { const f = strans(x / W) * (N - 1), i = Math.min(Math.floor(f), N - 2); return creasta(amestec(inalt[i], inalt[i + 1], f - i)); };
  const xLa = m => (m - T0) / (T1 - T0) * W;
  const curenta = () => { const f = FELII[data], i = f.findIndex(e => timp < e.pana); return i < 0 ? f.length - 1 : i; };

  /* lățimile feliilor: cea de sub soare e deschisă */
  function tinte() {
    const f = FELII[data], n = f.length, a = curenta(), c = n > 4 ? .115 : n > 3 ? .15 : .2, p = peste >= 0 && peste !== a ? .035 : 0;
    return f.map((_, i) => i === a ? 1 - c * (n - 1) - p : i === peste ? c + p : c);
  }
  function felii() {
    const f = FELII[data], n = f.length, desc = 1 - (n > 4 ? .115 : n > 3 ? .15 : .2) * (n - 1), lat = Math.ceil(desc * W) + 2; let l = 0;
    f.forEach((e, i) => {
      const r = i === n - 1 ? W : l + e.w * W, st = Math.round(l), dr = Math.min(W, Math.round(r) + 1), p = [`${st}px ${H}px`, `${st}px ${laX(st).toFixed(1)}px`];
      for (let k = Math.ceil(st / W * (N - 1)); k / (N - 1) * W < dr; k++) p.push(`${(k / (N - 1) * W).toFixed(1)}px ${creasta(inalt[k]).toFixed(1)}px`);
      p.push(`${dr}px ${laX(dr).toFixed(1)}px`, `${dr}px ${H}px`);
      e.poza.style.clipPath = `polygon(${p.join(',')})`;
      const k = strans((e.w - .2) / Math.max(.01, desc - .2)), tx = strans((l + r) / 2 - lat * amestec(e.foc, .5, k), dr - lat, st);
      e.img.style.width = `${lat}px`; e.img.style.transform = `translateX(${tx.toFixed(1)}px)`; e.st = l; e.dr = r; l = r;
    });
  }
  function misca(t) {
    const dt = Math.min(48, t - (tInainte || t - 16)), k = linistit.matches ? 1 : 1 - Math.exp(-dt / 95), q = tinte(); let viu = false; tInainte = t;
    FELII[data].forEach((e, i) => { e.w += (q[i] - e.w) * k; if (Math.abs(q[i] - e.w) > .0008) viu = true; else e.w = q[i]; });
    felii(); if (viu) cadru = requestAnimationFrame(misca); else { cadru = 0; tInainte = 0; }
  }
  const porneste = () => { if (!cadru && W) cadru = requestAnimationFrame(misca); };

  function capat(e, m) { const j = e.offsetWidth / 2 + 12; e.style.left = `${strans(xLa(m), j, W - j)}px`; }
  function pune(m) {
    timp = strans(m, T0, T1); const c = ZILE[data][0], r = soare.offsetWidth / 2 + 6, x = strans(xLa(timp), r, W - r);
    soare.style.transform = `translate(${x.toFixed(1)}px,${laX(x).toFixed(1)}px)`; out.textContent = ora(Math.round(timp / 5) * 5);
    const h = c.inaltime(timp); zi.dataset.lumina = h < -4 ? 'noapte' : h < 5 ? 'zori' : h < 16 && timp > 780 ? 'auriu' : 'zi';
    const { li } = FELII[data][curenta()];
    if (!li.classList.contains('acum')) { $$('li.acum', zi).forEach(e => e.classList.remove('acum')); li.classList.add('acum'); }
    inp.value = timp; inp.setAttribute('aria-valuetext', `${out.textContent}, ${$('h3', li).textContent}`); porneste();
  }
  const lumina = m => { m = Math.round(m); return `<b>${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min</b> de lumină`; };
  function aseaza(a, r, s) {
    inalt = a; const p = []; for (let m = r; m < s; m += 10) p.push(m); p.push(s);
    raza.setAttribute('d', 'M' + p.map(m => `${xLa(m).toFixed(1)} ${laX(xLa(m)).toFixed(1)}`).join('L'));
    eDur.innerHTML = lumina(s - r); capat(eRas, r); capat(eAp, s); felii();
  }
  function schimba(d, ms) {
    data = d; peste = -1; const [c, start, nume] = ZILE[d], q = tinte(); FELII[d].forEach((e, i) => { e.w = q[i]; });
    $$('[data-data]').forEach(b => b.setAttribute('aria-pressed', b.dataset.data === d));
    $$('[data-clipe]').forEach(e => e.classList.toggle('aleasa', e.dataset.clipe === d));
    eRas.textContent = `răsare ${ora(c.rasarit)}`; eAp.textContent = `apune ${ora(c.apus)}`; inp.setAttribute('aria-label', `Ora din zi, ${nume}`);
    oprZi(); oprT(); const v = inalt, n = inaltimi(d), [r0, s0] = capete, t0 = timp; capete = [c.rasarit, c.apus];
    if (!v || !ms) { aseaza(n, c.rasarit, c.apus); pune(start); return; }
    oprZi = trece(0, 1, ms, k => { aseaza(v.map((y, i) => amestec(y, n[i], k)), amestec(r0, c.rasarit, k), amestec(s0, c.apus, k)); pune(amestec(t0, start, k)); });
  }
  const atinge = () => { atins = true; indiciu.classList.add('gata'); oprZi(); oprT(); if (inalt) { inalt = inaltimi(data); aseaza(inalt, ...capete); } };
  $$('[data-data]').forEach(b => b.addEventListener('click', () => { atins = true; indiciu.classList.add('gata'); schimba(b.dataset.data, 900); }));
  inp.addEventListener('input', () => { atinge(); pune(+inp.value); });

  /* degetul: tragi oriunde pe deal, sau apeși o felie și soarele merge la ea */
  let apas = null; const feliaLa = x => FELII[data].findIndex(e => x < e.dr);
  const locX = e => e.clientX - camp.getBoundingClientRect().left;
  camp.addEventListener('pointerdown', e => { if (e.button || apas) return; if (e.target.closest('.soare')) atinge(); apas = { id: e.pointerId, x: e.clientX, y: e.clientY, t: timp, tras: false }; });
  camp.addEventListener('pointermove', e => {
    if (apas?.id === e.pointerId) {
      const dx = e.clientX - apas.x; if (!apas.tras && Math.abs(dx) > 5) { atinge(); apas.tras = true; apas.t = timp; camp.setPointerCapture(e.pointerId); camp.classList.add('tras'); peste = -1; }
      if (apas.tras) pune(apas.t + (e.clientX - apas.x) / W * (T1 - T0));
    } else if (e.pointerType === 'mouse' && !apas) { const i = e.target.closest('.soare') ? -1 : feliaLa(locX(e)), p = i === curenta() ? -1 : i; if (p !== peste) { peste = p; camp.classList.toggle('peste', p >= 0); porneste(); } }
  });
  const gata = e => {
    if (apas?.id !== e.pointerId) return; const { tras } = apas; apas = null; camp.classList.remove('tras');
    if (tras || e.type !== 'pointerup' || e.target.closest('.soare')) return;
    atinge(); const f = FELII[data][feliaLa(locX(e))]; if (f && f !== FELII[data][curenta()]) { peste = -1; camp.classList.remove('peste'); oprT = trece(timp, f.la, 750, pune); }
  };
  camp.addEventListener('pointerup', gata); camp.addEventListener('pointercancel', gata);
  camp.addEventListener('pointerleave', () => { if (peste >= 0) { peste = -1; camp.classList.remove('peste'); porneste(); } });
  camp.addEventListener('dragstart', e => e.preventDefault());

  new ResizeObserver(() => { W = camp.clientWidth; H = camp.clientHeight; if (inalt) { aseaza(inalt, ...capete); pune(timp); } }).observe(camp);
  W = camp.clientWidth; H = camp.clientHeight; eDur.hidden = false; schimba('vara', 0);
  /* o dată, la prima vedere, soarele urcă singur și arată că se poate trage */
  if (!linistit.matches) {
    pune(ZILE.vara[0].rasarit); FELII.vara.forEach((e, i) => { e.w = tinte()[i]; }); felii();
    new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); if (!atins) oprT = trece(timp, 625, 2400, pune); }, { threshold: .7 }).observe(camp);
  }
}

/* ───────── căsuțele: ușa care se trage ───────── */
{
  const usi = $$('[data-usa]').map(u => {
    const afara = $('.afara', u), m = document.createElement('div'), inp = document.createElement('input'), st = document.createElement('span'), dr = document.createElement('span');
    m.className = 'usa-maner'; m.innerHTML = '<span><svg class="i"><use href="#i-doua"/></svg></span>';
    Object.assign(inp, { type: 'range', min: 0, max: 100, step: 1, value: 72 }); inp.setAttribute('aria-label', 'Trage ca să vezi căsuța pe dinăuntru');
    st.className = 'usa-et st'; st.textContent = 'Afară'; dr.className = 'usa-et dr'; dr.textContent = 'Înăuntru'; st.setAttribute('aria-hidden', 'true'); dr.setAttribute('aria-hidden', 'true');
    u.append(m, st, dr, inp); const prag = +u.dataset.prag || 64; let x = prag, opr = () => {};
    const pune = v => { x = v; afara.style.clipPath = `inset(0 ${100 - v}% 0 0)`; m.style.transform = `translateX(${u.clientWidth * v / 100}px)`; inp.value = v; inp.setAttribute('aria-valuetext', v > 90 ? 'Se vede exteriorul' : v < 10 ? 'Se vede interiorul' : `${Math.round(100 - v)}% interior`); const w = u.clientWidth; st.classList.toggle('ascuns', w * v / 100 < st.offsetWidth + 40); dr.classList.toggle('ascuns', w * (100 - v) / 100 < dr.offsetWidth + 40); };
    inp.addEventListener('input', () => { opr(); pune(+inp.value); });
    inp.addEventListener('pointerdown', () => opr());
    new ResizeObserver(() => pune(x)).observe(u); pune(prag);
    return { u, deschide() { opr(); pune(100); opr = trece(100, prag, 900, pune); } };
  });
  let gata = false;
  taburi($('[data-casute]'), p => { if (gata) usi.find(d => p.contains(d.u))?.deschide(); }); gata = true;
  $$('[data-alege]').forEach(b => b.addEventListener('click', () => {
    const r = $(`[name=odaie][value=${b.dataset.alege}]`); r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true }));
    $('#plan').scrollIntoView(); $('.zile button[tabindex="0"]')?.focus({ preventScroll: true });
  }));
}

/* ───────── planul ───────── */
{
  const f = $('[data-plan]'), cal = $('[data-cal]'), stare = $('[data-cal-stare]'), stare0 = stare.textContent;
  const D = (a, l, z) => new Date(Date.UTC(a, l, z)), azi = (() => { const [a, l, z] = aziLaTudora(); return D(a, l - 1, z); })();
  const plus = (d, n) => D(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + n), ultima = D(azi.getUTCFullYear() + 1, azi.getUTCMonth(), azi.getUTCDate());
  const fmt = o => { const x = new Intl.DateTimeFormat('ro-RO', { timeZone: 'UTC', ...o }); return d => x.format(d); };
  const leaga = g => d => g(d).replace(/(\d) /g, '$1\u00a0'), lunga = leaga(fmt({ weekday: 'long', day: 'numeric', month: 'long' })), completa = fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), scurta = fmt({ day: 'numeric', month: 'long' }), numeLuna = fmt({ month: 'long', year: 'numeric' });
  let vedere = D(azi.getUTCFullYear(), azi.getUTCMonth(), 1), a = null, b = null, peste = null, foc = azi;
  const n = { adulti: 2, copii: 0, mese: 0 }, LIM = { adulti: [1, 30], copii: [0, 12], mese: [0, 3] };
  const nopti = () => a && b ? Math.round((b - a) / 864e5) : 0;
  const cate = (x, unu, multe) => x === 1 ? unu : `${x}${x % 100 === 0 || x % 100 > 19 ? ' de' : ''} ${multe}`;
  const bani = x => x.toLocaleString('ro-RO').replace(/\./g, '\u00a0'), lei = x => `${bani(x)}\u00a0${x % 100 === 0 || x % 100 > 19 ? 'de ' : ''}lei`;

  const icon = i => `<svg class="i"><use href="#i-${i}"/></svg>`;
  cal.innerHTML = `<div class="cal-nav"><button class="rotund" type="button" data-luna="-1" aria-label="Luna dinainte">${icon('stanga')}</button><button class="rotund" type="button" data-luna="1" aria-label="Luna următoare">${icon('dreapta')}</button></div><div class="luni"></div>`;
  const luni = $('.luni', cal), nav = $$('[data-luna]', cal);
  function deseneaza(focalizeaza) {
    const doua = matchMedia('(min-width:78.01rem)').matches;
    luni.innerHTML = [0, 1].map(k => {
      const l = D(vedere.getUTCFullYear(), vedere.getUTCMonth() + k, 1), gol = (l.getUTCDay() + 6) % 7, zile = D(l.getUTCFullYear(), l.getUTCMonth() + 1, 0).getUTCDate();
      return `<div class="luna"><p class="luna-cap" id="luna-${k}">${numeLuna(l)}</p><div class="sapt" aria-hidden="true">${['lu', 'ma', 'mi', 'jo', 'vi', 'sâ', 'du'].map(z => `<span>${z}</span>`).join('')}</div><div class="zile" role="group" aria-labelledby="luna-${k}">${Array.from({ length: zile }, (_, i) => { const d = D(l.getUTCFullYear(), l.getUTCMonth(), i + 1); return `<button type="button" data-t="${+d}" tabindex="-1" aria-label="${completa(d)}"${i ? '' : ` style="grid-column-start:${gol + 1}"`}${d < azi || d > ultima ? ' disabled' : ''}>${i + 1}</button>`; }).join('')}</div></div>`;
    }).join('');
    const cap = D(vedere.getUTCFullYear(), vedere.getUTCMonth() + (doua ? 2 : 1), 0); if (foc < vedere || foc > cap) foc = vedere < azi ? azi : vedere;
    nav[0].disabled = vedere <= azi; nav[1].disabled = D(vedere.getUTCFullYear(), vedere.getUTCMonth() + 1, 1) > ultima; vopseste();
    if (focalizeaza) $(`[data-t="${+foc}"]`, luni)?.focus();
  }
  function vopseste() {
    const s = b || (a && peste > a ? peste : null);
    for (const x of $$('[data-t]', luni)) {
      const t = +x.dataset.t, eA = a && t === +a, eB = s && t === +s;
      x.className = eA ? `cap-a${s ? '' : ' singur'}` : eB ? 'cap-b' : a && s && t > +a && t < +s ? 'intre' : '';
      x.setAttribute('aria-pressed', !!(eA || (b && eB))); x.tabIndex = t === +foc ? 0 : -1;
    }
  }
  function alegeZi(d) {
    if (!a || b || d <= a) { a = d; b = null; } else b = +d - +a > 30 * 864e5 ? plus(a, 30) : d;
    peste = null; foc = d; vopseste(); socoteste();
  }
  luni.addEventListener('click', e => { const x = e.target.closest('[data-t]'); if (x) alegeZi(new Date(+x.dataset.t)); });
  luni.addEventListener('pointerover', e => { const x = e.target.closest('[data-t]'); if (x && a && !b && e.pointerType === 'mouse' && !x.disabled) { peste = new Date(+x.dataset.t); vopseste(); } });
  luni.addEventListener('pointerleave', () => { if (peste) { peste = null; vopseste(); } });
  luni.addEventListener('keydown', e => {
    if (!e.target.dataset.t) return; const d = new Date(+e.target.dataset.t), z = (d.getUTCDay() + 6) % 7;
    const u = { ArrowLeft: () => plus(d, -1), ArrowRight: () => plus(d, 1), ArrowUp: () => plus(d, -7), ArrowDown: () => plus(d, 7), Home: () => plus(d, -z), End: () => plus(d, 6 - z), PageUp: () => D(d.getUTCFullYear(), d.getUTCMonth() - 1, d.getUTCDate()), PageDown: () => D(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()) }[e.key];
    if (!u) return; e.preventDefault(); foc = new Date(strans(+u(), +azi, +ultima));
    const x = $(`[data-t="${+foc}"]`, luni); if (x?.offsetParent) { peste = a && !b ? foc : null; vopseste(); x.focus(); }
    else { vedere = D(foc.getUTCFullYear(), foc.getUTCMonth(), 1); deseneaza(true); }
  });
  nav.forEach(x => x.addEventListener('click', () => { vedere = D(vedere.getUTCFullYear(), vedere.getUTCMonth() + Number(x.dataset.luna), 1); deseneaza(); }));

  const ODAI = { deal: ['Căsuța din deal', 1500, 'în căsuța din deal'], mansarda: ['Căsuța cu mansardă', 2000, 'în căsuța cu mansardă'], canepa: ['Căsuța din cânepă', null, 'în căsuța din cânepă'], cort: ['Cortul de pe mal', 900, 'în cortul de pe mal'], 'cortul-meu': ['Loc pentru cortul tău', 200, 'cu cortul nostru'] };
  const FAC = { barca: ['Barcă, 30 de minute', p => 75 * p, 'plimbare cu barca cu motor'], caruta: ['Căruță, o oră', () => 60, 'plimbare cu căruța'], pescuit: ['Pescuit', () => 0, 'pescuit'], cununi: ['Coronițe', p => p >= 10 ? 45 * p : null, 'coronițe din flori'], placinte: ['Atelier de plăcinte', null, 'atelierul de plăcinte'], stative: ['Țesut la stative', null, 'țesut la stative'], olarit: ['Olărit', null, 'olărit'], panusi: ['Împletit din pănuși', null, 'împletit din pănuși'], plante: ['Cules de plante', null, 'cules de plante'] };
  const loc = { randuri: $('[data-randuri]'), total: $('[data-total]'), nota: $('[data-nota]'), mesaj: $('[data-mesaj]'), stare: $('[data-stare]') }, st0 = loc.stare.textContent;
  let text = '';
  function socoteste() {
    const N = nopti(), P = n.adulti, od = f.elements.odaie.value, fac = $$('[name=fac]:checked', f).map(x => x.value), r = []; let jos = 0, sus = 0; const lipsa = [];
    if (od) { const [nume, pret] = ODAI[od]; if (pret === null) { r.push([nume, 'întreabă gazda']); lipsa.push('căsuța'); } else { const k = N || 1; jos += pret * k; sus += pret * k; r.push([`${nume}, ${k === 1 ? 'o noapte' : cate(k, '', 'nopți')}`, lei(pret * k)]); } }
    if (n.mese) { const k = n.mese * P * (N || 1); jos += 125 * k; sus += 200 * k; r.push([k === 1 ? 'O masă' : cate(k, '', 'mese'), `${bani(125 * k)}–${lei(200 * k)}`]); }
    for (const x of fac) { const [nume, pret] = FAC[x], v = pret?.(P); if (v == null) { r.push([nume, x === 'cununi' ? 'de la 10 persoane' : 'întreabă gazda']); lipsa.push(nume); } else { jos += v; sus += v; r.push([nume, v ? lei(v) : 'gratuit']); } }
    loc.randuri.replaceChildren(...r.map(([x, y]) => { const li = document.createElement('li'), s = document.createElement('span'), t = document.createElement('span'); s.textContent = x; t.textContent = y; li.append(s, t); return li; }));
    loc.total.textContent = !r.length ? 'Alege unde dormi' : sus ? (jos === sus ? lei(jos) : `${bani(jos)}–${lei(sus)}`) : lipsa.length ? 'Prețul e la gazdă' : 'Gratuit';
    const nt = []; if (sus && lipsa.length) nt.push('Totalul nu include ce are „întreabă gazda”.'); if (od && P > 2 && ODAI[od][1]) nt.push(`Tariful de cazare publicat e pentru două persoane, iar voi sunteți ${P}. Întreabă gazda.`); if (od && !N) nt.push('Totalul e pentru o noapte, până alegi zilele.');
    loc.nota.textContent = [...nt, 'Estimarea e făcută din tarifele publicate. Gazda confirmă prețul și zilele libere.'].join(' ');
    stare.textContent = !a ? stare0 : !b ? `Sosire ${lunga(a)}. Alege și ziua plecării.` : `${N === 1 ? 'O noapte' : cate(N, '', 'nopți')}, de ${lunga(a)} până ${lunga(b)}. În seara sosirii, soarele apune la ${ora(cerul(a.getUTCFullYear(), a.getUTCMonth() + 1, a.getUTCDate()).apus)}.`;

    const cine = [P === 1 ? 'o persoană' : cate(P, '', 'persoane'), n.copii ? `${n.copii === 1 ? 'un copil' : cate(n.copii, '', 'copii')} sub 7 ani` : ''].filter(Boolean).join(' și '), sing = P + n.copii === 1;
    const enum_ = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} și ${l.at(-1)}`;
    const m = [`Bună ziua! ${sing ? 'Vreau' : 'Vrem'} să ${sing ? 'vin' : 'venim'} la pensiune${a ? b ? `, din ${scurta(a)} până pe ${scurta(b)} ${b.getUTCFullYear()} (${N === 1 ? 'o noapte' : cate(N, '', 'nopți')})` : `, pe ${scurta(a)} ${a.getUTCFullYear()}` : ''}.`];
    if (a || od || n.copii || P !== 2 || n.mese || fac.length) m.push(`${sing ? 'Sunt o persoană' : `Suntem ${cine}`}.`);
    if (od) m.push(`${sing ? 'Aș' : 'Am'} vrea să ${sing ? 'dorm' : 'dormim'} ${od === 'cortul-meu' && sing ? 'în cortul meu' : ODAI[od][2]}.`);
    const v = [...(n.mese ? [n.mese === 1 ? 'o masă pe zi' : `${n.mese} mese pe zi`] : []), ...fac.map(x => FAC[x][2])]; if (v.length) m.push(`Ne interesează: ${enum_(v)}.`.replace('Ne interesează', sing ? 'Mă interesează' : 'Ne interesează'));
    m.push(a && b ? 'Aveți liber și cât ar costa?' : 'Când aveți liber și cât ar costa?'); text = m.join(' ');
    loc.mesaj.textContent = text; const c = encodeURIComponent(text);
    $('[data-sms]').href = `sms:${GAZDA.telefon}?&body=${c}`; $('[data-mail]').href = `mailto:${GAZDA.email}?subject=${encodeURIComponent('Cerere de cazare, La Tudora')}&body=${c}`;
    loc.stare.textContent = st0;
  }
  f.addEventListener('change', socoteste); f.addEventListener('submit', e => e.preventDefault());
  $$('[data-n]', f).forEach(x => x.addEventListener('click', () => { const k = x.dataset.n; n[k] = strans(n[k] + Number(x.dataset.d), ...LIM[k]); numere(); socoteste(); }));
  function numere() { for (const k in n) { $(`[data-o=${k}]`).textContent = n[k]; $$(`[data-n=${k}]`).forEach(x => { x.disabled = n[k] === LIM[k][x.dataset.d < 0 ? 0 : 1]; }); } }
  let ceas; const bc = $('[data-copiaza]');
  bc.addEventListener('click', async () => {
    let ok = false; try { await navigator.clipboard.writeText(text); ok = true; } catch { const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select(); try { ok = document.execCommand('copy'); } catch {} t.remove(); bc.focus(); }
    bc.textContent = ok ? 'Mesaj copiat' : 'Copiază mesajul'; loc.stare.textContent = ok ? `Mesajul e copiat. Trimite-l gazdei la 068 196 250 sau la ${GAZDA.email}.` : 'Nu am putut copia mesajul. Selectează-l și copiază-l tu.';
    clearTimeout(ceas); ceas = setTimeout(() => { bc.textContent = 'Copiază mesajul'; }, 2600);
  });
  let lat = 0; new ResizeObserver(() => { const d = matchMedia('(min-width:78.01rem)').matches; if (d !== lat) { lat = d; deseneaza(); } }).observe(cal);
  lat = matchMedia('(min-width:78.01rem)').matches; numere(); deseneaza(); socoteste();
}
})();
