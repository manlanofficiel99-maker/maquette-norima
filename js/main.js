(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const fichier = p => (window.NORIMA_FICHIERS && window.NORIMA_FICHIERS[p]) || p;
  const el = (n, cls, txt) => { const e = document.createElement(n); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  // Une image qui échoue (réseau, hébergeur) est redemandée trois fois
  const insiste = (im, src, abandon) => { let n = 0; im.onerror = () => { if (n++ < 3) setTimeout(() => { im.src = src + (src.startsWith('data:') ? '' : '?r=' + n); }, 500 * n); else abandon && abandon(); }; im.src = src; };
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const anime = !calme && window.gsap && window.ScrollTrigger;
  const racine = document.documentElement;
  const TEL = '2250707535323'; // numéro publié sur l'Instagram de Norima
  if (anime) { racine.classList.add('mouvement'); gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true }); }

  /* Défilement doux */
  let lenis = null;
  if (anime && window.Lenis) {
    lenis = new Lenis({ lerp: 0.11 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  }

  /* ---------- Horaires (Abidjan = temps universel) ---------- */
  const heureTxt = m => { m %= 1440; const h = Math.floor(m / 60), r = m % 60; return h === 0 && !r ? 'minuit' : h + ' h' + (r ? ' ' + String(r).padStart(2, '0') : ''); };
  function statut() {
    const d = new Date(), w = d.getUTCDay(), m = d.getUTCHours() * 60 + d.getUTCMinutes();
    const services = [[690, 900], [1140, w === 0 || w === 6 ? 1440 : 1380]];
    const s = services.find(x => m >= x[0] && m < x[1]), n = services.find(x => m < x[0]);
    $('[data-statut-texte]').textContent = s ? 'Ouvert, jusqu’à ' + heureTxt(s[1]) : n ? 'Ouvre à ' + heureTxt(n[0]) : 'Ouvre demain à 11 h 30';
    $('[data-statut]').classList.toggle('ouvert', !!s);
  }
  statut(); setInterval(statut, 30000);

  /* ---------- Menu ---------- */
  const entete = $('.entete'), menu = $('#menu'), bouton = $('.burger-menu');
  const basculer = o => {
    menu.classList.toggle('ouvert', o); entete.classList.toggle('menu-ouvert', o);
    bouton.setAttribute('aria-expanded', o); bouton.setAttribute('aria-label', o ? 'Fermer le menu' : 'Ouvrir le menu');
    if (lenis) o ? lenis.stop() : lenis.start();
    if (o) setTimeout(() => $('a', menu).focus(), 60);
  };
  bouton.addEventListener('click', () => basculer(!menu.classList.contains('ouvert')));
  addEventListener('keydown', e => {
    if (!menu.classList.contains('ouvert')) return;
    if (e.key === 'Escape') { basculer(false); bouton.focus(); }
    if (e.key === 'Tab') { const f = [...$$('a', menu).filter(a => !a.hidden), bouton], i = f.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } }
  });
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const c = $(a.getAttribute('href')); if (!c) return;
    e.preventDefault(); if (menu.classList.contains('ouvert')) basculer(false);
    const y = a.getAttribute('href') === '#accueil' ? 0 : c;
    if (lenis) lenis.scrollTo(y, { offset: y ? -56 : 0, duration: 1.4 }); else y ? c.scrollIntoView() : scrollTo(0, 0);
    if (y) { c.tabIndex = -1; c.focus({ preventScroll: true }); }
  }));
  let avant = 0; const barre = $('.barre-mobile'), zoneResa = $('#reserver');
  const surDefile = () => {
    const y = scrollY; entete.classList.toggle('pose', y > innerHeight * 0.7);
    if (Math.abs(y - avant) > 6) { entete.classList.toggle('cache', y > avant && y > innerHeight * 0.7); avant = y; }
    const r = zoneResa.getBoundingClientRect(); barre.classList.toggle('la', y > innerHeight * 0.8 && !(r.top < innerHeight * 0.7 && r.bottom > 0));
  };
  addEventListener('scroll', surDefile, { passive: true });
  const reperes = $$('.menu a:not(.btn)').map(a => [a, $(a.getAttribute('href'))]).filter(x => x[1]);
  const vus = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) reperes.forEach(([a, s]) => s === e.target ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')); }), { rootMargin: '-45% 0px -50%' });
  reperes.forEach(x => vus.observe(x[1]));

  /* ---------- La carte ---------- */
  // [nom, description, prix, photo]. Règle : la photo montre exactement le plat nommé.
  // Sans vraie photo, le plat reste dans la liste écrite et n'entre pas dans la roue.
  const CARTE = [
    ['Burgers', [['Cowboy Burger', 'Bœuf haché, bacon, oignons panés, fromage, sauce barbecue.', '', 'cowboy'], ['Norima Burger', 'Agneau haché épicé, laitue, fromage, mayonnaise et œuf au plat.', '', 'oeuf-burger'], ['Classic Cheese Burger', 'Bœuf haché, oignons, tomates, mayonnaise, fromage.', '', 'norima-burger']]],
    ['Grill', [['Porterhouse Black Angus', 'Saisi à la flamme. L’accord de la maison : un tempranillo.', '', 'porterhouse'], ['Ribs', 'Travers grillés à l’américaine, servis avec des frites.', '', 'ribs']]],
    ['Tex-mex', [['Fajitas au poulet', 'Poulet et poivrons sur plaque chauffante. Guacamole, pico de gallo, riz mexicain, crème, tortillas.', '', 'fajitas'], ['Tacos', 'Servis bien garnis, à partager ou pas.', '', 'tacos'], ['Mix fajitas', 'Bœuf, poulet et crevettes sur plaque chauffante. Guacamole, pico de gallo, riz mexicain, crème, tortillas.', '24 000'], ['Fajitas de fruits de mer', 'Gambas, crevettes et calamars grillés aux épices mexicaines, mêmes accompagnements.', '26 000']]],
    ['Mer et pâtes', [['Mérou au grill', 'Sauce crémeuse, riz blanc, légumes du jour.', '17 000', 'merou'], ['Mérou et crevettes cajun', 'Épices de Louisiane, sauce crémeuse, riz.', '23 000', 'merou-crevettes'], ['Saumon aux épices de Louisiane', 'Filet grillé, sauce crémeuse.', '23 000', 'saumon'], ['Gambas grillées', 'Pommes de terre sautées et légumes.', '22 000', 'gambas'], ['Cajun pasta', 'Poulet, crevettes, chorizo, fettuccine, sauce aux épices de Louisiane.', '', 'cajun-pasta'], ['Alfredo aux gambas', 'Linguine, gambas aux épices de Louisiane, sauce au parmesan.', '18 000'], ['Plateau de fruits de mer', 'Selon arrivage.', '']]],
    ['Fraîcheur', [['Noodle bowl', 'Poulet et crevettes sautés, nem aux crevettes, nouilles, laitue, carottes, soja, concombre, menthe, sauce nem.', '', 'bowl'], ['Salade César', 'Œuf, anchois, parmesan et croûtons.', '', 'cesar']]],
    ['Cocktails', [['Mojito concombre coriandre', 'Frais, vert, servi en grand verre.', '', 'concombre'], ['Mojito passion', 'Fruit de la passion, menthe et glace.', '', 'mojito-passion'], ['Mojito framboise', 'La signature de la maison.', '']]]
  ];
  const PLATS = CARTE.flatMap(([, ps], k) => ps.filter(p => p[3]).map(([nom, desc, prix, img]) => ({ nom, desc, prix, img, k })));
  const colonnes = [0, 1, 2].map(() => { const d = el('div', 'colonne'); $('.feuille-listes').append(d); return d; });
  CARTE.forEach(([titre, plats], k) => {
    const s = el('section', 'rubrique'); s.style.order = k; s.append(el('h3', '', titre));
    if (!anime) { const v = el('img'); v.src = fichier('img/' + plats[0][3] + '.webp'); v.alt = plats[0][0]; v.loading = 'lazy'; s.append(v); }
    plats.forEach(([nom, desc, prix]) => { const a = el('article', 'plat'); a.append(el('h4', '', nom)); if (prix) a.append(el('span', 'prix', prix)); if (desc) a.append(el('p', '', desc)); s.append(a); });
    colonnes[[0, 0, 1, 2, 1, 0][k]].append(s);
  });

  /* ---------- Vidéos : lues seulement à l'écran ---------- */
  let pause = calme; const films = $$('video'), bPause = $('[data-pause]');
  const maj = v => { if (v.dataset.la && !pause) { v.play().catch(() => {}); } else v.pause(); };
  const oeil = new IntersectionObserver(es => es.forEach(e => { e.isIntersecting ? e.target.dataset.la = 1 : delete e.target.dataset.la; maj(e.target); }), { threshold: .15 });
  films.forEach(v => { v.muted = true; oeil.observe(v); });
  const ditPause = () => { bPause.textContent = pause ? 'Lire les vidéos' : 'Mettre en pause'; bPause.setAttribute('aria-pressed', pause); };
  ditPause(); bPause.addEventListener('click', () => { pause = !pause; ditPause(); films.forEach(maj); });

  /* ---------- 31 décembre : disparaît tout seul après la fête ---------- */
  const DEBUT = Date.UTC(2026, 11, 31, 19), FIN = Date.UTC(2027, 0, 1, 2);
  const rebours = {}; $$('[data-r]').forEach(b => rebours[b.dataset.r] = b);
  function tic() {
    const n = Date.now(); if (n > FIN) { $$('[data-reveillon]').forEach(x => x.hidden = true); return false; }
    let s = Math.max(0, Math.floor((DEBUT - n) / 1000)); const v = { j: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
    for (const k in v) { const t = k === 'j' ? String(v[k]) : String(v[k]).padStart(2, '0'); if (rebours[k].textContent !== t) { rebours[k].textContent = t; if (anime && rebours[k].dataset.pret) gsap.fromTo(rebours[k], { yPercent: -35, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .35, ease: 'power3.out' }); rebours[k].dataset.pret = 1; } }
    return true;
  }
  if (tic()) { const id = setInterval(() => { if (!tic()) clearInterval(id); }, 1000); }

  /* ---------- Réservation ---------- */
  const F = $('#formulaire'), fd = $('#f-date'), fh = $('#f-heure'), fc = $('#f-couverts'), fn = $('#f-nom');
  const iso = d => d.toISOString().slice(0, 10), auj = () => iso(new Date());
  const jourTxt = v => new Date(v + 'T12:00:00Z').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
  function heures() {
    const garde = fh.value || '20:00', d = new Date(), m = d.getUTCHours() * 60 + d.getUTCMinutes(), ce = fd.value === auj(), fete = fd.value === '2026-12-31';
    fh.replaceChildren();
    [['Déjeuner', 690, 870], ['Dîner', 1140, 1350]].forEach(([n, a, b]) => {
      const g = el('optgroup'); g.label = n;
      for (let t = a; t <= b; t += 30) if (!ce || t > m + 15) { const o = el('option', '', String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0')); g.append(o); }
      if (g.children.length && !(fete && n === 'Déjeuner')) fh.append(g);
    });
    const os = $$('option', fh); if (os.some(o => o.value === garde)) fh.value = garde; else if (os[0]) fh.value = os[0].value;
    return os.length;
  }
  fd.min = auj(); fd.value = auj(); if (!heures()) { fd.value = iso(new Date(Date.now() + 864e5)); heures(); }
  const T = {}; $$('[data-t]').forEach(e => T[e.dataset.t] = e);
  function ticket() {
    const v = { jour: fd.value ? (fd.value === auj() ? 'Aujourd’hui' : jourTxt(fd.value)) : '…', heure: fh.value || '…', couverts: fc.value || '…', nom: fn.value.trim() || '…' };
    let change = false; for (const k in v) if (T[k].textContent !== v[k]) { T[k].textContent = v[k]; change = true; }
    if (change && anime) gsap.fromTo('.ticket-papier', { rotationX: -14, y: -8 }, { rotationX: 0, y: 0, duration: .9, ease: 'elastic.out(1,.45)', overwrite: 'auto' });
  }
  const dire = (c, t) => { const e = $('#e-' + c.name); e.textContent = t; e.hidden = !t; t ? c.setAttribute('aria-invalid', 'true') : c.removeAttribute('aria-invalid'); return !t; };
  const regles = {
    date: () => dire(fd, !fd.value ? 'Choisissez un jour.' : fd.value < auj() ? 'Ce jour est déjà passé.' : ''),
    heure: () => dire(fh, fh.value ? '' : 'Plus de service ce jour-là. Choisissez un autre jour.'),
    couverts: () => dire(fc, +fc.value >= 1 && +fc.value <= 40 && Number.isInteger(+fc.value) ? '' : 'Indiquez entre 1 et 40 personnes.'),
    nom: () => dire(fn, fn.value.trim() ? '' : 'Indiquez votre nom.')
  };
  F.addEventListener('input', e => { if (e.target === fd) heures(); if (e.target.getAttribute('aria-invalid')) regles[e.target.name](); ticket(); });
  const pas = n => { fc.value = Math.min(40, Math.max(1, (+fc.value || 1) + n)); regles.couverts(); ticket(); };
  $('[data-moins]').addEventListener('click', () => pas(-1)); $('[data-plus]').addEventListener('click', () => pas(1));
  $('[data-choix-31]').addEventListener('click', () => { fd.value = '2026-12-31'; heures(); fh.value = '19:00'; regles.date(); ticket(); });
  F.addEventListener('submit', e => {
    e.preventDefault(); const faux = Object.keys(regles).filter(k => !regles[k]());
    if (faux.length) { F.elements[faux[0]].focus(); return; }
    const p = +fc.value, msg = `Bonjour Norima, je souhaite réserver une table pour ${p} ${p > 1 ? 'personnes' : 'personne'} le ${jourTxt(fd.value)} à ${fh.value}, au nom de ${fn.value.trim()}. Merci !`;
    window.open('https://wa.me/' + TEL + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    $('[data-retour]').textContent = 'Votre message est prêt dans WhatsApp. Sinon, appelez le 07 07 53 53 23.';
  });
  ticket();

  /* ---------- Le burger ---------- */
  const N = 45, images = [], cB = $('.montage-burger'), cF = $('.montage-fond'), xB = cB.getContext('2d'), xF = cF.getContext('2d');
  const chemin = i => fichier('img/b/' + String(i + 2).padStart(2, '0') + '.webp');
  let courant = -1, fond = false;
  // Décor : la photo prolongée en miroir de chaque côté, pour que le raccord ne se voie pas
  function decor() {
    const im = images[0], f = cF.getBoundingClientRect(), b = cB.getBoundingClientRect(); if (!f.width) return;
    const L = cF.width = 248, k = L / f.width, H = cF.height = Math.round(f.height * k);
    const x = (b.left - f.left) * k, y = (b.top - f.top) * k, l = b.width * k, h = b.height * k, haut = 640 / 1060;
    xF.drawImage(im, 0, 0, 720, 4, 0, 0, L, y + 2);
    xF.drawImage(im, 0, 1052, 720, 4, 0, y + h - 2, L, H - y - h + 2);
    for (let n = -2; n <= 2; n++) {
      xF.save(); xF.translate(x + n * l + (n % 2 ? l : 0), y); xF.scale(n % 2 ? -1 : 1, 1);
      xF.drawImage(im, 0, 0, 720, 640, 0, 0, l + .5, h * haut + .5); xF.restore();
    }
    xF.drawImage(im, 0, 640, 40, 420, 0, y + h * haut, x + l / 2, h * (1 - haut));
    xF.drawImage(im, 706, 640, 14, 420, x + l / 2, y + h * haut, L - x - l / 2, h * (1 - haut));
  }
  addEventListener('resize', () => { if (fond) decor(); });
  function trame(i) {
    let k = i; while (k >= 0 && !(images[k] && images[k].complete && images[k].naturalWidth)) k--;
    if (k < 0 || k === courant) return; courant = k; xB.drawImage(images[k], 0, 0, 720, 1060); 
    if (!fond && images[0] && images[0].naturalWidth) { fond = true; decor(); }
  }
  const charge = i => { if (images[i]) return; const m = images[i] = new Image(); m.onload = () => trame(voulu); insiste(m, chemin(i)); };
  let voulu = anime ? 0 : N - 1;
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); if (anime) for (let i = 0; i < N; i++) charge(i); else { charge(0); charge(N - 1); } } }, { rootMargin: '250% 0px' }).observe($('.montage'));

  /* ---------- Accueil vivant ---------- */
  const cv = $('.hero-visuel canvas'), im = $('.hero-visuel img'); let feu = null;
  const allume = () => {
    if (calme || !window.NorimaFlamme) { cv.remove(); return; }
    feu = window.NorimaFlamme(cv, im); if (!feu) { cv.remove(); return; }
    new IntersectionObserver(es => es[0].isIntersecting ? feu.lance() : feu.arrete()).observe($('.hero'));
  };
  const entree = () => {
    allume(); if (!anime) return;
    const g = $('.rideau-damier');
    const tl = gsap.timeline({ onComplete: () => $('.rideau').remove() });
    tl.from('.rideau img', { scale: .6, rotation: -14, opacity: 0, duration: .55, ease: 'back.out(1.8)' })
      .to('.rideau img', { scale: 1.25, opacity: 0, duration: .35, ease: 'power2.in' }, '+=.25')
      .to(g.children, { scale: 0, duration: .55, ease: 'power3.inOut', stagger: { grid: [5, 8], from: 'center', amount: .45 } }, '-=.15')
      .from('.hero .ligne>span', { yPercent: 108, duration: 1.15, stagger: .1, ease: 'expo.out' }, '-=.55')
      .from('.hero-intro,.hero .actions,.hero .statut', { y: 26, opacity: 0, duration: .8, stagger: .08, ease: 'power3.out' }, '-=.8');
    if (feu) {
      // Au défilement, la photo brûle de bas en haut et laisse voir la façade
      const he = $('.hero'); he.classList.add('brule');
      ScrollTrigger.create({ trigger: he, start: 'top top', end: () => '+=' + he.offsetHeight, pin: true, pinSpacing: false, invalidateOnRefresh: true, refreshPriority: 10, onUpdate: s => {
        const q = Math.min(1, s.progress / .42); gsap.set('.hero-texte', { yPercent: -30 * q, opacity: 1 - q, visibility: q === 1 ? 'hidden' : 'inherit' });
        feu.brule = s.progress; he.style.setProperty('--voile', Math.max(0, 1 - s.progress * 4)); he.style.visibility = s.progress >= 1 ? 'hidden' : ''; s.progress >= 1 ? feu.arrete() : feu.lance();
      } });
    }
    else gsap.to('.hero-texte', { yPercent: -28, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 25%', scrub: true } });
    if (feu) { feu.lumiere = .2; feu.zoom = 1.25; tl.to(feu, { lumiere: 1, zoom: 1, duration: 2, ease: 'power3.out' }, .9); }
  };
  if (anime) for (let i = 0; i < 40; i++) $('.rideau-damier').append(el('i', (i + Math.floor(i / 8)) % 2 ? 'b' : '')); else $('.rideau').remove();
  im.complete && im.naturalWidth ? entree() : (im.addEventListener('load', entree, { once: true }), im.addEventListener('error', entree, { once: true }));

  if (!anime) { $$('.damier-passage').forEach(d => d.remove()); return; }

  /* ---------- Mises en scène au défilement ---------- */
  const scene = (sel, fin, extra) => Object.assign({ trigger: sel, start: 'top top', end: () => '+=' + innerHeight * fin, pin: true, scrub: .6, invalidateOnRefresh: true, anticipatePin: 1 }, extra);

  // La porte : on découvre l'enseigne, on descend, on entre
  {
    const d = $('.porte-dehors'), haut = () => d.offsetWidth * 4 / 3, porteX = .466, porteY = .775;
    const yPorte = () => Math.min(0, Math.max(innerHeight - haut(), innerHeight * .56 - haut() * porteY));
    gsap.timeline({ scrollTrigger: scene('.porte-scene', 2.3) })
      .fromTo(d, { y: 0 }, { y: yPorte, duration: 1, ease: 'power1.inOut' })
      .fromTo('.porte-mot-1', { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .35 }, .35)
      .set(d, { transformOrigin: (porteX * 100) + '% ' + (porteY * 100) + '%' }, 0)
      .to(d, { scale: 9, duration: 1.3, ease: 'power3.in' }, 1.15)
      .to('.porte-mot-1', { opacity: 0, scale: 1.4, duration: .4, ease: 'power2.in' }, 1.35)
      .to(d, { opacity: 0, duration: .4, ease: 'none' }, 2.0)
      .fromTo('.porte-dedans', { scale: 1.35 }, { scale: 1, duration: 1.3, ease: 'power2.out' }, 1.75)
      .fromTo('.porte-mot-2', { y: 70, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out' }, 2.35)
      .to({}, { duration: .45 });
  }

  // Le burger : une étape par ingrédient
  {
    const ETAPES = [[0, 2, 'Le pain doré'], [3, 5, 'La salade croquante'], [6, 8, 'Le bœuf haché, bien saisi'], [9, 11, 'Le fromage qui fond'], [12, 14, 'La sauce barbecue'], [15, 23, 'Le bacon grillé'], [24, 41, 'Les oignons panés'], [42, 44, 'Et le chapeau.']];
    const lis = $$('.montage-liste li'), mot = $('[data-couche]'); let etape = -1;
    ScrollTrigger.create(scene('.montage-scene', 3.6, { scrub: false, onUpdate: s => {
      const p = Math.min(.9999, s.progress / .92) * ETAPES.length, e = Math.floor(p), [a, b, t] = ETAPES[e];
      voulu = Math.round(a + (b - a) * Math.min(1, (p - e) * 1.3)); trame(voulu);
      if (e !== etape) {
        const monte = e > etape; etape = e; mot.textContent = t;
        gsap.fromTo(mot, { yPercent: monte ? 100 : -100 }, { yPercent: 0, duration: .5, ease: 'expo.out', overwrite: true });
        lis.forEach((l, i) => { l.classList.toggle('pose', i <= e); l.classList.toggle('actif', i === e); });
        if (monte && e) gsap.fromTo(cB, { scaleY: .965, scaleX: 1.02 }, { scaleY: 1, scaleX: 1, transformOrigin: '50% 78%', duration: .7, ease: 'elastic.out(1.1,.4)', overwrite: true });
      }
    } }));
  }

  // La carte : une roue de plats, chaque photo brûle et révèle la suivante
  {
    const sc = $('.carte-scene'), roue = $('.roue'), nav = $('.rubriques'), desc = $('.roue-desc'), prix = $('.roue-prix'), repli = $('.carte-repli'), n = PLATS.length;
    const feuC = window.NorimaBraise ? window.NorimaBraise($('.carte-feu')) : null;
    if (!feuC) { $('.carte-feu').remove(); repli.hidden = false; repli.onload = () => { repli.style.opacity = 1; }; }
    const montre = img => { if (feuC) return feuC.vise(img); repli.style.opacity = 0; repli.src = fichier('img/' + img + '.webp'); };
    const items = PLATS.map(p => { const e = el('p', '', p.nom); roue.append(e); return e; });
    const premier = CARTE.map((_, k) => PLATS.findIndex(p => p.k === k)), nb = CARTE.map((_, k) => PLATS.filter(p => p.k === k).length);
    let st, act = -1, rub = -1, pos = 0, vue = -9, tailles = [], R = 0, dedans = false;
    const A0 = .03, A1 = .95, versP = i => A0 + (A1 - A0) * i / (n - 1);
    const aller = i => { const y = st.start + versP(i) * (st.end - st.start); lenis ? lenis.scrollTo(y, { duration: 1.3 }) : scrollTo(0, y); };
    const boutons = CARTE.map(([t], k) => { const b = el('button', '', t); b.type = 'button'; b.addEventListener('click', () => aller(premier[k])); nav.append(b); return b; });
    const mesure = () => {
      const max = Math.min(innerHeight * .135, innerWidth * .068, 170), etroit = innerWidth < 561 || (innerWidth <= 900 && innerHeight > innerWidth), large = roue.clientWidth, m = etroit ? Math.min(innerWidth * .125, innerHeight * .07) : max;
      items.forEach(e => { e.style.fontSize = '100px'; });
      tailles = items.map(e => Math.min(m, large / e.offsetWidth * 100));
      items.forEach((e, i) => { e.style.fontSize = tailles[i].toFixed(1) + 'px'; });
      R = etroit ? innerHeight * .155 : innerHeight * .3; vue = -9;
    };
    const change = i => {
      const p = PLATS[i], monte = i > act; act = i;
      items.forEach((e, j) => e.classList.toggle('actif', j === i));
      desc.textContent = p.desc; prix.textContent = p.prix ? p.prix + ' FCFA' : '';
      gsap.fromTo([desc, prix], { y: monte ? 26 : -26, opacity: 0 }, { y: 0, opacity: 1, duration: .55, stagger: .06, ease: 'power3.out', overwrite: true });
      if (dedans) montre(p.img);
      if (p.k !== rub) {
        rub = p.k; boutons.forEach((b, k) => k === rub ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
        const b = boutons[rub]; nav.scrollTo({ left: b.offsetLeft - (nav.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' });
      }
    };
    st = ScrollTrigger.create(scene('.carte-scene', n * .46, { scrub: false, onRefresh: mesure, onUpdate: s => {
      const x = Math.max(0, Math.min(1, (s.progress - A0) / (A1 - A0))) * (n - 1), e = Math.floor(x), f = x - e;
      pos = e + (f < .5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2); // chaque plat marque un temps d'arrêt
      boutons.forEach((b, k) => { const v = Math.max(0, Math.min(1, (x - premier[k] + .5) / nb[k])); b.style.setProperty('--p', v.toFixed(3)); });
      const i = Math.round(pos); if (i !== act) change(i);
    } }));
    let vit = 0;
    const tourne = (t, dt) => {
      vit += ((lenis ? lenis.velocity : 0) / 40 - vit) * .12; if (feuC) feuC.vitesse = vit;
      const d = pos - vue; if (Math.abs(d) < .0005) return; vue = Math.abs(d) > 4 ? pos : vue + d * Math.min(1, dt * .011);
      items.forEach((e, i) => {
        const a = (i - vue) * .47, v = Math.abs(a) < 1.35; e.style.visibility = v ? '' : 'hidden'; if (!v) return;
        const pr = Math.min(1, Math.abs(i - vue)), ech = 1 - pr * .42, y = Math.sin(a) * R, z = (Math.cos(a) - 1) * R;
        e.style.opacity = (Math.pow(Math.cos(a), 1.6) * (1 - pr * .32)).toFixed(3);
        e.style.transform = 'translate3d(' + (pr * 6).toFixed(1) + 'px,' + y.toFixed(1) + 'px,' + z.toFixed(1) + 'px) translateY(-50%) rotateX(' + (-a * 57.3).toFixed(1) + 'deg) scale(' + ech.toFixed(3) + ')';
      });
    };
    mesure(); change(0); addEventListener('resize', mesure);
    document.fonts && document.fonts.ready.then(mesure);
    // Photos chargées dès que la page est prête, trois à la fois, le plat affiché d'abord
    if (feuC) {
      const froid = ['bowl', 'cesar', 'concombre', 'mojito-passion', 'norima-burger', 'oeuf-burger'], reste = PLATS.map((p, i) => [p.img, i]); let parti = false;
      const suivante = () => {
        if (!reste.length) return;
        reste.sort((x, y) => Math.abs(x[1] - act) - Math.abs(y[1] - act)); const nom = reste.shift()[0], im = new Image();
        im.onload = () => { feuC.charge(nom, im, froid.includes(nom) ? 0 : 1); suivante(); };
        insiste(im, fichier('img/' + nom + '.webp'), suivante);
      };
      const partir = () => { if (parti) return; parti = true; suivante(); suivante(); suivante(); };
      document.readyState === 'complete' ? partir() : addEventListener('load', partir, { once: true });
      new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); partir(); } }, { rootMargin: '200% 0px' }).observe(sc);
    }
    new IntersectionObserver(es => { if (es[0].isIntersecting) { feuC && feuC.lance(); gsap.ticker.add(tourne); } else { feuC && feuC.arrete(); gsap.ticker.remove(tourne); } }).observe(sc);
    ScrollTrigger.create({ trigger: sc, start: 'top 45%', once: true, onEnter: () => { dedans = true; montre(PLATS[act].img); } });
  }
  // La carte complète se dessine ligne à ligne
  $$('.rubrique').forEach(r => {
    const ps = $$('.plat', r);
    gsap.timeline({ scrollTrigger: { trigger: r, start: 'top 86%', once: true } })
      .fromTo($('h3', r), { y: 40, opacity: 0, rotation: -3 }, { y: 0, opacity: 1, rotation: 0, transformOrigin: '0 100%', duration: .8, ease: 'expo.out' })
      .fromTo(ps, { '--trait': 0 }, { '--trait': 1, duration: .9, stagger: .07, ease: 'expo.out' }, .1)
      .fromTo(ps.flatMap(p => [...p.children]), { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .03, ease: 'power3.out' }, .2);
  });

  // Damiers de passage
  $$('.damier-passage').forEach(d => {
    const c = innerWidth < 700 ? 8 : 16, r = 3; d.style.gridTemplateColumns = `repeat(${c},1fr)`;
    for (let i = 0; i < c * r; i++) d.append(el('i', (Math.floor(i / c) + i % c) % 2 ? 'vide' : ''));
    gsap.fromTo($('i:not(.vide)', d), { scale: 0 }, { scale: 1, ease: 'power2.out', duration: .5, stagger: k => { const y = Math.floor(k * 2 / c), x = (k * 2) % c; return (r - 1 - y) * .5 + Math.abs(x - c / 2) * .05; }, scrollTrigger: { trigger: d, start: 'top 100%', end: 'bottom 60%', scrub: .4 } });
  });

  // Bandeau : suit la vitesse du défilement
  {
    const p = $('.defilant-piste'); let x = 0, v = 0;
    gsap.ticker.add((t, dt) => { const vit = lenis ? lenis.velocity : 0; v += (vit - v) * .1; const l = p.scrollWidth / 2; x -= (dt * .06 + v * .9); x = ((x % l) - l) % l; p.style.transform = `translate3d(${x}px,0,0) skewX(${Math.max(-9, Math.min(9, -v * .25))}deg)`; });
  }

  $$('.film video').forEach(v => gsap.fromTo(v, { yPercent: -10 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: v.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } }));

  // Les trois films s'ouvrent comme un jeu de cartes
  gsap.matchMedia().add('(min-width:901px)', () => {
    const fs = $$('.films figure');
    fs.forEach((f, i) => gsap.fromTo(f, { x: () => { const p = f.parentNode; return p.clientWidth / 2 - f.offsetLeft - f.offsetWidth / 2; }, y: 160 + i * 14, rotationZ: (i - 1) * 7, rotationY: (1 - i) * 38, z: -520 + i * 40, transformPerspective: 1400 }, { x: 0, y: 0, rotationZ: 0, rotationY: 0, z: 0, ease: 'power2.out', scrollTrigger: { trigger: '.films', start: 'top 100%', end: 'top 22%', scrub: .7, invalidateOnRefresh: true } }));
  });
  // Les titres montent derrière leur ligne
  $$('.cuisine-tete h2,.feuille-tete h2,.reserver-tete h2,.reveillon h2').forEach(t => gsap.fromTo(t, { clipPath: 'inset(-10% -5% 100% -5%)', y: 90, rotation: 2.5 }, { clipPath: 'inset(-10% -5% -15% -5%)', y: 0, rotation: 0, transformOrigin: '0 100%', duration: 1.2, ease: 'expo.out', clearProps: 'all', scrollTrigger: { trigger: t, start: 'top 90%', once: true } }));
  // Le récit s'éclaire mot à mot
  {
    const t = $('.recit-fort'), mots = t.textContent.split(' '); t.textContent = '';
    const ss = mots.map((w, i) => { const s = el('span', '', w); t.append(s, i < mots.length - 1 ? ' ' : ''); return s; });
    gsap.fromTo(ss, { opacity: .22 }, { opacity: 1, ease: 'none', stagger: .1, scrollTrigger: { trigger: t, start: 'top 82%', end: 'bottom 45%', scrub: true } });
  }
  $$('.recit figure').forEach((f, i) => gsap.fromTo(f, { clipPath: i ? 'inset(0% 0% 100% 0% round 10px)' : 'inset(100% 0% 0% 0% round 10px)' }, { clipPath: 'inset(0% 0% 0% 0% round 10px)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: f, start: 'top 78%', once: true } }));

  // Feux d'artifice du 31
  {
    const cf = $('.feux'), x = cf.getContext('2d'); let ps = [], id = 0, der = 0, prochain = 0, W, H;
    const teintes = ['#F7A823', '#FFD98A', '#ECEBE3', '#E5352B'];
    const eclate = () => { const cx = W * (.3 + Math.random() * .66), cy = H * (.1 + Math.random() * .38), c = teintes[Math.floor(Math.random() * 4)], nb = W < 700 ? 46 : 84, f = Math.min(W, 1400) * (.00026 + Math.random() * .0002); for (let i = 0; i < nb; i++) { const a = Math.random() * 6.283, v = f * (.35 + Math.random() * .75); ps.push({ x: cx, y: cy, px: cx, py: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, d: 1100 + Math.random() * 900, c }); } };
    const pas = ms => {
      id = requestAnimationFrame(pas); const dt = Math.min(40, ms - der); der = ms;
      if (cf.width !== cf.clientWidth || cf.height !== cf.clientHeight) { W = cf.width = cf.clientWidth; H = cf.height = cf.clientHeight; }
      if (ms > prochain && ps.length < 420) { eclate(); prochain = ms + 700 + Math.random() * 900; }
      x.clearRect(0, 0, W, H); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; x.lineWidth = 2.6;
      ps = ps.filter(p => p.t < p.d);
      for (const p of ps) { p.t += dt; const fr = Math.pow(.9984, dt); p.vx *= fr; p.vy = p.vy * fr + dt * .00012; p.x += p.vx * dt; p.y += p.vy * dt; p.px += (p.x - p.px) * .06; p.py += (p.y - p.py) * .06; const k = 1 - p.t / p.d; x.globalAlpha = Math.min(1, k * 1.5); x.strokeStyle = p.c; x.beginPath(); x.moveTo(p.px, p.py); x.lineTo(p.x, p.y); x.stroke(); }
    };
    new IntersectionObserver(es => { cancelAnimationFrame(id); id = 0; if (es[0].isIntersecting) { der = performance.now(); prochain = der + 500; id = requestAnimationFrame(pas); } }, { threshold: .15 }).observe($('.reveillon'));
  }

  // Nora + Iman = Norima
  {
    const l1 = $$('.noms .l1:not(.part)'), l2 = $$('.noms .l2:not(.part)'), [a, n] = $$('.noms .part');
    gsap.set('.noms .part', { opacity: 1 });
    gsap.timeline({ scrollTrigger: scene('.noms', 2.2) })
      .set([...l1, a], { x: 370, y: 100 }).set([...l2, n], { x: -1018, y: 690 }, 0)
      .fromTo('.noms-texte-1', { opacity: 1 }, { opacity: 0, y: -30, duration: .3 }, .55)
      .to(a, { y: -500, rotation: 24, opacity: 0, transformOrigin: '50% 50%', duration: .6, ease: 'power2.in' }, .6)
      .to(n, { y: 1300, rotation: -24, opacity: 0, transformOrigin: '50% 50%', duration: .6, ease: 'power2.in' }, .6)
      .to(l1, { x: 0, y: 400, duration: 1, ease: 'power3.inOut', stagger: .04 }, 1)
      .to(l2, { x: 0, y: 400, duration: 1, ease: 'power3.inOut', stagger: .04 }, 1)
      .to('.noms path.l1', { fill: '#ECEBE3', duration: .4 }, 1.9)
      .fromTo('.noms-texte-2', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .4 }, 1.75)
      .to({}, { duration: .4 });
  }
  $$('.recit figure').forEach(f => gsap.fromTo($('img', f), { scale: 1.22, yPercent: -5 }, { scale: 1.05, yPercent: 4, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } }));
  { const n = $('[data-compte]'), o = { v: 0 }; gsap.to(o, { v: +n.dataset.compte, duration: 1.4, ease: 'power3.out', onUpdate: () => { n.textContent = o.v.toFixed(1).replace('.', ','); }, scrollTrigger: { trigger: n, start: 'top 88%', once: true } }); }

  gsap.fromTo('.etoiles i', { scale: 0, rotation: -140 }, { scale: 1, rotation: 0, duration: .9, stagger: .12, ease: 'back.out(2)', scrollTrigger: { trigger: '.etoiles', start: 'top 85%', once: true } });
  gsap.fromTo('.pied-logo', { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.pied', start: 'top 95%', end: 'top 45%', scrub: true } });
  document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());
})();
