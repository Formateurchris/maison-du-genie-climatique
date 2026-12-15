/* La maison du génie climatique – lecture à voix haute (bouton « Parler »)
   Lit le texte visible de la page ou de l'onglet ouvert, phrase par phrase,
   avec surlignage ; toucher une phrase la lit seule. Synthèse vocale du téléphone. */
(function () {
  var S = window.speechSynthesis;
  if (!S || !window.SpeechSynthesisUtterance) return;
  var voix = null, phrases = [], i = 0, lecture = false, seule = false, ouvert = false, visible = true;
  var hl = (window.CSS && CSS.highlights && window.Highlight) ? true : false;

  function choisitVoix() {
    var v = S.getVoices().filter(function (x) { return /^fr/i.test(x.lang); });
    voix = v.find(function (x) { return /fr-FR/i.test(x.lang) && /google|natural|premium|enhanced|amélie|thomas|audrey/i.test(x.name); }) || v.find(function (x) { return /fr-FR/i.test(x.lang); }) || v[0] || null;
  }
  choisitVoix(); if (S.onvoiceschanged !== undefined) S.onvoiceschanged = choisitVoix;

  var css = document.createElement('style');
  css.textContent =
    '#agc-lire{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483600;display:flex;gap:6px;align-items:center;' +
    'background:rgba(27,33,39,.92);border-radius:999px;padding:4px;box-shadow:0 4px 14px rgba(0,0,0,.3);font:600 14px/1 system-ui,sans-serif}' +
    '#agc-lire.ouvert{bottom:calc(64px + env(safe-area-inset-bottom));max-width:calc(100vw - 16px)}' +
    '#agc-lire button{min-height:40px;min-width:40px;padding:0 12px;white-space:nowrap;border:0;border-radius:999px;background:transparent;color:#fff;font:inherit;cursor:pointer}' +
    '#agc-lire button.p{background:#006e76}#agc-lire button:focus-visible{outline:3px solid #8fd3d7}#agc-lire .c{color:#cfd6dc;font-weight:500;padding:0 6px;white-space:nowrap}' +
    '#agc-lire[hidden]{display:none}::highlight(agc-lu){background:#ffe48a;color:#1b2127}.agc-lu-bloc{outline:3px solid #ffd23f!important;outline-offset:2px;border-radius:4px}' +
    '';
  document.head.appendChild(css);

  var bar = document.createElement('div'); bar.id = 'agc-lire'; bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'Lecture à voix haute');
  function dessine() {
    bar.classList.toggle('ouvert', ouvert);
    if (!ouvert) { bar.innerHTML = '<button type="button" class="p" data-a="parler" aria-label="Lire la page à voix haute">🔊 Parler</button>'; return; }
    bar.innerHTML =
      '<button type="button" data-a="prec" aria-label="Phrase précédente">⏮</button>' +
      '<button type="button" class="p" data-a="pause" aria-label="' + (lecture ? 'Pause' : 'Lire') + '">' + (lecture ? '⏸' : '▶') + '</button>' +
      '<button type="button" data-a="suiv" aria-label="Phrase suivante">⏭</button>' +
      '<span class="c">' + (phrases.length ? (i + 1) + ' / ' + phrases.length : '') + '</span>' +
      '<button type="button" data-a="stop" aria-label="Arrêter la lecture">⏹ Arrêter</button>';
  }
  bar.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; e.stopPropagation();
    var a = b.dataset.a;
    if (a === 'parler') { collecte(); if (!phrases.length) return; ouvert = true; i = 0; lis(); }
    else if (a === 'pause') { if (lecture) { lecture = false; jeton++; clearInterval(chien); S.cancel(); dessine(); } else { collecte(true); lis(); } }
    else if (a === 'suiv') { if (i < phrases.length - 1) { i++; lis(); } }
    else if (a === 'prec') { if (i > 0) { i--; lis(); } }
    else if (a === 'stop') { arrete(); }
  });

  function arrete() { lecture = false; ouvert = false; clearInterval(chien); jeton++; S.cancel(); efface(); document.body.classList.remove('agc-lire-on'); dessine(); }

  /* ----- texte visible, découpé en phrases ----- */
  var EXCLUS = 'script,style,noscript,nav,[role=tablist],select,option,textarea,input,#agc-lire,#agc-badge,#agc-home,#agc-evtab,[aria-hidden="true"],.syn-bar';
  function visibleEl(el) {
    for (var e = el; e && e !== document.body; e = e.parentElement) {
      var cs = getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.35) return false;
    }
    return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
  }
  function racine() {
    var cand = ['#agc-eval', '#agc-fin', '#prof:not([hidden])', '#lock:not([hidden])'];
    for (var k = 0; k < cand.length; k++) { var r = document.querySelector(cand[k]); if (r && visibleEl(r)) return r; }
    return document.body;
  }
  function decoupe(t) { return (t.match(/[^.!?…;:]+(?:[.!?…;:]+(?=\s|$)|$)/g) || [t]).map(function (x) { return x; }); }
  function collecte(garde) {
    var sel = phrases[i];
    phrases = [];
    var root = racine(), w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        if (!n.nodeValue || !/[A-Za-zÀ-ÿ0-9]/.test(n.nodeValue)) return NodeFilter.FILTER_REJECT;
        var p = n.parentElement; if (!p || p.closest(EXCLUS)) return NodeFilter.FILTER_REJECT;
        if (p.closest('svg') && !/[A-Za-zÀ-ÿ]{3}/.test(n.nodeValue)) return NodeFilter.FILTER_REJECT; // graduations, cotes seules
        return visibleEl(p) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    // regroupe les morceaux de texte par bloc (paragraphe, titre, élément de liste…)
    var blocs = [], cur = null, n;
    // un bloc = le premier parent qui n'est pas « en ligne » (paragraphe, bouton, case, étiquette de schéma…)
    function blocDe(el) {
      for (var e = el; e && e !== root; e = e.parentElement) {
        if (e.namespaceURI === 'http://www.w3.org/2000/svg') { if (e.tagName === 'text') return e; continue; }
        var d = getComputedStyle(e).display;
        if (d !== 'inline' && d !== 'contents') return e;
      }
      return el;
    }
    while ((n = w.nextNode())) {
      var b = blocDe(n.parentElement);
      if (!cur || cur.b !== b) { cur = { b: b, n: [] }; blocs.push(cur); }
      cur.n.push(n);
    }
    blocs.forEach(function (bl) {
      var txt = '', map = [];
      bl.n.forEach(function (tn, k) {
        // un retour à la ligne (<br>) ou un autre élément sépare les mots : on ajoute une espace
        if (k && txt && !/\s$/.test(txt) && (tn.previousSibling && tn.previousSibling.nodeName === 'BR' || tn.parentElement !== bl.n[k - 1].parentElement)) txt += ' ';
        map.push({ n: tn, d: txt.length }); txt += tn.nodeValue;
      });
      var re = /(?:[^.!?…]|[.!?…](?![\s»)"]|$))+(?:[.!?…]+[»)"]?|$)/g, m;
      while ((m = re.exec(txt))) {
        var s = m[0], deb = m.index + (s.length - s.replace(/^\s+/, '').length), fin = m.index + s.replace(/\s+$/, '').length;
        if (!/[A-Za-zÀ-ÿ0-9]/.test(s)) continue;
        phrases.push({ t: txt.slice(deb, fin).replace(/\s+/g, ' '), bloc: bl.b, map: map, deb: deb, fin: fin });
        if (!m[0].length) re.lastIndex++;
      }
    });
    if (garde && sel) { var k = phrases.findIndex(function (p) { return p.t === sel.t; }); i = k >= 0 ? k : Math.min(i, phrases.length - 1); }
  }
  function range(p) {
    function pos(off) { for (var k = p.map.length - 1; k >= 0; k--) if (off >= p.map[k].d) return { n: p.map[k].n, o: Math.min(off - p.map[k].d, p.map[k].n.nodeValue.length) }; return { n: p.map[0].n, o: 0 }; }
    var a = pos(p.deb), z = pos(p.fin), r = document.createRange();
    try { r.setStart(a.n, a.o); r.setEnd(z.n, z.o); } catch (e) { return null; }
    return r;
  }
  var dernierBloc = null;
  function efface() { if (hl) CSS.highlights.delete('agc-lu'); if (dernierBloc) { dernierBloc.classList.remove('agc-lu-bloc'); dernierBloc = null; } }
  function surligne(p) {
    efface();
    var r = range(p);
    if (hl && r) CSS.highlights.set('agc-lu', new Highlight(r));
    else if (p.bloc) { dernierBloc = p.bloc; p.bloc.classList.add('agc-lu-bloc'); }
    var el = (r && r.getBoundingClientRect) ? r.getBoundingClientRect() : p.bloc.getBoundingClientRect();
    if (el.top < 70 || el.bottom > innerHeight - 80) (p.bloc || document.body).scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  function prononce(t) {
    return t.replace(/Ø\s?/g, 'diamètre ').replace(/×/g, ' fois ').replace(/[→⇒]/g, ', donne ').replace(/≈/g, ' environ ').replace(/↔/g, ' et ')
      .replace(/≥/g, ' supérieur ou égal à ').replace(/≤/g, ' inférieur ou égal à ').replace(/(\d)\s?°C/g, '$1 degrés Celsius').replace(/(\d)\s?°/g, '$1 degrés')
      .replace(/(\d)\s?m³/g, '$1 mètres cubes').replace(/(\d)\s?m²/g, '$1 mètres carrés').replace(/\bn°\s?/gi, 'numéro ')
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '');
  }
  var jeton = 0, garde = [], chien = null;
  // découpe une longue phrase en morceaux (certains téléphones coupent au-delà de ~200 caractères)
  function morceaux(t) {
    if (t.length <= 180) return [t];
    var out = [], reste = t;
    while (reste.length > 180) {
      var c = reste.slice(0, 180), k = Math.max(c.lastIndexOf(';'), c.lastIndexOf(','), c.lastIndexOf(':'));
      if (k < 60) k = c.lastIndexOf(' ');
      if (k < 30) k = 180;
      out.push(reste.slice(0, k + 1)); reste = reste.slice(k + 1);
    }
    if (reste.trim()) out.push(reste);
    return out;
  }
  function lis() {
    var p = phrases[i]; if (!p) { arrete(); return; }
    lecture = true; dessine(); surligne(p);
    S.cancel(); clearInterval(chien);
    var mon = ++jeton, parts = morceaux(prononce(p.t)), j = 0;
    function suite() {
      if (mon !== jeton || !lecture) return;
      if (seule) { seule = false; lecture = false; dessine(); return; }
      if (i < phrases.length - 1) { i++; lis(); } else { lecture = false; efface(); dessine(); }
    }
    function dit() {
      if (mon !== jeton || !lecture) return;
      var u = new SpeechSynthesisUtterance(parts[j]), fini = false;
      u.lang = 'fr-FR'; if (voix) u.voice = voix; u.rate = 0.95;
      garde = [u];                                   // garde une référence (sinon la fin n'est pas toujours signalée)
      function fin() { if (fini || mon !== jeton) return; fini = true; clearInterval(chien); j++; if (j < parts.length) dit(); else suite(); }
      u.onend = fin;
      u.onerror = function (e) { if (e && (e.error === 'interrupted' || e.error === 'canceled')) return; fin(); };
      S.speak(u);
      // chien de garde : si le téléphone oublie de signaler la fin, on passe quand même à la suite
      var vu = false; clearInterval(chien);
      chien = setInterval(function () { if (S.speaking || S.pending) vu = true; else if (vu) fin(); }, 200);
      setTimeout(function () { if (!vu && !fini && mon === jeton && !S.speaking && !S.pending) { vu = true; } }, 1200);
    }
    setTimeout(dit, 80);
  }

  /* ----- toucher une phrase : elle est lue seule (quand la lecture est ouverte) ----- */
  document.addEventListener('click', function (e) {
    if (!ouvert || e.target.closest('#agc-lire,a,button,input,label,select,textarea,[role=button],[onclick],canvas,svg')) return;
    var pt = document.caretRangeFromPoint ? document.caretRangeFromPoint(e.clientX, e.clientY) : (document.caretPositionFromPoint ? (function (c) { if (!c) return null; var r = document.createRange(); r.setStart(c.offsetNode, c.offset); return r; })(document.caretPositionFromPoint(e.clientX, e.clientY)) : null);
    if (!pt || pt.startContainer.nodeType !== 3) return;
    collecte();
    var tn = pt.startContainer, off = pt.startOffset;
    var k = phrases.findIndex(function (p) { return p.map.some(function (m) { if (m.n !== tn) return false; var g = m.d + off; return g >= p.deb && g <= p.fin; }); });
    if (k < 0) return;
    i = k; seule = true; lis();
  }, true);

  addEventListener('pagehide', function () { S.cancel(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden && lecture) { lecture = false; S.cancel(); dessine(); } });

  function monte() { dessine(); bar.hidden = !visible; document.body.appendChild(bar); }
  window.agcLecture = { _phrases: function () { collecte(); return phrases.map(function (p) { return p.t; }); }, visible: function (v) { visible = !!v; if (!v) arrete(); bar.hidden = !visible; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', monte); else monte();
})();
