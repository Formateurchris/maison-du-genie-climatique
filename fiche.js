/* La maison du génie climatique – fiches « Suivi de formation »
   Fiche A3 (CAP MIT, CAP MIS, BP MIGCS) partagée entre l'entreprise, le formateur et l'apprenti.
   L'entreprise et le formateur la remplissent, l'apprenti la consulte. Chaque champ est enregistré
   dans le script Google et la fiche ouverte se met à jour toute seule chez les autres.
   Auteur : Vandermeersch Christophe */
(function () {
  'use strict';
  var F = window.AGC_FICHES, cfg = null;
  var SPE = { MIT: 'CAP MIT', MIS: 'CAP MIS', BP: 'BP MIGCS' };
  var S = { liste: null, load: false, err: '', t: 0, el: null, role: '', ouvert: null, pending: {}, envoi: false, statut: '', minuterie: null,
    ajout: false, msg: '', msgOk: false, retire: false, q: '', sec: '', an: '' };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function sansA(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function anneeCourante() { var d = new Date(), y = d.getFullYear(); return d.getMonth() >= 7 ? y : y - 1; }
  function annees() { var a = anneeCourante(); return [a - 1, a, a + 1].map(function (y) { return y + '-' + (y + 1); }); }
  function heure(t) { if (!t) return ''; var d = new Date(t), j = new Date(); var hm = String(d.getHours()).padStart(2, '0') + ' h ' + String(d.getMinutes()).padStart(2, '0');
    return d.toDateString() === j.toDateString() ? 'aujourd’hui à ' + hm : 'le ' + d.toLocaleDateString('fr-FR') + ' à ' + hm; }
  function titre(f) { return 'Suivi de formation ' + f.annee + ' – ' + f.prenom + ' ' + f.nom; }
  function ctx() { return cfg ? cfg.ctx() : {}; }
  function api(o) { var c = ctx(); if (c.code) o.code = c.code; if (c.jeton) o.jeton = c.jeton; return cfg.api(o); }
  function peutEcrire() { return S.role === 'entreprise' || S.role === 'formateur' || S.role === 'lecteur'; }
  function fiche(id) { return (S.liste || []).filter(function (f) { return f.id === id; })[0] || null; }

  /* ---------- styles ---------- */
  var COURT = { a: 'Activités', b1: 'Bilan S1', v1: 'Visite 1', b2: 'Bilan 1re année', v2: 'Visite 2', b3: 'Bilan S3', e: 'Entretien Borloo' };
  var css = document.createElement('style');
  css.textContent = [
    '.sfz{margin:4px 0 18px}.sfz h2.sfh{font:800 28px/1.05 "Barlow Condensed",system-ui,sans-serif;text-transform:uppercase;margin:6px 0 6px;color:var(--ink)}',
    '.sfz .sfi{color:var(--mut);margin:0 0 12px;font-size:15px;line-height:1.45}',
    '.sfl{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(270px,1fr))}',
    '.sfc{display:flex;flex-direction:column;align-items:flex-start;gap:3px;text-align:left;width:100%;padding:14px 16px;border:2px solid var(--ink);border-radius:12px;background:var(--card);color:var(--ink);cursor:pointer;font:inherit;box-shadow:3px 3px 0 var(--teal)}',
    '.sfc:active{transform:translate(1px,1px);box-shadow:2px 2px 0 var(--teal)}',
    '.sfc .sfa{font:800 12px/1 system-ui,sans-serif;letter-spacing:.06em;color:#fff;background:var(--teal);padding:4px 7px;border-radius:4px}',
    '.sfc b{font:800 22px/1.1 "Barlow Condensed",system-ui,sans-serif;text-transform:uppercase;margin-top:4px}.sfc span{font-size:14px;color:var(--mut)}',
    '.sfc .sfw{color:#8a5a00;background:#fff4cf;border-radius:6px;padding:4px 8px;font-size:13px;margin-top:4px}',
    '.sfb{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 18px;border:0;border-radius:10px;background:var(--teal);color:#fff;font:700 16px system-ui,sans-serif;cursor:pointer}',
    '.sfb.sfsec{background:var(--card);color:var(--ink);border:2px solid var(--ink)}.sfb.dan{background:var(--red)}.sfb[disabled]{opacity:.55}',
    '.sff{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));background:var(--card);border:2px solid var(--ink);border-radius:12px;padding:14px;margin:12px 0}',
    '.sff label{display:flex;flex-direction:column;gap:4px;font-weight:700;font-size:14px}.sff input,.sff select,.sfq input,.sfq select{min-height:46px;font-size:16px;border:2px solid var(--line);border-radius:8px;padding:0 10px;background:var(--card);color:var(--ink)}',
    '.sff .sfr{grid-column:1/-1;display:flex;gap:8px;flex-wrap:wrap}.sfm{font-weight:700;margin:6px 0}.sfm.ok{color:var(--teal)}.sfm.ko{color:var(--red)}',
    '.sfq{display:grid;gap:8px;grid-template-columns:2fr 1fr 1fr;margin:0 0 12px}@media(max-width:600px){.sfq{grid-template-columns:1fr 1fr}.sfq input{grid-column:1/-1}}',
    '.sfv{color:var(--mut);font-style:italic}',
    /* fiche ouverte */
    '#sfO{position:fixed;inset:0;z-index:2147483000;background:var(--bg);overflow:auto;-webkit-overflow-scrolling:touch}#sfO[hidden]{display:none}',
    '#sfO .sfbar{position:sticky;top:0;z-index:3;display:flex;align-items:center;gap:10px;padding:10px 72px 10px 12px;background:var(--teal);color:#fff;box-shadow:0 2px 8px rgba(0,0,0,.2)}',
    '#sfO .sfret{flex:none;display:flex;align-items:center;justify-content:center;width:44px;height:44px;border:0;border-radius:8px;background:var(--jaune);color:#1b2127;cursor:pointer}',
    '#sfO .sfbt{min-width:0;flex:1}#sfO .sfbt b{display:block;font:800 18px/1.1 "Barlow Condensed",system-ui,sans-serif;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#sfO .sfst1{display:block;font:800 11.5px/1.2 system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;opacity:.85}',
    '#sfO .sfst{display:block;font-size:12.5px;opacity:.92;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#sfO .sfw2{max-width:1180px;margin:0 auto;padding:14px 12px 120px}',
    '.sft{border:2px solid var(--ink);border-radius:12px;background:var(--card);margin:0 0 14px;overflow:hidden}',
    '.sft>h3{margin:0;padding:10px 14px;background:var(--ink);color:var(--card);font:800 17px/1.15 system-ui,sans-serif;letter-spacing:.02em;text-transform:uppercase}',
    '.sft .sfp{padding:12px 14px}',
    '.sfhead{display:grid;grid-template-columns:auto 1fr;border:2px solid var(--ink);border-radius:12px;overflow:hidden;background:var(--card);margin:0 0 14px}',
    '.sfhead .g{background:var(--red);color:#fff;display:grid;place-items:center;padding:10px 16px;font:800 20px/1.05 "Barlow Condensed",system-ui,sans-serif;text-transform:uppercase;text-align:center}',
    '.sfhead .d{padding:10px 14px}.sfhead .d b{display:block;font:800 24px/1.1 "Barlow Condensed",system-ui,sans-serif;text-transform:uppercase}.sfhead .d span{color:var(--mut);font-size:14px}',
    '.sfg{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(230px,1fr))}',
    '.sfg label,.sfct label{display:flex;flex-direction:column;gap:4px;font-weight:700;font-size:13px;color:var(--mut);text-transform:uppercase;letter-spacing:.02em}',
    '.sfO-in{min-height:44px;font:16px system-ui,sans-serif;border:2px solid var(--line);border-radius:8px;padding:6px 10px;background:var(--card);color:var(--ink);text-transform:none;letter-spacing:0;box-sizing:border-box;width:100%}',
    'textarea.sfO-in{min-height:70px;resize:vertical}.sfO-in:focus{outline:3px solid var(--jaune);border-color:var(--ink)}',
    '.sfval{min-height:24px;font:600 16px system-ui,sans-serif;color:var(--ink);text-transform:none;letter-spacing:0;white-space:pre-wrap}',
    '.sfct{border-top:1px solid var(--line);padding:12px 14px;display:grid;gap:8px;grid-template-columns:150px 1fr;align-items:start}',
    '.sfct:first-child{border-top:0}.sfct .mot{grid-column:1/-1;font-weight:800;font-size:15px;color:var(--ink)}',
    '.sfct .c3{grid-column:1/-1}@media(min-width:760px){.sfct{grid-template-columns:150px 1fr 1.6fr 220px}.sfct .c3{grid-column:auto}}',
    '.sfem{display:flex;flex-direction:column;gap:6px}.sfem .ok{color:var(--teal);font-weight:700;font-size:14px;text-transform:none;letter-spacing:0}',
    '.sfem button{min-height:42px;border-radius:8px;border:2px solid var(--teal);background:var(--card);color:var(--teal);font:700 15px system-ui,sans-serif;cursor:pointer}',
    '.sfem button.x{border-color:var(--line);color:var(--mut);font-weight:600;min-height:36px}',
    '.sfleg{display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));margin:0 0 12px}.sfleg div{background:var(--band);border-radius:8px;padding:8px 10px;font-size:14px;line-height:1.4}',
    '.sfleg p{margin:0}.sfleg p:first-child{font-weight:700}',
    '.sftab{overflow-x:auto;-webkit-overflow-scrolling:touch;border:1px solid var(--line);border-radius:8px}',
    '.sftab table{border-collapse:separate;border-spacing:0;width:100%;min-width:760px;font-size:14px}',
    '.sftab th,.sftab td{border-bottom:1px solid var(--line);border-left:1px solid var(--line);padding:6px;vertical-align:middle;text-align:center;background:var(--card)}',
    '.sftab thead th{background:var(--band);font-weight:800;font-size:13px;line-height:1.2;position:sticky;top:0}.sftab thead th small{display:block;font-weight:600;color:var(--mut)}',
    '.sftab th.tl,.sftab td.tl{position:sticky;left:0;z-index:1;text-align:left;border-left:0;min-width:200px;max-width:46vw;width:38%;box-shadow:2px 0 0 var(--line)}',
    '.sftab thead th.tl{z-index:2}.sftab td.tl{font-weight:600;line-height:1.3}.sftab td.tl small{display:block;color:var(--teal);font-weight:800;font-size:12px;margin-top:3px}',
    '.sftab td.tl .ad{display:block;font-weight:400;color:var(--mut);font-size:13px;margin-top:2px}',
    '.sftab select{min-height:42px;min-width:58px;font:700 16px system-ui,sans-serif;border:2px solid var(--line);border-radius:8px;background:var(--card);color:var(--ink);padding:0 4px;text-align:center}',
    '.sftab select.on{border-color:var(--teal);background:light-dark(#e3f3f2,#123234)}',
    '.sftab .ro{display:inline-block;min-width:34px;padding:6px 4px;border-radius:6px;font:800 16px system-ui,sans-serif}.sftab .ro.on{background:light-dark(#e3f3f2,#123234);color:var(--teal)}',
    '.sftab tr.tot td{font-weight:800;background:var(--band)}',
    '.sfcomp{margin:0;padding:0;list-style:none;columns:2 280px;column-gap:20px;font-size:14px;line-height:1.4}.sfcomp li{break-inside:avoid;margin:0 0 4px}.sfcomp b{color:var(--teal)}',
    '.sfbas{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:18px}',
    '.sfmaj{margin:18px 0 0;padding:14px;border:2px solid var(--teal);border-radius:12px;background:var(--card);display:flex;flex-wrap:wrap;align-items:center;gap:10px}',
    '.sfmaj .sfb{flex:1 1 220px;min-height:54px;font-size:17px}.sfmaj .sfb.sfsec{border-color:var(--teal);color:var(--teal)}.sfmaj .sfm{flex:1 1 100%;margin:0;min-height:1.2em}',
    '.sfbas .sfb{display:inline-flex!important;align-items:center!important;height:48px;line-height:1;padding-top:0;padding-bottom:0}',
    /* téléphone : une carte par ligne, les 6 colonnes côte à côte */
    '@media(max-width:720px){.sftab{border:0;overflow:visible}.sftab table{min-width:0;display:block}.sftab thead{display:none}.sftab tbody{display:grid;gap:10px}',
    '.sftab tr{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;border:1px solid var(--line);border-radius:10px;padding:10px;background:var(--card)}',
    '.sftab td{border:0!important;padding:0;background:none;display:flex;flex-direction:column;align-items:stretch;gap:3px}',
    '.sftab td[data-l]::before{content:attr(data-l);font:700 11.5px/1.15 system-ui,sans-serif;color:var(--mut);text-transform:uppercase;letter-spacing:.02em;min-height:2.3em;display:flex;align-items:flex-end;justify-content:center;text-align:center}',
    '.sftab td.tl{grid-column:1/-1;position:static;max-width:none;width:auto;min-width:0;box-shadow:none;margin-bottom:4px}',
    '.sftab select{width:100%;min-width:0}.sftab .ro{display:block;text-align:center}.sftab tr.tot{background:var(--band)}.sftab tr.tot td{background:none;text-align:center}}',
    '.sfro{background:#fff4cf;color:#1b2127;border-radius:8px;padding:8px 12px;font-weight:600;font-size:14px;margin:0 0 12px}'
  ].join('');
  document.head.appendChild(css);

  /* ---------- chargement ---------- */
  function charge() {
    if (S.load || !cfg) return; S.load = true;
    api({ action: 'suiviListe' }).then(function (r) {
      S.load = false;
      if (!r || !r.ok) { S.err = r && r.erreur === 'session' ? 'session' : 'Les fiches n’ont pas pu être chargées.'; }
      else { S.err = ''; S.liste = r.fiches || []; S.moi = r.moi || null; S.t = Date.now(); if (S.ouvert) rafraichitOuverte(); }
      dessine(); cfg.surListe && cfg.surListe();
    }).catch(function () { S.load = false; S.err = 'Pas de connexion internet : les fiches ne peuvent pas être chargées.'; dessine(); cfg.surListe && cfg.surListe(); });
  }

  /* ---------- listes ---------- */
  function carte(f, avecEnt) {
    var sous = (SPE[f.spe] || f.spe) + (avecEnt && f.entreprise ? ' · ' + f.entreprise : '');
    var w = f.compte === false ? '<span class="sfw">' + esc(f.prenom) + ' n’a pas encore de compte relié : il verra sa fiche en s’inscrivant avec son prénom, son nom et le nom de l’entreprise « ' + esc(f.entreprise) + ' ».</span>' : '';
    return '<button type="button" class="sfc" data-sf-ouvre="' + esc(f.id) + '"><span class="sfa">SUIVI DE FORMATION ' + esc(f.annee) + '</span><b>' + esc(f.prenom) + ' ' + esc(f.nom) + '</b><span>' + esc(sous) + '</span>' +
      (f.maj ? '<span>Mise à jour ' + esc(heure(f.maj)) + (f.par ? ' par ' + esc(f.par) : '') + '</span>' : '') + w + '</button>';
  }
  function etatChargement() {
    if (S.err === 'session') return '<p class="sfro">Pour voir les fiches de suivi, reconnecte-toi une fois avec ton mail et ton mot de passe.</p><button type="button" class="sfb" data-sf="reco">Se reconnecter</button>';
    if (S.err) return '<p class="sfm ko">' + esc(S.err) + '</p><button type="button" class="sfb sfsec" data-sf="recharge">Réessayer</button>';
    if (!S.liste) return '<p class="sfv">Chargement des fiches…</p>';
    return '';
  }
  function vueEntreprise() {
    var h = '<div class="sfz">';
    h += '<p class="sfi">Ajoutez votre ou vos apprentis, puis remplissez leur fiche de suivi. Le formateur et l’apprenti voient la même fiche : elle se met à jour chez chacun dès qu’elle est modifiée.</p>';
    var e = etatChargement(); if (e) return h + e + '</div>';
    h += S.liste.length ? '<div class="sfl">' + S.liste.slice().sort(function (a, b) { return a.nom.localeCompare(b.nom, 'fr'); }).map(function (f) { return carte(f, false); }).join('') + '</div>'
      : '<p class="sfv">Aucun apprenti pour le moment.</p>';
    if (S.msg) h += '<p class="sfm ' + (S.msgOk ? 'ok' : 'ko') + '" role="status">' + esc(S.msg) + '</p>';
    if (S.apercu) h += '';
    else if (!S.ajout) h += '<p style="margin-top:14px"><button type="button" class="sfb" data-sf="ajout">+ Ajouter un apprenti</button></p>';
    else {
      h += '<form class="sff" id="sfAjout" novalidate><label>Prénom de l’apprenti<input name="prenom" maxlength="40" autocomplete="off"></label><label>Nom de l’apprenti<input name="nom" maxlength="40" autocomplete="off"></label>' +
        '<label>Mail de l’apprenti (facultatif)<input name="mail" type="email" inputmode="email" maxlength="120"></label>' +
        '<label>Section<select name="spe"><option value="">Choisir…</option><option value="MIT">CAP MIT</option><option value="MIS">CAP MIS</option><option value="BP">BP MIGCS</option></select></label>' +
        '<label>Année de formation<select name="annee">' + annees().map(function (a) { return '<option' + (a === annees()[1] ? ' selected' : '') + '>' + a + '</option>'; }).join('') + '</select></label>' +
        '<div class="sfr"><button type="submit" class="sfb">Créer la fiche</button><button type="button" class="sfb sfsec" data-sf="annule">Annuler</button></div></form>';
    }
    return h + '</div>';
  }
  function vueApprenti() {
    var h = '<div class="sfz"><h2 class="sfh">Fiches</h2>';
    if (S.apercu) return h + '<p class="sfi">Aperçu : ici, l’apprenti voit uniquement sa propre fiche de suivi, créée par son entreprise. Il peut la lire, pas la modifier.</p></div>';
    var e = etatChargement(); if (e) return h + e + '</div>';
    var moi = S.moi || {}, ent = moi.entreprise || '';
    var form = '<form class="sff" id="sfEnt" novalidate><label>Nom de ton entreprise<input name="entreprise" maxlength="80" value="' + esc(ent) + '"></label><div class="sfr"><button type="submit" class="sfb">Enregistrer</button>' + (S.corrige && ent ? '<button type="button" class="sfb sfsec" data-sf="corrigeNon">Annuler</button>' : '') + '</div></form>';
    if (!ent) return h + '<p class="sfi">Pour retrouver ta fiche de suivi, indique le nom de ton entreprise : elle est reliée à ton prénom, ton nom et ton entreprise.</p>' + form + '</div>';
    if (S.corrige) return h + form + '</div>';
    if (!S.liste.length) return h + '<p class="sfi">Aucune fiche trouvée pour <b>' + esc(moi.prenom) + ' ' + esc(moi.nom) + '</b> chez <b>' + esc(ent) + '</b>. Ton entreprise doit créer ta fiche avec ton prénom et ton nom écrits de la même façon.</p>' +
      '<button type="button" class="sfb sfsec" data-sf="corrige">Corriger le nom de mon entreprise</button></div>';
    return h + '<p class="sfi">Ta fiche est remplie par ton entreprise et ton formateur. Tu peux la consulter à tout moment.</p><div class="sfl">' + S.liste.map(function (f) { return carte(f, true); }).join('') + '</div></div>';
  }
  function vueFormateur() {
    var h = '<div class="sfz"><p class="sfi">' + (S.role === 'lecteur' ? 'Les fiches sont créées par les entreprises. Vous pouvez les remplir comme elles : chaque modification apparaît chez l’entreprise, chez l’admin et chez l’apprenti.' : 'Les fiches sont créées par les entreprises. Vous pouvez les remplir comme elles : chaque modification apparaît chez l’entreprise et chez l’apprenti.') + '</p>';
    var e = etatChargement(); if (e) return h + e + '</div>';
    var ans = {}; S.liste.forEach(function (f) { ans[f.annee] = 1; });
    h += '<div class="sfq"><input type="search" id="sfQ" placeholder="Chercher un apprenti ou une entreprise" value="' + esc(S.q) + '" aria-label="Chercher">' +
      '<select id="sfSec" aria-label="Section"><option value="">Toutes les sections</option>' + Object.keys(SPE).map(function (k) { return '<option value="' + k + '"' + (S.sec === k ? ' selected' : '') + '>' + SPE[k] + '</option>'; }).join('') + '</select>' +
      '<select id="sfAn" aria-label="Année"><option value="">Toutes les années</option>' + Object.keys(ans).sort().reverse().map(function (a) { return '<option' + (S.an === a ? ' selected' : '') + '>' + esc(a) + '</option>'; }).join('') + '</select></div>';
    var L = S.liste.filter(function (f) { return (!S.sec || f.spe === S.sec) && (!S.an || f.annee === S.an) && (!S.q || sansA(f.prenom + ' ' + f.nom + ' ' + f.entreprise).indexOf(sansA(S.q)) >= 0); })
      .sort(function (a, b) { return (b.maj || 0) - (a.maj || 0); });
    h += '<p class="sfv" style="font-style:normal">' + L.length + ' fiche' + (L.length > 1 ? 's' : '') + '</p>';
    h += L.length ? '<div class="sfl">' + L.map(function (f) { return carte(f, true); }).join('') + '</div>' : '<p class="sfv">Aucune fiche ne correspond.</p>';
    return h + '</div>';
  }
  function dessine() {
    if (!S.el || !S.el.isConnected) return;
    var foc = document.activeElement, fid = foc && S.el.contains(foc) ? foc.id : '', pos = fid && foc.selectionStart;
    S.el.innerHTML = S.role === 'entreprise' ? vueEntreprise() : (S.role === 'formateur' || S.role === 'lecteur') ? vueFormateur() : vueApprenti();
    if (fid) { var n = document.getElementById(fid); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) {} } }
  }

  /* ---------- fiche ouverte ---------- */
  var O = null;
  function overlay() {
    if (O) return O;
    O = document.createElement('div'); O.id = 'sfO'; O.hidden = true; O.setAttribute('role', 'dialog'); O.setAttribute('aria-modal', 'true'); O.setAttribute('aria-labelledby', 'sfT');
    document.body.appendChild(O);
    O.addEventListener('change', surChange); O.addEventListener('input', surSaisie); O.addEventListener('click', surClic);
    O.addEventListener('keydown', function (e) { if (e.key === 'Escape') ferme(); });
    return O;
  }
  function v(f, k) { var x = f.data && f.data[k]; return x == null ? '' : String(x); }
  function champ(f, k, label, type, edit) {
    var val = v(f, k);
    if (!edit) return '<label>' + esc(label) + '<span class="sfval">' + (val ? esc(type === 'date' ? dateFr(val) : val) : '<span class="sfv">—</span>') + '</span></label>';
    if (type === 'area') return '<label>' + esc(label) + '<textarea class="sfO-in" data-k="' + k + '" maxlength="800">' + esc(val) + '</textarea></label>';
    return '<label>' + esc(label) + '<input class="sfO-in" data-k="' + k + '" type="' + (type || 'text') + '" maxlength="120" value="' + esc(val) + '"' + (type === 'tel' ? ' inputmode="tel"' : '') + '></label>';
  }
  function dateFr(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); return m ? m[3] + '/' + m[2] + '/' + m[1] : s; }
  function choix(f, k, opts, edit) {
    var val = v(f, k);
    if (!edit) return '<span class="ro' + (val ? ' on' : '') + '">' + (val ? esc(val) : '·') + '</span>';
    return '<select data-k="' + k + '" class="' + (val ? 'on' : '') + '" aria-label="' + k + '"><option value=""></option>' + opts.map(function (o) { return '<option' + (o === val ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select>';
  }
  function emarge(f, k, edit) {
    var val = v(f, k);
    if (val) return '<span class="ok">✓ Émargé par ' + esc(val) + '</span>' + (edit ? '<button type="button" class="x" data-sf-em="' + k + '" data-vide="1">Effacer l’émargement</button>' : '');
    return edit ? '<button type="button" data-sf-em="' + k + '">Émarger</button>' : '<span class="sfv">—</span>';
  }
  function totauxT(f) {
    var D = F.fiches[f.spe], n = D ? D.taches.length : 0, o = {};
    F.colTaches.forEach(function (c) { if (c[0] === 'a') return; var s = 0, k = 0; for (var i = 0; i < n; i++) { var x = v(f, 't' + i + '.' + c[0]); if (x !== '') { s += +x; k++; } } o[c[0]] = k ? s : null; });
    return { n: n, v: o };
  }
  function majTotT(f) { if (!O) return; var TT = totauxT(f); O.querySelectorAll('[data-ttot]').forEach(function (e) { var k = e.getAttribute('data-ttot'); e.textContent = TT.v[k] == null ? '…' : TT.v[k] + ' / ' + (2 * TT.n); }); }
  function totaux(f) {
    var o = {}; F.colApt.forEach(function (c) { var s = 0, n = 0; for (var i = 0; i < 7; i++) { var x = v(f, 'a' + i + '.' + c[0]); if (x !== '') { s += +x; n++; } } o[c[0]] = n ? s + ' / 70' : '…'; });
    return o;
  }
  function ficheHTML(f, edit) {
    var D = F.fiches[f.spe]; if (!D) return '<p class="sfm ko">Section inconnue.</p>';
    var h = '';
    if (!edit) h += '<p class="sfro">' + (S.role === 'lecteur' ? 'Consultation seule.' : 'Ta fiche est remplie par ton entreprise et ton formateur : tu peux la lire, pas la modifier.') + '</p>';
    h += '<div class="sfhead"><div class="g">Suivi de<br>formation<br>' + esc(f.annee) + '</div><div class="d"><b>' + esc(f.prenom) + ' ' + esc(f.nom) + '</b><span>' + esc(D.titre) + '</span></div></div>';
    // en-tête
    h += '<section class="sft"><h3>Apprenti(e) et entreprise</h3><div class="sfp sfg">';
    F.entete.forEach(function (e) {
      if (e[0] === 'apprenti') h += '<label>' + esc(e[1]) + '<span class="sfval">' + esc(f.prenom + ' ' + f.nom) + '</span></label>';
      else if (e[0] === 'section') h += '<label>' + esc(e[1]) + '<span class="sfval">' + esc(D.titre) + '</span></label>';
      else h += champ(f, 'h.' + e[0], e[1], /^tel/.test(e[0]) ? 'tel' : 'text', edit);
    });
    h += '</div></section>';
    // contacts
    h += '<section class="sft"><h3>Contacts, entretiens, bilans et visites</h3>';
    D.contacts.forEach(function (m, i) {
      h += '<div class="sfct"><div class="mot">' + esc(m) + '</div>' + champ(f, 'c' + i + '.date', F.contactCols[0], 'date', edit) + champ(f, 'c' + i + '.pers', F.contactCols[1], 'text', edit) +
        '<div class="c3">' + champ(f, 'c' + i + '.com', F.contactCols[2], 'area', edit) + '</div><label>' + esc(F.contactCols[3]) + '<span class="sfem" data-embox="c' + i + '.em">' + emarge(f, 'c' + i + '.em', edit) + '</span></label></div>';
    });
    h += '</section>';
    // tâches professionnelles
    h += '<section class="sft"><h3>' + esc(D.tachesTitre) + '</h3><div class="sfp"><div class="sfleg"><div>' + F.legende.map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('') + '</div><div>' +
      F.notation.map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('') + '</div></div>';
    h += '<div class="sftab"><table><thead><tr><th class="tl">Tâches professionnelles</th>' + F.colTaches.map(function (c) { return '<th>' + esc(c[1]) + (c[2] ? '<small>' + esc(c[2]) + '</small>' : '') + '</th>'; }).join('') + '</tr></thead><tbody>';
    D.taches.forEach(function (t, i) {
      h += '<tr><td class="tl">' + esc(t[0]) + '<small>' + esc(t[1]) + '</small></td>' + F.colTaches.map(function (c) { return '<td data-l="' + COURT[c[0]] + '">' + choix(f, 't' + i + '.' + c[0], c[0] === 'a' ? ['J', 'P', 'S'] : ['0', '1', '2'], edit) + '</td>'; }).join('') + '</tr>';
    });
    var TT = totauxT(f);
    h += '<tr class="tot"><td class="tl">TOTAL /' + (2 * TT.n) + ' points</td>' + F.colTaches.map(function (c) { return (c[0] === 'a' ? '<td>' : '<td data-l="' + COURT[c[0]] + '">') + (c[0] === 'a' ? '' : '<span data-ttot="' + c[0] + '">' + (TT.v[c[0]] == null ? '…' : TT.v[c[0]] + ' / ' + (2 * TT.n)) + '</span>') + '</td>'; }).join('') + '</tr>';
    h += '</tbody></table></div></div></section>';
    // compétences
    h += '<section class="sft"><h3>' + esc(D.refTitre.replace(/\s*:\s*$/, '')) + '</h3><div class="sfp"><ul class="sfcomp">' + D.competences.map(function (c) { var m = /^(C\d\.\d)\s+(.*)$/.exec(c); return '<li>' + (m ? '<b>' + esc(m[1]) + '</b> ' + esc(m[2]) : esc(c)) + '</li>'; }).join('') + '</ul></div></section>';
    // aptitudes
    var T = totaux(f);
    h += '<section class="sft"><h3>' + esc(D.aptTitre) + '</h3><div class="sfp"><p style="margin:0 0 10px;font-weight:700">' + esc(F.aptIntro) + '</p><div class="sftab"><table><thead><tr><th class="tl">Thème</th>' +
      F.colApt.map(function (c) { return '<th>' + esc(c[1]) + (c[2] ? '<small>' + esc(c[2]) + '</small>' : '') + '</th>'; }).join('') + '</tr></thead><tbody>';
    var dix = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];
    D.aptitudes.forEach(function (a, i) {
      h += '<tr><td class="tl">' + esc(a.t) + '<span class="ad">' + esc(a.d) + '</span><span class="ad">' + esc(a.z) + ' · ' + esc(a.dix) + '</span></td>' + F.colApt.map(function (c) { return '<td data-l="' + COURT[c[0]] + '">' + choix(f, 'a' + i + '.' + c[0], dix, edit) + '</td>'; }).join('') + '</tr>';
    });
    h += '<tr class="tot"><td class="tl">' + esc(F.total) + '</td>' + F.colApt.map(function (c) { return '<td data-l="' + COURT[c[0]] + '"><span data-tot="' + c[0] + '">' + T[c[0]] + '</span></td>'; }).join('') + '</tr></tbody></table></div></div></section>';
    h += '<div class="sfmaj">' + (edit ? '<button type="button" class="sfb" data-sf="majFiche"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></svg>Mettre à jour la fiche</button>' : '') + '<button type="button" class="sfb sfsec" data-sf="word"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12l1.5 6 1.5-4 1.5 4 1.5-6"/></svg>Exporter en Word</button><p class="sfm ok" id="sfMajM" role="status"></p></div>';
    if (edit) {
      if (S.role !== 'lecteur') h += '<div class="sfbas">' + (S.retire ? '<button type="button" class="sfb dan" data-sf="retireOk">Confirmer : retirer définitivement cette fiche</button><button type="button" class="sfb sfsec" data-sf="retireNon">Annuler</button>'
        : '<button type="button" class="sfb sfsec" data-sf="retire">Retirer cette fiche</button>') + '</div>';
    }
    return h;
  }
  function statutTexte(f) {
    if (S.statut) return S.statut;
    return f.maj ? 'Mise à jour ' + heure(f.maj) + (f.par ? ' par ' + f.par : '') : 'Pas encore remplie';
  }
  function barre(f) {
    return '<div class="sfbar"><button type="button" class="sfret" data-sf="ferme" aria-label="Retour à la liste"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button>' +
      '<div class="sfbt"><span class="sfst1">Suivi de formation ' + esc(f.annee) + '</span><b id="sfT" aria-label="' + esc(titre(f)) + '">' + esc(f.prenom + ' ' + f.nom) + '</b><span class="sfst" id="sfSt" aria-live="polite">' + esc(statutTexte(f)) + '</span></div></div>';
  }
  function ouvre(id) {
    var f = fiche(id); if (!f) return;
    overlay(); S.ouvert = id; S.pending = {}; S.statut = ''; S.retire = false;
    O.innerHTML = barre(f) + '<div class="sfw2">' + ficheHTML(f, peutEcrire()) + '</div>';
    O.hidden = false; document.documentElement.style.overflow = 'hidden'; window.agcLecture && agcLecture.visible && agcLecture.visible(false);
    O.scrollTop = 0; setTimeout(function () { var b = O.querySelector('.sfret'); b && b.focus(); }, 30);
  }
  function ferme() {
    if (!O) return; envoie(true); O.hidden = true; O.innerHTML = ''; S.ouvert = null; S.retire = false; document.documentElement.style.overflow = '';
    window.agcLecture && agcLecture.visible && agcLecture.visible(true); dessine();
    var c = S.el && S.el.querySelector('.sfc'); c && c.focus();
  }
  function majStatut(t) { S.statut = t || ''; var el = document.getElementById('sfSt'), f = fiche(S.ouvert); if (el && f) el.textContent = statutTexte(f); }
  // met à jour la fiche ouverte avec les données reçues, sans toucher au champ en cours de saisie
  function rafraichitOuverte() {
    var f = fiche(S.ouvert); if (!O || O.hidden) return;
    if (!f) { ferme(); return; }
    Object.keys(S.pending).forEach(function (k) { f.data[k] = S.pending[k]; });
    var edit = peutEcrire();
    O.querySelectorAll('[data-k]').forEach(function (el) {
      var k = el.getAttribute('data-k'); if (el === document.activeElement || k in S.pending) return;
      var val = v(f, k); if (el.value !== val) { el.value = val; if (el.tagName === 'SELECT') el.className = val ? 'on' : ''; }
    });
    if (!edit) { var y = O.scrollTop, w = O.querySelector('.sfw2'); if (w) w.innerHTML = ficheHTML(f, false); O.scrollTop = y; }
    O.querySelectorAll('[data-embox]').forEach(function (b) { var k = b.getAttribute('data-embox'); if (!(k in S.pending)) b.innerHTML = emarge(f, k, edit); });
    var T = totaux(f); O.querySelectorAll('[data-tot]').forEach(function (td) { td.textContent = T[td.getAttribute('data-tot')]; });
    majTotT(f);
    var b = O.querySelector('#sfT'); if (b) b.textContent = f.prenom + ' ' + f.nom;
    if (!S.envoi && !Object.keys(S.pending).length) majStatut('');
  }

  /* ---------- enregistrement champ par champ ---------- */
  function note(k, val) {
    var f = fiche(S.ouvert); if (!f || !peutEcrire()) return;
    S.pending[k] = val; f.data[k] = val;
    if (/^a\d\./.test(k)) { var T = totaux(f); O.querySelectorAll('[data-tot]').forEach(function (td) { td.textContent = T[td.getAttribute('data-tot')]; }); }
    if (/^t\d+\./.test(k)) majTotT(f);
    majStatut('Modification en cours…');
    clearTimeout(S.minuterie); S.minuterie = setTimeout(envoie, 700);
  }
  function envoie(tout) {
    clearTimeout(S.minuterie);
    var id = S.ouvert, champs = S.pending, cles = Object.keys(champs);
    if (!id || !cles.length || S.envoi) return;
    S.envoi = true; S.pending = {}; majStatut('Enregistrement…');
    api({ action: 'suiviMaj', id: id, champs: champs }).then(function (r) {
      S.envoi = false;
      if (!r || !r.ok) {
        Object.keys(champs).forEach(function (k) { if (!(k in S.pending)) S.pending[k] = champs[k]; });
        majStatut(r && r.erreur === 'session' ? 'Non enregistré : reconnectez-vous.' : r && r.erreur === 'inconnue' ? 'Cette fiche a été retirée.' : 'Non enregistré : nouvel essai dans quelques secondes…');
        if (!(r && (r.erreur === 'session' || r.erreur === 'inconnue'))) S.minuterie = setTimeout(envoie, 5000);
        return;
      }
      var L = S.liste || [], i = L.map(function (x) { return x.id; }).indexOf(id);
      if (i >= 0) { var c = L[i].compte; L[i] = r.fiche; L[i].compte = c; }
      if (S.ouvert === id) { majStatut('Enregistré ✓'); rafraichitOuverte(); setTimeout(function () { if (!S.envoi && !Object.keys(S.pending).length) majStatut(''); }, 2500); }
      if (Object.keys(S.pending).length) S.minuterie = setTimeout(envoie, 400);
    }).catch(function () {
      S.envoi = false; Object.keys(champs).forEach(function (k) { if (!(k in S.pending)) S.pending[k] = champs[k]; });
      majStatut('Pas de connexion : la modification sera envoyée dès que possible.'); S.minuterie = setTimeout(envoie, 6000);
    });
  }
  function surChange(e) { var el = e.target.closest('[data-k]'); if (!el) return; if (el.tagName === 'SELECT') el.className = el.value ? 'on' : ''; note(el.getAttribute('data-k'), el.value); }
  function surSaisie(e) { var el = e.target.closest('input[data-k]:not([type=date]),textarea[data-k]'); if (el) note(el.getAttribute('data-k'), el.value); }
  function surClic(e) {
    var em = e.target.closest('[data-sf-em]');
    if (em) { var k = em.getAttribute('data-sf-em'), f = fiche(S.ouvert); var box = em.parentNode; note(k, em.hasAttribute('data-vide') ? '' : '1');
      if (box) box.innerHTML = '<span class="sfv">Enregistrement…</span>'; delete f.data[k]; envoie(); return; }
    var a = e.target.closest('[data-sf]'); if (!a) return;
    var act = a.getAttribute('data-sf');
    if (act === 'ferme') ferme();
    if (act === 'majFiche') majFiche(a);
    if (act === 'word') exporteWord(a);
    if (act === 'retire') { S.retire = true; rendRetire(); }
    if (act === 'retireNon') { S.retire = false; rendRetire(); }
    if (act === 'retireOk') {
      a.disabled = true; var id = S.ouvert;
      api({ action: 'suiviSuppr', id: id }).then(function (r) {
        if (!r || !r.ok) { a.disabled = false; majStatut('La fiche n’a pas pu être retirée.'); return; }
        S.liste = (S.liste || []).filter(function (x) { return x.id !== id; }); S.pending = {}; ferme();
      }).catch(function () { a.disabled = false; majStatut('Pas de connexion internet.'); });
    }
  }
  // bouton « Mettre à jour la fiche » : enregistre tout de suite, puis recharge la fiche
  function majFiche(btn) {
    var m = document.getElementById('sfMajM'), fin = function (t, ok) { btn.disabled = false; var b2 = O && O.querySelector('[data-sf=majFiche]'); if (b2) b2.disabled = false; var x = document.getElementById('sfMajM'); if (x) { x.className = 'sfm ' + (ok ? 'ok' : 'ko'); x.textContent = t; } };
    btn.disabled = true; if (m) { m.className = 'sfm'; m.textContent = 'Mise à jour…'; }
    var essai = 0;
    (function attend() {
      if (Object.keys(S.pending).length && !S.envoi) envoie();
      if ((S.envoi || Object.keys(S.pending).length) && essai++ < 40) { setTimeout(attend, 300); return; }
      if (Object.keys(S.pending).length) { fin('Non enregistré : vérifiez la connexion internet puis réessayez.', false); return; }
      api({ action: 'suiviListe' }).then(function (r) {
        if (!r || !r.ok) { fin('La fiche n’a pas pu être rechargée.', false); return; }
        S.liste = r.fiches || []; S.t = Date.now(); rafraichitOuverte();
        var d = new Date(); fin('Fiche mise à jour ✓ (' + String(d.getHours()).padStart(2, '0') + ' h ' + String(d.getMinutes()).padStart(2, '0') + ')', true);
      }).catch(function () { fin('Pas de connexion internet : la fiche n’a pas pu être mise à jour.', false); });
    })();
  }
  /* ---------- export Word : la fiche A3 d'origine, pré-remplie ---------- */
  function chargeJSZip() {
    if (window.JSZip) return Promise.resolve(window.JSZip);
    return new Promise(function (ok, ko) { var sc = document.createElement('script'); sc.src = 'jszip.min.js'; sc.onload = function () { ok(window.JSZip); }; sc.onerror = ko; document.head.appendChild(sc); });
  }
  function xmlTexte(t) {
    return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
      .replace(/\r?\n/g, '</w:t><w:br/><w:t xml:space="preserve">');
  }
  function valeursWord(f) {
    var o = {}, d = f.data || {};
    Object.keys(d).forEach(function (k) { o[k] = /^c\d\.date$/.test(k) ? dateFr(d[k]) : d[k]; });
    var TT = totauxT(f); Object.keys(TT.v).forEach(function (k) { o['ttot.' + k] = TT.v[k] == null ? '' : String(TT.v[k]); });
    o.annee = f.annee; o['h.apprenti'] = f.prenom + ' ' + f.nom; o['h.section'] = SPE[f.spe] || f.spe;
    F.colApt.forEach(function (c) { var s = 0, n = 0; for (var i = 0; i < 7; i++) { var x = v(f, 'a' + i + '.' + c[0]); if (x !== '') { s += +x; n++; } } o['tot.' + c[0]] = n ? String(s) : ''; });
    return o;
  }
  function exporteWord(btn) {
    var f = fiche(S.ouvert); if (!f) return;
    var m = function (t, ok) { var x = document.getElementById('sfMajM'); if (x) { x.className = 'sfm ' + (ok ? 'ok' : 'ko'); x.textContent = t; } };
    btn.disabled = true; m('Préparation du fichier Word…', true);
    var V = valeursWord(f), nom = 'Suivi de formation ' + f.annee + ' - ' + f.prenom + ' ' + f.nom;
    nom = nom.replace(/[^\p{L}\p{N} ._-]/gu, '') + '.docx';
    Promise.all([chargeJSZip(), (window.AGC_MODELES && window.AGC_MODELES[f.spe] ? Promise.resolve(Uint8Array.from(atob(window.AGC_MODELES[f.spe]), function (c) { return c.charCodeAt(0); }).buffer) : fetch('fiches-word/' + f.spe + '.docx').then(function (r) { if (!r.ok) throw new Error('modèle'); return r.arrayBuffer(); }))])
      .then(function (a) { return a[0].loadAsync(a[1]); })
      .then(function (z) {
        return z.file('word/document.xml').async('string').then(function (x) {
          x = x.replace(/\{\{([^}]+)\}\}/g, function (_, k) { return V[k] == null ? '' : xmlTexte(V[k]); });
          z.file('word/document.xml', x);
          return z.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
        });
      })
      .then(function (blob) {
        var u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = nom; document.body.appendChild(a); a.click();
        setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 4000);
        btn.disabled = false; m('Fichier Word téléchargé : ' + nom, true);
      })
      .catch(function () { btn.disabled = false; m('Le fichier Word n’a pas pu être préparé (vérifiez la connexion internet).', false); });
  }
  function rendRetire() { var f = fiche(S.ouvert), w = O && O.querySelector('.sfbas'); if (!f || !w) return;
    w.innerHTML = S.retire ? '<button type="button" class="sfb dan" data-sf="retireOk">Confirmer : retirer définitivement cette fiche</button><button type="button" class="sfb sfsec" data-sf="retireNon">Annuler</button>'
      : '<button type="button" class="sfb sfsec" data-sf="retire">Retirer cette fiche</button>'; }

  /* ---------- liste : clics et formulaire ---------- */
  document.addEventListener('click', function (e) {
    if (!S.el || !S.el.contains(e.target)) return;
    var o = e.target.closest('[data-sf-ouvre]'); if (o) { ouvre(o.getAttribute('data-sf-ouvre')); return; }
    var a = e.target.closest('[data-sf]'); if (!a) return;
    var act = a.getAttribute('data-sf');
    if (act === 'ajout') { S.ajout = true; S.msg = ''; dessine(); var p = S.el.querySelector('#sfAjout input'); p && p.focus(); }
    if (act === 'annule') { S.ajout = false; S.msg = ''; dessine(); }
    if (act === 'recharge') { S.err = ''; charge(); dessine(); }
    if (act === 'reco') cfg.reconnecte && cfg.reconnecte();
    if (act === 'corrige') { S.corrige = true; dessine(); }
    if (act === 'corrigeNon') { S.corrige = false; dessine(); }
  });
  document.addEventListener('input', function (e) {
    if (!S.el || !S.el.contains(e.target)) return;
    if (e.target.id === 'sfQ') { S.q = e.target.value; dessine(); }
  });
  document.addEventListener('change', function (e) {
    if (!S.el || !S.el.contains(e.target)) return;
    if (e.target.id === 'sfSec') { S.sec = e.target.value; dessine(); }
    if (e.target.id === 'sfAn') { S.an = e.target.value; dessine(); }
  });
  document.addEventListener('submit', function (e) {
    if (e.target.id === 'sfEnt') {
      e.preventDefault(); var fm = e.target, v = fm.elements.entreprise.value.trim(), b = fm.querySelector('button[type=submit]');
      if (!v) return; b.disabled = true; b.textContent = 'Enregistrement…';
      api({ action: 'monEntreprise', entreprise: v }).then(function (r) {
        if (!r || !r.ok) { b.disabled = false; b.textContent = 'Enregistrer'; return; }
        S.corrige = false; S.liste = null; S.moi = null; charge(); dessine();
      }).catch(function () { b.disabled = false; b.textContent = 'Enregistrer'; });
      return;
    }
    if (e.target.id !== 'sfAjout') return; e.preventDefault();
    var fm = e.target, g = function (n) { return fm.elements[n].value.trim(); }, o = { action: 'suiviAjout', prenom: g('prenom'), nom: g('nom'), mail: g('mail').toLowerCase(), spe: g('spe'), annee: g('annee') };
    var msg = !o.prenom || !o.nom ? 'Indiquez le prénom et le nom de l’apprenti.' : o.mail && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(o.mail) ? 'Ce mail ne semble pas valide.' : !SPE[o.spe] ? 'Choisissez la section.' : '';
    var p = fm.querySelector('.sfm'); if (p) p.remove();
    if (msg) { fm.insertAdjacentHTML('beforeend', '<p class="sfm ko" role="alert" style="grid-column:1/-1">' + esc(msg) + '</p>'); return; }
    var b = fm.querySelector('button[type=submit]'); b.disabled = true; b.textContent = 'Création…';
    api(o).then(function (r) {
      if (!r || !r.ok) { b.disabled = false; b.textContent = 'Créer la fiche'; fm.insertAdjacentHTML('beforeend', '<p class="sfm ko" role="alert" style="grid-column:1/-1">' + esc({ mail: 'Ce mail ne semble pas valide.', section: 'Choisissez la section.', session: 'Reconnectez-vous pour ajouter un apprenti.' }[r && r.erreur] || 'La fiche n’a pas pu être créée.') + '</p>'); return; }
      S.ajout = false; S.msgOk = true; S.msg = r.deja ? 'Cet apprenti a déjà une fiche pour cette année : elle s’ouvre.' : 'Fiche créée pour ' + o.prenom + ' ' + o.nom + '.';
      S.liste = null; S.load = false; var id = r.id;
      api({ action: 'suiviListe' }).then(function (l) { if (l && l.ok) { S.liste = l.fiches; S.t = Date.now(); } dessine(); if (fiche(id)) ouvre(id); }).catch(function () { charge(); });
    }).catch(function () { b.disabled = false; b.textContent = 'Créer la fiche'; fm.insertAdjacentHTML('beforeend', '<p class="sfm ko" role="alert" style="grid-column:1/-1">Pas de connexion internet.</p>'); });
  });

  // la fiche ouverte (ou la liste) se met à jour toute seule
  setInterval(function () {
    if (document.hidden || !cfg || S.envoi) return;
    var ouverte = S.ouvert && O && !O.hidden;
    if ((ouverte && !Object.keys(S.pending).length) || (!ouverte && S.el && S.el.isConnected && S.liste && Date.now() - S.t > 45000)) charge();
  }, 15000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden && S.ouvert && cfg) charge(); });
  addEventListener('pagehide', function () { envoie(true); });

  window.AGC_SUIVI = {
    init: function (c) { cfg = c; },
    // affiche l'espace « Suivi de formation » dans un élément de la page
    zone: function (el, role, apercu) {
      apercu = !!apercu;
      if ((S.role && S.role !== role) || S.apercu !== apercu) { S.liste = null; S.err = ''; S.q = ''; S.sec = ''; S.an = ''; S.ajout = false; S.msg = ''; }
      S.el = el; S.role = role; S.apercu = apercu;
      if (!(role === 'apprenti' && apercu) && !S.liste && !S.load && !S.err) charge();
      dessine();
    },
    ouvre: ouvre,
    // espace Formateur : liste des fiches sans les afficher, et ouverture directe d'une fiche
    liste: function (role) { if (S.role !== role) { S.role = role; S.apercu = false; S.liste = null; S.err = ''; } if (!S.liste && !S.load && !S.err) charge(); return { liste: S.liste, err: S.err }; },
    ouvreLecteur: function (id) { S.role = 'lecteur'; ouvre(id); },
    oublie: function () { S.liste = null; S.err = ''; S.role = ''; },
    aDesFiches: function (spe) { return !!(F && F.fiches[spe]); }
  };
})();
