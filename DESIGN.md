# Design: Teams Personal MCP

The chosen look for every page this server renders: light and futuristic, built on the Soft Suave logo's
orange-to-pink gradient and dotted (dot-matrix) type. Chosen by the owner on 2026-12-03 over a quieter
brand-only version. Change it on purpose; this file is the rule.
Source of truth: `src/remote/theme.js` (public pages) and the token block in `src/remote/admin-page.js` (admin).

## System
- Genre: modern-minimal · posture: expressive
- Shape: Workbench (home, sign-in) · Long Document (changelog) · app screen (admin)
- Signature: a dot-matrix headline that decodes over a dot grid lit by the pointer, beside the setup panel that turns into your sign-in code

## Tokens
```css
:root {
  --color-paper: oklch(98.4% 0.005 60);  --color-paper-2: oklch(99.7% 0.002 60);  --color-paper-3: oklch(96% 0.008 60);
  --color-ink: oklch(26% 0.03 268);  /* the logo's navy */  --color-ink-2: oklch(40% 0.025 268);  --color-muted: oklch(50% 0.02 268);
  --color-orange: oklch(72% 0.18 50);  --color-pink: oklch(64% 0.23 14);   /* the logo gradient: light, dots, display text */
  --color-accent: oklch(57% 0.19 40);  --color-accent-2: oklch(53% 0.22 14); /* the deeper pair under white button text (4.85 and 5.80:1) */
  --font-dot: "Doto";  --font-body: "Host Grotesk";  --font-mono: "Martian Mono";
  --radius-card: 16px;  --radius-pill: 999px;
}
```

## Rules
- The gradient (orange to pink, 36 degrees of hue) is for dot-matrix display text, the sign-in code and the primary button. Body text stays solid ink.
- Doto for headlines, step numbers, versions and the sign-in code; Host Grotesk for reading; Martian Mono for commands and addresses. Admin loads no web fonts (its CSP), so it uses system faces and a CSS dot screen for its dotted headings.
- Admin: navy rail, gradient on the current item, light content, dotted orbits around a cube behind the content.

## Motion
- Headline decode on load, a dot grid that lights around the pointer, a light beam circling the main panel, sign-in code digits that flip in, a sliding tab marker (only when you switch), a dotted cursor with a trail and a click ring. Admin: stats rise and count up, bars grow, panels draw a top line, orbits turn slowly.
- Under reduced motion all of it stops; on touch screens the trail and spotlight are off.
