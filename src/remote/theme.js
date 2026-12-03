// Shared look for the public pages (home, sign-in, changelog): light paper, the Soft Suave orange-to-pink
// gradient, dot-matrix display type (Doto), Host Grotesk for reading and Martian Mono for what the server wrote.
// Motion: a dot grid that lights up around the pointer, headlines that decode into place, a light beam
// around the main panel, and sign-in codes whose digits flip in. All of it stops under reduced motion,
// and every page reads fine with scripting off. The worker's CSP allows the two Google Fonts hosts.

export const FONT_LINKS = `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Doto:wght@700;900&family=Host+Grotesk:wght@400;500;600&family=Martian+Mono:wght@400;500&display=swap" rel="stylesheet">`;

// The dotted cursor: a gradient core inside a ring of dots (the pointer version is bigger and solid).
// Plain CSS, so it also works on pages without scripts; colours are the logo's orange and pink.
const ring = (r, n, dot) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * 2 * Math.PI;
  return `<circle cx="${(16 + r * Math.cos(a)).toFixed(2)}" cy="${(16 + r * Math.sin(a)).toFixed(2)}" r="${dot}"/>`;
}).join('');
const cursorUrl = (core, r, dot, op) => 'url("data:image/svg+xml,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F47B3B"/><stop offset="1" stop-color="#E8355E"/></linearGradient></defs>` +
  `<g fill="url(#g)"><circle cx="16" cy="16" r="${core}" stroke="#FFFAF6" stroke-width="1.2"/><g opacity="${op}">${ring(r, 10, dot)}</g></g></svg>`) + '")';

// Self-contained (own tokens), so the admin page can use it with its own palette.
export const CURSOR_CSS = `
:root {
  --cursor: ${cursorUrl(3.4, 10, 1.25, 0.6)} 16 16, auto;
  --cursor-pointer: ${cursorUrl(4.6, 12.5, 1.7, 1)} 16 16, pointer;
  --cur-orange: oklch(72% 0.18 50); --cur-pink: oklch(64% 0.23 14);
}
html { cursor: var(--cursor); }
a[href], button:not([disabled]), [role="tab"], summary, select, label:has(input[type="checkbox"]) { cursor: var(--cursor-pointer); }
input:not([type="checkbox"]):not([type="radio"]), textarea { cursor: text; }
/* cursor trail (a unique class: pages use .trail for their own lists): a slide of dots from orange to pink that follows the pointer, and a dotted ring on click */
.cursor-trail { position: fixed; inset: 0; pointer-events: none; z-index: 2147483000; }
.cursor-trail i { position: absolute; left: -3px; top: -3px; width: 6px; height: 6px; border-radius: 50%; will-change: transform;
  background: color-mix(in oklab, var(--cur-orange) calc(100% - var(--k) * 15%), var(--cur-pink)); opacity: calc(0.75 - var(--k) * 0.1); }
.cursor-trail b { position: absolute; width: 44px; height: 44px; translate: -50% -50%; border-radius: 50%; border: 2px dotted var(--cur-orange); animation: burst 520ms cubic-bezier(0.16, 1, 0.3, 1) forwards; }
@keyframes burst { from { transform: scale(.3); opacity: 1; } to { transform: scale(1.4); opacity: 0; } }
`;

// Mouse only (never touch), and never under reduced motion. Also tells pages where the pointer is (--cx, --cy).
export const CURSOR_SCRIPT = `
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.matchMedia('(pointer: fine)').matches) return;
  var N = 6, dots = [], x = -50, y = -50, running = false, root = document.documentElement;
  var layer = document.createElement('div'); layer.className = 'cursor-trail'; layer.setAttribute('aria-hidden', 'true');
  for (var i = 0; i < N; i++) { var d = document.createElement('i'); d.style.setProperty('--k', i); layer.appendChild(d); dots.push({ el: d, x: -50, y: -50 }); }
  document.body.appendChild(layer);
  function tick() {
    var px = x, py = y, moving = false;
    dots.forEach(function (d) {
      d.x += (px - d.x) * 0.38; d.y += (py - d.y) * 0.38;
      if (Math.abs(px - d.x) + Math.abs(py - d.y) > 0.4) moving = true;
      d.el.style.transform = 'translate(' + d.x.toFixed(1) + 'px,' + d.y.toFixed(1) + 'px)';
      px = d.x; py = d.y;
    });
    root.style.setProperty('--cx', x + 'px'); root.style.setProperty('--cy', y + 'px');
    if (moving) requestAnimationFrame(tick); else running = false;
  }
  addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    x = e.clientX; y = e.clientY; layer.hidden = false;
    if (!running) { running = true; requestAnimationFrame(tick); }
  }, { passive: true });
  document.addEventListener('mouseleave', function () { layer.hidden = true; });
  addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse') return;
    var b = document.createElement('b'); b.style.left = e.clientX + 'px'; b.style.top = e.clientY + 'px';
    b.addEventListener('animationend', function () { b.remove(); }); layer.appendChild(b);
  }, { passive: true });
})();`;

export const BASE_CSS = `
@property --beam { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
:root {
  color-scheme: light;
  --space-3xs: 2px; --space-2xs: 4px; --space-xs: 8px; --space-sm: 12px; --space-md: 16px; --space-lg: 24px; --space-xl: 40px; --space-2xl: 64px; --space-3xl: 96px; --space-4xl: 144px;
  --text-xs: 0.8125rem; --text-sm: 0.875rem; --text-md: 1rem; --text-lg: 1.25rem; --text-xl: 1.5625rem;
  --text-display: clamp(2.75rem, 5.2vw + 0.75rem, 5.5rem); --text-section: clamp(2rem, 2.5vw + 1rem, 3.25rem);
  --text-lead: clamp(1.125rem, 0.35vw + 1rem, 1.3125rem);
  --ease-out: cubic-bezier(0.16, 1, 0.3, 1); --dur-micro: 120ms; --dur-short: 220ms; --dur-long: 520ms;
  --container: 1360px; --gutter: 64px; --gap-columns: 32px;
  /* paper and ink: warm white, the logo's navy */
  --color-paper: oklch(98.4% 0.005 60); --color-paper-2: oklch(99.7% 0.002 60); --color-paper-3: oklch(96% 0.008 60);
  --color-ink: oklch(26% 0.03 268); --color-ink-2: oklch(40% 0.025 268); --color-muted: oklch(50% 0.02 268);
  --color-rule: oklch(90.5% 0.01 60); --color-rule-2: oklch(82% 0.014 60); --color-dot: oklch(84% 0.012 60);
  /* the logo's gradient: a bright pair for light and dots, a deeper pair that white text can sit on */
  --color-orange: oklch(72% 0.18 50); --color-pink: oklch(64% 0.23 14);
  --color-accent: oklch(57% 0.19 40); --color-accent-2: oklch(53% 0.22 14); --color-accent-ink: oklch(99.5% 0.003 60);
  --color-accent-soft: oklch(95.5% 0.035 50); --color-focus: oklch(57% 0.19 40);
  --color-ok: oklch(50% 0.13 150); --color-ok-soft: oklch(95.5% 0.04 150); --color-bad: oklch(52% 0.19 25); --color-bad-soft: oklch(95.5% 0.03 25);
  --grad: linear-gradient(120deg, var(--color-orange), var(--color-pink));
  --grad-deep: linear-gradient(120deg, var(--color-accent), var(--color-accent-2));
  --shadow-chip: 0 0 0 1px var(--color-rule-2), 0 4px 12px -6px oklch(45% 0.12 30 / .35);
  --shadow-panel: 0 1px 2px oklch(26% 0.03 268 / .05), 0 24px 48px -28px oklch(45% 0.12 30 / .35);
  --font-dot: "Doto", "Martian Mono", ui-monospace, monospace;
  --font-body: "Host Grotesk", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "Martian Mono", ui-monospace, monospace;
  --radius-card: 16px; --radius-pill: 999px; --rule-hair: 1px;
}
*, *::before, *::after { box-sizing: border-box; }
html, body { overflow-x: clip; }
html { scrollbar-color: var(--color-rule-2) var(--color-paper); }
body { margin: 0; background: var(--color-paper); color: var(--color-ink); font-family: var(--font-body); font-size: var(--text-md); line-height: 1.55; -webkit-font-smoothing: antialiased; caret-color: var(--color-accent); }
::selection { background: var(--color-accent-soft); color: var(--color-ink); }
:focus-visible { outline: 2px solid var(--color-focus); outline-offset: 3px; }
a { color: inherit; text-decoration-color: var(--color-rule-2); text-decoration-thickness: 1px; text-underline-offset: 0.18em; transition: color var(--dur-micro) var(--ease-out), text-decoration-color var(--dur-micro) var(--ease-out); }
a:hover { color: var(--color-accent); text-decoration-color: currentColor; }
h1, h2, h3 { margin: 0; font-weight: 600; letter-spacing: -0.025em; line-height: 1.05; overflow-wrap: break-word; min-width: 0; text-wrap: balance; }
p { margin: 0; text-wrap: pretty; }
code, .m { font-family: var(--font-mono); font-size: 0.84em; font-variant-numeric: tabular-nums slashed-zero; }
[hidden] { display: none !important; }
button, input { font: inherit; }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.container { width: 100%; max-width: var(--container); margin-inline: auto; padding-inline: var(--gutter); }

/* dot-matrix display: the logo gradient poured into Doto */
.dot { font-family: var(--font-dot); font-weight: 900; letter-spacing: -0.01em; line-height: 1; background: linear-gradient(120deg, var(--color-orange), var(--color-pink)); -webkit-background-clip: text; background-clip: text; color: transparent; }
/* Doto is monospaced: 11ch holds "Your Teams," on one line, and the size keeps two lines inside a 5/12 column */
h1.dot { font-size: clamp(2.5rem, 3.6vw + 1rem, 4.75rem); line-height: 1.05; }

/* the dot field: a quiet grid, with an orange copy shown only around the pointer */
.field { position: absolute; inset: 0; z-index: -1; pointer-events: none; overflow: hidden; }
.field::before, .field::after { content: ""; position: absolute; inset: 0; background-size: 22px 22px; }
.field::before { background-image: radial-gradient(circle, var(--color-dot) 1.1px, transparent 1.6px); -webkit-mask-image: radial-gradient(ellipse 75% 70% at 70% 45%, black 30%, transparent 75%); mask-image: radial-gradient(ellipse 75% 70% at 70% 45%, black 30%, transparent 75%); }
.field::after { background-image: radial-gradient(circle, var(--color-orange) 1.4px, transparent 2px); opacity: var(--spot-on, 0); transition: opacity var(--dur-long) var(--ease-out);
  -webkit-mask-image: radial-gradient(180px circle at var(--mx, 50%) var(--my, 50%), black, transparent 70%); mask-image: radial-gradient(180px circle at var(--mx, 50%) var(--my, 50%), black, transparent 70%); }

/* chrome */
.nav { display: flex; align-items: center; justify-content: space-between; gap: var(--space-md); padding-block: var(--space-md); }
.nav .word { font-weight: 600; letter-spacing: -0.02em; text-decoration: none; }
.nav .links { display: flex; gap: var(--space-lg); font-size: var(--text-sm); color: var(--color-muted); }
.nav .links a { text-decoration: none; }
.nav .note { font-size: var(--text-sm); color: var(--color-muted); text-align: right; }
.foot { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-sm) var(--space-lg); padding-block: var(--space-lg) var(--space-xl); border-top: var(--rule-hair) solid var(--color-rule); font-size: var(--text-sm); color: var(--color-muted); }
.foot nav { display: flex; flex-wrap: wrap; gap: var(--space-lg); }

/* controls: the gradient for your one action, a hairline outline for everything else */
.btn { position: relative; display: inline-flex; align-items: center; justify-content: center; gap: var(--space-xs); min-height: 44px; padding: 0 var(--space-lg); border-radius: var(--radius-pill);
  border: var(--rule-hair) solid var(--color-rule-2); background: var(--color-paper-2); color: var(--color-ink); font-weight: 500; font-size: var(--text-sm); line-height: 1; cursor: var(--cursor-pointer); text-decoration: none; white-space: nowrap;
  transition: background-color var(--dur-short) var(--ease-out), border-color var(--dur-short) var(--ease-out), transform var(--dur-micro) var(--ease-out), box-shadow var(--dur-short) var(--ease-out); }
.btn:hover { border-color: var(--color-ink-2); color: var(--color-ink); }
.btn:active { transform: scale(.97); }
.btn.primary { border-color: transparent; background: var(--grad-deep); color: var(--color-accent-ink); font-weight: 600; box-shadow: 0 8px 20px -10px var(--color-accent-2); }
.btn.primary:hover { box-shadow: 0 12px 26px -10px var(--color-accent-2); transform: translateY(-1px); }
.btn.primary:active { transform: scale(.97); }
.btn[disabled], .btn.primary[disabled] { background: var(--color-paper-3); border-color: var(--color-rule); color: var(--color-muted); box-shadow: none; cursor: progress; transform: none; }
.btn.done { background: var(--color-ok-soft); border-color: var(--color-ok); color: var(--color-ok); box-shadow: none; }
.textbtn { background: none; border: 0; padding: var(--space-2xs) 0; min-height: 32px; color: var(--color-muted); cursor: var(--cursor-pointer); text-decoration: underline; text-decoration-color: var(--color-rule-2); text-underline-offset: .18em; font-size: var(--text-sm); transition: color var(--dur-micro) var(--ease-out); }
.textbtn:hover { color: var(--color-accent); }
.field-in { display: grid; gap: var(--space-2xs); font-size: var(--text-sm); color: var(--color-muted); }
.field-in input { min-height: 44px; padding: 0 var(--space-md); border: var(--rule-hair) solid var(--color-rule-2); border-radius: var(--radius-pill); background: var(--color-paper-2); color: var(--color-ink); width: min(280px, 100%); }
.field-in input:hover { border-color: var(--color-ink-2); }
.field-in input:focus-visible { outline-offset: 0; border-color: var(--color-accent); }
.status { font-size: var(--text-sm); color: var(--color-muted); min-height: 1.55em; max-width: 46ch; }
.status.err { color: var(--color-bad); }
.status.wait::after { content: ""; display: inline-block; width: 22px; height: 6px; margin-left: var(--space-xs); vertical-align: 1px;
  background: radial-gradient(circle, var(--color-accent) 2px, transparent 2.5px) 0 50% / 8px 6px repeat-x; animation: scan 1.2s steps(3) infinite; }
@keyframes scan { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }

/* panels: white sheets with a hairline, a soft orange-tinted shadow, and a light beam that circles the edge */
.panel { position: relative; border: var(--rule-hair) solid var(--color-rule); border-radius: var(--radius-card); background: var(--color-paper-2); color: var(--color-ink); box-shadow: var(--shadow-panel); min-width: 0; isolation: isolate; }
.panel.beam::before { content: ""; position: absolute; inset: -1px; border-radius: inherit; padding: 1px; pointer-events: none;
  background: conic-gradient(from var(--beam), transparent 0deg, var(--color-orange) 40deg, var(--color-pink) 70deg, transparent 110deg, transparent 360deg);
  -webkit-mask: linear-gradient(var(--color-ink) 0 0) content-box, linear-gradient(var(--color-ink) 0 0); -webkit-mask-composite: xor; mask: linear-gradient(var(--color-ink) 0 0) content-box exclude, linear-gradient(var(--color-ink) 0 0);
  animation: beam 6s linear infinite; }
@keyframes beam { to { --beam: 360deg; } }
/* a hairline above every part that follows a shown part (hidden parts take no rule) */
.panel > :not([hidden]) ~ *, .panel-body > * + * { border-top: var(--rule-hair) solid var(--color-rule); }
.panel > :first-child { border-top-left-radius: inherit; border-top-right-radius: inherit; }
.panel > :last-child { border-bottom-left-radius: inherit; border-bottom-right-radius: inherit; }
.cell { padding: var(--space-md) var(--space-lg); min-width: 0; }
.lbl { font-size: var(--text-sm); color: var(--color-muted); }
.addr { font-family: var(--font-mono); color: var(--color-ink); font-size: clamp(0.85rem, 0.4vw + 0.75rem, 0.975rem); overflow-wrap: anywhere; }

/* the sign-in code as a dot-matrix readout; digits flip in one after another */
.reading { font-family: var(--font-dot); font-weight: 900; font-size: clamp(2.75rem, 4.5vw + 1rem, 4.5rem); line-height: 1; letter-spacing: 0.04em; white-space: nowrap; user-select: all; display: inline-flex; }
.reading > span { display: inline-block; background: linear-gradient(120deg, var(--color-orange), var(--color-pink)); -webkit-background-clip: text; background-clip: text; color: transparent; animation: flip var(--dur-long) var(--ease-out) both; animation-delay: calc(var(--i) * 70ms); }
@keyframes flip { from { opacity: 0; transform: translateY(-0.35em) rotateX(70deg); } }
.reading.idle { color: var(--color-rule-2); font-weight: 700; }
.reading.done { font-family: var(--font-body); font-weight: 600; letter-spacing: -0.03em; color: var(--color-ok); }

/* parts that enter in turn */
.rise { animation: rise var(--dur-long) var(--ease-out) both; animation-delay: calc(var(--i, 0) * 80ms); }
@keyframes rise { from { opacity: 0; transform: translateY(10px); } }

@media (max-width: 60rem) { :root { --gutter: 24px; } }
@media (max-width: 40rem) { :root { --gutter: 16px; } .cell { padding: var(--space-md); } .nav .links { gap: var(--space-md); } }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; }
  .panel.beam::before { display: none; }
}
${CURSOR_CSS}`;

// Runs before each page's own script. Decodes [data-decode] headlines, lights the dot field around the
// pointer, and gives pages dotCode(el, text) to show a code digit by digit. Text is in the HTML already,
// so with scripting off or reduced motion nothing is lost.
export const FX_SCRIPT = CURSOR_SCRIPT + `
(function () {
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.dotCode = function (el, text) {
    el.textContent = ''; el.setAttribute('aria-label', text);
    String(text).split('').forEach(function (ch, i) { var s = document.createElement('span'); s.textContent = ch; s.style.setProperty('--i', i); s.setAttribute('aria-hidden', 'true'); el.appendChild(s); });
  };
  if (still) return;
  /* headline decode: each letter runs through dot glyphs, then settles, left to right */
  var GLYPHS = '01#%*+:<>=?/';
  Array.prototype.forEach.call(document.querySelectorAll('[data-decode]'), function (el) {
    var finalText = el.textContent, start = null;
    el.setAttribute('aria-label', finalText);
    function frame(t) {
      if (start === null) start = t;
      var settled = Math.floor((t - start) / 38), out = '';
      for (var i = 0; i < finalText.length; i++) {
        var c = finalText[i];
        out += (i < settled || c === ' ' || c === '\\n') ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      el.textContent = out;
      if (settled < finalText.length) requestAnimationFrame(frame); else el.textContent = finalText;
    }
    requestAnimationFrame(frame);
  });
  /* the dot field brightens around a mouse pointer (not on touch) */
  if (!window.matchMedia('(pointer: fine)').matches) return;
  Array.prototype.forEach.call(document.querySelectorAll('.field'), function (f) {
    var host = f.parentNode, raf = 0, x = 0, y = 0;
    host.addEventListener('pointermove', function (e) {
      var r = host.getBoundingClientRect(); x = e.clientX - r.left; y = e.clientY - r.top;
      if (!raf) raf = requestAnimationFrame(function () { raf = 0; f.style.setProperty('--mx', x + 'px'); f.style.setProperty('--my', y + 'px'); f.style.setProperty('--spot-on', 1); });
    });
    host.addEventListener('pointerleave', function () { f.style.setProperty('--spot-on', 0); });
  });
})();`;
