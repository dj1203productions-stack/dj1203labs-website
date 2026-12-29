#!/usr/bin/env node
'use strict';
/* The app's name, set on every page in one step:  node set-name.js <NameNow> <NewName>
   Works like scripts/set-name.js in the app's repository. The earlier name, Intuimix, stays where a page tells its story, in the old
   changelog entries, in the forward from the old blog address, and in the address of the download repository, which must never change.
   Afterwards: put the new letters in assets/ (the *-logo.svg files and assets/products/*-word.svg) and look at every page. */
const fs = require('fs'), path = require('path'), cp = require('child_process');
const [was, now] = process.argv.slice(2);
if (![was, now].every((n) => /^[A-Z][a-z0-9]{2,19}$/.test(n || '')) || /^intuimix$/i.test(now)) { console.error('Usage: node set-name.js <NameNow> <NewName>, each one word with a capital first'); process.exit(1); }
const n = /^[AEIOU]/.test(now) ? 'n' : '';
const swap = (t) => t.replace(new RegExp('\\b([Aa])n? ((?:<b>)?)' + was + '\\b', 'g'), (m, a, q) => a + n + ' ' + q + now).split(was).join(now).split(was.toLowerCase()).join(now.toLowerCase());
let files = 0;
for (const f of cp.execFileSync('git', ['ls-files', '-co', '--exclude-standard'], { encoding: 'utf8' }).split('\n')) {
  if (!f || !fs.existsSync(f) || f === 'set-name.js') continue;
  const b = fs.readFileSync(f); if (b.indexOf(0) < 0) { const t = b.toString('utf8'), u = swap(t); if (u !== t) { fs.writeFileSync(f, u); files++; } }
  const to = path.join(path.dirname(f), swap(path.basename(f))); if (to !== path.normalize(f)) fs.renameSync(f, to);
}
console.log(files + ' files now say ' + now);
