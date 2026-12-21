// Runs in <head> before the first paint: marks the visitor's phone (iPhone / Android) so the page shows that store first,
// and sends a phone that arrived from the desktop QR code (?get) straight to its store.
(function () {
  'use strict';
  var ua = navigator.userAgent || '', d = document.documentElement;
  var ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var android = /Android/i.test(ua);
  d.setAttribute('data-os', ios ? 'ios' : android ? 'android' : 'other');
  d.classList.add('js');
  var STORE = {
    ios: 'https://apps.apple.com/sa/app/id6785219045',
    android: 'https://play.google.com/store/apps/details?id=com.aryolab.madar'
  };
  window.MADARI_STORE = ios ? STORE.ios : android ? STORE.android : null;
  if (/[?&]get(=|&|$)/.test(location.search) && window.MADARI_STORE) location.replace(window.MADARI_STORE);
})();
