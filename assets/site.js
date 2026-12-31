{
  // Old links like index.html#next now live on their own pages.
  const moved = { '#next': 'labs.html#next', '#labs': 'labs.html', '#flare-packs': 'flare-bridge.html#packs' };
  if (moved[location.hash] && document.body.dataset.page === 'home') location.replace(moved[location.hash]);

  // Get Pro in Mixpedite Free opens beta.html?get=pro. Until Pro sign-ups open that is this beta page; the day pro.json says
  // "open": true, it goes on to the plans, and the buttons in the app change from Join the beta to Get Pro.
  if (/(^|[?&])get=pro(&|$)/.test(location.search) && /beta/.test(location.pathname)) {
    fetch('pro.json', { cache: 'no-store' }).then(r => (r.ok ? r.json() : null)).then(j => { if (j && j.open === true) location.replace('index.html#pricing'); }).catch(() => {});
  }

  // Mixpedite Free opens at 12:00 AM, Indianapolis time, as January 1, 2027 begins (05:00 UTC), by itself (Chris, Dec 30 2026). The clock shows from midnight
  // as December 30 begins (Chris, Dec 29 2026; it was December 31 before); before that the page only names the day. Until then every
  // page shows its data-until="free" parts; from then on its data-from="free" parts. Nothing else has to run at that moment.
  const OPENS = Date.UTC(2027, 0, 1, 5, 0, 0), COUNTS = Date.UTC(2026, 11, 30, 5, 0, 0);
  // The buttons are only put on the page once it opens and the files are really there. Mixpedite Free is an app of its own (Chris, Dec 29 2026) with a
  // release of its own that is always called free, so these links never change; scripts/publish-public.js free-finish in the app's repository puts each new version there.
  const FREE_AT = 'https://github.com/dj1203productions-stack/intuimix-releases/releases/download/free/';
  const FREE_DL = [['Download for Windows', 'Mixpedite-Free-Windows.exe', 'btn-free'], ['Mac (Apple chip)', 'Mixpedite-Free-Mac-Apple-chip.dmg', 'btn-free'], ['Mac (Intel)', 'Mixpedite-Free-Mac-Intel.dmg', 'btn-alt']];
  const FREE_THERE = 'https://api.github.com/repos/dj1203productions-stack/intuimix-releases/releases/tags/free';
  // This device's own clock, put right by the website's when it is more than 20 minutes off. Smaller differences are left alone:
  // the website's own answer can be up to 10 minutes old (GitHub Pages keeps pages that long), so it is no better than the device.
  let skew = 0, asked = 0, was = null, timer = 0;
  const now = () => Date.now() + skew;
  const setClock = () => {
    asked = Date.now();
    return fetch('pro.json?t=' + asked, { method: 'HEAD', cache: 'no-store' }).then(r => {
      const at = Date.parse(r.headers.get('date') || ''), off = at - Date.now();
      if (at) skew = Math.abs(off) > 1200000 ? off : 0;
    }).catch(() => {});
  };
  const cds = document.querySelectorAll('.cd-time');   /* one clock, on the home page (Chris, Dec 30 2026) */
  /* The digits are our own drawing: seven bars for each, like a digital clock. The unlit bars stay faintly visible, and every digit
     is as wide as the next, so nothing moves as it ticks. The number itself stays there as text for screen readers. */
  const SVG = 'http://www.w3.org/2000/svg', LIT = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg'];
  const flat = y => `10.5,${y} 16.5,${y - 6} 43.5,${y - 6} 49.5,${y} 43.5,${y + 6} 16.5,${y + 6}`, up = (x, y) => `${x},${y} ${x + 6},${y + 6} ${x + 6},${y + 33} ${x},${y + 39} ${x - 6},${y + 33} ${x - 6},${y + 6}`;
  const BARS = { a: flat(8), b: up(51, 9.5), c: up(51, 51.5), d: flat(92), e: up(9, 51.5), f: up(9, 9.5), g: flat(50) };
  const digital = (b, text) => {
    if (b.dataset.n === text) return;
    b.dataset.n = text;
    let say = b.querySelector('em');
    if (!say) { b.textContent = ''; say = document.createElement('em'); say.className = 'sr'; b.appendChild(say); }
    say.textContent = text;
    while (b.children.length - 1 < text.length) {
      const d = document.createElementNS(SVG, 'svg'); d.setAttribute('viewBox', '0 0 60 100'); d.setAttribute('aria-hidden', 'true');
      Object.entries(BARS).forEach(([k, pts]) => { const s = document.createElementNS(SVG, 'polygon'); s.setAttribute('points', pts); s.dataset.k = k; d.appendChild(s); });
      b.appendChild(d);
    }
    [...text].forEach((n, i) => b.children[i + 1].querySelectorAll('polygon').forEach(s => s.classList.toggle('lit', LIT[n].includes(s.dataset.k))));
  };
  const drawClock = left => {
    const s = Math.max(0, Math.ceil(left / 1000)), t = { hour: Math.floor(s / 3600), minute: Math.floor(s / 60) % 60, second: s % 60 };
    cds.forEach(cd => cd.querySelectorAll('[data-u]').forEach(e => {
      const k = e.dataset.u, v = t[k];
      if (v === undefined) { e.hidden = true; return; }   /* a page kept from before, with days on it */
      digital(e.querySelector('b'), String(v).padStart(2, '0'));
      e.querySelector('i').textContent = k + (v === 1 ? '' : 's');
    }));
  };
  /* The files go public at the same moment the page opens. On the first day the page asks GitHub first, so a clock that runs ahead never gets a button that
     leads nowhere: it asks again every few seconds and shows the buttons as soon as the files are there. Any answer other than "not there" (GitHub counts how
     often one address asks, or can't be reached) shows them, unless it has said "not there" before. From January 2 on nobody asks. */
  let asks = 0;
  const freeButtons = watched => {
    const dl = document.getElementById('free-dl'), wait = document.getElementById('free-wait');
    if (!dl) return;
    const show = () => {
      dl.replaceChildren(...FREE_DL.map(([text, file, look]) => Object.assign(document.createElement('a'), { className: 'btn ' + look, href: FREE_AT + file, textContent: text })));
      if (wait) wait.hidden = true;
      const live = document.getElementById('cd-live');
      if (live && watched) live.textContent = 'Mixpedite Free is out. The downloads are on this page now.';
    };
    if (now() > OPENS + 86400000) return show();
    Promise.race([fetch(FREE_THERE, { cache: 'no-store' }).then(r => (r.ok ? 1 : r.status === 404 ? 0 : -1), () => -1), new Promise(r => setTimeout(r, 6000, -1))]).then(there => {
      if (there === 1 || (there < 0 && !asks)) return show();
      asks++;
      if (wait) wait.hidden = false;
      setTimeout(() => freeButtons(watched), there < 0 ? 60000 : asks < 21 ? 3000 : 20000);
    });
  };
  const freeSwitch = () => {
    clearTimeout(timer);
    const at = now(), open = at >= OPENS;
    if (open !== was) {
      document.querySelectorAll('[data-from="free"]').forEach(e => { e.hidden = !open; });
      document.querySelectorAll('[data-until="free"]').forEach(e => { e.hidden = open; });
      /* until then the beta download opens for people who say they have a key: the link in the testers' email brings them to that button, and the email says to press it */
      document.querySelectorAll('details.gate').forEach(d => { d.open = open; d.classList.toggle('free', open); });
      if (open) freeButtons(was === false);
      was = open;
    }
    const counting = !open && at >= COUNTS;
    if (counting) drawClock(OPENS - at);
    document.querySelectorAll('[data-from="count"]').forEach(e => { e.hidden = !counting; });
    document.querySelectorAll('[data-until="count"]').forEach(e => { e.hidden = counting || open; });
    /* the footer's year keeps up by itself (Indiana time): 2026 until New Year, then 2026-2027 */
    const year = new Date(at - 5 * 3600000).getUTCFullYear(), foot = document.querySelector('.foot .legal');
    if (foot && year > 2026 && foot.firstChild) foot.firstChild.nodeValue = foot.firstChild.nodeValue.replace(/© 2026(-\d+)?/, '© 2026-' + year);
    if (!open) timer = setTimeout(freeSwitch, cds.length ? 1000 - (at % 1000) + 5 : Math.min(OPENS - at + 5, 3600000));
  };
  if (now() < OPENS) { freeSwitch(); setClock().then(freeSwitch); }
  else {   /* this device says it's out: check that with the website first, for 2.5 seconds at most */
    document.documentElement.classList.add('free-check');
    Promise.race([setClock(), new Promise(r => setTimeout(r, 2500))]).then(() => { freeSwitch(); document.documentElement.classList.remove('free-check'); });
  }
  /* a tab that slept catches up as soon as it is looked at */
  document.addEventListener('visibilitychange', () => { if (!document.hidden && was !== true) { freeSwitch(); if (Date.now() - asked > 60000) setClock().then(freeSwitch); } });

  // Close the mobile menu when tapping outside it or on a link.
  document.addEventListener('click', e => {
    document.querySelectorAll('details.burger[open]').forEach(d => {
      if (!d.contains(e.target) || e.target.closest('nav a')) d.removeAttribute('open');
    });
  });

  // Analytics loads only after the visitor allows it, and only on the live site.
  const KEY = 'dj1203labs-analytics';
  const read = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const save = v => { try { localStorage.setItem(KEY, v); } catch (e) {} };
  const loadAnalytics = () => {
    if (location.hostname !== 'dj1203labs.com' || document.getElementById('heycatch-analytics')) return;
    const s = document.createElement('script');
    s.type = 'module';
    s.id = 'heycatch-analytics';
    s.textContent = "import { analytics } from 'https://esm.sh/@heycatch/sdk@0.8.5';" +
      "analytics.init({projectKey:'hck_pk_AvJlbF31ugqFRZS5c3X22lj-Z_1pve1b',site:'landing',requestBatching:false,install:{framework:'web',agent:'claude-code'}});";
    document.head.appendChild(s);
  };
  const askConsent = () => {
    if (document.getElementById('consent')) return;
    const box = document.createElement('div');
    box.id = 'consent';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Analytics choice');
    box.innerHTML = '<p>Can we count your visit? HeyCatch analytics stores an anonymous ID in your browser so we can see which pages DJs use. Nothing loads unless you allow it. <a href="privacy.html">Privacy</a></p>' +
      '<div class="btns"><button class="btn btn-go" data-v="yes">Allow</button><button class="btn btn-alt" data-v="no">No thanks</button></div>';
    box.addEventListener('click', e => {
      const v = e.target.dataset && e.target.dataset.v;
      if (!v) return;
      save(v);
      box.remove();
      if (v === 'yes') loadAnalytics();
    });
    document.body.appendChild(box);
  };
  const choice = read();
  if (choice === 'yes') loadAnalytics();
  else if (choice !== 'no') {
    const later = () => { removeEventListener('scroll', onScroll); clearTimeout(timer); askConsent(); };
    const onScroll = () => { if (scrollY > 400) later(); };
    const timer = setTimeout(later, 8000);
    addEventListener('scroll', onScroll, { passive: true });
  }
  document.querySelectorAll('[data-consent]').forEach(b => b.addEventListener('click', askConsent));

  // "Open all" on the legal pages.
  const all = document.querySelector('.sec-tools button');
  if (all) all.addEventListener('click', () => {
    const secs = document.querySelectorAll('details.sec'), open = [...secs].some(d => !d.open);
    secs.forEach(d => { d.open = open; });
    all.textContent = open ? 'Close all' : 'Open all';
  });
  if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t && t.tagName === 'DETAILS' && !t.matches('.gate')) t.open = true; }

  // Sound toggle for the DJ1203 Labs logo video.
  const vid = document.getElementById('labs-logo'), snd = document.getElementById('labs-sound');
  if (vid && snd) snd.addEventListener('click', () => {
    const on = vid.muted;
    vid.muted = !on;
    if (on) { vid.currentTime = 0; const p = vid.play(); if (p && p.catch) p.catch(() => {}); }
    snd.setAttribute('aria-pressed', on ? 'true' : 'false');
    snd.textContent = on ? 'Sound off' : 'Sound on';
  });

  // Screenshot viewer.
  const imgs = [...document.querySelectorAll('img[data-zoom]')];
  if (imgs.length) {
    const lb = document.createElement('div');
    lb.id = 'lb';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Screenshot viewer');
    lb.innerHTML = '<button class="lb-btn" id="lb-close" aria-label="Close">&times;</button>' +
      '<button class="lb-btn" id="lb-prev" aria-label="Previous screenshot">&#8249;</button>' +
      '<button class="lb-btn" id="lb-next" aria-label="Next screenshot">&#8250;</button>' +
      '<div id="lb-stage"><img id="lb-img" alt=""></div><div id="lb-cap"></div>';
    document.body.appendChild(lb);
    const im = lb.querySelector('#lb-img'), cap = lb.querySelector('#lb-cap');
    let i = 0, last = null;
    const show = n => {
      i = (n + imgs.length) % imgs.length;
      const s = imgs[i], fc = s.closest('figure') && s.closest('figure').querySelector('figcaption');
      im.src = s.src; im.alt = s.alt; cap.textContent = fc ? fc.textContent : s.alt;
    };
    const open = n => { last = document.activeElement; show(n); lb.classList.add('open'); document.body.style.overflow = 'hidden'; lb.querySelector('#lb-close').focus(); };
    const close = () => { lb.classList.remove('open'); document.body.style.overflow = ''; if (last) last.focus(); };
    imgs.forEach((el, n) => {
      el.tabIndex = 0;
      el.setAttribute('role', 'button');
      el.addEventListener('click', () => open(n));
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(n); } });
    });
    lb.querySelector('#lb-close').onclick = close;
    lb.querySelector('#lb-prev').onclick = () => show(i - 1);
    lb.querySelector('#lb-next').onclick = () => show(i + 1);
    lb.addEventListener('click', e => { if (e.target === lb || e.target.id === 'lb-stage') close(); });
    document.addEventListener('keydown', e => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(i - 1);
      else if (e.key === 'ArrowRight') show(i + 1);
    });
    let tx = null;
    lb.addEventListener('touchstart', e => { tx = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    lb.addEventListener('touchend', e => { if (tx === null) return; const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50) show(i + (d < 0 ? 1 : -1)); tx = null; });
  }

  // The draggable energy graph on the home page: 10 songs picked from a 50-song demo pool.
  const svg = document.getElementById('energy');
  if (svg) {
    const NS = 'http://www.w3.org/2000/svg';
    const POOL = ('Porch Light Waltz|The Hollow Pines|84|5B|2;Slow Burn Sunday|Ada Morrow|76|8A|1;Linen and Lace|June Harbor|92|4B|2;Paper Lanterns|Milo Grant|88|6B|3;Golden Hour Drive|Coastline Radio|96|7B|3;' +
      'Something Borrowed|Ellis and Wren|72|9B|1;Candle in the Window|Nora Vale|80|3A|2;First Light|The Ferrymen|90|5A|3;Velvet Evening|Sam Okafor|98|10A|3;Linger by the Door|Lila Brooks|86|11B|2;' +
      'Backroad Summer|Tucker Lane|102|6B|4;Champagne Sky|The Gold Coasts|104|8B|5;Hometown Hearts|Callie Ross|100|7A|4;Dancing in the Kitchen|Ben Arlo|110|9B|5;Easy Like June|Marigold|96|4A|4;' +
      'Sweet Talk Avenue|The Daylites|108|10B|5;Rooftop Sway|Kai Bennett|112|11A|5;Old Soul Shuffle|Ruby and the Rivets|118|2B|5;Two Step Moon|Dakota Hale|106|3B|4;Silver Linings|Aria Chen|98|12B|4;' +
      'Saturday Static|Neon Avenue|116|8A|6;Get Up, Stay Up|The Funk Society|112|5A|7;Heatwave Hearts|Jaylen Moss|120|9A|6;Glitter and Gold|Sasha Lane|118|6A|7;Shake It Loose|Motor City Kings|122|7A|7;' +
      'Disco Dreamer|Luna Park|120|10A|6;Hands Up High|DJ Rally|124|8B|7;Uptown Groove|The Brass Republic|114|4A|6;Spin the Night|Cleo Hart|126|11A|7;Throwback Thursday|Big Mike and Co.|104|2A|6;' +
      'City Lights Fever|Ivy Grey|122|12A|6;Bounce Back Friday|Kingsley|100|1A|7;Feel the Low End|Volt|126|8A|8;Up Till Sunrise|Rae Santos|124|9A|8;Wild Side of Main Street|The Night Shift|128|6A|8;' +
      'Party on the Roof|Lexi Rose|124|7A|8;Jump Around Town|Crew 54|128|10A|8;Sparkler Season|Alina Vega|126|5A|8;Turn the Room Up|Mason Reed|125|4A|8;Golden Ticket|Phantom Bay|128|11A|8;' +
      'Drop the Roof|Hyperline|128|8A|9;Peak Hour|Solar Kids|128|9A|10;Last Call Anthem|Ricky Vance|126|7A|9;Everybody Scream|Tessa Blaze|128|6A|10;Lightning in a Bottle|Arc Nine|130|10A|9;' +
      'No Sleep Tonight|The Afterparty|128|5A|10;Arms to the Ceiling|Kova|126|8B|9;Sing It Back Loud|Wren Atlas|124|9B|9;Fire on the Floor|Blaze and Bloom|128|11A|9;One More Song|The Late Crowd|122|12A|8')
      .split(';').map(s => { const [t, a, b, k, e] = s.split('|'); return { t, a, bpm: +b, key: k, n: parseInt(k), m: k.slice(-1), e: +e }; });
    const SONGS = 10;
    const stops = [[0, [59, 124, 246]], [.3, [34, 195, 166]], [.5, [111, 210, 92]], [.7, [245, 196, 49]], [.85, [247, 150, 42]], [1, [229, 48, 47]]];
    const heat = v => {
      for (let k = 1; k < stops.length; k++) if (v <= stops[k][0]) {
        const [a, ca] = stops[k - 1], [b, cb] = stops[k], t = (v - a) / (b - a);
        return 'rgb(' + ca.map((c, j) => Math.round(c + (cb[j] - c) * t)).join(',') + ')';
      }
      return 'rgb(229,48,47)';
    };
    // One point per song. The point's height is the energy you ask for; it sits on the song that was picked.
    const pts = [.12, .2, .34, .3, .46, .58, .72, .86, .95, .74].map((y, j) => ({ x: (j + .5) / 10, y }));
    const lvl = y => Math.max(1, Math.min(10, Math.round(1 + y * 9)));
    // Keys mix when they share a number, or sit one step apart with the same letter.
    const keyCost = (p, s) => {
      if (!p) return 0;
      const d = Math.min((p.n - s.n + 12) % 12, (s.n - p.n + 12) % 12);
      return (d === 0 || (d === 1 && p.m === s.m)) ? 0 : d === 2 && p.m === s.m ? .6 : 1.4;
    };
    const wants = [];
    const pick = () => {
      const used = new Set(), set = []; wants.length = 0;
      for (let j = 0; j < SONGS; j++) {
        const want = 1 + pts[j].y * 9, prev = set[j - 1];
        let best = null, score = Infinity;
        POOL.forEach((s, i) => {
          if (used.has(i)) return;
          const c = Math.abs(s.ev - want) * 1.6 + keyCost(prev, s) + (prev ? Math.abs(s.bpm - prev.bpm) * .05 : 0);
          if (c < score) { score = c; best = i; }
        });
        used.add(best); set.push(POOL[best]); wants.push(want);
      }
      return set;
    };
    const list = document.getElementById('demo-list');
    const keyHue = n => (30 + (n - 6) * 30 + 360) % 360;
    const mmss = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    POOL.forEach((s, i) => { s.ev = Math.max(1, Math.min(9.9, s.e - .4 + ((i * 37) % 9) / 10)); s.len = 185 + (i * 53) % 95; });
    const rows = Array.from({ length: SONGS }, (_, j) => {
      const li = document.createElement('li');
      li.innerHTML = '<span class="n">' + String(j + 1).padStart(2, '0') + '</span><span class="art" aria-hidden="true">&#9834;</span><span class="song"><b></b><i></i></span>' +
        '<span class="meta"><span class="bpm"></span><span class="key"></span><span class="en"><small>Energy</small><span class="meter">' + '<u></u>'.repeat(10) + '</span><span class="val"></span></span><span class="fit"></span><span class="len"></span></span>';
      if (list) list.appendChild(li);
      return li;
    });
    let shown = [];
    const st = { n: document.getElementById('st-n'), t: document.getElementById('st-t'), b: document.getElementById('st-b') };
    const fill = (set, wants) => {
      set.forEach((s, j) => {
        const li = rows[j], fit = li.querySelector('.fit'), ok = Math.abs(s.ev - wants[j]) <= 1.2;
        fit.textContent = ok ? '\u2713 fits' : 'a bit off';
        fit.classList.toggle('off', !ok);
        if (shown[j] === s) return;
        li.querySelector('b').textContent = s.t;
        li.querySelector('i').textContent = s.a;
        li.querySelector('.bpm').textContent = '~' + s.bpm + ' BPM';
        const k = li.querySelector('.key');
        k.textContent = s.key;
        k.style.background = 'hsl(' + keyHue(s.n) + (s.m === 'B' ? ',62%,68%)' : ',52%,56%)');
        li.querySelectorAll('.meter u').forEach((u, q) => { u.style.background = q < Math.round(s.ev) ? heat((q + 1) / 10) : ''; });
        const v = li.querySelector('.val');
        v.textContent = s.ev.toFixed(1);
        v.style.color = heat(s.ev / 10);
        li.querySelector('.len').textContent = mmss(s.len);
        if (shown.length) { li.classList.remove('new'); void li.offsetWidth; li.classList.add('new'); }
      });
      shown = set;
      if (st.t) {
        st.t.textContent = mmss(set.reduce((a, s) => a + s.len, 0));
        const b = set.map(s => s.bpm);
        st.b.textContent = Math.min(...b) + '\u2013' + Math.max(...b);
      }
    };
    const readout = document.getElementById('energy-readout');
    let W = 0, H = 0, pad = { l: 30, r: 14, t: 20, b: 28 };
    const el = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
    const gGrid = el('g', {}), gBars = el('g', {}), path = el('path', { fill: 'none', stroke: '#e8edf3', 'stroke-width': 1.6, 'stroke-dasharray': '4 5', 'stroke-linecap': 'round', opacity: .8 }), gPts = el('g', {});
    svg.append(gGrid, gBars, path, gPts);
    const bars = Array.from({ length: SONGS }, () => gBars.appendChild(el('rect', { rx: 5 })));
    const caps = [];
    const handles = pts.map((p, n) => {
      const g = el('g', { class: 'pt', tabindex: 0, role: 'slider', 'aria-label': 'Energy of song ' + (n + 1), 'aria-valuemin': 1, 'aria-valuemax': 10 });
      g.append(el('circle', { r: 22, fill: 'transparent' }), el('path', { class: 'arr', d: 'M-5 -17 L0 -23 L5 -17 M-5 17 L0 23 L5 17', fill: 'none', stroke: '#ff9a4d', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }), el('circle', { class: 'ring', r: 10, fill: '#0e1218', stroke: '#ff7a1a', 'stroke-width': 3 }), el('circle', { class: 'dot', r: 4.5, fill: '#ff7a1a' }));
      gPts.appendChild(g);
      return g;
    });
    const X = x => pad.l + x * (W - pad.l - pad.r), Y = y => pad.t + (1 - y) * (H - pad.t - pad.b);
    const say = n => { const s = shown[n]; if (s) readout.textContent = 'Song ' + (n + 1) + ': ' + s.t + ', energy ' + s.ev.toFixed(1); };
    const draw = () => {
      const set = pick();
      fill(set, wants);
      const bw = (W - pad.l - pad.r) / SONGS;
      bars.forEach((r, j) => {
        const e = set[j].ev / 10, w = Math.min(34, bw * .34);
        r.setAttribute('x', X((j + .5) / SONGS) - w / 2);
        r.setAttribute('width', w);
        r.setAttribute('y', Y(e));
        r.setAttribute('height', Y(0) - Y(e));
        r.setAttribute('fill', heat(e));
      });
      let d = '';
      pts.forEach((p, n) => { d += (n ? 'L' : 'M') + X(p.x).toFixed(1) + ' ' + Y(p.y).toFixed(1); });
      path.setAttribute('d', d);
      handles.forEach((g, n) => {
        const ev = set[n].ev;
        g.setAttribute('transform', 'translate(' + X(pts[n].x) + ' ' + Y(ev / 10) + ')');
        g.querySelector('.dot').setAttribute('fill', heat(ev / 10));
        g.setAttribute('aria-valuenow', ev.toFixed(1));
        g.setAttribute('aria-valuetext', 'Song ' + (n + 1) + ', ' + set[n].t + ', energy ' + ev.toFixed(1) + ' of 10');
      });
    };
    const layout = () => {
      W = svg.clientWidth; H = svg.clientHeight;
      if (!W || !H) return;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      gGrid.textContent = '';
      [1, 4, 7, 10].forEach(v => {
        const t = el('text', { x: 4, y: Y(v / 10) + 4, fill: '#6f7b8c', 'font-size': 12 });
        t.textContent = v;
        gGrid.appendChild(t);
      });
      for (let j = 0; j < SONGS; j++) {
        const t = el('text', { x: X((j + .5) / SONGS), y: H - 8, fill: '#6f7b8c', 'font-size': 13, 'text-anchor': 'middle' });
        t.textContent = j + 1;
        gGrid.appendChild(t);
      }
      draw();
    };
    const move = (n, x, y) => {
      pts[n].y = Math.min(1, Math.max(0, y));
      draw(); say(n);
    };
    // Grab the song nearest the finger: its column, within reach of its point.
    // Touches elsewhere on the graph still scroll the page.
    const grabAt = (cx, cy, touch) => {
      const r = svg.getBoundingClientRect(), x = cx - r.left, y = cy - r.top;
      const n = Math.min(SONGS - 1, Math.max(0, Math.floor((x - pad.l) / ((W - pad.l - pad.r) / SONGS))));
      const py = Y(shown[n] ? shown[n].ev / 10 : pts[n].y);
      return Math.abs(y - py) <= (touch ? 64 : 40) && x >= pad.l - 10 && x <= W - pad.r + 10 ? n : -1;
    };
    const yAt = cy => 1 - (cy - svg.getBoundingClientRect().top - pad.t) / (H - pad.t - pad.b);
    let dragging = -1;
    // iPhone Safari decides to scroll on touchstart, so stop it there when a point is grabbed.
    svg.addEventListener('touchstart', e => {
      if (e.touches.length === 1 && grabAt(e.touches[0].clientX, e.touches[0].clientY, true) >= 0) e.preventDefault();
    }, { passive: false });
    svg.addEventListener('touchmove', e => { if (dragging >= 0) e.preventDefault(); }, { passive: false });
    svg.addEventListener('pointerdown', e => {
      const n = grabAt(e.clientX, e.clientY, e.pointerType !== 'mouse');
      if (n < 0) return;
      e.preventDefault();
      dragging = n;
      svg.classList.add('dragging');
      rows.forEach((li, j) => li.classList.toggle('hot', j === n));
      try { svg.setPointerCapture(e.pointerId); } catch (err) {}
      move(n, 0, yAt(e.clientY));
    });
    svg.addEventListener('pointermove', e => { if (dragging >= 0) move(dragging, 0, yAt(e.clientY)); });
    const drop = () => { dragging = -1; svg.classList.remove('dragging'); rows.forEach(li => li.classList.remove('hot')); };
    svg.addEventListener('pointerup', drop);
    svg.addEventListener('pointercancel', drop);
    handles.forEach((g, n) => {
      g.addEventListener('keydown', e => {
        const step = { ArrowUp: [0, .08], ArrowDown: [0, -.08] }[e.key];
        if (!step) return;
        e.preventDefault();
        move(n, pts[n].x + step[0], pts[n].y + step[1]);
      });
      g.addEventListener('focus', () => say(n));
    });
    const energyObserver = new ResizeObserver(layout);
    energyObserver.observe(svg);

    // Show how it works once: one point rises and falls, and the playlist follows it.
    const tip = document.getElementById('energy-tip');
    let touched = false, played = false, demoN = -1, demoBase = 0;
    const stopDemo = () => { if (demoN >= 0 && !touched) { pts[demoN].y = demoBase; demoN = -1; draw(); } touched = true; svg.classList.add('touched'); if (tip) tip.hidden = true; };
    svg.addEventListener('pointerdown', stopDemo);
    svg.addEventListener('keydown', stopDemo);
    const placeTip = n => {
      if (!tip) return;
      tip.style.left = (X(pts[n].x) / W * 100) + '%';
      tip.style.top = (Y((shown[n] ? shown[n].ev : 10 * pts[n].y) / 10) - 46) + 'px';
    };
    const demo = () => {
      if (played || touched) return;
      played = true;
      const n = 4, base = pts[n].y, t0 = performance.now(), len = 3200;
      demoN = n; demoBase = base;
      if (tip) { tip.hidden = false; placeTip(n); }
      const step = now => {
        if (touched) return;
        const t = Math.min(1, (now - t0) / len);
        pts[n].y = base + Math.sin(t * Math.PI * 2) * .3;
        draw(); placeTip(n); say(n);
        if (t < 1) requestAnimationFrame(step);
        else { pts[n].y = base; demoN = -1; draw(); placeTip(n); }
      };
      requestAnimationFrame(step);
    };
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const seen = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { seen.disconnect(); setTimeout(demo, 700); } }, { threshold: .6 });
      seen.observe(svg);
    } else if (tip) { tip.hidden = false; setTimeout(() => placeTip(4), 50); }
  }

  // Home: layered hero drifts at different speeds as you scroll.
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const bg = document.querySelector('.hero-bg img'), layers = [...document.querySelectorAll('.stack img')];
  if (bg && layers.length) {
    const rate = { s1: -0.10, s2: -0.05, s3: -0.015 }, tilt = { s1: -6, s2: -8, s3: -10 };
    let ticking = false;
    const move = () => {
      ticking = false;
      const y = Math.min(scrollY, 1200), wide = innerWidth > 900;
      if (still.matches) { bg.style.transform = ''; layers.forEach(l => { l.style.transform = ''; }); return; }
      bg.style.transform = 'translate3d(0,' + (y * 0.28).toFixed(1) + 'px,0)';
      layers.forEach(l => {
        const k = l.classList[0], t = wide ? tilt[k] + Math.min(y / 60, 6) : 0;
        l.style.transform = 'translate3d(0,' + (y * rate[k] * (wide ? 1 : .5)).toFixed(1) + 'px,0) rotateY(' + t.toFixed(2) + 'deg)';
      });
    };
    const ask = () => { if (!ticking) { ticking = true; requestAnimationFrame(move); } };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    if (still.addEventListener) still.addEventListener('change', ask);
    move();
  }

  // Home: the photo beside the gig-day clock follows the time you're reading.
  const day = document.querySelector('.day'), frame = day && day.querySelector('.frame');
  if (day && frame) {
    const rows = [...day.querySelectorAll('.clock li')], cap = frame.querySelector('figcaption');
    let current = null, busy = false;
    const wants = [];
    const pick = () => {
      busy = false;
      const line = innerHeight * 0.55;
      let now = rows[0];
      rows.forEach(r => { if (r.getBoundingClientRect().top < line) now = r; });
      if (now === current) return;
      current = now;
      rows.forEach(r => r.classList.toggle('now', r === now));
      const late = now.dataset.shot === 'live';
      if (frame.classList.contains('late') !== late) {
        frame.classList.toggle('late', late);
        cap.classList.add('swap');
        setTimeout(() => { cap.textContent = late ? cap.dataset.live : cap.dataset.prep; cap.classList.toggle('hot', late); cap.classList.remove('swap'); }, still.matches ? 0 : 250);
      }
    };
    addEventListener('scroll', () => { if (!busy) { busy = true; requestAnimationFrame(pick); } }, { passive: true });
    addEventListener('resize', pick);
    day.classList.add('on');
    pick();
  }

  // Features: the head photo settles in as it scrolls into view.
  const settle = document.querySelector('.settle img');
  if (settle) {
    let wait = false;
    const go = () => {
      wait = false;
      if (still.matches) { settle.style.transform = ''; return; }
      const r = settle.parentElement.getBoundingClientRect(), p = Math.min(Math.max(1 - r.top / innerHeight, 0), 1);
      settle.style.transform = 'scale(' + (1.12 - .12 * p).toFixed(3) + ')';
    };
    addEventListener('scroll', () => { if (!wait) { wait = true; requestAnimationFrame(go); } }, { passive: true });
    addEventListener('resize', go);
    go();
  }
}
