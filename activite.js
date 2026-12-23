/* La maison du génie climatique – habillage des activités (design A : étapes guidées).
   Ne modifie ni le texte ni les simulateurs du module : il cache seulement la barre
   d'onglets d'origine et la remplace par une barre de progression et une navigation. */
(function () {
  var mode = 'A';
  var mod = (location.pathname.match(/\/m\/([^\/]+)\//) || [])[1] || '';
  if (!mod || /^jeu-/.test(mod)) return;            // les jeux gardent leurs onglets (ce ne sont pas des étapes)
  var cleVu = 'hab-vu:' + mod, dernier = -1;

  var css = document.createElement('style');
  css.textContent =
    '#hab-top{position:sticky;top:0;z-index:2147483600;background:#006e76;color:#fff;padding:10px 14px 12px;font-family:Barlow,system-ui,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.15)}' +
    '#hab-top .l1{display:flex;align-items:center;gap:10px;padding-right:58px;min-height:52px}' +
    '#hab-top .ic{width:44px;height:44px;flex:none;display:flex;align-items:center;justify-content:center;border-radius:8px;border:0;cursor:pointer;text-decoration:none}' +
    '#hab-top .mai{background:#ffc629;color:#1b2127}#hab-top .eco{background:transparent;border:2px solid #fff;color:#fff}' +
    '#hab-top .tt{flex:1;min-width:0;font:800 19px/1.05 "Barlow Condensed",system-ui,sans-serif;text-transform:uppercase;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}' +
    '#hab-top .l2{display:flex;justify-content:space-between;font:700 14px system-ui,sans-serif;margin:10px 0 6px}#hab-top .l2 b{color:#ffc629}' +
    '#hab-top .seg{display:flex;gap:4px}#hab-top .seg span{flex:1;height:8px;border-radius:4px;background:rgba(255,255,255,.3);cursor:pointer}' +
    '#hab-top .seg span.f{background:#ffc629}#hab-top .seg span.c{background:#fff}#hab-top .seg span.x{opacity:.45;cursor:not-allowed}#hab-bas .s.x{background:#5b6670}#unl,#unlock{display:none!important}' +
    '#hab-mot{position:fixed;left:14px;right:14px;bottom:148px;z-index:2147483645;background:#1b2127;color:#fff;border:2px solid #ffc629;border-radius:12px;padding:12px 16px;font:600 15px/1.35 system-ui,sans-serif;text-align:center;opacity:0;visibility:hidden;transition:.2s;max-width:560px;margin:0 auto}#hab-mot.on{opacity:1;visibility:visible}' +
    '#hab-top .nom{margin-top:8px;font:800 20px/1.1 "Barlow Condensed",system-ui,sans-serif;text-transform:uppercase;color:#fff}' +
    '#hab-top .ring{width:52px;height:52px;flex:none;border-radius:50%;display:flex;align-items:center;justify-content:center}' +
    '#hab-top .ring span{width:40px;height:40px;border-radius:50%;background:#006e76;display:flex;align-items:center;justify-content:center;font:800 15px "Barlow Condensed",system-ui,sans-serif}' +
    '#hab-fil{background:#efece6;padding:10px 14px 4px;font-family:Barlow,system-ui,sans-serif;color:#1b2127;border-bottom:2px solid #d4cfc5}' +
    '#hab-fil summary{cursor:pointer;font:800 16px "Barlow Condensed",system-ui,sans-serif;text-transform:uppercase;min-height:40px;display:flex;align-items:center}' +
    '#hab-fil ol{list-style:none;margin:0;padding:0 0 8px}#hab-fil li{position:relative;padding-left:40px}' +
    '#hab-fil li:not(:last-child)::before{content:"";position:absolute;left:14px;top:30px;bottom:-4px;width:3px;background:#d4cfc5}#hab-fil li.f::before{background:#006e76!important}' +
    '#hab-fil button{all:unset;cursor:pointer;display:flex;align-items:center;min-height:38px;font:600 15.5px system-ui,sans-serif;width:100%}' +
    '#hab-fil .pt{position:absolute;left:2px;top:6px;width:26px;height:26px;border-radius:50%;box-sizing:border-box;border:2px solid #4a5560;display:flex;align-items:center;justify-content:center;font:700 13px system-ui,sans-serif;background:#efece6}' +
    '#hab-fil li.f .pt{background:#006e76;border-color:#006e76;color:#fff}#hab-fil li.c .pt{background:#ffc629;border:3px solid #1b2127}#hab-fil li.c button{font-weight:800}' +
    '#hab-bas{position:fixed;left:0;right:0;bottom:0;z-index:2147483600;background:#fff;padding:10px 14px 14px;display:grid;gap:10px;box-shadow:0 -2px 12px rgba(0,0,0,.12);font-family:"Barlow Condensed",system-ui,sans-serif}' +
    '#hab-bas button{min-height:54px;border-radius:10px;font:700 18px "Barlow Condensed",system-ui,sans-serif;text-transform:uppercase;letter-spacing:.5px;cursor:pointer}' +
    '#hab-bas .fin{background:#006e76!important}#hab-bas .p{border:2px solid #1b2127;background:#fff;color:#1b2127}#hab-bas .s{border:0;background:#1b2127;color:#fff}#hab-bas button:disabled{opacity:.35}' +
    'html:not(.hab-sans) body{padding-bottom:92px!important}html:not(.hab-sans) #agc-home{display:none!important}[data-hab-cache]{display:none!important}[data-hab-titre]{display:none!important}' +
    '#agc-badge{bottom:90px!important}';
  document.head.appendChild(css);

  var SVG = function (p, s) { return '<svg width="' + (s || 22) + '" height="' + (s || 22) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; };
  function items(n) { return [].slice.call(n.querySelectorAll('button,[role=tab]')); }
  function nav() {
    var c = [document.getElementById('nav'), document.getElementById('tabs')].concat([].slice.call(document.querySelectorAll('nav,[role=tablist],.tabs,.onglets')));
    for (var i = 0; i < c.length; i++) if (c[i] && !c[i].closest('#hab-top,#hab-bas,#agc-lire,#agc-eval,.menu') && items(c[i]).length >= 3) return c[i];
    return null;
  }
  function etapes() {
    var n = nav(); if (!n) return [];
    return items(n).filter(function (b) {
      return !(b.dataset && b.dataset.agcMasque) && b.style.display !== 'none' && !b.hidden;
    }).map(function (b, i) { return { b: b, i: i, o: parseInt(getComputedStyle(b).order, 10) || 0 }; })
      .sort(function (x, y) { return x.o - y.o || x.i - y.i; }).map(function (x) { return x.b; });
  }
  function nomDe(b) { return (b.textContent || '').replace(/[\u{1F300}-\u{1FAFF}☀-➿]/gu, '').replace(/^\s*\d+\s*[·.\-)]?\s*/, '').trim(); }
  var onApres = -2;
  function actif(b) {
    var cur = b.getAttribute('aria-current');
    return b.getAttribute('aria-selected') === 'true' || b.getAttribute('aria-pressed') === 'true' || (cur && cur !== 'false') ||
      /(^|\s)(on|active|actif|selected|current)(\s|$)/.test(b.className);
  }
  function indexOn(E) { for (var i = 0; i < E.length; i++) if (actif(E[i])) return i; return -1; }
  function courant(E) {
    var o = indexOn(E);
    if (dernier >= 0 && dernier < E.length && (o === onApres || o === dernier)) return dernier;
    dernier = -1; return o >= 0 ? o : 0;
  }
  function vus() { try { return JSON.parse(localStorage.getItem(cleVu) || '[]'); } catch (e) { return []; } }
  function marque(i) { var v = vus(); if (v.indexOf(i) < 0) { v.push(i); try { localStorage.setItem(cleVu, JSON.stringify(v)); } catch (e) {} } }
  /* ---------- verrou des étapes (apprentis) ----------
     Une étape s'ouvre quand toutes les précédentes sont validées ; les étapes validées sont
     gardées sur l'appareil. Le formateur (code saisi) passe partout. Une fois l'évaluation
     finale faite, tout le module reste ouvert. Pour tout débloquer : VERROU = false. */
  var VERROU = true;
  var LIBRES = { 'atelier-photovoltaique': [0], 'atelier-cablage': [6, 7, 8], 'coudes-90': [1] };   // étapes de lecture ou de contrôle : il suffit de les avoir ouvertes
  var clePas = 'agc-pas:' + mod;
  function formateur() { try { return sessionStorage.getItem('agc-ok') === '1'; } catch (e) { return false; } }
  function lit(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }
  function estEval(b) { var t = b.textContent; return b.id === 'agc-evtab' || (/[ÉéE]valuation/.test(t) && !/positionnement|formative|satisfaction|qualiopi/i.test(t)); }
  function estSynthese(b) { return /syn-tab/.test(b.id + ' ' + b.className) || /📌/.test(b.textContent); }
  function valide(b) { return /(^|\s)(done|ok|v)(\s|$)/.test(b.className) || /[✓✔]/.test(b.textContent); }
  // note les étapes validées, puis renvoie le numéro de la première étape qui manque (ou -1)
  function manque(E, jusqua) {
    if (!VERROU || formateur()) return -1;
    var P = lit(clePas);
    if (lit('agc-eval:' + mod).fini) {              // module terminé : tout reste ouvert, même si le formateur redonne une tentative
      if (!P._fini) { P._fini = 1; try { localStorage.setItem(clePas, JSON.stringify(P)); } catch (e) {} }
      return -1;
    }
    if (P._fini) return -1;
    var neuf = false, ici = indexOn(E), res = -1, lib = LIBRES[mod] || [];
    for (var k = 0; k < E.length; k++) {
      var n = nomDe(E[k]);
      if (estEval(E[k])) { if (res < 0 && k < jusqua) res = k; break; }
      if (!P[n] && (res < 0) && (estSynthese(E[k]) || lib.indexOf(k) >= 0 ? (k === ici) : valide(E[k]))) { P[n] = 1; neuf = true; }
      if (!P[n] && res < 0) res = k;
    }
    if (neuf) { try { localStorage.setItem(clePas, JSON.stringify(P)); } catch (e) {} }
    return res >= 0 && res < jusqua ? res : -1;
  }
  var mot = document.createElement('div'); mot.id = 'hab-mot'; mot.setAttribute('role', 'status'); var motT = 0;
  function dis(t) { if (!mot.isConnected) document.body.appendChild(mot); mot.textContent = t; mot.className = 'on'; clearTimeout(motT); motT = setTimeout(function () { mot.className = ''; }, 3500); }
  function refus(E, k) { dis(estEval(E[k]) ? '🔒 Passe d’abord l’évaluation finale.' : '🔒 Termine d’abord « ' + nomDe(E[k]) + ' » : questions et activités de l’étape.'); }
  // si le module ouvre lui-même une étape encore fermée, on revient à la première étape à finir
  function garde(E) {
    var o = indexOn(E);
    if (o < 0) { var n = nav(), cache = n && items(n).filter(function (b) { return b.dataset && b.dataset.agcMasque && actif(b); })[0]; if (cache) o = E.findIndex(estEval); }
    if (o < 1) return E;
    var k = manque(E, o); if (k < 0) return E;
    dernier = -1; onApres = -2; E[k].click(); refus(E, k); return etapes();
  }
  // demandé par suivi.js avant d'ouvrir l'évaluation finale
  window.agcVerrou = function () { var E = etapes(), v = E.findIndex(estEval); if (v < 0) return false; var k = manque(E, v); if (k < 0) return false; refus(E, k); return true; };

  function va(i) {
    var E = etapes(); if (!E[i]) return;
    var k = manque(E, i); if (k >= 0) { refus(E, k); return; }
    if (E[i].disabled) { dis('🔒 Termine d’abord cette étape.'); return; }
    if (estEval(E[i]) && window.agcEval) { marque(courant(E)); marque(i); window.agcEval(); dernier = i; onApres = indexOn(etapes()); maj(); return; }
    if (estSynthese(E[i]) || (LIBRES[mod] || []).indexOf(i) >= 0) { var P = lit(clePas); P[nomDe(E[i])] = 1; try { localStorage.setItem(clePas, JSON.stringify(P)); } catch (e) {} }
    marque(courant(E)); E[i].click(); dernier = i; onApres = indexOn(etapes()); marque(i);
    setTimeout(function () { onApres = indexOn(etapes()); window.scrollTo({ top: 0, behavior: 'smooth' }); maj(); }, 60);
  }

  var h1 = document.querySelector('h1'), titre = (h1 && h1.textContent.trim()) || document.title;
  var top = document.createElement('div'); top.id = 'hab-top';
  var fil = null;
  if (mode === 'B') { fil = document.createElement('details'); fil.id = 'hab-fil'; fil.open = vus().length === 0; }
  var bas = document.createElement('div'); bas.id = 'hab-bas';
  bas.style.gridTemplateColumns = mode === 'A' ? '1fr 2fr' : '1fr';

  function pose(el, h) { if (el && el._h !== h) { el._h = h; el.innerHTML = h; } }
  function maj() {
    var E = etapes(), n = E.length; if (!n) return;
    E = garde(E); n = E.length; var bute = manque(E, n), ferme = function (i) { return bute >= 0 && i > bute; };
    var c = courant(E), v = vus(), fait = v.filter(function (x) { return x < n; }).length;
    var home = '<a class="ic mai" href="../../" aria-label="Retour à l’accueil">' + (mode === 'A' ? SVG('<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/>') : SVG('<path d="M15 6l-6 6 6 6"/>')) + '</a>';
    if (mode === 'A') {
      var seg = E.map(function (b, i) { return '<span data-i="' + i + '" class="' + (i === c ? 'c' : (ferme(i) ? 'x' : v.indexOf(i) >= 0 ? 'f' : '')) + '" title="' + nomDe(b).replace(/"/g, '') + '"></span>'; }).join('');
      pose(top, '<div class="l1">' + home + '<div class="tt">' + titre + '</div></div>' +
        '<div class="l2"><span>Étape ' + (c + 1) + ' sur ' + n + '</span><b>' + Math.round(100 * (c + 1) / n) + ' %</b></div><div class="seg">' + seg + '</div><div class="nom">' + nomDe(E[c]) + '</div>');
      pose(bas, '<button class="p"' + (c === 0 ? ' disabled' : '') + '>← Préc.</button>' + (c === n - 1 ? '<button class="s fin">Terminer le module ✓</button>' : (ferme(c + 1) ? '<button class="s x" aria-disabled="true">🔒 Étape suivante</button>' : '<button class="s">Étape suivante →</button>')));
    } else {
      var pc = Math.round(100 * fait / n);
      pose(top, '<div class="l1">' + home + '<div class="tt">' + titre + '</div><div class="ring" style="background:conic-gradient(#ffc629 0 ' + pc + '%,rgba(255,255,255,.25) ' + pc + '% 100%)"><span>' + fait + '/' + n + '</span></div></div>');
      pose(fil, '<summary>Mon parcours · étape ' + (c + 1) + ' sur ' + n + '</summary><ol>' + E.map(function (b, i) {
        var cl = i === c ? 'c' : (v.indexOf(i) >= 0 ? 'f' : '');
        return '<li class="' + cl + '"><span class="pt">' + (cl === 'f' ? '✓' : (i + 1)) + '</span><button data-i="' + i + '">' + nomDe(b) + '</button></li>';
      }).join('') + '</ol>');
      pose(bas, c === n - 1 ? '<button class="s fin">Terminer le module ✓</button>' : '<button class="s">J’ai fini cette étape ✓</button>');
    }
  }

  top.addEventListener('click', function (e) {
    var s = e.target.closest('[data-i]'); if (s) { va(+s.dataset.i); return; }
    if (e.target.closest('.eco')) { var p = document.querySelector('#agc-lire [data-a=parler]'); if (p) p.click(); }
  });
  if (fil) fil.addEventListener('click', function (e) { var s = e.target.closest('button[data-i]'); if (s) { e.preventDefault(); va(+s.dataset.i); fil.open = false; } });
  bas.addEventListener('click', function (e) {
    var E = etapes(), c = courant(E);
    if (e.target.closest('.fin')) { marque(c); location.href = '../../'; return; }
    if (e.target.closest('.p')) va(c - 1); else if (e.target.closest('.s')) { va(c + 1); if (fil) fil.open = false; }
  });

  var essais = 0;
  function init() {
    var n = nav(); document.documentElement.classList.toggle('hab-sans', !n); if (!n) { if (++essais < 15) setTimeout(init, 200); return; }
    n.setAttribute('data-hab-cache', ''); if (h1) h1.setAttribute('data-hab-titre', '');
    document.body.insertBefore(top, document.body.firstChild);
    if (fil) document.body.insertBefore(fil, top.nextSibling);
    document.body.appendChild(bas);
    maj();
    // le module (ou l'évaluation finale) peut redessiner ses onglets : on suit
    var en = false; new MutationObserver(function (L) { if (en) return; if (L.every(function (x) { return top.contains(x.target) || (fil && fil.contains(x.target)) || bas.contains(x.target); })) return; en = true; var m = nav(); if (m && !m.hasAttribute('data-hab-cache')) m.setAttribute('data-hab-cache', ''); maj(); setTimeout(function () { en = false; }, 0); })
      .observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'], childList: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(init, 50); }); else setTimeout(init, 50);
})();
