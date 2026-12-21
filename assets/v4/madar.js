// Madari landing page v4. Live numbers from public.get_live_stream_totals() (the same call as the 24/7 stream page,
// madar_84 tool/live_stream/index_v2.html), every 15 s. Every figure on the page is the server's: «…» until the first
// answer, the last good figure kept when a call fails, and never a number above the server's.
(function () {
  'use strict';
  var SUPABASE_URL = 'https://jadjquinxcoqqgludnzd.supabase.co';
  var SUPABASE_KEY = 'sb_publishable_38vg1da0Oiod7JjwLpu-rg_9JCNzRy8';  // the PUBLISHABLE (anon) key: public by design; no other key belongs here
  var EVERY_MS = 15000;
  var KM_PER_STEP = 0.00075;  // the stream's rule
  var doc = document, lang = doc.documentElement.lang === 'en' ? 'en' : 'ar';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(id) { return doc.getElementById(id); }
  function fmt(n) { return Math.floor(n).toLocaleString('en-US'); }

  // ---- the Gulf journey by road (OSRM, read 21 Dec 2026; see the stream page for every leg). Stage 1: 3,592.2 km.
  // Stage 2: Muscat -> the Moon, 384,400 km. The Moon is the last stop, locked: no date, no countdown.
  var STOPS_KM = [0, 945.0, 1660.5, 2144.1, 2511.4, 3110.2, 3592.2];
  var GULF = 3592.2, MOON_KM = 384400;
  var T = {
    ar: {
      stops: ['جدة', 'الرياض', 'مدينة الكويت', 'المنامة', 'الدوحة', 'أبوظبي', 'مسقط'], moon: 'القمر',
      reached: function (n) { return 'وصلنا: ' + n; },
      left: function (k, n) { return 'باقي ' + fmt(k) + ' كم إلى ' + n; },
      names: { sa: 'السعودية', ae: 'الإمارات', kw: 'الكويت', qa: 'قطر', bh: 'البحرين', om: 'عُمان' },
      count: function (n) { return n === 0 ? 'ما فيه لاعبين للحين' : n === 1 ? 'لاعب واحد' : n === 2 ? 'لاعبين' : n <= 10 ? n + ' لاعبين' : fmt(n) + ' لاعب'; },
      title: function (c) { return T.names[c] + ' تحتاجك'; },
      cta: function (c) { return 'انضم لطاقم ' + T.names[c]; },
      line: function (n, s) {
        if (s > 0) return T.count(n) + ' مشوا ' + fmt(s) + ' خطوة منذ الإطلاق.';
        if (n === 0) return 'ما فيه لاعبين للحين. كن أول واحد يرفع علمها.';
        if (n < 3) return T.count(n) + ' للحين. أرقامها تطلع لما يصيرون 3 لاعبين.';
        return T.count(n) + ' للحين. أرقامها تطلع مع أول خطواتهم.';
      }
    },
    en: {
      stops: ['Jeddah', 'Riyadh', 'Kuwait City', 'Manama', 'Doha', 'Abu Dhabi', 'Muscat'], moon: 'the Moon',
      reached: function (n) { return 'We have reached: ' + n; },
      left: function (k, n) { return fmt(k) + ' km left to ' + n; },
      names: { sa: 'Saudi Arabia', ae: 'the UAE', kw: 'Kuwait', qa: 'Qatar', bh: 'Bahrain', om: 'Oman' },
      count: function (n) { return n === 0 ? 'No players yet' : n === 1 ? '1 player' : fmt(n) + ' players'; },
      title: function (c) { var s = T.names[c]; return s.charAt(0).toUpperCase() + s.slice(1) + ' needs you'; },
      cta: function (c) { return 'Join the ' + T.names[c].replace(/^the /, '') + ' crew'; },
      line: function (n, s) {
        if (s > 0) return T.count(n) + ' have walked ' + fmt(s) + ' steps since launch.';
        if (n === 0) return 'No players yet. Be the first to raise its flag.';
        if (n < 3) return T.count(n) + ' so far. Its numbers show once it has 3 players.';
        return T.count(n) + ' so far. Its numbers show with their first steps.';
      }
    }
  }[lang];

  // ---- counting up to the server's figure (never above it); a lower figure, or reduce-motion, shows at once
  var counters = {};
  function show(el, target) {
    if (!el) return;
    target = Math.max(0, Math.floor(Number(target) || 0));
    var c = counters[el.id] || (counters[el.id] = { el: el, shown: null, from: 0, to: 0, t0: 0 });
    if (reduce || c.shown === null || target <= c.shown) {
      c.shown = c.from = c.to = target; c.t0 = 0; el.textContent = fmt(target); return;
    }
    c.from = c.shown; c.to = target; c.t0 = performance.now(); tickSoon();
  }
  var ticking = false;
  function tickSoon() { if (!ticking) { ticking = true; requestAnimationFrame(tick); } }
  function tick(now) {
    var busy = false;
    for (var id in counters) {
      var c = counters[id];
      if (!c.t0) continue;
      var k = Math.max(0, Math.min(1, (now - c.t0) / 4000)), e = 1 - Math.pow(1 - k, 3);
      var v = Math.max(c.from, Math.min(c.to, Math.floor(c.from + (c.to - c.from) * e)));
      if (k >= 1) { v = c.to; c.t0 = 0; } else busy = true;
      if (v !== c.shown) { c.shown = v; c.el.textContent = fmt(v); }
    }
    ticking = false;
    if (busy) tickSoon();
  }

  // ---- countries: the tiles, the picked country's card
  var latest = null, picked = 'sa';
  var tiles = Array.prototype.slice.call(doc.querySelectorAll('.tile'));
  function country(id) {
    if (!latest) return null;
    for (var i = 0; i < latest.countries.length; i++) if (latest.countries[i].country_id === id) return latest.countries[i];
    return { country_id: id, players: 0, steps_since_launch: 0 };
  }
  function paintCountries() {
    tiles.forEach(function (b) {
      var id = b.getAttribute('data-c'), c = country(id);
      b.setAttribute('aria-pressed', id === picked ? 'true' : 'false');
      b.querySelector('.p').textContent = c ? T.count(Math.max(0, Number(c.players) || 0)) : '…';
    });
    $('pk-t').textContent = T.title(picked);
    $('pk-cta').textContent = T.cta(picked);
    var c = country(picked);
    $('pk-l').textContent = c ? T.line(Math.max(0, Number(c.players) || 0), Math.max(0, Math.floor(Number(c.steps_since_launch) || 0))) : '…';
  }
  tiles.forEach(function (b) {
    b.addEventListener('click', function () { picked = b.getAttribute('data-c'); paintCountries(); });
  });

  // ---- the journey bar: eight equal columns (seven cities, then the Moon); the cyan line ends inside the leg walked
  var stopEls = Array.prototype.slice.call(doc.querySelectorAll('.track .stop'));
  var shownKm = null;
  function journey(km) {
    var col, here, reached, left;
    if (km < GULF) {
      var i = 0;
      while (i < STOPS_KM.length - 2 && km >= STOPS_KM[i + 1]) i++;
      col = i + (km - STOPS_KM[i]) / (STOPS_KM[i + 1] - STOPS_KM[i]);
      here = i; reached = T.stops[i]; left = T.left(Math.ceil(STOPS_KM[i + 1] - km), T.stops[i + 1]);
    } else {
      var space = Math.min(km - GULF, MOON_KM), there = km - GULF >= MOON_KM;
      col = 6 + space / MOON_KM; here = there ? 7 : 6;
      reached = there ? T.moon.replace(/^the /, 'The ') : T.stops[6];
      left = there ? '' : T.left(Math.ceil(MOON_KM - space), T.moon);
    }
    stopEls.forEach(function (s, k) {
      s.classList.toggle('done', k <= here && k < 7);
      s.classList.toggle('here', k === here);
      s.classList.toggle('keep', k === here || k === 7);
    });
    // the rail runs from the first column's centre to the last one's: seven legs
    $('fill').style.width = (col / 7 * 100) + '%';
    $('trip-a').textContent = T.reached(reached);
    $('trip-b').textContent = left;
  }

  // ---- one read; a failed read keeps every figure as it is
  function apply(j) {
    if (!j || typeof j !== 'object' || !Array.isArray(j.countries)) throw new Error('bad answer');
    latest = j;
    show($('total'), j.total_steps_since_launch);
    var km = Math.max(0, Math.floor(Number(j.total_steps_since_launch) || 0)) * KM_PER_STEP;
    if (shownKm === null || km >= shownKm) { journey(km); shownKm = km; }
    paintCountries();
    doc.documentElement.setAttribute('data-live', 'ok');
  }
  function read() {
    var ctl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 12000);
    return fetch(SUPABASE_URL + '/rest/v1/rpc/get_live_stream_totals', {
      method: 'POST', cache: 'no-store', signal: ctl ? ctl.signal : undefined, credentials: 'omit',
      headers: { 'apikey': SUPABASE_KEY, 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: '{}'
    }).then(function (r) { clearTimeout(timer); if (!r.ok) throw new Error('http ' + r.status); return r.json(); },
            function (e) { clearTimeout(timer); throw e; });
  }
  function refresh() {
    if (doc.hidden) return;  // a hidden tab does not read; it reads again when it comes back
    read().then(apply).catch(function (e) { if (window.console) console.warn('madari live: kept the last figures:', e && e.message); });
  }
  paintCountries();
  refresh();
  setInterval(refresh, EVERY_MS);
  doc.addEventListener('visibilitychange', function () { if (!doc.hidden) refresh(); });

  // ---- «من داخل اللعبة»: tabs swap the store screen
  var chips = Array.prototype.slice.call(doc.querySelectorAll('.chip'));
  var shot = $('shot');
  function pick(chip, focus) {
    chips.forEach(function (c) {
      var on = c === chip;
      c.setAttribute('aria-selected', on ? 'true' : 'false');
      c.tabIndex = on ? 0 : -1;
    });
    var key = chip.getAttribute('data-k'), base = '/assets/v4/img/screen-' + key + '-' + lang + '-';
    var set = function (ext) { return base + '300.' + ext + ' 300w, ' + base + '600.' + ext + ' 600w, ' + base + '900.' + ext + ' 900w'; };
    shot.querySelector('source[type="image/avif"]').srcset = set('avif');
    shot.querySelector('source[type="image/webp"]').srcset = set('webp');
    var img = shot.querySelector('img');
    img.src = base + '600.webp'; img.srcset = set('webp');
    img.alt = chip.getAttribute('data-alt');
    $('feat-name').textContent = chip.textContent;
    $('feat-text').textContent = chip.getAttribute('data-text');
    $('feat-panel').setAttribute('aria-labelledby', chip.id);
    if (focus) chip.focus();
  }
  chips.forEach(function (c, i) {
    c.addEventListener('click', function () { pick(c); });
    c.addEventListener('keydown', function (e) {
      var rtl = lang === 'ar', k = e.key, n = null;
      if (k === 'ArrowRight') n = rtl ? i - 1 : i + 1;
      else if (k === 'ArrowLeft') n = rtl ? i + 1 : i - 1;
      else if (k === 'Home') n = 0;
      else if (k === 'End') n = chips.length - 1;
      if (n === null) return;
      e.preventDefault();
      pick(chips[(n + chips.length) % chips.length], true);
    });
  });

  // ---- the live stream: no YouTube request until the visitor taps the preview
  var play = $('play');
  if (play) play.addEventListener('click', function () {
    var f = doc.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/vpBpK9zGqh0?autoplay=1&rel=0&playsinline=1';
    f.title = play.getAttribute('data-title');
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin';  // YouTube refuses an embed that sends no referrer
    play.parentNode.replaceChild(f, play);
    f.focus();
  });

  // ---- the QR link (?get) opened on a computer: go to the download section (a phone was already sent to its store)
  if (/[?&]get(=|&|$)/.test(location.search) && !window.MADARI_STORE && $('get')) $('get').scrollIntoView();

  // ---- phones: the download bar shows once the hero has scrolled away; it opens the visitor's store
  var bar = $('bar'), hero = $('hero');
  if (bar) {
    var go = bar.querySelector('a');
    if (window.MADARI_STORE) { go.href = window.MADARI_STORE; go.rel = 'noopener'; }
    doc.body.classList.add('has-bar');
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        var past = !es[0].isIntersecting && es[0].boundingClientRect.top < 0;
        bar.classList.toggle('on', past);
        bar.setAttribute('aria-hidden', past ? 'false' : 'true');
        go.tabIndex = past ? 0 : -1;
      }).observe(hero);
    } else { bar.classList.add('on'); }
  }
})();
