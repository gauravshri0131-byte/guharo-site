import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, "..");
const distDir = join(rootDir, "dist");

function walk(dir) {
  const files = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      files.push(...walk(full));
    } else {
      files.push(full);
    }
  }
  return files;
}

const requiredFiles = [
  "index.html",
  "apps/index.html",
  "support/index.html",
  "privacy/index.html",
  "apps/pingu/privacy-policy/index.html",
  "apps/numera-3d/privacy-policy/index.html",
  "apps/3d-forge/privacy-policy/index.html",
  "apps/weather3d/privacy-policy/index.html",
  "apps/payque/index.html",
  "apps/payque/privacy-policy/index.html",
  "assets/payque-icon.png",
  "apps/kalkulator/privacy-policy/index.html",
  "data-deletion/index.html",
  "terms/index.html",
  "404.html",
  "styles.css",
  "app.js",
  "robots.txt",
  "sitemap.xml",
  "manifest.webmanifest",
  "_headers",
  "assets/logo.svg",
  "assets/favicon.svg",
  "assets/chevron-down.svg",
];

for (const rel of requiredFiles) {
  assert.ok(existsSync(join(distDir, rel)), `Missing built file: ${rel}`);
}

const htmlFiles = walk(distDir).filter((file) => file.endsWith(".html"));
assert.ok(htmlFiles.length >= 6, "Expected at least 6 HTML pages");

const titles = new Set();

for (const file of htmlFiles) {
  const rel = relative(distDir, file);
  const html = readFileSync(file, "utf8");

  assert.match(html, /^<!DOCTYPE html>/i, `${rel}: missing doctype`);
  assert.match(html, /<html lang="en">/, `${rel}: missing html lang="en"`);
  assert.match(html, /<meta name="color-scheme" content="light dark">/, `${rel}: missing color-scheme meta`);
  assert.match(html, /<header class="site-header">/, `${rel}: missing header landmark`);
  assert.match(html, /<main id="main-content">/, `${rel}: missing main landmark`);
  assert.match(html, /<footer class="site-footer">/, `${rel}: missing footer landmark`);

  const titleMatch = html.match(/<title>([^<]+)<\/title>/);
  assert.ok(titleMatch && titleMatch[1].trim().length > 0, `${rel}: empty or missing title`);
  assert.ok(!titles.has(titleMatch[1]), `${rel}: duplicate title "${titleMatch[1]}"`);
  titles.add(titleMatch[1]);

  const h1Matches = html.match(/<h1\b/g) || [];
  assert.equal(h1Matches.length, 1, `${rel}: expected exactly 1 <h1>`);

  // Ensure headings do not skip levels (e.g. h1 -> h3 without h2).
  const headingLevels = [...html.matchAll(/<h([1-6])\b/g)].map((m) => Number(m[1]));
  for (let i = 1; i < headingLevels.length; i += 1) {
    assert.ok(
      headingLevels[i] <= headingLevels[i - 1] + 1,
      `${rel}: skipped heading level h${headingLevels[i - 1]} -> h${headingLevels[i]}`,
    );
  }

  // Ensure no headings inside <summary>.
  assert.doesNotMatch(html, /<summary>[\s\S]*?<h[1-6]\b[\s\S]*?<\/summary>/i, `${rel}: heading inside <summary>`);

  // Ensure no inline event handlers or inline scripts/styles for strict CSP.
  assert.doesNotMatch(html, /\son[a-z]+\s*=/i, `${rel}: inline event handler disallowed by CSP`);
  assert.doesNotMatch(html, /<style\b/i, `${rel}: inline <style> disallowed by CSP`);
  const inlineScripts = [...html.matchAll(/<script\b([^>]*)>/gi)].filter((m) => !/\bsrc=/.test(m[1]));
  assert.equal(inlineScripts.length, 0, `${rel}: inline <script> disallowed by CSP`);

  // Ensure developer contact email is plain and visible.
  assert.match(html, /guharo\.us@gmail\.com/, `${rel}: missing developer contact email`);

  // Ensure co-founders are credited in every page footer.
  const footerMatch = html.match(/<footer class="site-footer">([\s\S]*?)<\/footer>/);
  assert.ok(footerMatch, `${rel}: missing footer landmark`);
  assert.match(
    footerMatch[1],
    /Co-founders: Harsh Khatri and Gaurav Shrivastava/,
    `${rel}: missing co-founders in footer`,
  );

  // Verify internal links and embedded assets resolve to a file in dist/.
  for (const [, path] of html.matchAll(/\b(?:href|src)="(\/(?!\/)[^"#?]*)"/g)) {
    const target = path.endsWith("/") ? join(distDir, path, "index.html") : join(distDir, path);
    assert.ok(existsSync(target), `${rel}: broken local URL ${path}`);
  }
  assert.doesNotMatch(html, /\bsubtrack\b/i, `${rel}: stale SubTrack reference`);
}

const css = readFileSync(join(distDir, "styles.css"), "utf8");
assert.doesNotMatch(css, /(^|\n)\s*\*\s*\{/, "styles.css must not use a global * reset");
assert.doesNotMatch(css, /color-mix\(\s*in\s+oklch\b/, "styles.css must use in oklab rather than in oklch");

console.log(`Verified ${htmlFiles.length} HTML pages, CSS rules, CSP constraints, and internal links.`);
