'use strict';

/**
 * Production-readiness verification for the restored captured site.
 * This is the repo's "build" step: the captured site is pre-built
 * production output, so verification = every referenced asset exists,
 * every JS chunk parses as an ES module, and relative imports resolve.
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const REPO_ROOT = path.join(__dirname, '..');
const SITE_ROOT = path.join(REPO_ROOT, 'resources', 'ekawahyu-portofolio.vercel.app');
const ASSETS_DIR = path.join(SITE_ROOT, 'assets');

let failures = 0;
function check(label, ok, detail) {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures += 1;
}

// 1. Every file listed in the entry bundle's __vite__mapDeps exists.
const entry = fs.readFileSync(path.join(ASSETS_DIR, 'B4ex_1wX.js'), 'utf8');
const mapDepsMatch = entry.match(/m\.f=\[([^\]]+)\]/);
const mapDeps = mapDepsMatch ? [...mapDepsMatch[1].matchAll(/"assets\/([^"]+)"/g)].map((m) => m[1]) : [];
check('entry __vite__mapDeps parsed', mapDeps.length >= 18, `${mapDeps.length} assets referenced`);
for (const file of mapDeps) {
  check(`mapDeps asset exists: assets/${file}`, fs.existsSync(path.join(ASSETS_DIR, file)));
}

// 2. The five restored lazy chunks are present and export a default.
for (const file of ['JNRUI2XI.js', 'CPhTRUVQ.js', 'Bh7H9k9c.js', 'C1ldcDGK.js', 'CqrAZGWK.js']) {
  const full = path.join(ASSETS_DIR, file);
  const exists = fs.existsSync(full);
  const size = exists ? fs.statSync(full).size : 0;
  const hasDefaultExport = exists && /as default/.test(fs.readFileSync(full, 'utf8'));
  check(`restored chunk ${file}`, exists && size > 0 && hasDefaultExport, `${size} bytes`);
}

// 3. Every JS chunk parses as an ES module (node --check on a .mjs copy).
const jsFiles = fs.readdirSync(ASSETS_DIR).filter((f) => f.endsWith('.js')).sort();
for (const file of jsFiles) {
  const tmp = path.join(os.tmpdir(), `rva-verify-${process.pid}-${file.replace(/[^a-zA-Z0-9]/g, '_')}.mjs`);
  try {
    fs.copyFileSync(path.join(ASSETS_DIR, file), tmp);
    execFileSync(process.execPath, ['--check', tmp], { stdio: 'pipe' });
    check(`syntax OK: assets/${file}`, true);
  } catch (err) {
    check(`syntax OK: assets/${file}`, false, String(err.stderr || err.message).slice(0, 200));
  } finally {
    try { fs.unlinkSync(tmp); } catch { /* ignore */ }
  }
}

// 4. Relative imports in the restored chunks resolve to existing files.
for (const file of ['JNRUI2XI.js', 'Bh7H9k9c.js', 'C1ldcDGK.js', 'CqrAZGWK.js', 'CPhTRUVQ.js']) {
  const text = fs.readFileSync(path.join(ASSETS_DIR, file), 'utf8');
  const sources = [...text.matchAll(/from\s*['"](\.\/[^'"]+)['"]|import\s*['"](\.\/[^'"]+)['"]/g)]
    .map((m) => m[1] || m[2]);
  const missing = sources.filter((src) => !fs.existsSync(path.join(ASSETS_DIR, path.basename(src))));
  check(`imports resolve: ${file}`, missing.length === 0, missing.join(', '));
}

// 5. index.html entry/preload references exist.
const indexHtml = fs.readFileSync(path.join(SITE_ROOT, 'index.html'), 'utf8');
const refs = [...indexHtml.matchAll(/(?:src|href)="\/(assets\/[^"]+|Photo\.jpg)"/g)].map((m) => m[1]);
for (const ref of [...new Set(refs)]) {
  check(`index.html reference exists: /${ref}`, fs.existsSync(path.join(SITE_ROOT, ref)));
}

// 6. Server-side files parse (CommonJS syntax).
for (const file of ['api/comment.js', 'server.js', 'scripts/verify.js']) {
  try {
    execFileSync(process.execPath, ['--check', path.join(REPO_ROOT, file)], { stdio: 'pipe' });
    check(`syntax OK: ${file}`, true);
  } catch (err) {
    check(`syntax OK: ${file}`, false, String(err.stderr || err.message).slice(0, 200));
  }
}

// 7. No service-role key material in frontend chunks (canary: the string
//    below must never appear in a browser bundle served to visitors).
const serviceRoleLeak = jsFiles.some((f) =>
  /SERVICE_ROLE|service_role/i.test(fs.readFileSync(path.join(ASSETS_DIR, f), 'utf8')),
);
check('no service-role references in frontend chunks', !serviceRoleLeak);

console.log(failures === 0 ? '\nAll verification checks passed.' : `\n${failures} check(s) FAILED.`);
process.exit(failures === 0 ? 0 : 1);
