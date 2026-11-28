#!/usr/bin/env node
// Turns the Expo web export into a folder that runs from any address: a single
// page plus its files, ready to host somewhere that serves files beside a page
// (such as a claude.ai artifact) rather than at the root of a domain.
//
//   npm run web:artifact            (exports to dist/, writes web-artifact/)
//   node scripts/web-artifact.js <export dir> <out dir>
//
// What it changes:
// - Script, screen and asset paths in the bundles start with "/" (the domain
//   root). They're rewritten to start from the page's folder, which the page
//   notes in window.__LL_BASE__ before the scripts run.
// - Scripts move to js/ and assets are flattened to assets/<name>, with plain
//   file names, so no host has to cope with a leading "_", "node_modules", "@"
//   or "+" in a path.
// - The page is a fragment (no <html>/<head>/<body>), with its title first.
//   It sets window.__LL_HOST_INSETS__ so the game leaves notch padding to the page.

const fs = require('fs');
const path = require('path');

const [src = 'dist', out = 'web-artifact'] = process.argv.slice(2);
const PAGE = 'lantern-and-loam.html';
const EXPO_JS = '_expo/static/js/web/';
const BASE = '(globalThis.__LL_BASE__||"/")+';
const SKIP = new Set(['index.html', 'metadata.json', 'favicon.ico']);

const walk = (dir) =>
  fs.existsSync(dir)
    ? fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
        const p = path.join(dir, d.name);
        return d.isDirectory() ? walk(p) : [p];
      })
    : [];
const rel = (p) => path.relative(out, p).split(path.sep).join('/');
const plain = (name) => name.replace(/[^A-Za-z0-9._-]/g, '-').replace(/^[-._]+/, '');

if (!fs.existsSync(path.join(src, 'index.html'))) {
  console.error(`No web export in ${src}/. Run: npx expo export --platform web`);
  process.exit(1);
}
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(src, out, { recursive: true, filter: (p) => !SKIP.has(path.relative(src, p)) });

// 1. Plain, flat file names. Content hashes in the names keep them unique.
const renames = new Map(); // old relative path -> new relative path
for (const file of walk(out)) {
  const from = rel(file);
  const to = from.startsWith(EXPO_JS)
    ? 'js/' + plain(path.basename(file))
    : from.startsWith('assets/')
      ? 'assets/' + plain(path.basename(file))
      : from;
  if (to === from) continue;
  if ([...renames.values()].includes(to)) throw new Error(`Two files would share the name ${to}`);
  renames.set(from, to);
}
for (const [from, to] of renames) {
  fs.mkdirSync(path.dirname(path.join(out, to)), { recursive: true });
  fs.renameSync(path.join(out, from), path.join(out, to));
}
// The folders the files came from are empty now.
fs.rmSync(path.join(out, '_expo'), { recursive: true, force: true });
for (const name of fs.readdirSync(path.join(out, 'assets'))) {
  const p = path.join(out, 'assets', name);
  if (fs.statSync(p).isDirectory() && walk(p).length === 0) fs.rmSync(p, { recursive: true, force: true });
}
const left = walk(out).map(rel).filter((p) => !/^(js|assets)\/[^/]+$/.test(p));
if (left.length) throw new Error(`Unexpected files: ${left.join(', ')}`);

// 2. Paths in the bundles start from the page's folder, not the domain root.
const counts = { chunks: 0, assets: 0 };
for (const file of walk(path.join(out, 'js')).filter((f) => f.endsWith('.js'))) {
  let js = fs.readFileSync(file, 'utf8');
  // Screens loaded on demand: "761":"/_expo/static/js/web/…"
  js = js.replace(/":"\/_expo\/static\/js\/web\/([^"]+)"/g, (_, name) => {
    counts.chunks++;
    return `":${BASE}"${renames.get(EXPO_JS + name) ?? EXPO_JS + name}"`;
  });
  // Fonts, sounds and images: exports="/assets/…" or exports={uri:"/assets/…"
  js = js.replace(/(exports=(?:\{uri:)?)"\/(assets\/[^"]+)"/g, (_, pre, p) => {
    counts.assets++;
    return `${pre}${BASE}"${renames.get(p) ?? p}"`;
  });
  if (/"\/(?:_expo|assets)\/|"_expo\/static\//.test(js)) throw new Error(`A path was left unchanged in ${rel(file)}`);
  for (const [, p] of js.matchAll(/\+"((?:js|assets)\/[^"]+)"/g)) {
    if (!fs.existsSync(path.join(out, p))) throw new Error(`${rel(file)} points at a missing file: ${p}`);
  }
  fs.writeFileSync(file, js);
}

// 3. The page.
const html = fs.readFileSync(path.join(src, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="\/(_expo\/static\/js\/web\/[^"]+)" defer><\/script>/g)].map((m) => {
  if (!renames.has(m[1])) throw new Error(`Script not found in the export: ${m[1]}`);
  return renames.get(m[1]);
});
if (!scripts.length) throw new Error('No scripts found in index.html');

const page = `<title>Lantern &amp; Loam</title>
<style>
  :root {
    color-scheme: dark;
    background: #1E2433;
    padding-top: env(safe-area-inset-top, 0px);
    padding-bottom: env(safe-area-inset-bottom, 0px);
  }
  html { height: 100%; box-sizing: border-box; }
  body { height: 100%; margin: 0; overflow: hidden; background: #1E2433; color: #F3EDE2; }
  #root { display: flex; height: 100%; flex: 1; }
  noscript { display: block; padding: 24px 16px; font: 16px/1.5 system-ui, sans-serif; }
</style>
<noscript>Lantern &amp; Loam needs JavaScript to run.</noscript>
<div id="root"></div>
${scripts.map((s) => `<script src="${s}" defer data-ll></script>`).join('\n')}
<script>
  // Screens, fonts and sounds load later, from the folder above the one these scripts came from.
  (function () {
    var s = document.querySelector('script[data-ll]');
    window.__LL_BASE__ = new URL(s ? '../' : './', s ? s.src : document.baseURI).href;
    // This page pads for the notch and home bar itself (see app/_layout.tsx).
    window.__LL_HOST_INSETS__ = true;
  })();
</script>
`;
fs.writeFileSync(path.join(out, PAGE), page);

const files = walk(out).map(rel).filter((p) => p !== PAGE);
const bytes = walk(out).reduce((n, f) => n + fs.statSync(f).size, 0);
console.log(
  `${out}/${PAGE} + ${files.length} files, ${(bytes / 1e6).toFixed(1)} MB ` +
    `(${counts.chunks} screen paths, ${counts.assets} asset paths rewritten)`,
);
