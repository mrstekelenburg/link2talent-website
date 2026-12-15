/* Flowlijn: een lijn die zichzelf tekent terwijl je scrolt (zelfde idee als op stroomwissel.nl).
   Gebruik: <div class="flowlijn" data-vorm="mail|match|samen" aria-hidden="true"></div>
   mail  = één lijn met een papieren vliegtuigje dat het blok eronder in vliegt (Link2Leads)
   match = twee lijnen die elkaar vinden en samen het blok in gaan (Link2Talent)
   samen = twee lijnen die één lijn worden (Link2Group)
   Zonder JavaScript staat er niets. Bij "minder beweging" staat de lijn er direct helemaal. */
(function () {
  var vakken = [].slice.call(document.querySelectorAll('.flowlijn'));
  if (!vakken.length) return;
  var rustig = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var css = document.createElement('style');
  css.textContent =
    '.flowlijn{position:relative;z-index:0;height:170px;margin:0 0 -56px;pointer-events:none;overflow:hidden}' +
    '.flowlijn+section{position:relative;z-index:1}' +
    /* het blok eronder sluit direct aan, zonder extra ruimte of streep ertussen */
    'html body .flowlijn+section.bb-section{padding-top:0!important;margin-top:0!important;border-top:0!important}' +
    'html body .flowlijn+section.bb-section::before{display:none!important}' +
    '.flowlijn[data-vorm=samen]{height:190px;margin:0 calc(50% - 50vw) -8px;width:100vw}' +
    '.flowlijn svg{display:block;width:100%;height:100%}' +
    '.flowlijn path{fill:none;stroke-width:7;stroke-linecap:round}' +
    '.flowlijn .fl-vast{stroke:rgba(126,179,255,.13)}' +
    '.flowlijn .fl-kop{transition:opacity .25s}' +
    '@media(max-width:760px){.flowlijn{height:120px;margin-bottom:-44px}.flowlijn[data-vorm=samen]{height:140px}.flowlijn path{stroke-width:5}}';
  document.head.appendChild(css);

  var VLIEG = '<g class="fl-kop"><circle r="20" fill="#2F6FED"/><circle r="20" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1.5"/><g transform="rotate(45) translate(-10.5 -10.5) scale(.82)"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4z" style="stroke:#fff;stroke-width:2.4;stroke-linejoin:round"/></g></g>';
  var STIP = '<g class="fl-kop"><circle r="13" fill="rgba(91,143,245,.28)"/><circle r="7" fill="#fff"/></g>';

  function bouw(v, i) {
    var w = v.clientWidth, h = v.clientHeight, vorm = v.getAttribute('data-vorm'), y = h * .2, m = w / 2, s, r = Math.min(w * .22, 260);
    var verloop = '<defs><linearGradient id="fl' + i + 'a" gradientUnits="userSpaceOnUse" x1="0" x2="' + w + '" y1="0" y2="0"><stop offset="0" stop-color="#2F6FED" stop-opacity="0"/><stop offset=".12" stop-color="#2F6FED"/><stop offset=".6" stop-color="#7EB3FF"/></linearGradient>' +
      '<linearGradient id="fl' + i + 'b" gradientUnits="userSpaceOnUse" x1="' + w + '" x2="0" y1="0" y2="0"><stop offset="0" stop-color="#9DB8FF" stop-opacity="0"/><stop offset=".12" stop-color="#B9CEFF"/><stop offset=".5" stop-color="#7EB3FF"/></linearGradient></defs>';
    if (vorm === 'mail') {
      s = '<path class="fl-vast" d="M0 ' + y + 'H' + w + '"/><path class="fl-teken" stroke="url(#fl' + i + 'a)" d="M0 ' + y + 'H' + w * .3 + 'C' + w * .52 + ' ' + y + ' ' + w * .44 + ' ' + h * .98 + ' ' + w * .7 + ' ' + h * .98 + '"/>' + VLIEG;
    } else {
      var eind = vorm === 'samen' ? h - 22 : h + 10, bocht = Math.min(r, h * .55);
      var l = 'M0 ' + y + 'H' + (m - bocht * 1.6) + 'C' + (m - bocht * .4) + ' ' + y + ' ' + m + ' ' + (y + bocht * .25) + ' ' + m + ' ' + (y + bocht) + 'V' + eind;
      var rr = 'M' + w + ' ' + y + 'H' + (m + bocht * 1.6) + 'C' + (m + bocht * .4) + ' ' + y + ' ' + m + ' ' + (y + bocht * .25) + ' ' + m + ' ' + (y + bocht) + 'V' + eind;
      s = '<path class="fl-vast" d="' + l + '"/><path class="fl-vast" d="' + rr + '"/><path class="fl-teken" stroke="url(#fl' + i + 'b)" d="' + rr + '"/><path class="fl-teken" stroke="url(#fl' + i + 'a)" d="' + l + '"/>' + STIP + STIP;
    }
    v.innerHTML = '<svg viewBox="0 0 ' + w + ' ' + h + '">' + verloop + s + '</svg>';
    var lijnen = [].slice.call(v.querySelectorAll('.fl-teken')), koppen = [].slice.call(v.querySelectorAll('.fl-kop'));
    v._fl = { w: w, vorm: vorm, lijnen: lijnen.map(function (p, n) { var L = p.getTotalLength(); p.style.strokeDasharray = L + ' ' + (L + 20); return { p: p, L: L, k: koppen[n] }; }) };
  }
  function teken() {
    bezig = false;
    vakken.forEach(function (v) {
      var f = v._fl; if (!f) return;
      var r = v.getBoundingClientRect(); if (r.bottom < -50 || r.top > innerHeight + 50) return;
      var k = rustig ? 1 : Math.max(0, Math.min(1, (innerHeight * .95 - r.top) / (innerHeight * .6)));
      f.lijnen.forEach(function (q) {
        var d = q.L * k; q.p.style.strokeDashoffset = q.L - d; q.p.style.opacity = k > 0 ? 1 : 0;
        if (!q.k) return;
        var a = q.p.getPointAtLength(d), b = q.p.getPointAtLength(Math.max(0, d - 2)), hoek = Math.atan2(a.y - b.y, a.x - b.x) * 180 / Math.PI;
        q.k.setAttribute('transform', 'translate(' + a.x + ' ' + a.y + ')' + (f.vorm === 'mail' && d > 2 ? ' rotate(' + hoek + ')' : ''));
        q.k.style.opacity = k > .02 ? 1 : 0;
      });
    });
  }
  var bezig = false;
  function plan() { if (!bezig) { bezig = true; requestAnimationFrame(teken); } }
  function maak() { vakken.forEach(function (v, i) { if (!v._fl || v._fl.w !== v.clientWidth) bouw(v, i); }); teken(); }
  maak();
  addEventListener('scroll', plan, { passive: true });
  addEventListener('resize', maak);
  addEventListener('load', maak);
})();
