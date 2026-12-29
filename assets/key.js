// The sign-up box on beta.html: type an email, press Enter, and the key shows up on the page. The key itself is made by a small
// service of ours (server/keys in the app's own repository), because a page can't keep a secret.
{
  // Both come from Cloudflare when the service is put online. While they are empty the page keeps the old button to Polar.
  let SERVICE = 'https://intuimix-keys.dj1203productions.workers.dev';   // the key service; empty brings the old Polar button back
  let CHECK = '0x4AAAAAAHGXOAWJK7eAXShE';   // the site key of the invisible bot check; it is public
  const AGREEMENT = '2026-12-30.1';   // the version of legal.html people agree to; the service takes no other
  let MAIL = false;      // true once the service sends a copy by email (its RESEND_KEY is in)
  let LINK = false;      // true once the public download of Mixpedite knows the Put my key in button (map 19.3); until then people paste
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && window.KEY_TEST) ({ SERVICE, CHECK, MAIL = false, LINK = false } = window.KEY_TEST);   // trying it out on one's own computer

  // keys given out before the new name start with INTUIMIX and stay good
  const $ = id => document.getElementById(id), KEY = /^(?:MIXPEDITE|INTUIMIX)-[A-Z0-9-]{10,80}$/, KEEP = 'mixpedite-key';
  const form = $('key-form'), box = $('key-email'), say = $('key-say'), go = form && form.querySelector('button'), agree = $('key-agree');
  const POLAR = document.querySelector('a[data-key-old], [data-key-old] a');
  const HELLO = '<a href="mailto:hello@dj1203labs.com?subject=Mixpedite%20beta%20key">hello@dj1203labs.com</a>';
  // Someone who already has a key never gets it on this page, or anyone could collect keys by typing emails. Polar shows it to
  // them after a code to their own inbox, so this works without any email of ours.
  const PORTAL = '<a href="https://polar.sh/dj1203labs/portal" target="_blank" rel="noopener">';
  const WORDS = {
    has: 'That email already has a key. To keep it safe we don’t show it here. ' + PORTAL + 'Open your key at Polar</a>, type the same email, and Polar sends you a code to see it.',
    slow: 'Your key is made, but it’s taking a while to show up. ' + PORTAL + 'Open it at Polar</a>, type the same email, and Polar sends you a code to see it.',
    sent: 'That email already has a key, so we sent it there. Look in your inbox, and in spam if it isn’t there in a few minutes.',
    soon: 'Your key is on its way to your inbox. It should be there in a few minutes.',
    email: 'That email doesn’t look right. Check it and try again.',
    agree: 'Check the box above first. It says you agree to the license and the beta tester agreement.',
    wait: 'That was a lot of tries. Wait an hour, then try again.',
    full: 'All of today’s keys are taken. Try again tomorrow, or email ' + HELLO + '.',
    off: 'The key for that email is switched off or has run out. Email ' + HELLO + ' and we’ll sort it out.',
    closed: 'The beta is over. Thanks for being part of it. <a href="./#pricing">See the plans</a>',
    check: 'We couldn’t tell if you’re a person. Reload the page and try again.',
    down: 'Something went wrong on our side. Try again in a minute, or <a href="' + (POLAR ? POLAR.href : '') + '">get your key through Polar</a>.',
  };
  const SAVE = 'Save a copy of it. Now download Mixpedite\u00a0Pro\u00a0Beta.';
  const PHONE = 'Mixpedite runs on Windows and Mac. Copy your key, send it to yourself, and open dj1203labs.com/beta.html on your computer.';
  const system = /Windows/.test(navigator.userAgent) ? 'win' : /iPhone|iPad|Android/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) ? 'phone' : /Macintosh/.test(navigator.userAgent) ? 'mac' : '';
  const tell = (html, bad) => { say.innerHTML = html; say.classList.toggle('bad', !!bad); };

  // The key as a little set: one bar for each character, in the energy colors.
  const bars = key => {
    const strip = $('key-bars'), tail = key.replace(/^(MIXPEDITE|INTUIMIX)-(BETA-)?/, '').replace(/-/g, '').slice(0, 32);
    strip.textContent = '';
    [...tail].forEach((c, i) => {
      const b = document.createElement('i'), v = (parseInt(c, 36) % 16) / 15;
      b.style.height = Math.round(22 + 78 * (.3 + .7 * v) * Math.sin(Math.PI * (i + 5) / (tail.length + 9))) + '%';
      b.style.setProperty('--h', Math.round(215 - 215 * i / (tail.length - 1)));
      b.style.animationDelay = i * 14 + 'ms';
      strip.appendChild(b);
    });
  };
  const show = (key, words) => {
    form.hidden = $('key-lead').hidden = true;
    $('key-card').hidden = false;
    $('key-label').textContent = /^(MIXPEDITE|INTUIMIX)-BETA-/.test(key) ? 'Your Mixpedite Pro Beta key' : 'Your Mixpedite Pro key';
    $('key-text').textContent = key;
    bars(key);
    if ($('download')) $('download').open = true;
    $('key-open').href = 'mixpedite://key/' + key;
    $('key-put').hidden = system === 'phone';
    document.querySelector('[data-link]').hidden = !LINK; document.querySelector('[data-paste]').hidden = LINK;
    tell(words);
    try { sessionStorage.setItem(KEEP, key); } catch (e) {}
  };

  // The download for the computer someone is on stands out.
  const downloads = $('downloads');
  if (downloads && (system === 'win' || system === 'mac')) {
    [...downloads.children].forEach(a => { const mine = /Windows/.test(a.href) ? 'win' : 'mac'; a.className = 'btn ' + (mine === system ? 'btn-go' : 'btn-alt'); if (mine === system) a.style.order = -1; });
  }

  if (form) {
    // From the email: beta.html#key=... The key leaves the address bar at once, before anything else on the page can see it.
    const m = /^#key=(.+)$/.exec(location.hash);
    let key = '', fresh = false;
    if (m) { try { key = decodeURIComponent(m[1]).toUpperCase(); } catch (e) {} history.replaceState(null, '', location.pathname + location.search); fresh = true; }
    if (!KEY.test(key)) { fresh = false; try { key = sessionStorage.getItem(KEEP) || ''; } catch (e) { key = ''; } }
    document.querySelectorAll('[data-mail]').forEach(e => { e.hidden = !MAIL; });
    if (KEY.test(key) || SERVICE) document.querySelectorAll('[data-key-new],[data-key-old]').forEach(e => { e.hidden = e.hasAttribute('data-key-old'); });
    if (KEY.test(key)) {
      show(key, system === 'phone' ? (MAIL ? 'Open that email on your Windows or Mac computer to put the key in Mixpedite Pro Beta.' : PHONE) : LINK ? 'Once Mixpedite Pro Beta is installed, press Put my key in Mixpedite Pro Beta below.' : SAVE);
      if (fresh && system !== 'phone') addEventListener('load', () => $('put-key').scrollIntoView({ block: 'center' }));
    }

    // The bot check runs by itself and shows nothing. It loads when someone goes to type, not for every visitor.
    let widget = null, loading = null, done = null;
    const load = () => loading || (loading = new Promise((ok, no) => {
      const s = document.createElement('script');
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      s.onload = () => window.turnstile.ready(() => { widget = window.turnstile.render('#key-check', { sitekey: CHECK, execution: 'execute', action: 'key', callback: t => done && done(t), 'error-callback': () => { if (done) done(''); return true; } }); ok(); });
      s.onerror = () => { loading = null; no(new Error('no check')); };
      document.head.appendChild(s);
    }));
    const person = async () => {
      await load();
      return new Promise(ok => { const t = setTimeout(() => ok(''), 20000); done = v => { clearTimeout(t); done = null; ok(v); }; window.turnstile.reset(widget); window.turnstile.execute(widget); });
    };
    if (SERVICE) box.addEventListener('focus', () => load().catch(() => {}), { once: true });

    agree.addEventListener('change', () => { agree.parentElement.classList.remove('miss'); if (say.classList.contains('bad')) tell(''); });
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (go.disabled) return;
      const email = box.value.trim();
      if (!/^\S+@\S+\.\S{2,}$/.test(email)) { tell(WORDS.email, true); box.focus(); return; }
      if (!agree.checked) { tell(WORDS.agree, true); agree.parentElement.classList.add('miss'); agree.focus(); return; }
      go.disabled = true; form.classList.add('busy'); tell('Making your key…');
      let r = { state: 'down' };
      try {
        const check = await person();
        const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 40000);
        const res = await fetch(SERVICE + '/key', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, check, agreed: AGREEMENT }), signal: stop.signal, credentials: 'omit' });
        clearTimeout(timer); r = await res.json();
      } catch (err) { r = { state: 'down' }; }
      go.disabled = false; form.classList.remove('busy');
      if (r && r.state === 'new' && KEY.test(r.key || '')) {
        show(r.key, '');
        if (r.mailed) say.append('We emailed a copy to ', Object.assign(document.createElement('b'), { textContent: email }), system === 'phone' ? '. Open it on your Windows or Mac computer to download Mixpedite Pro Beta.' : '. Now download Mixpedite\u00a0Pro\u00a0Beta.');
        else tell(system === 'phone' ? PHONE : SAVE);
        $('key-text').focus({ preventScroll: true });
        return;
      }
      const state = r && WORDS[r.state] ? r.state : 'down';
      tell(WORDS[state], !['sent', 'soon', 'has', 'slow'].includes(state));
      if (state === 'email') box.focus();
    });

    ['key-copy', 'key-copy-2'].forEach(id => $(id).addEventListener('click', async () => {
      const b = $(id), was = b.dataset.was || (b.dataset.was = b.textContent);
      try { await navigator.clipboard.writeText($('key-text').textContent); b.textContent = 'Copied'; }
      catch (e) { const s = getSelection(), range = document.createRange(); range.selectNodeContents($('key-text')); s.removeAllRanges(); s.addRange(range); b.textContent = 'Selected, now copy it'; }
      setTimeout(() => { b.textContent = was; }, 2500);
    }));
  }
}
