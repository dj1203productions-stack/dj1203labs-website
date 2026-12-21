{
  // Old links like index.html#next now live on their own pages.
  const moved = { '#next': 'labs.html#next', '#labs': 'labs.html', '#flare-packs': 'flare-packs.html' };
  if (moved[location.hash] && document.body.dataset.page === 'home') location.replace(moved[location.hash]);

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
  if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t && t.tagName === 'DETAILS') t.open = true; }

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

  // The draggable energy graph on the home page.
  const svg = document.getElementById('energy');
  if (svg) {
    const NS = 'http://www.w3.org/2000/svg';
    const SONGS = 58, START = 18 * 60, LEN = 4 * 60; // 6 PM to 10 PM
    const stops = [[0, [59, 124, 246]], [.3, [34, 195, 166]], [.5, [111, 210, 92]], [.7, [245, 196, 49]], [.85, [247, 150, 42]], [1, [229, 48, 47]]];
    const heat = v => {
      for (let k = 1; k < stops.length; k++) if (v <= stops[k][0]) {
        const [a, ca] = stops[k - 1], [b, cb] = stops[k], t = (v - a) / (b - a);
        return 'rgb(' + ca.map((c, j) => Math.round(c + (cb[j] - c) * t)).join(',') + ')';
      }
      return 'rgb(229,48,47)';
    };
    const pts = [{ x: 0, y: .2 }, { x: .12, y: .34 }, { x: .25, y: .45 }, { x: .37, y: .36 }, { x: .5, y: .52 }, { x: .62, y: .76 }, { x: .74, y: .86 }, { x: .87, y: .95 }, { x: 1, y: .62 }];
    const jit = Array.from({ length: SONGS }, (_, j) => Math.sin(j * 12.9898 + 4.1) * 43758.5453 % 1);
    const curve = x => {
      let k = 0;
      while (k < pts.length - 2 && x > pts[k + 1].x) k++;
      const a = pts[k], b = pts[k + 1], s = Math.min(1, Math.max(0, (x - a.x) / ((b.x - a.x) || 1)));
      return a.y + (b.y - a.y) * (s * s * (3 - 2 * s));
    };
    const clockAt = x => {
      const m = Math.round(START + x * LEN), h = Math.floor(m / 60), mm = String(m % 60).padStart(2, '0');
      return (h > 12 ? h - 12 : h) + ':' + mm + ' PM';
    };
    const readout = document.getElementById('energy-readout');
    let W = 0, H = 0, pad = { l: 14, r: 14, t: 18, b: 30 };
    const el = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
    const gGrid = el('g', {}), gBars = el('g', {}), path = el('path', { fill: 'none', stroke: '#e8edf3', 'stroke-width': 2, 'stroke-dasharray': '6 6', 'stroke-linecap': 'round' }), gPts = el('g', {});
    svg.append(gGrid, gBars, path, gPts);
    const bars = Array.from({ length: SONGS }, () => gBars.appendChild(el('rect', { rx: 2 })));
    const handles = pts.map((p, n) => {
      const g = el('g', { class: 'pt', tabindex: 0, role: 'slider', 'aria-label': 'Energy point ' + (n + 1), 'aria-valuemin': 1, 'aria-valuemax': 10 });
      g.append(el('circle', { r: 22, fill: 'transparent' }), el('path', { class: 'arr', d: 'M-5 -17 L0 -23 L5 -17 M-5 17 L0 23 L5 17', fill: 'none', stroke: '#ff9a4d', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }), el('circle', { class: 'ring', r: 10, fill: '#0e1218', stroke: '#ff7a1a', 'stroke-width': 3 }), el('circle', { r: 4.5, fill: '#ff7a1a' }));
      gPts.appendChild(g);
      return g;
    });
    const X = x => pad.l + x * (W - pad.l - pad.r), Y = y => pad.t + (1 - y) * (H - pad.t - pad.b);
    const say = n => { readout.textContent = clockAt(pts[n].x) + ', energy ' + Math.max(1, Math.round(pts[n].y * 10)) + ' of 10'; };
    const draw = () => {
      const bw = (W - pad.l - pad.r) / SONGS;
      bars.forEach((r, j) => {
        const x = (j + .5) / SONGS, e = Math.min(1, Math.max(.06, curve(x) + jit[j] * .1));
        r.setAttribute('x', X(j / SONGS) + bw * .14);
        r.setAttribute('width', Math.max(1, bw * .72));
        r.setAttribute('y', Y(e));
        r.setAttribute('height', Y(0) - Y(e));
        r.setAttribute('fill', heat(e));
      });
      let d = '';
      for (let s = 0; s <= 120; s++) { const x = s / 120; d += (s ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(curve(x)).toFixed(1); }
      path.setAttribute('d', d);
      handles.forEach((g, n) => {
        g.setAttribute('transform', 'translate(' + X(pts[n].x) + ' ' + Y(pts[n].y) + ')');
        g.setAttribute('aria-valuenow', Math.max(1, Math.round(pts[n].y * 10)));
        g.setAttribute('aria-valuetext', clockAt(pts[n].x) + ', energy ' + Math.max(1, Math.round(pts[n].y * 10)) + ' of 10');
      });
    };
    const layout = () => {
      W = svg.clientWidth; H = svg.clientHeight;
      if (!W || !H) return;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      gGrid.textContent = '';
      for (let h = 0; h <= 4; h++) {
        const x = X(h / 4);
        gGrid.append(el('line', { x1: x, x2: x, y1: pad.t, y2: H - pad.b, stroke: '#232c39' }));
        const t = el('text', { x: x, y: H - 8, fill: '#6f7b8c', 'font-size': 13, 'text-anchor': h === 0 ? 'start' : h === 4 ? 'end' : 'middle' });
        t.textContent = (6 + h) + ' PM';
        gGrid.appendChild(t);
      }
      draw();
    };
    const limits = n => n === 0 ? [0, 0] : n === pts.length - 1 ? [1, 1] : [pts[n - 1].x + .04, pts[n + 1].x - .04];
    const move = (n, x, y) => {
      const [lo, hi] = limits(n);
      pts[n].x = Math.min(hi, Math.max(lo, x));
      pts[n].y = Math.min(1, Math.max(.05, y));
      draw(); say(n);
    };
    handles.forEach((g, n) => {
      g.addEventListener('pointerdown', e => {
        e.preventDefault();
        g.setPointerCapture(e.pointerId);
        const mv = ev => {
          const r = svg.getBoundingClientRect();
          move(n, (ev.clientX - r.left - pad.l) / (W - pad.l - pad.r), 1 - (ev.clientY - r.top - pad.t) / (H - pad.t - pad.b));
        };
        const up = () => { g.removeEventListener('pointermove', mv); g.removeEventListener('pointerup', up); g.removeEventListener('pointercancel', up); };
        g.addEventListener('pointermove', mv);
        g.addEventListener('pointerup', up);
        g.addEventListener('pointercancel', up);
      });
      g.addEventListener('keydown', e => {
        const step = { ArrowUp: [0, .05], ArrowDown: [0, -.05], ArrowLeft: [-.02, 0], ArrowRight: [.02, 0] }[e.key];
        if (!step) return;
        e.preventDefault();
        move(n, pts[n].x + step[0], pts[n].y + step[1]);
      });
      g.addEventListener('focus', () => say(n));
    });
    const energyObserver = new ResizeObserver(layout);
    energyObserver.observe(svg);

    // Show how it works once: one point rises and falls, and the set follows it.
    const tip = document.getElementById('energy-tip');
    let touched = false, played = false;
    const stopDemo = () => { touched = true; svg.classList.add('touched'); if (tip) tip.hidden = true; };
    svg.addEventListener('pointerdown', stopDemo);
    svg.addEventListener('keydown', stopDemo);
    const placeTip = n => {
      if (!tip) return;
      tip.style.left = (X(pts[n].x) / W * 100) + '%';
      tip.style.top = (Y(pts[n].y) - 46) + 'px';
    };
    const demo = () => {
      if (played || touched) return;
      played = true;
      const n = 5, base = pts[n].y, t0 = performance.now(), len = 2600;
      if (tip) { tip.hidden = false; placeTip(n); }
      const step = now => {
        if (touched) return;
        const t = Math.min(1, (now - t0) / len);
        pts[n].y = base + Math.sin(t * Math.PI * 2) * .2;
        draw(); placeTip(n); say(n);
        if (t < 1) requestAnimationFrame(step);
        else { pts[n].y = base; draw(); placeTip(n); }
      };
      requestAnimationFrame(step);
    };
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const seen = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { seen.disconnect(); setTimeout(demo, 700); } }, { threshold: .6 });
      seen.observe(svg);
    } else if (tip) { tip.hidden = false; setTimeout(() => placeTip(5), 50); }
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
