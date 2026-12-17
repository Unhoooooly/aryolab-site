// aryolab.com/madar/i/?c=CODE — the Madari invite page (86, 17 Dec 2026).
// Shows the code, copies it on a tap (never by itself), and puts it in the
// Google Play link so Android keeps it through the install (Play Install
// Referrer). No cookies, no storage, no requests.
(function () {
  'use strict';
  var doc = document;
  var match = /[?&]c=([0-9A-Fa-f]{8})(?:&|$)/.exec(window.location.search);
  var code = match ? match[1].toUpperCase() : null;
  if (!code) return; // no valid code: the store buttons alone

  var box = doc.querySelector('[data-code-box]');
  var out = doc.querySelector('[data-code]');
  var copyBtn = doc.querySelector('[data-copy]');
  var copied = doc.querySelector('[data-copied]');
  var android = doc.querySelector('[data-android]');

  out.textContent = code;
  box.hidden = false;
  android.href = 'https://play.google.com/store/apps/details?id=com.aryolab.madar&referrer=' +
    encodeURIComponent('c=' + code + '&utm_source=invite');

  function done() { copied.hidden = false; }
  function fallback() {
    var range = doc.createRange();
    range.selectNodeContents(out);
    var sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    try { if (doc.execCommand('copy')) done(); } catch (e) { /* the code stays selected */ }
  }
  copyBtn.addEventListener('click', function () {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(done, fallback);
    } else {
      fallback();
    }
  });
})();
