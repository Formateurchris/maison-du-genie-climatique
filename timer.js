/* La maison du génie climatique – temps de travail des apprentis
   30 min à la première ouverture, puis demande au formateur (mail), qui choisit la durée. */
(function () {
  var SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxfGrGKn3pDpGcE4f5NwjZq5X2fh1To8napj-B5i-joy-nC5hzX4-ayJjvJl7lVMQ1Lxw/exec';            // adresse du script Google (…/exec)
  var PREMIER = 30;               // minutes accordées à la première ouverture
  var K = 'agc-temps';

  function lit() { try { return JSON.parse(localStorage.getItem(K)) || null; } catch (e) { return null; } }
  function ecrit(o) { try { localStorage.setItem(K, JSON.stringify(o)); } catch (e) {} }
  function formateur() { try { return sessionStorage.getItem('agc-ok') === '1'; } catch (e) { return false; } }
  function profil() { try { return JSON.parse(localStorage.getItem('agc-profil')) || null; } catch (e) { return null; } }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var st = lit();
  if (!st) { st = { fin: Date.now() + PREMIER * 60000 }; ecrit(st); }

  var css = document.createElement('style');
  css.textContent =
    '#agc-badge{position:fixed;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483646;min-height:40px;padding:0 14px;display:flex;align-items:center;border-radius:999px;background:#ffc629;color:#1b2127;font:700 15px/1 system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.25)}' +
    '#agc-badge.bas{background:rgba(198,47,36,.95)}' +
    '#agc-fin{position:fixed;inset:0;z-index:2147483600;display:grid;place-items:center;padding:16px;background:rgba(10,30,34,.82);font:16px/1.5 system-ui,sans-serif}' +
    '#agc-fin .b{width:min(100%,400px);background:#fff;color:#1b2127;border-radius:18px;padding:24px;box-shadow:0 18px 50px rgba(0,0,0,.35)}' +
    '#agc-fin h2{border:0;padding:0;margin:0 0 6px;font:700 26px/1.1 system-ui,sans-serif;color:#006e76}#agc-fin p{margin:0 0 14px;color:#4a545d}' +
    '#agc-fin label{display:block;font-weight:600;margin:10px 0 4px}#agc-fin input{width:100%;box-sizing:border-box;min-height:48px;font-size:17px;padding:0 12px;border:2px solid #d6dbe0;border-radius:12px}' +
    '#agc-fin button{width:100%;margin-top:16px;min-height:50px;border:0;border-radius:12px;background:#006e76;color:#fff;font:600 17px system-ui,sans-serif;cursor:pointer}' +
    '#agc-fin .f{display:block;margin:14px auto 0;background:none;border:0;color:#5a636c;text-decoration:underline;font:14px system-ui,sans-serif;cursor:pointer;width:auto;min-height:44px}' +
    '#agc-fin button[disabled]{opacity:.55}#agc-fin .m{margin-top:12px;font-weight:600;min-height:1.5em}#agc-fin .m.err{color:#c62f24}#agc-fin .m.ok{color:#006e76}';
  document.head.appendChild(css);

  var badge = document.createElement('div'); badge.id = 'agc-badge'; badge.setAttribute('aria-live', 'off');
  var ecran = null, attente = null;

  function libelle(ms) {
    var m = Math.max(0, Math.ceil(ms / 60000));
    if (m >= 1440) { var j = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60); return j + ' j ' + String(h).padStart(2, '0') + ' h'; }
    return m >= 60 ? Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') : m + ' min';
  }

  function tic() {
    if (formateur()) { badge.remove(); if (ecran) { ecran.remove(); ecran = null; } return; }
    var reste = st.fin - Date.now();
    try { document.dispatchEvent(new CustomEvent('agc-temps', { detail: { reste: Math.max(0, reste), texte: reste > 0 ? libelle(reste) : '' } })); } catch (e) {}
    if (reste > 0) {
      if (ecran) { ecran.remove(); ecran = null; }
      badge.textContent = '⏱ ' + libelle(reste);
      badge.className = reste < 5 * 60000 ? 'bas' : '';
      if (!badge.isConnected) document.body.appendChild(badge);
    } else {
      badge.remove();
      if (!ecran) montreFin();
    }
  }

  // accès discret du formateur : appui long (2 s) sur le titre de l'écran
  function appuiLong(el) {
    if (!el) return; var tm = null;
    el.style.userSelect = 'none'; el.style.webkitUserSelect = 'none'; el.style.touchAction = 'none';
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    el.addEventListener('pointerdown', function () { clearTimeout(tm); tm = setTimeout(function () {
      if (window.agcGoF) window.agcGoF(); else location.href = (location.pathname.indexOf('/m/') >= 0 ? '../../' : './') + '#acces';
    }, 2000); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (k) { el.addEventListener(k, function () { clearTimeout(tm); }); });
  }
  function montreFin() {
    var d = lit() || {}, pr = profil() || {};
    if (!d.prenom) d.prenom = pr.prenom; if (!d.nom) d.nom = pr.nom;
    ecran = document.createElement('div'); ecran.id = 'agc-fin';
    ecran.setAttribute('role', 'dialog'); ecran.setAttribute('aria-modal', 'true');
    ecran.innerHTML =
      '<form class="b" autocomplete="off"><h2>Temps terminé</h2>' +
      '<p>Pour continuer, demande du temps à ton formateur. Il reçoit ta demande par mail et choisit la durée.</p>' +
      '<label for="agc-p">Prénom</label><input id="agc-p" required maxlength="40" value="' + esc(d.prenom || '') + '">' +
      '<label for="agc-n">Nom</label><input id="agc-n" required maxlength="40" value="' + esc(d.nom || '') + '">' +
      '<button type="submit">Demander du temps</button><div class="m" role="status"></div>' +
      '</form>';
    document.body.appendChild(ecran);
    appuiLong(ecran.querySelector('h2'));
    var f = ecran.querySelector('form'), msg = ecran.querySelector('.m'), btn = ecran.querySelector('button');
    var info = function (t, k) { msg.textContent = t; msg.className = 'm ' + (k || ''); };
    if (d.demande) { btn.disabled = true; info('Demande envoyée. Attends la réponse de ton formateur…', 'ok'); suivre(d.demande, info, btn); }
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var prenom = ecran.querySelector('#agc-p').value.trim(), nom = ecran.querySelector('#agc-n').value.trim();
      if (!prenom || !nom) { info('Écris ton prénom et ton nom.', 'err'); return; }
      if (!SCRIPT_URL) { info('Demande impossible pour l’instant : préviens ton formateur.', 'err'); return; }
      btn.disabled = true; btn.textContent = 'Demander du temps'; info('Envoi…');
      var id = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2)).replace(/-/g, '');
      var pr2 = profil(), speL = pr2 && window.AGC_SPE ? window.AGC_SPE[pr2.spe] : (pr2 ? pr2.spe : '');
      fetch(SCRIPT_URL + '?action=demande&id=' + id + '&prenom=' + encodeURIComponent(prenom) + '&nom=' + encodeURIComponent(nom + (speL ? ' – ' + speL : '')))
        .then(function (r) { return r.json(); })
        .then(function (r) {
          if (!r.ok) throw new Error(r.erreur || 'erreur');
          var s = lit() || st; s.prenom = prenom; s.nom = nom; s.demande = id; ecrit(s); st = s;
          info('Demande envoyée. Attends la réponse de ton formateur…', 'ok'); suivre(id, info, btn);
        })
        .catch(function () { btn.disabled = false; info('Pas de connexion : réessaie dans un instant.', 'err'); });
    });
  }

  function suivre(id, info, btn) {
    clearInterval(attente);
    var echecs = 0, debut = Date.now();
    var verifie = function () {
      if (Date.now() - debut > 120000 && btn.disabled) { btn.disabled = false; btn.textContent = 'Renvoyer la demande'; }
      fetch(SCRIPT_URL + '?action=etat&id=' + id + '&t=' + Date.now())
        .then(function (r) { return r.json(); })
        .then(function (r) {
          echecs = 0;
          if (r.statut === 'accord') {
            clearInterval(attente);
            st = lit() || st; st.fin = Date.now() + r.minutes * 60000; delete st.demande; ecrit(st);
            tic();
          } else if (r.statut === 'refus' || r.statut === 'inconnue') {
            clearInterval(attente);
            st = lit() || st; delete st.demande; ecrit(st);
            btn.disabled = false;
            info(r.statut === 'refus' ? 'Ton formateur a refusé la demande pour l’instant.' : 'Demande expirée : renvoie-la.', 'err');
          }
        }).catch(function () {
          echecs++;
          if (echecs >= 3) {
            clearInterval(attente);
            st = lit() || st; delete st.demande; ecrit(st);
            btn.disabled = false; btn.textContent = 'Demander du temps';
            info('Le service de demande ne répond pas. Réessaie plus tard ou préviens ton formateur.', 'err');
          }
        });
    };
    verifie(); attente = setInterval(verifie, 8000);
  }

  // progression : on note qu'un module a été ouvert (sur cet appareil)
  (function () { var m = location.pathname.match(/\/m\/([^\/]+)\//); if (!m) return;
    try { if (!localStorage.getItem('agc-vu:' + m[1])) localStorage.setItem('agc-vu:' + m[1], JSON.stringify(Date.now())); } catch (e) {} })();
  var base = location.pathname.indexOf('/m/') >= 0 ? '../../' : './', acces = null;
  function verifAcces() {
    var m = location.pathname.match(/\/m\/([^\/]+)\//);
    if (!m) return;
    var msg = '';
    if (!formateur()) {
      var pr = profil(), tags = (window.AGC_TAGS || {})[m[1]], ok = window.AGC_ACCES && pr ? window.AGC_ACCES[pr.spe] || [] : [];
      if (!pr) msg = 'Renseigne d’abord ton prénom, ton nom et ta section sur la page d’accueil.';
      else if (pr.formateur) msg = 'Entrez votre code formateur sur la page d’accueil.';
      else if (tags && !tags.some(function (k) { return ok.indexOf(k) >= 0; })) msg = 'Ce module ne fait pas partie de ta section.';
    }
    if (!msg) { if (acces) { acces.remove(); acces = null; } return; }
    if (acces) return;
    acces = document.createElement('div'); acces.id = 'agc-fin'; acces.style.zIndex = '2147483640';
    acces.innerHTML = '<div class="b"><h2>Accès réservé</h2><p>' + esc(msg) + '</p><button type="button" class="h">← Retour à l’accueil</button></div>';
    document.body.appendChild(acces);
    acces.querySelector('.h').onclick = function () { location.href = base; };
    appuiLong(acces.querySelector('h2'));
  }
  function chargeAcces() {
    if (location.pathname.indexOf('/m/') < 0) return;
    if (window.AGC_TAGS) { verifAcces(); return; }
    var sc = document.createElement('script'); sc.src = base + 'modules.js'; sc.onload = verifAcces; document.head.appendChild(sc);
  }
  function demarre() { tic(); chargeAcces(); setInterval(tic, 5000); }
  addEventListener('storage', function (e) { if (e.key === K) { st = lit() || st; tic(); } });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { st = lit() || st; tic(); } });
  window.agcTemps = { tic: tic };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarre); else demarre();
})();
