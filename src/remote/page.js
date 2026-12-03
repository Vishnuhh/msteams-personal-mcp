// Home page served at "/". Self-contained HTML, CSS and JS (only the theme fonts are external).
// Look and motion are shared in theme.js: light paper, the Soft Suave gradient, dot-matrix headlines.
// The hero's right side is the product's own setup: pick your app, copy what to paste, follow three
// steps. The same panel turns into the live sign-in code and then your personal URL.
import { FONT_LINKS, BASE_CSS, FX_SCRIPT } from './theme.js';

const escapeAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// Per-app setup. "paste" is what the copy button copies: the address, or the full command.
const APPS = {
  claude: { name: 'Claude', paste: 'addr', steps: ['Open Settings, then Connectors.', 'Choose Add custom connector and paste the address.', 'Press Connect and approve with the code Microsoft shows you.'] },
  code: { name: 'Claude Code', paste: 'cmd', steps: ['Run the command in a terminal.', 'In Claude Code, type /mcp and choose Authenticate.', 'Approve with the code Microsoft shows you.'] },
  cursor: { name: 'Cursor', paste: 'addr', steps: ['Open Cursor Settings, then MCP, and add a server.', 'Choose HTTP and paste the address.', 'Sign in when Cursor asks, with the code Microsoft shows you.'] },
  vscode: { name: 'VS Code', paste: 'addr', steps: ['Run MCP: Add Server from the Command Palette.', 'Choose HTTP and paste the address.', 'Sign in when VS Code asks, with the code Microsoft shows you.'] },
};

const CSS = `/* Hallmark · shape: Workbench · genre: modern-minimal · theme: custom (Soft Suave light: warm paper, logo navy, orange-to-pink gradient, Doto dot-matrix display) · job: try · draw: custom
 * hero: Stage · nav: edge-aligned, logo, wordmark and two links · footer: one quiet row · imagery: the product, built live · signature: a dot-matrix headline that decodes over a dot field lit by the pointer, beside the setup panel that becomes your sign-in code
 * axes: light/dot-matrix/chromatic-orange · posture: expressive · contrast: pass · fold: pass · v2.0.0 */
/* Hallmark · pre-emit critique: P4 H5 E4 S5 R4 V5 · weakest: R, three motions on one screen; each one stops after it lands except the slow beam, and all stop under reduced motion */
/* Hallmark · waive 2b · the logo's own orange-to-pink ramp, 36 degrees of hue, on the headline and the code only · the brand gradient is the Soft Suave mark itself */
/* Hallmark · dismissed 49 · the personal URL link is an underlined text button that may wrap on phones, never a pill that would clip */
${BASE_CSS}
.nav .lead-mark { display: flex; align-items: center; gap: var(--space-sm); min-width: 0; }
.nav .brand { display: flex; }
.nav .brandlogo { height: 32px; width: auto; display: block; }
.nav .brandsep { width: 1px; height: 20px; background: var(--color-rule-2); }

.hero { position: relative; isolation: isolate; min-height: calc(100svh - 76px); display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); align-items: center; gap: var(--space-2xl) var(--gap-columns); padding-block: var(--space-2xl); }
.pitch { display: grid; gap: var(--space-lg); justify-items: start; }
.pitch h1 { max-width: 11ch; }
.pitch .lead { font-size: var(--text-lead); line-height: 1.45; color: var(--color-ink-2); max-width: 30ch; }
.alt { display: grid; gap: var(--space-sm); justify-items: start; }

/* the setup panel */
.tabs { position: relative; display: flex; flex-wrap: wrap; gap: var(--space-2xs); padding: var(--space-xs); background: var(--color-paper-3); }
.tabs .ind { position: absolute; left: 0; top: 0; height: 40px; width: 0; border-radius: var(--radius-pill); background: var(--color-paper-2); box-shadow: var(--shadow-chip);
  transform: translate(var(--tx, 0), var(--ty, 0)); transition: transform var(--dur-short) var(--ease-out); z-index: 0; }
.tabs:not(.moved) .ind { transition: none; }
.tab { position: relative; z-index: 1; min-height: 40px; padding: 0 var(--space-md); border: 0; border-radius: var(--radius-pill); background: none; color: var(--color-muted); font-size: var(--text-sm); font-weight: 500; cursor: var(--cursor-pointer); transition: color var(--dur-micro) var(--ease-out); }
.tab:hover { color: var(--color-ink); }
.tab[aria-selected="true"] { color: var(--color-ink); }
.tabs:not(.ready) .tab[aria-selected="true"] { background: var(--color-paper-2); box-shadow: 0 0 0 1px var(--color-rule-2); }
.paste { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: var(--space-2xs) var(--space-md); }
.paste .lbl { grid-column: 1 / -1; }
.steps { list-style: none; margin: 0; display: grid; gap: var(--space-md); counter-reset: s; }
.steps li { counter-increment: s; display: grid; grid-template-columns: 32px minmax(0, 1fr); gap: var(--space-sm); align-items: baseline; color: var(--color-ink-2); }
.steps li::before { content: "0" counter(s); font-family: var(--font-dot); font-weight: 900; font-size: var(--text-lg); line-height: 1; background: linear-gradient(120deg, var(--color-orange), var(--color-pink)); -webkit-background-clip: text; background-clip: text; color: transparent; }
.ask { display: grid; gap: var(--space-2xs); background: var(--color-accent-soft); }
.ask p { font-size: var(--text-lg); letter-spacing: -0.01em; }
.code-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-sm) var(--space-md); }
.flow { display: grid; gap: var(--space-sm); }
.secret { margin: 0; padding: var(--space-sm) var(--space-md); border-radius: 10px; background: var(--color-paper-3); border: var(--rule-hair) solid var(--color-rule); white-space: pre-wrap; word-break: break-all; font-family: var(--font-mono); font-size: var(--text-sm); color: var(--color-ink); }
.warn { color: var(--color-accent); font-size: var(--text-sm); font-weight: 500; }

/* good to know: a record, one fact a row */
.notes { display: grid; grid-template-columns: minmax(0, 4fr) minmax(0, 8fr); gap: var(--space-lg) var(--gap-columns); padding-block: var(--space-3xl) var(--space-4xl); }
.notes h2 { font-size: var(--text-section); max-width: 7ch; }
.notes dl { margin: 0; }
.notes .row { display: grid; grid-template-columns: minmax(0, 3fr) minmax(0, 9fr); gap: var(--space-2xs) var(--space-lg); }
.notes dt { color: var(--color-muted); font-size: var(--text-sm); padding-top: var(--space-3xs); }
.notes dd { margin: 0; color: var(--color-ink-2); max-width: 60ch; }

@media (max-width: 60rem) {
  .hero { grid-template-columns: minmax(0, 1fr); min-height: 0; gap: var(--space-xl); padding-block: var(--space-xl) var(--space-2xl); }
  .pitch h1 { max-width: 11ch; }
  .notes { grid-template-columns: minmax(0, 1fr); padding-block: var(--space-2xl) var(--space-3xl); }
}
@media (max-width: 40rem) {
  .nav.branded .links { display: none; }
  .paste { grid-template-columns: minmax(0, 1fr); }
  .paste .btn { justify-self: stretch; }
  .notes .row { grid-template-columns: minmax(0, 1fr); }
}`;

export function renderPage({ repoUrl = 'https://github.com/', version = '', accessCodeRequired = false, personalUrls = true, restricted = false, brand = null } = {}) {
  const repo = escapeAttr(repoUrl);
  // Optional organisation logo in the top bar (BRAND_LOGO / BRAND_NAME / BRAND_URL): a same-origin path, so the CSP stays 'self'.
  const logo = brand?.logo && /^\/[A-Za-z0-9/_.-]+$/.test(brand.logo)
    ? `<img src="${escapeAttr(brand.logo)}" alt="${escapeAttr(brand.name || 'Logo')}" class="brandlogo">`
    : '';
  const brandMark = logo
    ? (brand.url && /^https:\/\//.test(brand.url) ? `<a class="brand" href="${escapeAttr(brand.url)}" rel="noopener">${logo}</a>` : `<span class="brand">${logo}</span>`) + '<span class="brandsep" aria-hidden="true"></span>'
    : '';
  const access = accessCodeRequired
    ? '<label class="field-in">Team access code<input id="accessCode" autocomplete="off" spellcheck="false"></label>'
    : '';
  const tabs = Object.entries(APPS).map(([id, a], i) =>
    `<button class="tab" type="button" role="tab" id="tab-${id}" data-app="${id}" aria-controls="how" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${a.name}</button>`).join('');
  const steps = APPS.claude.steps.map((s) => `<li>${s}</li>`).join('');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Teams Personal MCP</title>
<meta name="description" content="Connect Claude, Cursor or VS Code to your personal Microsoft Teams.">
<meta name="theme-color" content="#fbf8f5">
${FONT_LINKS}
<style>${CSS}</style>
</head>
<body>
<header class="container nav${brandMark ? ' branded' : ''}">
  <span class="lead-mark">${brandMark}<a class="word" href="/">Teams Personal MCP</a></span>
  <nav class="links" aria-label="Main"><a href="/changelog">Changelog</a><a href="${repo}">Source</a></nav>
</header>

<main class="container">
<section class="hero" aria-labelledby="title">
  <div class="field" aria-hidden="true"></div>
  <div class="pitch">
    <h1 id="title" class="dot" data-decode>Your Teams, in Claude.</h1>
    <p class="lead rise" style="--i:2">Read and answer personal Teams chats from Claude, Cursor or VS Code.</p>
    <div class="alt rise" style="--i:3" id="alt">
      ${access}
      <button class="btn primary" type="button" id="invite" hidden>Accept your invite</button>
      ${personalUrls ? `<button class="textbtn" type="button" id="start">App can’t sign in? Get a personal URL</button>` : ''}
      <p class="status" id="status" role="status"></p>
    </div>
  </div>

  <div class="panel beam rise" style="--i:1" id="panel">
    <div class="tabs" role="tablist" aria-label="Your app" id="tabs"><span class="ind" id="ind" aria-hidden="true"></span>${tabs}</div>
    <div id="how" role="tabpanel" aria-labelledby="tab-claude" class="panel-body">
      <div class="cell paste">
        <span class="lbl" id="pasteLbl">Address</span>
        <code class="addr" id="paste">https://this-server/mcp</code>
        <button class="btn primary" type="button" id="copy">Copy address</button>
      </div>
      <ol class="cell steps" id="steps">${steps}</ol>
      <div class="cell ask"><span class="lbl">Then ask</span><p>What did I miss in Teams today?</p></div>
    </div>
    <div class="cell flow" id="flow" hidden aria-live="polite">
      <span class="lbl" id="flowLbl">Your sign-in code</span>
      <span class="reading" id="code"></span>
      <div class="code-row"><span class="lbl" id="flowHint"></span><button class="btn" type="button" id="copyCode">Copy code</button></div>
    </div>
    <div class="cell flow" id="yours" hidden>
      <span class="lbl">Your personal URL</span>
      <pre class="secret" id="mcpUrl"></pre>
      <div class="code-row"><span class="warn">Treat it like a password. It is shown once.</span><button class="btn primary" type="button" id="copyUrl">Copy URL</button></div>
    </div>
  </div>
</section>

<section class="notes" aria-labelledby="notesTitle">
  <h2 id="notesTitle">Good to know</h2>
  <dl class="panel">
    <div class="cell row"><dt>Accounts</dt><dd>Personal Microsoft accounts (teams.live.com) only, not work or school Teams.</dd></div>
    ${restricted ? '<div class="cell row"><dt>Who can join</dt><dd>Invited people only: members of the team’s Teams groups, or anyone with an invite link. Others wait for approval.</dd></div>' : ''}
    <div class="cell row"><dt>Your password</dt><dd>Stays with Microsoft. The server keeps only an encrypted sign-in, and only your app’s key can open it.</dd></div>
    <div class="cell row"><dt>Files</dt><dd>Claude can read Word, Excel, PowerPoint, text and pictures shared in your chats. Nothing is copied or stored.</dd></div>
    <div class="cell row"><dt>What is counted</dt><dd>Which tools you use and how often. Never your messages, chats or contacts.</dd></div>
    <div class="cell row"><dt>Disconnect</dt><dd>Ask your assistant to run <code>teams_logout</code>, or remove the connector.</dd></div>
  </dl>
</section>
</main>

<footer class="container foot">
  <span>Teams Personal MCP${version ? ` <span class="m">${escapeAttr(version)}</span>` : ''}. Open source, not affiliated with Microsoft.</span>
  <nav aria-label="Footer"><a href="/changelog">Changelog</a><a href="${repo}">Source on GitHub</a><span>Runs on Cloudflare Workers</span></nav>
</footer>

<noscript><p class="container status">This page needs JavaScript for copying and the personal URL. Connectors work without it: add <b>/mcp</b> on this server to your app.</p></noscript>

<script>${FX_SCRIPT}</script>
<script>
(function () {
  var APPS = ${JSON.stringify(APPS)};
  var $ = function (id) { return document.getElementById(id); };
  var mcp = location.origin + '/mcp', cmd = 'claude mcp add --transport http teams-personal ' + mcp;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function copy(text, btn) {
    var label = btn.textContent;
    navigator.clipboard.writeText(text).then(function () {
      btn.textContent = 'Copied'; btn.classList.add('done');
      setTimeout(function () { btn.textContent = label; btn.classList.remove('done'); }, 1500);
    }, function () { status('Copy was blocked. Select the text and copy it by hand.', true); });
  }

  /* app picker: what to paste and the three steps follow the app you use (remembered on this device) */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab')), app = 'claude';
  function slide() {
    var t = document.querySelector('.tab[aria-selected="true"]'), ind = $('ind');
    if (!t || !t.offsetWidth) return;
    ind.style.width = t.offsetWidth + 'px';
    ind.style.setProperty('--tx', t.offsetLeft + 'px'); ind.style.setProperty('--ty', t.offsetTop + 'px');
    $('tabs').classList.add('ready');
  }
  function pick(id, focus) {
    if (!APPS[id]) return;
    app = id;
    tabs.forEach(function (t) { var on = t.dataset.app === id; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
    slide();
    $('how').setAttribute('aria-labelledby', 'tab-' + id);
    var a = APPS[id], isCmd = a.paste === 'cmd';
    $('pasteLbl').textContent = isCmd ? 'Command' : 'Address';
    $('paste').textContent = isCmd ? cmd : mcp;
    $('copy').textContent = isCmd ? 'Copy command' : 'Copy address';
    var ol = $('steps'); ol.innerHTML = '';
    a.steps.forEach(function (s, k) { var li = document.createElement('li'); li.textContent = s; li.className = 'rise'; li.style.setProperty('--i', k); ol.appendChild(li); });
    try { localStorage.setItem('app', id); } catch (e) {}
  }
  tabs.forEach(function (t, k) {
    t.addEventListener('click', function () { $('tabs').classList.add('moved'); pick(t.dataset.app); });
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (e.key === 'Home') d = -k; else if (e.key === 'End') d = tabs.length - 1 - k;
      if (!d) return;
      e.preventDefault(); $('tabs').classList.add('moved'); pick(tabs[(k + d + tabs.length) % tabs.length].dataset.app, true);
    });
  });
  var saved = null; try { saved = localStorage.getItem('app'); } catch (e) {}
  pick(saved && APPS[saved] ? saved : 'claude');
  /* the marker follows each tab's size (the web font swapping in, a resize) without sliding; it slides only when you switch */
  if ('ResizeObserver' in window) { var ro = new ResizeObserver(slide); ro.observe($('tabs')); tabs.forEach(function (t) { ro.observe(t); }); } else addEventListener('resize', slide);
  $('copy').addEventListener('click', function () { copy($('paste').textContent, $('copy')); });
  $('copyUrl').addEventListener('click', function () { copy($('mcpUrl').textContent, $('copyUrl')); });

  /* personal URL and invites: the panel turns into the sign-in code, then the result */
  var loginId = null, timer = null, btn = null, code = '';
  function status(msg, err, wait) { var s = $('status'); s.textContent = msg; s.className = 'status' + (err ? ' err' : '') + (wait ? ' wait' : ''); }
  function show(view) {
    $('tabs').hidden = view !== 'how'; $('how').hidden = view !== 'how';
    $('flow').hidden = view === 'how'; $('yours').hidden = view !== 'yours';
    if (view === 'how') slide();
  }
  $('copyCode').addEventListener('click', function () { copy(code, $('copyCode')); });

  /* invite link (?invite=…): one sign-in grants access; the code is dropped from the address bar */
  var invite = new URLSearchParams(location.search).get('invite');
  if (invite) {
    history.replaceState(null, '', location.pathname);
    $('invite').hidden = false; if ($('start')) $('start').hidden = true;
    status('You are invited. Sign in once with your personal Microsoft account to get access.');
  } else if (!$('start') && !$('accessCode')) $('alt').hidden = true;
  if ($('start')) $('start').addEventListener('click', function () { begin($('start'), null); });
  $('invite').addEventListener('click', function () { begin($('invite'), invite); });

  async function begin(b, inv) {
    btn = b; btn.disabled = true; status('Asking Microsoft for a code', false, true);
    try {
      var access = $('accessCode') ? $('accessCode').value : '';
      var r = await fetch('/api/login/start', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ accessCode: access, invite: inv }) });
      var j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Could not start sign-in.');
      loginId = j.loginId; code = String(j.userCode);
      $('code').className = 'reading'; window.dotCode($('code'), code); $('copyCode').hidden = false;
      $('flowLbl').textContent = 'Your sign-in code';
      var a = document.createElement('a'); a.href = j.verificationUrl; a.target = '_blank'; a.rel = 'noopener';
      a.textContent = j.verificationUrl.replace(/^https?:\\/\\//, '');
      $('flowHint').textContent = 'Enter it at '; $('flowHint').appendChild(a);
      show('flow');
      $('panel').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
      status('Waiting for you to approve at Microsoft. This page updates by itself', false, true);
      schedule(j.interval);
    } catch (e) { status(e.message, true); btn.disabled = false; }
  }
  function schedule(sec) { clearTimeout(timer); timer = setTimeout(poll, Math.max(3, sec) * 1000); }
  async function poll() {
    try {
      var r = await fetch('/api/login/poll', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ loginId: loginId }) });
      var j = await r.json();
      if (j.status === 'approved') return done(j);
      if (j.status === 'pending') return schedule(j.interval || 5);
      throw new Error(j.error || 'Sign-in failed.');
    } catch (e) { status(e.message, true); btn.disabled = false; }
  }
  function done(j) {
    if (j.accessGranted) {
      show('how'); $('invite').hidden = true;
      status('Done. You have access: pick your app on the right and follow the three steps.');
      return;
    }
    $('code').removeAttribute('aria-label'); $('code').textContent = 'Connected'; $('code').className = 'reading done'; $('copyCode').hidden = true;
    $('flowLbl').textContent = 'Signed in'; $('flowHint').textContent = 'Your personal URL is below.';
    $('mcpUrl').textContent = j.mcpUrl;
    show('yours');
    status('Signed in. Copy your personal URL into your app.');
  }
})();
</script>
</body>
</html>`;
}
