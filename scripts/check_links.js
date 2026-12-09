#!/usr/bin/env node
/**
 * Fails when a Markdown file links to a file or folder that does not exist.
 *
 *   node scripts/check_links.js            # whole repository
 *   node scripts/check_links.js docs labs  # selected folders
 *
 * Only relative links and images are checked (external URLs and in-page anchors are
 * skipped). Student folders in group-work/group_* and the datasets in data/
 * subfolders are left out: they are not maintained with the course material.
 * The documentation site's own pages (docs/site) link site-relative and are
 * checked by `mkdocs build --strict`.
 */

const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const SKIP_DIRS = new Set([".git", "node_modules", ".yarn", "coverage", "build", "site"]);
// docs/site holds the documentation site's own pages: their links are site-relative
// and checked by `mkdocs build --strict` instead.
const SKIP_PATTERNS = [/^group-work\/group_[^/]+/i, /^data\/[^/]+\//, /^docs\/site\//];

const LINK = /\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g;
const FENCE = /^(```|~~~)/;

function markdownFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    const rel = path.relative(root, full).split(path.sep).join("/");
    if (SKIP_PATTERNS.some((pattern) => pattern.test(rel))) continue;
    if (entry.isDirectory()) markdownFiles(full, out);
    else if (entry.name.toLowerCase().endsWith(".md")) out.push(full);
  }
  return out;
}

function brokenLinks(file) {
  const broken = [];
  let inFence = false;
  fs.readFileSync(file, "utf8")
    .split(/\r?\n/)
    .forEach((line, index) => {
      if (FENCE.test(line.trim())) inFence = !inFence;
      if (inFence) return;
      for (const match of line.matchAll(LINK)) {
        const target = match[1];
        if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith("#")) continue;
        const clean = decodeURIComponent(target.split("#")[0].split("?")[0]);
        if (!clean) continue;
        const resolved = clean.startsWith("/")
          ? path.join(root, clean)
          : path.resolve(path.dirname(file), clean);
        if (!fs.existsSync(resolved)) broken.push({ line: index + 1, target });
      }
    });
  return broken;
}

function main(args = process.argv.slice(2)) {
  const starts = args.length ? args.map((arg) => path.resolve(root, arg)) : [root];
  const files = starts.flatMap((start) =>
    fs.statSync(start).isDirectory() ? markdownFiles(start) : [start]
  );

  let count = 0;
  for (const file of files) {
    for (const { line, target } of brokenLinks(file)) {
      count++;
      console.log(`${path.relative(root, file)}:${line}  ${target}`);
    }
  }

  console.log(
    count === 0
      ? `All relative links resolve (${files.length} Markdown files).`
      : `\n${count} broken link(s) in ${files.length} Markdown files.`
  );
  return count === 0 ? 0 : 1;
}

if (require.main === module) {
  process.exit(main());
}

module.exports = { brokenLinks, markdownFiles, main };
