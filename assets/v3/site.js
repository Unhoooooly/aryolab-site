// aryolab.com sliders (hero + screenshot rails). No library. Without this file the slides still scroll sideways.
(function () {
  'use strict';
  var doc = document;
  doc.documentElement.classList.add('js');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function slider(box) {
    var track = box.querySelector('[data-track]');
    if (!track) return;
    var items = Array.prototype.slice.call(track.children);
    var toLeft = box.querySelector('[data-to-left]');
    var toRight = box.querySelector('[data-to-right]');
    var tabs = Array.prototype.slice.call(box.querySelectorAll('[data-tab]'));
    var count = box.querySelector('[data-count]');
    var hero = box.hasAttribute('data-auto');
    var rtl = getComputedStyle(track).direction === 'rtl';
    var current = 0;
    var holds = {};

    // Distance of an item from the first one along the scroll axis (negative in right-to-left pages).
    function offsetOf(i) { return items[i].offsetLeft - items[0].offsetLeft; }
    function nearest() {
      var x = track.scrollLeft, best = 0, d = Infinity;
      for (var i = 0; i < items.length; i++) { var k = Math.abs(offsetOf(i) - x); if (k < d) { d = k; best = i; } }
      return best;
    }
    function perView() {
      if (items.length < 2) return 1;
      var step = Math.abs(offsetOf(1));
      return step ? Math.max(1, Math.round(track.clientWidth / step)) : 1;
    }
    function paint() {
      for (var i = 0; i < tabs.length; i++) tabs[i].setAttribute('aria-current', i === current ? 'true' : 'false');
      if (count) count.textContent = String(current + 1);
      if (!hero) {
        var x = Math.abs(track.scrollLeft), max = track.scrollWidth - track.clientWidth;
        var atStart = x < 2, atEnd = x > max - 2;
        var prev = rtl ? toRight : toLeft, next = rtl ? toLeft : toRight;
        if (prev) prev.disabled = atStart;
        if (next) next.disabled = atEnd;
      }
    }
    function go(i, instant) {
      i = Math.max(0, Math.min(items.length - 1, i));
      track.scrollTo({ left: offsetOf(i), behavior: (reduce || instant) ? 'auto' : 'smooth' });
      if (hero) { current = i; paint(); }
    }
    // dir: -1 = towards the left of the screen, +1 = towards the right.
    function move(dir) {
      var d = rtl ? -dir : dir;
      if (hero) go((current + d + items.length) % items.length);
      else go(nearest() + d * perView());
    }

    if (toLeft) toLeft.addEventListener('click', function () { move(-1); });
    if (toRight) toRight.addEventListener('click', function () { move(1); });
    tabs.forEach(function (t, i) { t.addEventListener('click', function () { go(i); }); });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { move(-1); e.preventDefault(); }
      else if (e.key === 'ArrowRight') { move(1); e.preventDefault(); }
    });

    var waiting = false;
    track.addEventListener('scroll', function () {
      if (waiting) return;
      waiting = true;
      requestAnimationFrame(function () {
        waiting = false;
        var n = nearest();
        if (!hero || n !== current) { current = n; }
        paint();
      });
    }, { passive: true });
    window.addEventListener('resize', paint);

    if (hero) {
      // The yellow line on the active tab is a 7 second CSS animation; when it ends, the next slide shows.
      // Holding (mouse over, keyboard focus inside, tab hidden, hero off screen) pauses that animation.
      var hold = function (why, on) {
        holds[why] = on;
        var any = false;
        for (var k in holds) if (holds[k]) any = true;
        box.classList.toggle('paused', any);
      };
      box.addEventListener('animationend', function (e) {
        if (e.animationName === 'fill' && !reduce) go((current + 1) % items.length);
      });
      box.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hold('hover', true); });
      box.addEventListener('pointerleave', function () { hold('hover', false); });
      box.addEventListener('focusin', function () { hold('focus', true); });
      box.addEventListener('focusout', function () { hold('focus', false); });
      doc.addEventListener('visibilitychange', function () { hold('hidden', doc.hidden); });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (en) { hold('away', !en[0].isIntersecting); }, { threshold: 0.4 }).observe(box);
      }
    }
    paint();
  }

  function start() {
    Array.prototype.forEach.call(doc.querySelectorAll('[data-slider]'), slider);
    // Pictures of the slides that are not on screen yet are fetched only after the page has loaded.
    window.addEventListener('load', function () {
      Array.prototype.forEach.call(doc.querySelectorAll('img[data-late]'), function (img) { img.loading = 'eager'; });
    });
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else start();
})();
