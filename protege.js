/* La maison du génie climatique – protection des contenus
   Une page web ne peut pas interdire les captures d'écran du téléphone.
   Ce fichier les décourage et permet de savoir d'où vient une capture :
   1. filigrane de l'auteur (sur les pages qui n'en ont pas déjà un) ;
   2. filigrane avec le prénom et le nom de l'apprenti connecté, et la date ;
   3. pas de sélection du texte, pas de copier-coller, pas d'appui long sur les images ;
   4. contenu masqué quand l'apprenti quitte l'application ou change d'application.
   Auteur : Vandermeersch Christophe */
(function () {
  if (window.__agcProtege) return; window.__agcProtege = true;

  var AUTEUR = 'Auteur : Vandermeersch Christophe';

  function profil() { try { return JSON.parse(localStorage.getItem('agc-profil')) || null; } catch (e) { return null; } }
  function formateur() { try { return sessionStorage.getItem('agc-ok') === '1'; } catch (e) { return false; } }
  function champ(el) {
    return !!(el && el.closest && el.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]'));
  }
  function xml(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]; }); }

  /* ---------- styles ---------- */
  var css = document.createElement('style');
  css.textContent =
    'html.agc-protege body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}' +
    'html.agc-protege input,html.agc-protege textarea,html.agc-protege select,html.agc-protege [contenteditable=""],html.agc-protege [contenteditable="true"]{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}' +
    'html.agc-protege img,html.agc-protege svg,html.agc-protege video,html.agc-protege canvas{-webkit-user-drag:none;-webkit-touch-callout:none}' +
    '#agc-filigrane{position:fixed;inset:0;z-index:2147483000;pointer-events:none;background-repeat:repeat;background-position:0 0}' +
    '#agc-voile{position:fixed;inset:0;z-index:2147483647;display:none;place-items:center;background:#0f3b40;color:#fff;font:600 18px/1.4 system-ui,sans-serif;text-align:center;padding:24px}' +
    'html.agc-cache #agc-voile{display:grid}' +
    '@media print{body *{visibility:hidden!important}body:after{content:"Impression non autorisée – ' + AUTEUR + '";visibility:visible;position:fixed;top:40%;left:0;right:0;text-align:center;font:700 20px system-ui,sans-serif}}';
  document.head.appendChild(css);
  document.documentElement.classList.add('agc-protege');

  /* ---------- 3. sélection, copier-coller, appui long ---------- */
  function bloque(e) { if (!champ(e.target)) e.preventDefault(); }
  document.addEventListener('contextmenu', bloque, true);
  document.addEventListener('copy', bloque, true);
  document.addEventListener('cut', bloque, true);
  document.addEventListener('selectstart', bloque, true);
  document.addEventListener('dragstart', function (e) {
    var t = e.target;
    if (t && t.closest && t.closest('[draggable="true"]')) return; // glisser-déposer des jeux : on laisse faire
    if (t && (t.tagName === 'IMG' || t.tagName === 'A' || t.tagName === 'VIDEO')) e.preventDefault();
  }, true);
  // ordinateur : touche Impr. écran (le presse-papiers est vidé) et Ctrl+P / Ctrl+S
  document.addEventListener('keydown', function (e) {
    var k = (e.key || '').toLowerCase();
    if ((e.ctrlKey || e.metaKey) && (k === 'p' || k === 's')) e.preventDefault();
  }, true);
  document.addEventListener('keyup', function (e) {
    if (e.key === 'PrintScreen') { try { navigator.clipboard && navigator.clipboard.writeText(''); } catch (x) {} }
  }, true);

  /* ---------- 4. masquer quand on quitte l'application ---------- */
  function cache() { document.documentElement.classList.add('agc-cache'); }
  function montre() { document.documentElement.classList.remove('agc-cache'); }
  document.addEventListener('visibilitychange', function () { if (document.hidden) cache(); else montre(); });
  window.addEventListener('pagehide', cache);
  window.addEventListener('pageshow', montre);

  /* ---------- 1. et 2. filigrane ---------- */
  // la page a-t-elle déjà son propre filigrane d'auteur ?
  var dejaFil = null;
  function aDejaFiligrane() {
    if (dejaFil !== null) return dejaFil;
    if (calque) calque.remove();
    var h = document.documentElement.innerHTML;
    dejaFil = !!document.querySelector('#wm, .wm, [id*="filigrane"], [class*="filigrane"]') ||
      (h.indexOf('%3C/text%3E') !== -1 && h.indexOf('Auteur') !== -1);
    if (calque) document.body.appendChild(calque);
    return dejaFil;
  }

  var calque = null, voile = null, dernier = '';

  function lignes() {
    var l = [], p = profil();
    if (p && !formateur() && !p.lecteur) {
      var qui = ((p.prenom || '') + ' ' + (p.nom || '').toUpperCase()).trim();
      if (p.entreprise) qui = p.entreprise + (qui ? ' · ' + qui : '');
      if (qui) l.push(qui + ' · ' + new Date().toLocaleDateString('fr-FR'));
    }
    if (!aDejaFiligrane()) l.push(AUTEUR);
    return l;
  }

  function dessine() {
    if (!document.body) return;
    if (!voile) {
      voile = document.createElement('div'); voile.id = 'agc-voile'; voile.setAttribute('aria-hidden', 'true');
      voile.innerHTML = '<div><div style="font-size:42px;margin-bottom:8px">🏠</div>La maison du génie climatique<br><span style="font-weight:400;font-size:15px;opacity:.85">Contenu masqué</span></div>';
      document.body.appendChild(voile);
    }
    var l = lignes(), cle = l.join('|');
    if (cle === dernier && calque && calque.isConnected) return;
    dernier = cle;
    if (!l.length) { if (calque) calque.remove(); calque = null; return; }
    if (!calque || !calque.isConnected) {
      calque = document.createElement('div'); calque.id = 'agc-filigrane'; calque.setAttribute('aria-hidden', 'true');
      document.body.appendChild(calque);
    }
    var W = 340, H = 200, t = '';
    l.forEach(function (s, i) {
      t += '<text x="' + (W / 2) + '" y="' + (H / 2 + (i - (l.length - 1) / 2) * 22) + '" text-anchor="middle">' + xml(s) + '</text>';
    });
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '">' +
      '<g transform="rotate(-28 ' + (W / 2) + ' ' + (H / 2) + ')" font-family="system-ui,Arial,sans-serif" font-size="15" font-weight="700" ' +
      'fill="rgb(110,110,110)" fill-opacity="0.16" stroke="rgb(255,255,255)" stroke-opacity="0.10" stroke-width="0.6">' + t + '</g></svg>';
    calque.style.backgroundImage = 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', dessine); else dessine();
  window.addEventListener('load', dessine);
  window.addEventListener('storage', dessine);
  setInterval(dessine, 2000); // suit la connexion / déconnexion d'un apprenti sur la page d'accueil
})();
