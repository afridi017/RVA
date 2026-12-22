'use strict';

/**
 * Build step for Vercel (and local `npm run build`).
 *
 * The captured site is pre-built production output, so "building" means:
 *   1. Verify every referenced asset exists and every chunk parses
 *      (scripts/verify.js).
 *   2. Clean and regenerate dist/ as a copy of the captured site root
 *      (site/) so its index.html, assets/, uploads/ and root images land
 *      at the web root of the deployment output.
 *
 * dist/ is a build artifact: it is generated here and gitignored, never
 * committed. Only site/ is copied — archive/, .env and any server
 * secrets never enter the public output. Captured files under site/
 * are read, never modified. Serverless functions under api/ stay at
 * the repo root, outside dist/.
 */

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const REPO_ROOT = path.join(__dirname, '..');
const SITE_ROOT = path.join(REPO_ROOT, 'site');
const DIST_ROOT = path.join(REPO_ROOT, 'dist');

// 1. Verify first — never ship a broken capture.
execFileSync(process.execPath, [path.join(__dirname, 'verify.js')], { stdio: 'inherit' });

// 2. Fresh copy of the captured site root into dist/.
fs.rmSync(DIST_ROOT, { recursive: true, force: true });
fs.cpSync(SITE_ROOT, DIST_ROOT, {
  recursive: true,
  filter: (src) => {
    const base = path.basename(src);
    return base !== '.DS_Store' && !base.startsWith('.');
  },
});

// 3. Assert the deployment-critical output structure exists.
const required = ['index.html', 'assets', 'uploads', 'Photo.webp', 'assets/B4ex_1wX.js'];
const missing = required.filter((p) => !fs.existsSync(path.join(DIST_ROOT, p)));
if (missing.length > 0) {
  console.error(`Build failed: dist/ is missing ${missing.join(', ')}`);
  process.exit(1);
}

const fileCount = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).reduce(
    (n, e) => n + (e.isDirectory() ? fileCount(path.join(dir, e.name)) : 1),
    0,
  );

console.log(`\nBuild complete: dist/ materialized from site/ (${fileCount(DIST_ROOT)} files).`);
