'use strict';

/**
 * Build step for Vercel (and local `npm run build`).
 *
 * The captured site is pre-built production output, so "building" means:
 *   1. Verify every referenced asset exists and every chunk parses
 *      (scripts/verify.js).
 *   2. Materialize dist/ as a copy of the captured site root
 *      (resources/ekawahyu-portofolio.vercel.app/) so the Vercel project's
 *      vite/dist output settings serve it directly: index.html, assets/,
 *      uploads/ and the root images land at the web root.
 *
 * dist/ is a build artifact: it is generated here and gitignored, never
 * committed. The original capture under resources/ is read, never modified.
 * Serverless functions under api/ stay at the repo root, outside dist/.
 */

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const REPO_ROOT = path.join(__dirname, '..');
const SITE_ROOT = path.join(REPO_ROOT, 'resources', 'ekawahyu-portofolio.vercel.app');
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

const fileCount = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).reduce(
    (n, e) => n + (e.isDirectory() ? fileCount(path.join(dir, e.name)) : 1),
    0,
  );

console.log(`\nBuild complete: dist/ materialized from ${path.relative(REPO_ROOT, SITE_ROOT)}/ (${fileCount(DIST_ROOT)} files).`);
