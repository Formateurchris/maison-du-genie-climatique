/* Protection des contenus (filigrane, copie, masquage) : charge protege.js, à côté de ce fichier */
(function () {
  try {
    var src = (document.currentScript && document.currentScript.src) || '';
    var s = document.createElement('script');
    s.src = src ? src.replace(/timer\.js(\?.*)?$/, 'protege.js') : 'protege.js';
    (document.head || document.documentElement).appendChild(s);
  } catch (e) {}
})();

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
    '#agc-fin .qui{background:#eef6f6;border-radius:10px;padding:8px 12px;color:#1b2127}' +
    '#agc-fin fieldset{border:0;margin:0 0 6px;padding:0}#agc-fin legend{font-weight:700;margin:0 0 6px}' +
    '#agc-fin label.r{display:flex;align-items:center;gap:10px;min-height:46px;margin:0 0 6px;padding:0 12px;border:2px solid #d6dbe0;border-radius:12px;font-weight:600;cursor:pointer}' +
    '#agc-fin label.r input{width:22px;height:22px;min-height:0;margin:0;accent-color:#006e76}#agc-fin .mf[hidden]{display:none}' +
    '#agc-fin button.sortir{margin-top:10px;background:#fff;color:#1b2127;border:2px solid #1b2127}' +
    '#agc-fin button[disabled]{opacity:.55}#agc-fin .m{margin-top:12px;font-weight:600;min-height:1.5em}#agc-fin .m.err{color:#c62f24}#agc-fin .m.ok{color:#006e76}' +
    '#agc-recu{position:fixed;left:50%;top:max(14px,env(safe-area-inset-top));transform:translate(-50%,-140%);z-index:2147483646;width:min(92vw,420px);box-sizing:border-box;display:flex;gap:12px;align-items:center;padding:14px 16px;border-radius:16px;background:#006e76;color:#fff;font:16px/1.35 system-ui,sans-serif;box-shadow:0 14px 40px rgba(0,0,0,.3);transition:transform .35s ease}' +
    '#agc-recu.v{transform:translate(-50%,0)}#agc-recu .i{flex:none;width:40px;height:40px;border-radius:50%;background:#ffc527;color:#1b2127;display:grid;place-items:center;font:700 22px system-ui}' +
    '#agc-recu b{display:block;font-size:17px}#agc-recu button{margin-left:auto;flex:none;width:36px;height:36px;border:0;border-radius:50%;background:rgba(255,255,255,.18);color:#fff;font:700 18px system-ui;cursor:pointer}';
  document.head.appendChild(css);

  var badge = document.createElement('div'); badge.id = 'agc-badge'; badge.setAttribute('aria-live', 'off');
  var ecran = null, attente = null;

  function libelle(ms) {
    var m = Math.max(0, Math.ceil(ms / 60000));
    if (m >= 1440) { var j = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60); return j + ' j ' + String(h).padStart(2, '0') + ' h'; }
    return m >= 60 ? Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') : m + ' min';
  }

  // durée accordée, en toutes lettres (1 h, 2 jours, 1 mois…)
  function duree(m) {
    if (m >= 43200 && m % 43200 === 0) return (m / 43200) + ' mois';
    if (m >= 1440 && m % 1440 === 0) { var j = m / 1440; return j + (j > 1 ? ' jours' : ' jour'); }
    if (m >= 60 && m % 60 === 0) return (m / 60) + ' h';
    return m + ' min';
  }
  // avis « temps reçu » : bandeau dans l'application + notification du téléphone si elle est autorisée
  function recu(min) {
    var txt = 'Tu as ' + duree(min) + ' de plus. Bon travail !';
    var old = document.getElementById('agc-recu'); if (old) old.remove();
    var b = document.createElement('div'); b.id = 'agc-recu'; b.setAttribute('role', 'status'); b.setAttribute('aria-live', 'polite');
    b.innerHTML = '<span class="i" aria-hidden="true">✓</span><span><b>Temps reçu !</b>' + esc(txt) + '</span><button type="button" aria-label="Fermer">×</button>';
    document.body.appendChild(b);
    var ferme = function () { b.classList.remove('v'); setTimeout(function () { b.remove(); }, 400); };
    b.querySelector('button').onclick = ferme;
    requestAnimationFrame(function () { requestAnimationFrame(function () { b.classList.add('v'); }); });
    setTimeout(ferme, 9000);
    try { if (navigator.vibrate) navigator.vibrate([180, 90, 180]); } catch (e) {}
    try {
      if (window.Notification && Notification.permission === 'granted') {
        var ic = (location.pathname.indexOf('/m/') >= 0 ? '../../' : './') + 'icons/icon-192.png';
        var opt = { body: txt, icon: ic, badge: ic, tag: 'agc-temps', lang: 'fr' };
        if (navigator.serviceWorker && navigator.serviceWorker.ready) navigator.serviceWorker.ready.then(function (r) { r.showNotification('Temps reçu', opt); }).catch(function () {});
        else new Notification('Temps reçu', opt);
      }
    } catch (e) {}
  }

  function tic() {
    var pr = profil(), cp = null; try { cp = JSON.parse(localStorage.getItem('agc-compte')) || null; } catch (e) {}
    if (formateur() || (pr && pr.entreprise) || (cp && cp.illimite)) {   // pas de limite : admin, entreprise, compte à temps illimité
      badge.remove(); if (ecran) { ecran.remove(); ecran = null; }
      try { document.dispatchEvent(new CustomEvent('agc-temps', { detail: { reste: 0, texte: '' } })); } catch (e) {}
      return;
    }   // pas de limite pour le formateur ni pour les entreprises
    var reste = st.fin - Date.now();
    try { document.dispatchEvent(new CustomEvent('agc-temps', { detail: { reste: Math.max(0, reste), texte: reste > 0 ? libelle(reste) : '' } })); } catch (e) {}
    if (reste > 0) {
      if (ecran) { ecran.remove(); ecran = null; }
      badge.textContent = '⏱ ' + libelle(reste);
      badge.className = reste < 5 * 60000 ? 'bas' : '';
      if (!badge.isConnected) document.body.appendChild(badge);
    } else {
      badge.remove();
      var c = compte();
      if (!c) { if (ecran) { ecran.remove(); ecran = null; } return; }      // pas encore connecté : l'écran de connexion reste accessible
      if (ecran && ecran.getAttribute('data-qui') !== (c.mail || '')) { ecran.remove(); ecran = null; }
      if (!ecran) { montreFin(); if (ecran) ecran.setAttribute('data-qui', c.mail || ''); }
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
  function compte() { try { return JSON.parse(localStorage.getItem('agc-compte')) || null; } catch (e) { return null; } }
  function montreFin() {
    var d = lit() || {}, pr = profil() || {}, cp = compte() || {}, estForm = cp.role === 'formateur';
    var qui = ((cp.prenom || pr.prenom || '') + ' ' + (cp.nom || pr.nom || '')).trim();
    var mailF = ''; try { mailF = localStorage.getItem('agc-form-mail') || ''; } catch (e) {}
    ecran = document.createElement('div'); ecran.id = 'agc-fin';
    ecran.setAttribute('role', 'dialog'); ecran.setAttribute('aria-modal', 'true');
    ecran.innerHTML =
      '<form class="b" autocomplete="off"><h2>Temps terminé</h2>' +
      (estForm ? '<p>Pour continuer, demandez du temps à l’administrateur. Il reçoit votre demande et choisit la durée.</p>'
        : '<p>Pour continuer, demande du temps. La personne choisie reçoit ta demande par mail et choisit la durée.</p>') +
      (qui ? '<p class="qui">Demande au nom de <b>' + esc(qui) + '</b></p>' : '') +
      (estForm ? '' : '<fieldset class="dest"><legend>Envoyer la demande à</legend>' +
        '<label class="r"><input type="radio" name="agc-d" value="formateur"' + (mailF ? ' checked' : '') + '> Mon formateur</label>' +
        '<label class="r"><input type="radio" name="agc-d" value="admin"' + (mailF ? '' : ' checked') + '> L’administrateur</label></fieldset>' +
        '<div class="mf"' + (mailF ? '' : ' hidden') + '><label for="agc-m">Mail de ton formateur</label><input id="agc-m" type="email" inputmode="email" maxlength="120" value="' + esc(mailF) + '"></div>') +
      '<button type="submit">Demander du temps</button><div class="m" role="status"></div>' +
      '<button type="button" class="sortir">Se déconnecter</button>' +
      '</form>';
    document.body.appendChild(ecran);
    appuiLong(ecran.querySelector('h2'));
    var f = ecran.querySelector('form'), msg = ecran.querySelector('.m'), btn = ecran.querySelector('button');
    var info = function (t, k) { msg.textContent = t; msg.className = 'm ' + (k || ''); };
    // se déconnecter : retour à l'écran de connexion de l'application
    ecran.querySelector('.sortir').addEventListener('click', function () {
      ['agc-compte', 'agc-profil'].forEach(function (k) { try { localStorage.removeItem(k); } catch (x) {} });
      ['agc-ok', 'agc-code'].forEach(function (k) { try { sessionStorage.removeItem(k); } catch (x) {} });
      var dansModule = /\/m\/[^/]+\/?/.test(location.pathname);
      if (dansModule) location.href = location.pathname.replace(/\/m\/[^/]+\/?[^/]*$/, '/');
      else { history.replaceState(null, '', location.pathname); location.reload(); }
    });
    if (d.demande) { btn.disabled = true; info(estForm ? 'Demande envoyée. Attendez la réponse de l’administrateur…' : 'Demande envoyée. Attends la réponse de ' + (d.dest === 'formateur' ? 'ton formateur' : 'l’administrateur') + '…', 'ok'); suivre(d.demande, info, btn); }
    ecran.querySelectorAll('input[name=agc-d]').forEach(function (r) { r.addEventListener('change', function () { var m = ecran.querySelector('.mf'); if (m) m.hidden = r.value !== 'formateur' || !r.checked; }); });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var prenom = cp.prenom || pr.prenom || d.prenom || '', nom = cp.nom || pr.nom || d.nom || '';
      var choix = ecran.querySelector('input[name=agc-d]:checked'), dest = '';
      if (!estForm && choix && choix.value === 'formateur') {
        dest = (ecran.querySelector('#agc-m').value || '').trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(dest)) { info('Écris le mail de ton formateur.', 'err'); return; }
        try { localStorage.setItem('agc-form-mail', dest); } catch (x) {}
      }
      if (!prenom || !nom) { info('Reconnecte-toi pour faire une demande.', 'err'); return; }
      if (!SCRIPT_URL) { info('Demande impossible pour l’instant : préviens ton formateur.', 'err'); return; }
      try { if (window.Notification && Notification.permission === 'default') Notification.requestPermission(); } catch (x) {}
      btn.disabled = true; btn.textContent = 'Demander du temps'; info('Envoi…');
      var id = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2)).replace(/-/g, '');
      var pr2 = profil(), speL = pr2 && window.AGC_SPE ? window.AGC_SPE[pr2.spe] : (pr2 ? pr2.spe : '');
      fetch(SCRIPT_URL + '?action=demande&id=' + id + '&prenom=' + encodeURIComponent(prenom) + '&nom=' + encodeURIComponent(nom + (speL ? ' – ' + speL : '')) +
          (cp.jeton ? '&jeton=' + encodeURIComponent(cp.jeton) : '') + (dest ? '&dest=' + encodeURIComponent(dest) : ''))
        .then(function (r) { return r.json(); })
        .then(function (r) {
          if (!r.ok) { var er = new Error(r.erreur || 'erreur'); er.metier = r.erreur; throw er; }
          var s = lit() || st; s.prenom = prenom; s.nom = nom; s.demande = id; s.dest = dest ? 'formateur' : 'admin'; ecrit(s); st = s;
          info(estForm ? 'Demande envoyée. Attendez la réponse de l’administrateur…' : 'Demande envoyée. Attends la réponse de ' + (dest ? 'ton formateur' : 'l’administrateur') + '…', 'ok'); suivre(id, info, btn);
        })
        .catch(function (er) {
          btn.disabled = false;
          info(er && er.metier === 'formateur' ? 'Ce mail n’est pas celui d’un formateur inscrit dans l’application. Vérifie-le, ou envoie la demande à l’administrateur.' : er && er.metier === 'trop' ? 'Trop de demandes : attends 2 minutes avant de redemander.' : 'Pas de connexion : réessaie dans un instant.', 'err');
        });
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
            tic(); recu(r.minutes);
          } else if (r.statut === 'refus' || r.statut === 'inconnue') {
            clearInterval(attente);
            st = lit() || st; delete st.demande; ecrit(st);
            btn.disabled = false;
            info(r.statut === 'refus' ? 'La demande a été refusée pour l’instant.' : 'Demande expirée : renvoie-la.', 'err');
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
    try { if (!localStorage.getItem('agc-vu:' + m[1])) localStorage.setItem('agc-vu:' + m[1], JSON.stringify(Date.now())); if (sessionStorage.getItem('agc-ok') !== '1') localStorage.setItem('agc-der:' + m[1], JSON.stringify(Date.now())); } catch (e) {} })();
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
