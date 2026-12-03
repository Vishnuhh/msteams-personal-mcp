// /changelog: renders CHANGELOG.md (bundled into the Worker at build time) as a page.
// Parses only the small format CHANGELOG.md uses: "## [x.y.z] - YYYY-MM-DD", a summary line,
// "### Section" headings and "- " bullets with `code`, **bold** and [links](https://...).

import { FONT_LINKS, BASE_CSS } from './theme.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function inline(text) {
  return esc(text)
    .replace(/(\w)'(\w)/g, '$1’$2')
    .replace(/&quot;([^&]+?)&quot;/g, '“$1”')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2">$1</a>');
}

/** @returns {{version: string, date: string, summary: string, sections: {title: string, items: string[]}[]}[]} */
export function parseChangelog(md) {
  const releases = [];
  let current = null, section = null;
  for (const raw of md.split(/\r?\n/)) {
    const line = raw.trimEnd();
    const head = line.match(/^## \[(\d+\.\d+\.\d+)\] - (\d{4}-\d{2}-\d{2})$/);
    if (head) {
      current = { version: head[1], date: head[2], summary: '', sections: [] };
      section = null;
      releases.push(current);
      continue;
    }
    if (!current) continue;
    const sub = line.match(/^### (.+)$/);
    if (sub) { section = { title: sub[1].trim(), items: [] }; current.sections.push(section); continue; }
    const item = line.match(/^- (.+)$/);
    if (item && section) { section.items.push(item[1]); continue; }
    if (item && !section) { section = { title: 'Changed', items: [item[1]] }; current.sections.push(section); continue; }
    if (line && !section && !current.summary) current.summary = line.trim();
  }
  return releases;
}

const CSS = `/* Hallmark · shape: Long Document · genre: modern-minimal · theme: custom (Soft Suave light, shared) · job: read · hero: Settled · signature: releases on one spine, versions as dot-matrix numbers · v2.0.0 */
/* Hallmark · pre-emit critique: P3 H5 E4 S4 R5 V3 · weakest: P, a changelog only has to scan well; the spine and mono versions do that */
/* Hallmark · waive 2b · the logo's own orange-to-pink ramp, 36 degrees of hue, on the version numbers only · the brand gradient is the Soft Suave mark itself */
/* Hallmark · dismissed 58 · a changelog is a Long Document; every release note is the content readers came for */
${BASE_CSS}
header.top { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: var(--space-lg) var(--gap-columns); align-items: end; padding-block: var(--space-3xl) var(--space-2xl); }
header.top h1 { max-width: 10ch; }
header.top p { color: var(--color-ink-2); max-width: 40ch; }
.trail { padding-bottom: var(--space-3xl); }
.release { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: var(--space-sm) var(--gap-columns); padding-block: var(--space-xl); border-top: var(--rule-hair) solid var(--color-rule); }
.release .v { display: grid; gap: var(--space-2xs); align-content: start; justify-items: start; border-left: var(--rule-hair) solid var(--color-rule-2); padding-left: var(--space-md); }
.release h2 { font-size: clamp(1.75rem, 1.5vw + 1rem, 2.5rem); letter-spacing: 0; }
.release .date { color: var(--color-muted); font-size: var(--text-sm); }
.release .live { font-size: var(--text-xs); font-weight: 500; padding: var(--space-3xs) var(--space-xs); border: var(--rule-hair) solid var(--color-ok); border-radius: 4px; color: var(--color-ok); background: var(--color-ok-soft); }
.release .body { display: grid; gap: var(--space-md); color: var(--color-ink-2); }
.release .summary { color: var(--color-ink); font-weight: 500; font-size: var(--text-lg); letter-spacing: -0.01em; }
.release h3 { font-family: var(--font-body); font-size: var(--text-sm); font-weight: 500; letter-spacing: 0; color: var(--color-muted); margin-bottom: var(--space-2xs); }
.release ul { margin: 0; padding-left: 1.1em; display: grid; gap: var(--space-2xs); }
@media (max-width: 60rem) { header.top, .release { grid-template-columns: minmax(0, 1fr); } }`;

export function renderChangelogPage({ markdown, liveVersion, repoUrl = 'https://github.com/' }) {
  const releases = parseChangelog(markdown);
  const rows = releases.map((r) => `
<section class="release" id="v${esc(r.version)}" aria-labelledby="h${esc(r.version)}">
  <div class="v">
    <h2 class="dot" id="h${esc(r.version)}">v${esc(r.version)}</h2>
    ${r.version === liveVersion ? '<span class="live">Live on this server</span>' : ''}
    <span class="date"><time datetime="${esc(r.date)}">${esc(new Date(r.date + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }))}</time></span>
  </div>
  <div class="body">
    ${r.summary ? `<p class="summary">${inline(r.summary)}</p>` : ''}
    ${r.sections.map((s) => `<div><h3>${esc(s.title)}</h3><ul>${s.items.map((i) => `<li>${inline(i)}</li>`).join('')}</ul></div>`).join('\n    ')}
  </div>
</section>`).join('');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Changelog · Teams Personal MCP</title>
<meta name="description" content="What changed in each release of Teams Personal MCP.">
<meta name="theme-color" content="#fbf8f5">
${FONT_LINKS}
<style>${CSS}</style></head>
<body>
<header class="container nav"><a class="word" href="/">Teams Personal MCP</a><nav class="links" aria-label="Main"><a href="/">Connect</a><a href="${esc(repoUrl)}">Source</a></nav></header>
<main class="container">
<header class="top"><h1 class="dot">Changelog</h1><p>Every release, newest first. This server runs <span class="m">v${esc(liveVersion)}</span>.</p></header>
<div class="trail">${rows}</div>
</main>
<footer class="container foot"><a href="${esc(repoUrl)}">Source on GitHub</a><span>Generated from CHANGELOG.md at deploy time</span></footer>
</body></html>`;
}
