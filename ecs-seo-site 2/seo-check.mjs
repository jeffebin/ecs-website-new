#!/usr/bin/env node
/**
 * seo-check.mjs — no-dependency static-repo SEO/QA checker for
 * Emergency Care Solutions.
 *
 * Usage:
 *   node seo-check.mjs
 *
 * Run from the repository root. Reports issues to stdout and exits with
 * a non-zero status code if any HIGH-severity issue is found, so it can
 * be wired into a CI step later if desired. No dependencies beyond the
 * Node standard library.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = __dirname;
const SITE = 'https://ecsemergency.com';

const OLD_DOMAINS = ['ecshouston.com', 'www.ecshouston.com', 'www.ecsemergency.com'];
const BAD_HOST_FRAGMENTS = ['workers.dev', 'pages.dev'];
const PLACEHOLDER_STRINGS = ['REPLACE_WITH_FORM_ID', 'PLACEHOLDER', 'TODO', 'Lorem ipsum'];

let issues = { high: [], medium: [], low: [] };
function report(sev, msg) { issues[sev].push(msg); }

// ---------- Gather HTML files (skip node_modules-style noise, there is none here) ----------
function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.git')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const allFiles = walk(ROOT);
const htmlFiles = allFiles.filter(f => f.endsWith('.html'));

function urlPathFor(file) {
  let rel = '/' + path.relative(ROOT, file).split(path.sep).join('/');
  if (rel.endsWith('/index.html')) rel = rel.slice(0, -'index.html'.length);
  return rel;
}

function isIndexable(html) {
  const m = html.match(/<meta\s+name=["']robots["']\s+content=["']([^"']+)["']/i);
  if (!m) return true; // no robots tag = indexable by default
  return !/noindex/i.test(m[1]);
}

const titleMap = new Map();
const descMap = new Map();
const pageData = [];

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const urlPath = urlPathFor(file);
  const indexable = isIndexable(html);
  const isSpecial = urlPath === '/404.html';

  // --- Title ---
  const titleMatch = html.match(/<title>([^<]*)<\/title>/i);
  if (!titleMatch || !titleMatch[1].trim()) {
    report('high', `Missing <title>: ${urlPath}`);
  } else {
    const t = titleMatch[1].trim();
    if (indexable && !isSpecial) {
      if (!titleMap.has(t)) titleMap.set(t, []);
      titleMap.get(t).push(urlPath);
    }
  }

  // --- Meta description ---
  const descMatch = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i);
  if (!descMatch || !descMatch[1].trim()) {
    if (indexable && !isSpecial) report('high', `Missing meta description: ${urlPath}`);
  } else {
    const d = descMatch[1].trim();
    if (indexable && !isSpecial) {
      if (!descMap.has(d)) descMap.set(d, []);
      descMap.get(d).push(urlPath);
    }
  }

  // --- Canonical ---
  const canonMatch = html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']*)["']/i);
  if (!canonMatch) {
    if (indexable && !isSpecial) report('medium', `Missing canonical tag: ${urlPath}`);
  } else {
    const href = canonMatch[1];
    if (!href.startsWith(SITE)) {
      report('high', `Canonical does not use production origin (${SITE}): ${urlPath} -> ${href}`);
    }
    if (href.includes('www.ecsemergency.com')) {
      report('high', `Canonical points to www subdomain, should be non-www: ${urlPath}`);
    }
    for (const bad of BAD_HOST_FRAGMENTS) {
      if (href.includes(bad)) report('high', `Canonical points to a ${bad} URL: ${urlPath}`);
    }
  }

  // --- Old domain references ---
  for (const old of OLD_DOMAINS) {
    if (html.includes(old)) report('high', `Reference to old/incorrect domain "${old}" found in: ${urlPath}`);
  }

  // --- workers.dev / pages.dev references on indexable pages ---
  if (indexable) {
    for (const bad of BAD_HOST_FRAGMENTS) {
      if (html.includes(bad)) report('high', `"${bad}" reference found on indexable page: ${urlPath}`);
    }
  }

  // --- H1 count ---
  const h1s = html.match(/<h1[\s>]/gi) || [];
  if (!isSpecial) {
    if (h1s.length === 0) report('high', `No <h1> found: ${urlPath}`);
    if (h1s.length > 1) report('medium', `Multiple <h1> elements (${h1s.length}): ${urlPath}`);
  }

  // --- Images missing alt ---
  const imgTags = html.match(/<img\s[^>]*>/gi) || [];
  for (const tag of imgTags) {
    if (!/\balt\s*=/.test(tag)) report('medium', `<img> missing alt attribute in ${urlPath}: ${tag.slice(0, 80)}`);
  }

  // --- Placeholder strings ---
  for (const ph of PLACEHOLDER_STRINGS) {
    if (html.includes(ph)) {
      const sev = (ph === 'REPLACE_WITH_FORM_ID') ? 'high' : 'low';
      report(sev, `Placeholder string "${ph}" found in: ${urlPath}`);
    }
  }

  // --- JSON-LD parse check ---
  const ldMatches = [...html.matchAll(/<script\s+type=["']application\/ld\+json["']>([\s\S]*?)<\/script>/gi)];
  for (const m of ldMatches) {
    try {
      JSON.parse(m[1]);
    } catch (e) {
      report('high', `JSON-LD parse error in ${urlPath}: ${e.message}`);
    }
  }

  pageData.push({ file, urlPath, html, indexable, isSpecial });
}

// --- Duplicate titles / descriptions across indexable pages ---
for (const [t, pages] of titleMap.entries()) {
  if (pages.length > 1) report('high', `Duplicate <title> "${t}" on: ${pages.join(', ')}`);
}
for (const [d, pages] of descMap.entries()) {
  if (pages.length > 1) report('high', `Duplicate meta description on: ${pages.join(', ')}`);
}

// --- Internal link check ---
const knownPaths = new Set(pageData.map(p => p.urlPath));
// Also register directory-style paths without index.html suffix already handled by urlPathFor.
// Register static asset files too (images, css, js) for link-target checks.
for (const f of allFiles) {
  if (!f.endsWith('.html')) {
    knownPaths.add('/' + path.relative(ROOT, f).split(path.sep).join('/'));
  }
}

for (const p of pageData) {
  const hrefs = [...p.html.matchAll(/\shref=["']([^"'#][^"']*)["']/gi)].map(m => m[1]);
  const srcs = [...p.html.matchAll(/\ssrc=["']([^"'#][^"']*)["']/gi)].map(m => m[1]);
  for (const link of [...hrefs, ...srcs]) {
    if (/^https?:\/\//i.test(link)) continue; // external, skip
    if (link.startsWith('mailto:') || link.startsWith('tel:')) continue;
    let target = link.split('?')[0].split('#')[0];
    if (!target) continue;
    if (!target.startsWith('/')) continue; // only checking root-absolute internal links
    if (target === '/') continue; // homepage, always resolvable
    // normalize directory-style targets
    let candidates = [target];
    if (target.endsWith('/')) candidates.push(target + 'index.html');
    if (!knownPaths.has(target) && !candidates.some(c => knownPaths.has(c))) {
      report('high', `Possible broken internal link in ${p.urlPath}: ${link}`);
    }
  }
}

// --- Sitemap cross-check ---
const sitemapPath = path.join(ROOT, 'sitemap.xml');
if (fs.existsSync(sitemapPath)) {
  const sitemapXml = fs.readFileSync(sitemapPath, 'utf8');
  const locs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].trim());

  for (const loc of locs) {
    if (!loc.startsWith(SITE)) { report('high', `Sitemap URL does not use production origin: ${loc}`); continue; }
    let rel = loc.slice(SITE.length) || '/';
    let file = path.join(ROOT, rel.endsWith('/') ? rel + 'index.html' : rel);
    if (!fs.existsSync(file)) report('high', `Sitemap URL has no matching file: ${loc}`);
  }

  const sitemapPaths = new Set(locs.map(l => {
    let rel = l.slice(SITE.length) || '/';
    return rel;
  }));

  for (const p of pageData) {
    if (p.indexable && !p.isSpecial) {
      if (!sitemapPaths.has(p.urlPath)) {
        report('medium', `Indexable page omitted from sitemap.xml: ${p.urlPath}`);
      }
    }
    if (!p.indexable && sitemapPaths.has(p.urlPath)) {
      report('high', `Non-indexable (noindex) page is listed in sitemap.xml: ${p.urlPath}`);
    }
  }
} else {
  report('high', 'sitemap.xml not found at repository root.');
}

// --- robots.txt sanity ---
const robotsPath = path.join(ROOT, 'robots.txt');
if (fs.existsSync(robotsPath)) {
  const robots = fs.readFileSync(robotsPath, 'utf8');
  if (!robots.includes(`${SITE}/sitemap.xml`)) {
    report('medium', 'robots.txt does not reference the production sitemap URL.');
  }
  if (/Disallow:\s*\/(css|js|styles\.css|script\.js|images)/i.test(robots)) {
    report('high', 'robots.txt appears to block CSS/JS/images needed to render pages.');
  }
} else {
  report('high', 'robots.txt not found at repository root.');
}

// ---------- Report ----------
function printSection(title, items) {
  console.log(`\n${title} (${items.length})`);
  console.log('-'.repeat(title.length + 4));
  if (items.length === 0) { console.log('  none'); return; }
  for (const i of items) console.log(`  - ${i}`);
}

console.log(`seo-check.mjs — scanned ${htmlFiles.length} HTML files under ${ROOT}\n`);
printSection('HIGH severity', issues.high);
printSection('MEDIUM severity', issues.medium);
printSection('LOW severity', issues.low);

const total = issues.high.length + issues.medium.length + issues.low.length;
console.log(`\nTotal issues: ${total} (${issues.high.length} high, ${issues.medium.length} medium, ${issues.low.length} low)`);

process.exit(issues.high.length > 0 ? 1 : 0);
