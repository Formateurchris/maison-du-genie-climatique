/* La maison du génie climatique – évaluation finale (20 questions, une seule tentative)
   et suivi des réponses des apprentis (1re réponse aux QCM formatifs, réponses à l'évaluation).
   Auteur : Vandermeersch Christophe */
(function () {
  var SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxfGrGKn3pDpGcE4f5NwjZq5X2fh1To8napj-B5i-joy-nC5hzX4-ayJjvJl7lVMQ1Lxw/exec';
  var m = location.pathname.match(/\/m\/([^\/]+)\//);
  var MOD = m ? m[1] : null;
  var FILE = 'agc-file';

  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function formateur() { try { return sessionStorage.getItem('agc-ok') === '1'; } catch (e) { return false; } }
  function profil() { return lsGet('agc-profil', null); }
  function compte() { return lsGet('agc-compte', null) || {}; }
  var REFUS = 'agc-file-refus';   // lignes refusées par le script (compte non reconnu) : renvoyées après reconnexion
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function norm(s) { return String(s || '').replace(/\s+/g, ' ').replace(/^\s*\d+\s*[.)]\s*/, '').trim().toLowerCase(); }
  function titre() { var h = document.querySelector('h1'); return (h ? h.textContent : document.title).replace(/\s+/g, ' ').trim().slice(0, 120); }

  /* ---------- envoi au script Google (avec file d'attente hors connexion) ---------- */
  var envoiEnCours = false;
  function ajoute(ev) {
    if (formateur()) return;               // les essais du formateur ne sont pas enregistrés
    var p = profil(); if (!p) return;
    var c = compte(); if (c.role && c.role !== 'apprenti') return;   // seuls les comptes apprentis envoient des résultats
    var f = lsGet(FILE, []);
    ev.jeton = c.jeton || ''; ev.mail = c.mail || '';
    ev.t = new Date().toISOString(); ev.module = MOD; ev.titre = titre();
    ev.prenom = p.prenom; ev.nom = p.nom; ev.section = (window.AGC_SPE || {})[p.spe] || p.spe;
    f.push(ev); lsSet(FILE, f.slice(-500));
    setTimeout(envoie, 300);
  }
  function envoie() {
    if (envoiEnCours || !SCRIPT_URL) return;
    // après une reconnexion, les lignes de ce compte reprennent le nouveau jeton
    var c = compte(), p = profil() || {}, f = lsGet(FILE, []), rf = lsGet(REFUS, []);
    var aMoi = function (l) { return c.jeton && (l.mail ? l.mail === c.mail : (l.prenom === p.prenom && l.nom === p.nom)); };
    if (c.jeton) {
      f.forEach(function (l) { if (aMoi(l)) l.jeton = c.jeton; });
      var garde = [];
      rf.forEach(function (l) { if (aMoi(l) && l.jeton !== c.jeton) { l.jeton = c.jeton; l.mail = c.mail; f.push(l); } else garde.push(l); });
      if (garde.length !== rf.length) lsSet(REFUS, garde);
      lsSet(FILE, f.slice(-500));
    }
    if (!f.length) return;
    var lot = f.slice(0, 40); envoiEnCours = true;
    fetch(SCRIPT_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'resultats', lignes: lot }) })
      .then(function (r) { return r.json(); })
      .then(function (r) {
        envoiEnCours = false;
        if (r && r.ok) {
          var g = lsGet(FILE, []); lsSet(FILE, g.slice(lot.length));
          if (r.refus && r.refus.length) lsSet(REFUS, lsGet(REFUS, []).concat(r.refus.map(function (i) { return lot[i]; }).filter(Boolean)).slice(-200));
          if (g.length > lot.length) setTimeout(envoie, 500);
        }
      })
      .catch(function () { envoiEnCours = false; });
  }
  addEventListener('online', envoie);
  setTimeout(envoie, 2000);
  window.agcSuivi = { envoie: envoie };
  if (!MOD) return;                      // page d'accueil : seulement l'envoi de la file

  /* ---------- chargement des questions du module ---------- */
  var sc = document.createElement('script'); sc.src = 'agc-data.js';
  sc.onload = demarre; document.head.appendChild(sc);

  function demarre() {
    var D = window.AGC_DATA; if (!D) return;
    if (D.formatif && D.formatif.length) suiviFormatif(D.formatif);
    if (D.eval && D.eval.length) evaluation(D.eval);
  }

  /* ---------- QCM formatifs : 1re réponse à chaque question ---------- */
  function suiviFormatif(L) {
    var deja = lsGet('agc-f:' + MOD, {});
    var idx = L.map(function (q) { return { q: q, k: norm(q.q).slice(0, 50), o: q.o.map(norm) }; });
    function traite(el, texteChoix) {
      var c = norm(texteChoix); if (!c) return;
      var cand = idx.filter(function (x) { return x.o.indexOf(c) >= 0; });
      if (!cand.length) return;
      var n = el, hit = null;
      for (var i = 0; i < 8 && n && !hit; i++) {
        var t = norm(n.textContent);
        hit = cand.find(function (x) { return t.indexOf(x.k.slice(0, 35)) >= 0; });
        n = n.parentElement;
      }
      if (!hit || deja[hit.k]) return;
      var r = hit.o.indexOf(c);
      deja[hit.k] = 1; lsSet('agc-f:' + MOD, deja);
      ajoute({ type: 'formatif', q: hit.q.q, rep: hit.q.o[r], bonne: hit.q.o[hit.q.a], juste: r === hit.q.a ? 1 : 0 });
    }
    document.addEventListener('change', function (e) {
      var t = e.target;
      if (t && t.type === 'radio' && t.checked && !t.closest('#agc-eval')) { var lab = t.closest('label') || document.querySelector('label[for="' + t.id + '"]'); if (lab) traite(lab, lab.textContent); }
    }, true);
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('button,[role=button],.opt,li');
      if (!b || b.closest('#agc-eval') || b.querySelector('input')) return;
      if (b.textContent.length > 300) return;
      traite(b, b.textContent);
    }, true);
  }

  /* ---------- évaluation finale : 20 questions, une seule tentative ---------- */
  function evaluation(Q) {
    var KE = 'agc-eval:' + MOD;
    var css = document.createElement('style');
    css.textContent =
      '#agc-eval{position:fixed;inset:0;z-index:2147483500;overflow:auto;background:#f3f5f6;color:#1b2127;font:16px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;padding:16px 14px 90px}' +
      '#agc-eval .w{max-width:780px;margin:0 auto}#agc-eval h2{font:700 26px/1.15 system-ui,sans-serif;margin:8px 0 4px;color:#006e76}' +
      '#agc-eval .sub{color:#4a545d;margin:0 0 14px}#agc-eval .q{background:#fff;border:1px solid #d6dbe0;border-radius:14px;padding:14px;margin:0 0 12px}' +
      '#agc-eval .q p{margin:0 0 10px;font-weight:600}#agc-eval label{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border:1.5px solid #d6dbe0;border-radius:10px;margin:6px 0;cursor:pointer;min-height:44px}' +
      '#agc-eval label:has(input:checked){border-color:#006e76;background:#e6f4f5}#agc-eval input{margin-top:3px;width:18px;height:18px;flex:none}' +
      '#agc-eval .bar{position:sticky;bottom:0;display:flex;gap:10px;flex-wrap:wrap;align-items:center;background:#f3f5f6;padding:10px 0}' +
      '#agc-eval button{min-height:48px;padding:0 18px;border-radius:12px;border:0;font:600 16px system-ui,sans-serif;cursor:pointer}' +
      '#agc-eval .ok{background:#006e76;color:#fff}#agc-eval .ok[disabled]{opacity:.5}#agc-eval .sec{background:#fff;border:1.5px solid #c3cad1;color:#1b2127}' +
      '#agc-eval .note{font:700 44px/1 system-ui,sans-serif;color:#006e76;margin:6px 0}#agc-eval .j{border-left:5px solid #1a8a4a}#agc-eval .f{border-left:5px solid #c62f24}' +
      '#agc-eval .rep{margin:4px 0 0;font-size:15px}#agc-eval .rep b{font-weight:600}#agc-eval .cnt{color:#4a545d;font-weight:600}' +
      '#agc-evtab[disabled]{opacity:.5;cursor:not-allowed}';
    document.head.appendChild(css);

    // l'ancien onglet « Évaluation » et ses boutons sont masqués, un nouvel onglet les remplace
    var nouv = null, ancien = null;
    function estEval(el) { var t = el.textContent.replace(/\s+/g, ' ').trim(); return t.length < 70 && /[ÉéE]valuation/.test(t) && !/positionnement|formative|satisfaction|qualiopi/i.test(t); }
    function masque() {
      if (nouv && !nouv.isConnected) { nouv = null; ancien = null; }
      if (ancien && !ancien.isConnected) ancien = null;
      var els = [].slice.call(document.querySelectorAll('button,a,[role=tab]')).filter(function (b) { return !b.closest('#agc-eval,.agc-lanceur') && b.id !== 'agc-evtab' && !b.closest('#syn-panel') && estEval(b); });
      els.forEach(function (b) { if (!ancien && !/suivant|valider|repasser|imprimer/i.test(b.textContent)) ancien = b; b.style.display = 'none'; b.setAttribute('data-agc-masque', '1'); });
      if (!nouv && ancien && ancien.parentNode) {
        nouv = document.createElement(ancien.tagName === 'A' ? 'button' : ancien.tagName);
        nouv.type = 'button'; nouv.id = 'agc-evtab'; nouv.className = ancien.className.replace(/\b(on|active|actif|sel|current|is-active)\b/g, '');
        nouv.textContent = '🎓 Évaluation finale (20 questions)';
        nouv.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); if (!nouv.disabled) ouvre(); }, true);
        ancien.parentNode.insertBefore(nouv, ancien);
      }
      if (nouv && ancien) {
        var bloque = ancien.disabled || ancien.getAttribute('aria-disabled') === 'true' || /🔒/.test(ancien.textContent) || /\b(lock|locked|off|dis)\b/.test(ancien.className);
        nouv.disabled = !formateur() && !!bloque; nouv.title = nouv.disabled ? 'Termine d’abord les onglets précédents' : '';
      }
      // le panneau de l'ancienne évaluation affiche maintenant un lanceur vers la nouvelle
      [].slice.call(document.querySelectorAll('h1,h2,h3')).forEach(function (hd) {
        if (hd.closest('#agc-eval,#syn-panel,nav,#agc-lanceur')) return;
        if (!/valuation\s*(sommative|finale)|^\s*\d*\s*[.·]?\s*[ÉE]valuation\s*$/i.test(hd.textContent.trim())) return;
        var pn = hd.parentElement;
        while (pn && pn !== document.body && !(pn.tagName === 'SECTION' || /^(t|p|tab|panel|s)\d+$/i.test(pn.id) || pn.getAttribute('role') === 'tabpanel' ||
          (pn.parentElement && [].filter.call(pn.parentElement.children, function (c) { return c.tagName === pn.tagName; }).length >= 3))) pn = pn.parentElement;
        if (!pn || pn === document.body) return;
        if (pn.tagName !== 'SECTION' && !pn.id && hd.closest('section')) pn = hd.closest('section');
        if (pn.querySelector(':scope > .agc-lanceur')) return;
        [].forEach.call(pn.children, function (c) { if (!c.classList.contains('agc-lanceur') && !/agc-home/.test(c.id)) c.style.display = 'none'; });
        var l = document.createElement('div'); l.className = 'agc-lanceur';
        l.style.cssText = 'max-width:760px;margin:16px auto;padding:20px;border:2px solid #006e76;border-radius:16px;background:#fff;color:#1b2127;font:16px/1.5 system-ui,sans-serif';
        var f = lsGet(KE, null);
        l.innerHTML = '<h2 style="margin:0 0 6px;color:#006e76;font:700 24px/1.2 system-ui,sans-serif">🎓 Évaluation finale</h2><p style="margin:0 0 14px">' +
          (f && f.fini ? 'Évaluation déjà faite : <b>' + f.note + ' / ' + Q.length + '</b>.' : '20 questions, 1 point par question. <b>Une seule tentative</b> : tes réponses sont envoyées à ton formateur.') + '</p>' +
          '<button type="button" style="min-height:48px;padding:0 20px;border:0;border-radius:12px;background:#006e76;color:#fff;font:600 16px system-ui,sans-serif;cursor:pointer">' + (f && f.fini ? 'Voir mon résultat' : 'Commencer l’évaluation') + '</button>';
        l.querySelector('button').onclick = ouvre;
        pn.insertBefore(l, pn.firstChild);
      });
      if (!ancien && !nouv) { // aucun onglet trouvé : bouton flottant
        nouv = document.createElement('button'); nouv.id = 'agc-evtab'; nouv.type = 'button'; nouv.textContent = '🎓 Évaluation finale';
        nouv.style.cssText = 'position:fixed;right:12px;top:12px;z-index:2147483400;min-height:44px;padding:0 14px;border-radius:999px;border:0;background:#006e76;color:#fff;font:600 14px system-ui,sans-serif';
        nouv.onclick = ouvre; document.body.appendChild(nouv);
      }
    }
    masque(); setInterval(masque, 1500);

    function melange(n, graine) { var a = []; for (var i = 0; i < n; i++) a.push(i); var s = graine; for (var j = n - 1; j > 0; j--) { s = (s * 9301 + 49297) % 233280; var k = Math.floor(s / 233280 * (j + 1)); var t = a[j]; a[j] = a[k]; a[k] = t; } return a; }

    var box = null;
    function ferme() { if (box) { box.remove(); box = null; document.documentElement.style.overflow = ''; } }
    window.agcEval = ouvre;
    function ouvre() {
      if (window.agcVerrou && window.agcVerrou()) return;   // étapes précédentes pas toutes validées
      ferme(); document.documentElement.style.overflow = 'hidden';
      box = document.createElement('div'); box.id = 'agc-eval'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
      document.body.appendChild(box);
      var fait = lsGet(KE, null);
      if (fait && fait.fini) return resultat(fait);
      var graine = (fait && fait.graine) || (Date.now() % 100000) + 1;
      var etat = fait || { graine: graine, rep: {}, tentative: lsGet('agc-tent:' + MOD, 1) };
      lsSet(KE, etat);
      var p = profil() || {};
      var h = '<div class="w"><h2>Évaluation finale</h2><p class="sub">' + esc(titre()) + '<br>' + (p.prenom ? esc(p.prenom + ' ' + p.nom) + ' · ' : '') +
        '20 questions, 1 point par question. <b>Une seule tentative</b> : tes réponses seront enregistrées et envoyées à ton formateur.</p>';
      Q.forEach(function (q, i) {
        var ord = melange(q.o.length, graine + i * 7);
        h += '<div class="q"><p>' + (i + 1) + '. ' + esc(q.q) + '</p>' + ord.map(function (k) {
          return '<label><input type="radio" name="agcq' + i + '" value="' + k + '"' + (etat.rep[i] === k ? ' checked' : '') + '><span>' + esc(q.o[k]) + '</span></label>';
        }).join('') + '</div>';
      });
      h += '<div class="bar"><button type="button" class="ok" id="agc-val" disabled>Valider mon évaluation</button><button type="button" class="sec" id="agc-ret">Revenir au module</button><span class="cnt" id="agc-cnt"></span></div></div>';
      box.innerHTML = h;
      var val = box.querySelector('#agc-val'), cnt = box.querySelector('#agc-cnt');
      function maj() { var n = Object.keys(etat.rep).length; cnt.textContent = n + ' / ' + Q.length + ' réponses'; val.disabled = n < Q.length; }
      box.addEventListener('change', function (e) { var t = e.target; if (t.name && t.name.indexOf('agcq') === 0) { etat.rep[+t.name.slice(4)] = +t.value; lsSet(KE, etat); maj(); } });
      box.querySelector('#agc-ret').onclick = ferme;
      val.onclick = function () {
        if (val.dataset.c !== '1') { val.dataset.c = '1'; val.textContent = 'Confirmer : je ne pourrai plus modifier'; return; }
        var note = 0;
        Q.forEach(function (q, i) {
          var j = etat.rep[i] === q.a ? 1 : 0; note += j;
          ajoute({ type: 'evaluation', n: i + 1, q: q.q, rep: q.o[etat.rep[i]], bonne: q.o[q.a], juste: j, tentative: etat.tentative });
        });
        etat.fini = 1; etat.note = note; [].forEach.call(document.querySelectorAll('.agc-lanceur'), function (x) { x.remove(); }); etat.date = new Date().toISOString(); lsSet(KE, etat);
        ajoute({ type: 'note', q: 'Note de l’évaluation finale', note: note, sur: Q.length, tentative: etat.tentative });
        resultat(etat);
      };
      maj();
    }
    function resultat(etat) {
      var d = new Date(etat.date);
      var h = '<div class="w"><h2>Évaluation terminée</h2><p class="sub">' + esc(titre()) + ' · faite le ' + d.toLocaleDateString('fr-FR') + ' à ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) +
        (etat.tentative > 1 ? ' · tentative n°' + etat.tentative : '') + '</p><div class="note">' + etat.note + ' / ' + Q.length + '</div>' +
        '<p class="sub">Ta note a été envoyée à ton formateur. Pour repasser l’évaluation, demande-lui de la débloquer.</p>';
      Q.forEach(function (q, i) {
        var j = etat.rep[i] === q.a;
        h += '<div class="q ' + (j ? 'j' : 'f') + '"><p>' + (i + 1) + '. ' + esc(q.q) + '</p><p class="rep">' + (j ? '✅ ' : '❌ ') + 'Ta réponse : <b>' + esc(q.o[etat.rep[i]] || '—') + '</b>' +
          (j ? '' : '<br>Bonne réponse : <b>' + esc(q.o[q.a]) + '</b>') + '</p></div>';
      });
      h += '<div class="bar"><button type="button" class="ok" id="agc-ret">Revenir au module</button>' + (formateur() ? '<button type="button" class="sec" id="agc-deb">Débloquer une nouvelle tentative</button>' : '') + '</div></div>';
      box.innerHTML = h;
      box.querySelector('#agc-ret').onclick = ferme;
      var deb = box.querySelector('#agc-deb');
      if (deb) deb.onclick = function () { [].forEach.call(document.querySelectorAll('.agc-lanceur'), function (x) { x.remove(); }); lsSet('agc-tent:' + MOD, (etat.tentative || 1) + 1); try { localStorage.removeItem(KE); } catch (e) {} ferme(); };
    }
  }
})();
