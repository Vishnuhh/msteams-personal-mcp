// The page an MCP app (Claude, Cursor, VS Code, ...) opens when you click "Connect".
// Same look and motion as the home page (theme.js). The panel is the request itself: which app, where
// you return, what it can do. The sign-in code (a dot-matrix readout) and its button sit in that panel.
import { FONT_LINKS, BASE_CSS, FX_SCRIPT } from './theme.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const CSS = `/* Hallmark · shape: Workbench · genre: modern-minimal · theme: custom (Soft Suave light, shared with the home page) · job: sign up · draw: custom
 * hero: Stage · nav: edge-aligned, wordmark and the request's origin · footer: none · imagery: the product, built live · signature: the request record whose code flips in as a dot-matrix readout
 * axes: light/dot-matrix/chromatic-orange · posture: expressive · contrast: pass · fold: pass · v2.0.0 */
/* Hallmark · pre-emit critique: P4 H5 E4 S5 R4 V3 · weakest: V, shares the home page's shape on purpose so the sign-in feels like the same place */
/* Hallmark · waive 2b · the logo's own orange-to-pink ramp, 36 degrees of hue, on the headline and the code only · the brand gradient is the Soft Suave mark itself */
${BASE_CSS}
body { min-height: 100svh; display: flex; flex-direction: column; }
main { position: relative; isolation: isolate; flex: 1; display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); align-items: center; gap: var(--space-2xl) var(--gap-columns); padding-block: var(--space-2xl); }
.pitch { display: grid; gap: var(--space-lg); }
.pitch h1 { max-width: 11ch; }
.pitch .lead { font-size: var(--text-lead); line-height: 1.45; color: var(--color-ink-2); max-width: 32ch; }
.pitch .small { font-size: var(--text-sm); color: var(--color-muted); max-width: 40ch; }
.row { display: grid; grid-template-columns: minmax(0, 3fr) minmax(0, 9fr); gap: var(--space-2xs) var(--space-lg); }
.row dt { color: var(--color-muted); font-size: var(--text-sm); padding-top: var(--space-3xs); }
.row dd { margin: 0; color: var(--color-ink-2); }
dl { margin: 0; }
.codecell { display: grid; gap: var(--space-sm); background: var(--color-paper-3); }
.hintrow { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-sm) var(--space-md); }
.act { display: grid; gap: var(--space-sm); }
.act .buttons { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--space-sm); }
@media (max-width: 60rem) { main { grid-template-columns: minmax(0, 1fr); gap: var(--space-xl); padding-block: var(--space-xl); } .pitch h1 { max-width: 12ch; } }
@media (max-width: 40rem) { .row { grid-template-columns: minmax(0, 1fr); } .act .buttons { flex-direction: column-reverse; } .act .btn { width: 100%; } .nav .note { display: none; } }`;

function shell(title, body) {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="Approve an app's access to your personal Microsoft Teams."><meta name="robots" content="noindex"><meta name="theme-color" content="#fbf8f5">
${FONT_LINKS}
<style>${CSS}</style></head><body>${body}<script>${FX_SCRIPT}</script></body></html>`;
}

const SCRIPT = `
(function () {
  var req = document.body.getAttribute('data-req');
  var $ = function (id) { return document.getElementById(id); };
  var loginId = null, timer = null, code = '';
  function status(m, err, wait) { var s = $('status'); s.textContent = m; s.className = 'status' + (err ? ' err' : '') + (wait ? ' wait' : ''); }
  $('copyCode').addEventListener('click', function () {
    navigator.clipboard.writeText(code).then(function () {
      $('copyCode').textContent = 'Copied'; $('copyCode').classList.add('done');
      setTimeout(function () { $('copyCode').textContent = 'Copy code'; $('copyCode').classList.remove('done'); }, 1500);
    });
  });
  $('start').addEventListener('click', async function () {
    $('start').disabled = true; status('Asking Microsoft for a code', false, true);
    try {
      var access = $('accessCode') ? $('accessCode').value : '';
      var r = await fetch('/api/login/start', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ accessCode: access }) });
      var j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Could not start sign-in.');
      loginId = j.loginId; code = String(j.userCode);
      $('code').className = 'reading'; window.dotCode($('code'), code);
      $('copyCode').hidden = false;
      $('codeLbl').textContent = 'Your sign-in code';
      var a = document.createElement('a');
      a.href = j.verificationUrl; a.target = '_blank'; a.rel = 'noopener';
      a.textContent = j.verificationUrl.replace(/^https?:\\/\\//, '');
      $('codeHint').textContent = 'Enter it at '; $('codeHint').appendChild(a);
      $('start').hidden = true;
      status('Waiting for you to approve at Microsoft. This page updates by itself', false, true);
      schedule(j.interval);
    } catch (e) { status(e.message + ' Try again.', true); $('start').disabled = false; }
  });
  function schedule(s) { clearTimeout(timer); timer = setTimeout(poll, Math.max(3, s) * 1000); }
  async function poll() {
    try {
      var r = await fetch('/api/login/poll', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ loginId: loginId, req: req }) });
      var j = await r.json();
      if (j.status === 'approved' && j.redirect) {
        $('code').removeAttribute('aria-label'); $('code').textContent = 'Connected'; $('code').className = 'reading done'; $('copyCode').hidden = true;
        $('codeLbl').textContent = 'Signed in'; $('codeHint').textContent = 'Returning you to the app…';
        status('Signed in. Returning you to the app…');
        location.assign(j.redirect);
        return;
      }
      if (j.status === 'pending') return schedule(j.interval || 5);
      throw new Error(j.error || 'Sign-in failed.');
    } catch (e) { status(e.message, true); $('start').hidden = false; $('start').disabled = false; }
  }
  $('cancel').addEventListener('click', async function () {
    clearTimeout(timer);
    var r = await fetch('/oauth/deny', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ req: req }) });
    var j = await r.json().catch(function () { return {}; });
    if (j.redirect) location.assign(j.redirect); else status('This request has already ended. You can close this tab.', true);
  });
})();`;

export function renderAuthorizePage({ reqId, clientName, redirectHost, accessCodeRequired = false }) {
  const short = clientName.length > 22 ? clientName.slice(0, 21) + '…' : clientName;
  return shell(`Connect ${clientName} to Teams`, `
<header class="container nav"><a class="word" href="/">Teams Personal MCP</a><span class="note">Sign-in request from <span class="m">${esc(redirectHost)}</span></span></header>
<main class="container">
  <div class="field" aria-hidden="true"></div>
  <div class="pitch">
    <h1 class="dot" data-decode>Your Teams, in ${esc(short)}.</h1>
    <p class="lead rise" style="--i:2"><b>${esc(clientName)}</b> asks to use your personal Microsoft Teams.</p>
    <p class="small rise" style="--i:3">Personal Microsoft accounts only. Revoke any time with <code>teams_logout</code>.</p>
  </div>
  <div class="panel beam rise" style="--i:1">
    <dl>
      <div class="cell row"><dt>App</dt><dd>${esc(clientName)}</dd></div>
      <div class="cell row"><dt>It can</dt><dd>Read and send messages, and read files and pictures shared in your chats.</dd></div>
      <div class="cell row"><dt>You approve</dt><dd>With a code on Microsoft’s own page. Your password never reaches this server.</dd></div>
      <div class="cell row"><dt>Then you return to</dt><dd class="addr">${esc(redirectHost)}</dd></div>
    </dl>
    <div class="cell codecell" aria-live="polite">
      <span class="lbl" id="codeLbl">Your sign-in code appears here</span>
      <span class="reading idle" id="code">Not started</span>
      <div class="hintrow"><span class="lbl" id="codeHint">Press Get sign-in code to start.</span><button class="btn" type="button" id="copyCode" hidden>Copy code</button></div>
    </div>
    <div class="cell act">
      ${accessCodeRequired ? '<label class="field-in">Team access code<input id="accessCode" autocomplete="off" spellcheck="false"></label>' : ''}
      <div class="buttons"><button class="btn" type="button" id="cancel">Cancel</button><button class="btn primary" type="button" id="start">Get sign-in code</button></div>
      <p class="status" id="status" role="status"></p>
    </div>
  </div>
</main>
<script>${SCRIPT}</script>`).replace('<body>', `<body data-req="${esc(reqId)}">`);
}

/** Shown when /authorize can't safely send the user back to the app. */
export function renderAuthorizeError(message) {
  return shell('Sign-in problem', `
<header class="container nav"><a class="word" href="/">Teams Personal MCP</a></header>
<main class="container">
  <div class="field" aria-hidden="true"></div>
  <div class="pitch">
    <h1 class="dot" data-decode>This sign-in link isn’t valid.</h1>
    <p class="lead">${esc(message)} Nothing was shared. Close this tab and start again from your app.</p>
  </div>
</main>`);
}
