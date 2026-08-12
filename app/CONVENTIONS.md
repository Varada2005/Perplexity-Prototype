# Build conventions — Perplexity redesign prototype

Figma fileKey: `80PGKZhnZP6gbs0iINMwNg`. Always call the `figma-design-to-code` skill before `get_design_context`.

## Stack
Vite + React + TypeScript + Tailwind v4 (via `@tailwindcss/vite`, no `tailwind.config.js` — theme lives in `src/index.css` `@theme` block) + `lucide-react`. Already installed.

## Design tokens (already in `src/index.css` as Tailwind theme vars — use the utility classes, don't hardcode hex)
- `bg-canvas` = #171615 (page background)
- `bg-surface` = #1e1d1b (sidebar, composer, elevated panels)
- `text-text-primary` = #f3f1e9
- `text-text-secondary` = #d6d5d4
- `text-text-muted` = white/51% opacity
- `bg-overlay-subtle` = white/3% opacity (hover/subtle pills)
- `text-label-muted` = #9b9a92
- `bg-avatar` = #666666
- `rounded-nav` = 8px, `rounded-composer` = 20px, `rounded-pill` = 9999px
- Font: Raleway (already loaded via Google Fonts import), weights 400/500 only, sizes 24/16/14/12px, no letter-spacing changes
- Borders: `border-white/10` for hairlines. **No drop shadows anywhere.**
- One real accent color surfaced in variable defs on some screens: `PPLX_Accent: #3F7E8B` (muted teal-blue). It was NOT visibly used as a fill/text/border in any class we saw yet — if you find it actually applied on a node you're implementing (e.g. a link, active filter, highlight), use it and flag it in your report. Otherwise don't invent accent color use.

## Shared components (already built — reuse, don't duplicate)
- `src/components/IconBox.tsx` — `<IconBox icon={LucideIconComponent} size={18} className="text-text-primary" />`. **Always use this wrapper for every icon**, never a bare `<Icon />`, so size stays fixed and locked to a square aspect ratio. This is a hard rule from the brief — a prior pass stretched icons by letting them inherit `w-full`/flex-fill sizing.
- `src/components/Logo.tsx` — the Perplexity spike-mark glyph (top-left of sidebar). Not a Lucide icon, don't swap it.
- `src/components/Sidebar.tsx` — full left rail (240px), props `{ active?: 'computer'|'artifacts'|'customize'|null, onNew?, onNav? }`. Use on every screen that shows the sidebar.
- `src/components/TopBar.tsx` — the plain top bar with Free-plan pill + incognito/menu buttons (used on the plain homepage/search screens). Screens with a "Session Name" bar + Share/Download Comet buttons + response tabs (Answer/Images) are a **different, session-style top bar** — build that as its own component (e.g. `SessionTopBar.tsx`) if more than one of your screens needs it, rather than repeating markup.
- `src/components/Composer.tsx` — the "Ask anything…" input box used on the home/idle state. Props `{ value, placeholder, onChange, onVoiceClick }`. For screens where the composer already has content and a highlighted 2px ring border (post-query states), build a small variant rather than editing this shared one — check screenshots for the `border-b-2 border-l-2 border-t-2` treatment.

## Icon → Lucide mapping (confirmed by inspecting the actual exported vectors)
| Figma glyph | Lucide component | Notes |
|---|---|---|
| sidebar toggle (rounded rect + vertical line) | `PanelLeft` | exact match |
| search magnifying glass | `Search` | exact match |
| plus | `Plus` | exact match |
| Computer (monitor) | `Monitor` | close match |
| Artifacts (rectangle split diagonally) | `Component` | **no exact Lucide match** — flag in your report |
| Customize (hexagon + center dot / nut shape) | `Settings` | **no exact Lucide match**, shape is closer to Lucide `Nut` but `Settings` fits the semantic "Customize" label better — flag in your report |
| chevron (used flipped/rotated in Figma for up/down/right) | `ChevronUp` / `ChevronDown` / `ChevronRight` as appropriate — don't CSS-rotate a single icon, pick the right Lucide variant for the direction shown | |
| arrow-up-circle | `ArrowUpCircle` | exact match |
| bell | `Bell` | exact match |
| menu (hamburger) | `Menu` | exact match |
| mic | `Mic` | exact match |
| Incognito (hood + goggles) | `Glasses` | **no exact Lucide match** (Figma glyph has a hood/brim Glasses lacks) — flag in your report |
| VoiceChat button (5 vertical bars) | `AudioLines` | exact match |
| share2 | `Share2` | exact match |
| download | `Download` | exact match |
| image | `Image` | exact match |
| arrow-left-to-line | `ArrowLeftToLine` | exact match |
| folder (project row icon) | `Folder` | exact match |
| arrow-up (composer send button, filled state) | `ArrowUp` | exact match |

If you meet any other icon not in this table, check its exported SVG path (via `get_design_context`/`get_screenshot`) before guessing a Lucide name — don't pick a "close enough" glyph silently. Say so explicitly in your report if there's no clear match.

## Content rules
- Use the **real text** returned by `get_design_context` (names, labels, prompts, answer bodies, project names like "Grad School Applications", "Perplexity Visual Ergonomics", "Bookmarks", "love your monster", account name "Anmol Umale", "Free plan", etc). Never lorem ipsum.
- Frame width: build everything at a fixed **1724px total** (240px sidebar + 1484px main), even for the four voice-orb-path frames whose Figma source measures 1736px. This normalizes a 12px drift that's very likely unintentional in the source file — note it once in your final report, don't reproduce it per-screen.

## Component file rules
- One component per Figma frame, PascalCase named after the frame (e.g. `pplx_voice_response` → `PplxVoiceResponse.tsx`), default export, no props required to render standalone (accept optional callback props for interactions your screen needs to expose upward, e.g. `onSubmit`, `onBack`).
- Functional components, no class components. No comments explaining what code does — only comment non-obvious constraints if any.
- Do not add navigation/state-machine logic inside leaf screen components beyond calling the callback props passed in — the top-level app controller (built separately) owns all state and transitions.
