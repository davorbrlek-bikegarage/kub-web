/* KUB: zumiranje fotografija u galerijama (pinch-to-zoom, dvostruki dodir, povlačenje uvećane slike).
   Radi na svim pregledima fotografija (role="dialog" i galerija vožnje), ne dira karte ni videe. */
(function () {
  var MAX = 5, img = null, s = 1, x = 0, y = 0, pts = {}, pinch = null, pan = null, lastTap = 0, moved = false;
  function target(el) {
    if (!el || el.tagName !== 'IMG') return null;
    if (el.closest('.leaflet-container')) return null;
    if (!el.closest('[role="dialog"], .vz-gal')) return null;
    if (el.closest('button')) return null; // sličice
    return el;
  }
  function apply() {
    if (!img) return;
    img.style.transformOrigin = 'center center';
    img.style.scale = s === 1 ? '' : String(s);
    img.style.translate = s === 1 ? '' : (x + 'px ' + y + 'px');
    img.style.touchAction = 'none';
    img.style.transitionProperty = pinch || pan ? 'none' : '';
  }
  function reset(el) { s = 1; x = 0; y = 0; pinch = null; pan = null; if (img && img !== el) { img.style.scale = ''; img.style.translate = ''; } img = el; if (img) img.dataset.kubZoomSrc = img.currentSrc || img.src; apply(); }
  function clamp() {
    if (!img) return;
    var r = img.getBoundingClientRect(), w = r.width / s, h = r.height / s;
    var mx = Math.max(0, (w * s - w) / 2 + 40), my = Math.max(0, (h * s - h) / 2 + 40);
    x = Math.max(-mx, Math.min(mx, x)); y = Math.max(-my, Math.min(my, y));
    if (s <= 1.01) { s = 1; x = 0; y = 0; }
  }
  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
  function stop(e) { e.stopPropagation(); if (e.cancelable) e.preventDefault(); }
  window.addEventListener('pointerdown', function (e) {
    var el = target(e.target); if (!el || e.pointerType === 'mouse') return;
    if (el !== img || el.dataset.kubZoomSrc !== (el.currentSrc || el.src)) reset(el);
    pts[e.pointerId] = { x: e.clientX, y: e.clientY, dx: e.clientX, dy: e.clientY, el: e.target };
    var ids = Object.keys(pts); moved = false;
    if (ids.length === 2) {
      var a = pts[ids[0]], b = pts[ids[1]];
      pinch = { d: dist(a, b), s: s, x: x, y: y }; pan = null; stop(e);
      // prvi prst je možda već pokrenuo listanje: prekini ga bez pomaka
      try { var c = new PointerEvent('pointercancel', { bubbles: true, pointerId: +ids[0], clientX: a.dx, clientY: a.dy, pointerType: 'touch' }); c.kubZoom = true; a.el.dispatchEvent(c); } catch (err) {}
    } else if (ids.length === 1 && s > 1) {
      pan = { sx: e.clientX, sy: e.clientY, x: x, y: y }; stop(e);
    }
  }, true);
  window.addEventListener('pointermove', function (e) {
    if (!img || !(e.pointerId in pts)) return;
    var o = pts[e.pointerId]; o.x = e.clientX; o.y = e.clientY;
    var ids = Object.keys(pts);
    if (pinch && ids.length >= 2) {
      var a = pts[ids[0]], b = pts[ids[1]];
      s = Math.max(1, Math.min(MAX, pinch.s * dist(a, b) / pinch.d)); moved = true;
      clamp(); apply(); stop(e);
    } else if (pan) {
      x = pan.x + e.clientX - pan.sx; y = pan.y + e.clientY - pan.sy; moved = true;
      clamp(); apply(); stop(e);
    }
  }, true);
  function up(e) {
    if (e.kubZoom || !(e.pointerId in pts)) return;
    delete pts[e.pointerId];
    var was = pinch || pan;
    if (Object.keys(pts).length < 2) pinch = null;
    if (!Object.keys(pts).length) pan = null;
    if (was || s > 1) { clamp(); apply(); stop(e); }
    // dvostruki dodir: 2,5× / natrag
    if (!was && !moved && e.type === 'pointerup' && target(e.target) === img) {
      var t = Date.now();
      if (t - lastTap < 300) {
        if (s > 1) { s = 1; x = 0; y = 0; } else {
          var r = img.getBoundingClientRect(); s = 2.5;
          x = (r.left + r.width / 2 - e.clientX) * 1.5; y = (r.top + r.height / 2 - e.clientY) * 1.5; clamp();
        }
        apply(); lastTap = 0; stop(e);
      } else lastTap = t;
    }
  }
  window.addEventListener('pointerup', up, true);
  window.addEventListener('pointercancel', up, true);
  // kad je slika uvećana, klik ne smije otvoriti/zatvoriti ništa ispod nje
  window.addEventListener('click', function (e) { if (img && s > 1 && target(e.target) === img) stop(e); }, true);
  // promjena fotografije (strelice, sličice) vraća normalnu veličinu
  new MutationObserver(function () {
    if (img && (!document.contains(img) || img.dataset.kubZoomSrc !== (img.currentSrc || img.src))) { var o = img; img = null; s = 1; x = 0; y = 0; pts = {}; pinch = pan = null; o.style.scale = ''; o.style.translate = ''; }
  }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['src'] });
  // dodir na fotografiji u pregledu ne zumira cijelu stranicu
  var st = document.createElement('style');
  st.textContent = '[role="dialog"] img:not(button img):not(.leaflet-container img),.vz-gal img:not(button img){touch-action:none}';
  (document.head || document.documentElement).appendChild(st);
})();
