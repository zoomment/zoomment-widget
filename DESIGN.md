---
name: Zoomment Widget
description: An embeddable comment section that sits on any host page in the category-standard layout, in light, dark and black themes.
colors:
  accent: "#2b6de8"
  accent-hover: "#2563eb"
  on-accent: "#ffffff"
  danger-fill: "#dc2626"
  toast-success-fill: "#15803d"
  light-text: "#2a2e2e"
  light-text-muted: "#63737f"
  light-divider: "#e3e6e8"
  light-field-border: "#868f97"
  light-border: "#d9d9d9"
  light-menu-surface: "#ffffff"
  light-pane-surface: "#f6f7f9"
  light-backdrop: "rgba(15, 23, 42, 0.4)"
  light-input-fill: "#f6f8f9"
  light-row-hover: "rgba(15, 23, 42, 0.035)"
  light-row-selected: "rgba(22, 119, 255, 0.06)"
  light-selection: "rgba(43, 109, 232, 0.22)"
  light-pill-fill: "rgba(22, 119, 255, 0.1)"
  light-pill-text: "#0958d9"
  light-error-fill: "rgba(220, 38, 38, 0.08)"
  light-error-text: "#b91c1c"
  light-error: "#dc2626"
  light-success: "#16a34a"
  dark-text: "#ffffff"
  dark-text-muted: "#959db0"
  dark-divider: "#2e3340"
  dark-field-border: "#707a8e"
  dark-border: "#393f4f"
  dark-menu-surface: "#262a35"
  dark-pane-surface: "#20232c"
  dark-backdrop: "rgba(8, 10, 15, 0.62)"
  dark-input-fill: "#282c37"
  dark-row-hover: "rgba(255, 255, 255, 0.04)"
  dark-row-selected: "rgba(22, 119, 255, 0.12)"
  dark-selection: "rgba(43, 109, 232, 0.45)"
  dark-pill-fill: "rgba(22, 119, 255, 0.2)"
  dark-pill-text: "#69b1ff"
  dark-error-fill: "rgba(239, 68, 68, 0.12)"
  dark-error-text: "#f87171"
  dark-success: "#22c55e"
  dark-vote-down: "#ef4444"
  black-text: "#ffffff"
  black-text-muted: "#afb0b1"
  black-divider: "#262626"
  black-field-border: "#6b6b6b"
  black-border: "#2d2d2d"
  black-menu-surface: "#141414"
  black-pane-surface: "#0b0b0b"
  black-backdrop: "rgba(0, 0, 0, 0.72)"
  black-input-fill: "#000000"
  black-row-hover: "rgba(255, 255, 255, 0.05)"
  black-row-selected: "rgba(22, 119, 255, 0.14)"
  black-selection: "rgba(43, 109, 232, 0.45)"
  black-pill-fill: "rgba(22, 119, 255, 0.2)"
  black-pill-text: "#69b1ff"
  black-error-fill: "rgba(239, 68, 68, 0.12)"
  black-error-text: "#f87171"
  black-success: "#22c55e"
  black-vote-down: "#ef4444"
  light-focus-ring: "#2b6de8"
  dark-focus-ring: "#69b1ff"
  black-focus-ring: "#69b1ff"
typography:
  count:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "16px"
    fontWeight: 700
    lineHeight: 1.3
    fontFeature: "tnum"
  body:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  title:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.3
  ui:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.3
  label:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.3
  meta:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.4
  micro:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "11px"
    fontWeight: 600
    lineHeight: 1.6
  reaction-emoji:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "22px"
    fontWeight: 400
    lineHeight: 1
  reaction-emoji-narrow:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "20px"
    fontWeight: 400
    lineHeight: 1
  mono:
    fontFamily: "Menlo, Consolas, monospace"
    fontSize: "12px"
    fontWeight: 400
  code-entry:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "18px"
    fontWeight: 600
    letterSpacing: "0.35em"
    fontFeature: "tnum"
rounded:
  xs: "2px"
  sm: "4px"
  md: "6px"
  lg: "8px"
  tile: "12px"
  pill: "999px"
  round: "50%"
spacing:
  "2": "2px"
  "4": "4px"
  "6": "6px"
  "8": "8px"
  "10": "10px"
  "12": "12px"
  "14": "14px"
  "16": "16px"
  "32": "32px"
  "40": "40px"
components:
  button-post:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.title}"
    rounded: "{rounded.md}"
    padding: "7px 16px"
  button-post-hover:
    backgroundColor: "{colors.accent-hover}"
    textColor: "{colors.on-accent}"
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.md}"
    padding: "9px 16px"
  button-primary-hover:
    backgroundColor: "{colors.accent-hover}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.light-text}"
    rounded: "{rounded.md}"
    padding: "8px 15px"
  button-danger:
    backgroundColor: "{colors.danger-fill}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.md}"
    padding: "9px 16px"
  button-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.light-text-muted}"
    typography: "{typography.meta}"
    rounded: "{rounded.md}"
    padding: "6px 8px"
  button-quiet-hover:
    backgroundColor: "{colors.light-row-hover}"
    textColor: "{colors.light-text}"
  button-load-more:
    backgroundColor: "transparent"
    textColor: "{colors.light-text}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "9px 16px"
    width: "100%"
  bar-text-button:
    backgroundColor: "transparent"
    textColor: "{colors.light-text}"
    rounded: "{rounded.sm}"
    padding: "4px 2px"
  bar-text-button-active:
    textColor: "{colors.light-pill-text}"
  reaction-tile:
    backgroundColor: "transparent"
    textColor: "{colors.light-text}"
    rounded: "{rounded.tile}"
    width: "56px"
    height: "60px"
  reaction-tile-narrow:
    width: "42px"
    height: "54px"
  reaction-tile-selected:
    backgroundColor: "{colors.light-pill-fill}"
    textColor: "{colors.light-text}"
  composer-textarea:
    backgroundColor: "transparent"
    textColor: "{colors.light-text}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "10px 12px"
    height: "70px"
  composer-field:
    backgroundColor: "transparent"
    textColor: "{colors.light-text}"
    rounded: "{rounded.md}"
    padding: "6px 10px"
  text-input:
    backgroundColor: "{colors.light-input-fill}"
    textColor: "{colors.light-text}"
    rounded: "{rounded.md}"
    padding: "8px 10px"
  avatar:
    rounded: "{rounded.round}"
    size: "40px"
  avatar-reply:
    rounded: "{rounded.round}"
    size: "32px"
  menu:
    backgroundColor: "{colors.light-menu-surface}"
    textColor: "{colors.light-text}"
    rounded: "{rounded.lg}"
    padding: "6px"
  dashboard-dialog:
    backgroundColor: "{colors.light-menu-surface}"
    textColor: "{colors.light-text}"
    rounded: "{rounded.tile}"
    width: "min(1080px, 100vw - 48px)"
    height: "min(760px, 100vh - 48px)"
  dashboard-page-row:
    backgroundColor: "transparent"
    textColor: "{colors.light-text}"
    padding: "9px 16px"
  dashboard-page-row-selected:
    backgroundColor: "{colors.light-row-selected}"
  menu-item:
    backgroundColor: "transparent"
    rounded: "{rounded.md}"
    padding: "7px 10px"
  menu-item-hover:
    backgroundColor: "{colors.light-row-hover}"
  pill:
    backgroundColor: "{colors.light-pill-fill}"
    textColor: "{colors.light-pill-text}"
    typography: "{typography.micro}"
    rounded: "{rounded.pill}"
    padding: "1px 8px"
  error-text:
    backgroundColor: "{colors.light-error-fill}"
    textColor: "{colors.light-error-text}"
    typography: "{typography.meta}"
    rounded: "{rounded.md}"
    padding: "6px 10px"
---

# Design System: Zoomment Widget

## Overview

**Creative North Star: "The Quiet Guest"**

The widget is a guest at the bottom of someone else's page, and it behaves like one: transparent ground, host width, system type, hairlines instead of boxes. It is the comment section a reader already knows how to use. Every element has one fixed home in the category-standard layout: a centred row of reaction tiles, a single top bar (count, views, sort, dashboard, account) over a hairline, one composer beside the reader's avatar, then one flat list. Nothing is stacked into its own card, and nothing is pushed between those parts; when an owner opens the dashboard, it opens as a dialog over the page and the conversation stays where it is.

Density is reading density, not app density: 15px body at 1.5, 40px round avatars in a fixed gutter, 12px meta in a muted grey, generous vertical air between comments and no dividers between them. Colour is almost absent. One blue does all the work of meaning (Post, selected reaction, active tab, focus, caret, text selection) and the rest is near-black text, muted grey meta and grey hairlines. Dark and black themes translate the same roles, not a different design.

The system refuses stacked boxes: no views card, no separate account row, no panel wedged between composer and list, no own background colour fighting the host's.

**Key Characteristics:**
- Transparent ground; the widget takes the host's background and column width.
- System UI type stack set once on the frame; no web fonts.
- One accent blue, shared verbatim by all three themes.
- Hairline grey dividers, rounded reaction tiles with hairline borders, round avatars.
- Flat at rest; only floating menus carry a shadow.
- Logical properties throughout, so Arabic mirrors without separate rules.

## Colors

A near-monochrome system on the host's own ground, with a single blue accent and a quiet blue-tinted pill for "selected" and "new".

The widget sets no page background. Text, hairlines and tints are tuned to sit on white (light), a dark slate page (dark) or pure black (black). Theme is chosen by the host with `data-theme`; tokens are prefixed `light-`, `dark-`, `black-`. The accent, its hover and the on-accent white are theme-independent.

### Primary
- **Post Blue** (accent): the one accent. Post button fill, selected reaction tile border, the caret, the light theme's focus ring, and the base of text selection. White on it measures 4.71:1; on its hover shade (accent-hover) 5.17:1.

### Secondary
- **Pill Blue** (light-pill-text / dark-pill-text / black-pill-text on the matching pill-fill): the quieter voice of the accent. Text links (Reply on hover, "Show replies", footer link, page links), the active Dashboard tab with its 2px underline, the sign-in notice, and the "new" count pill in the dashboard. Measured on the theme ground: 6.16:1 light (on white), 6.2:1 dark (on #282c37), 9.33:1 black (on black).

### Tertiary
- **Vote and Verified Green** (light-success / dark-success / black-success): up-vote active state and the verified check beside a name. Icon-only; 3.3:1 on white, 6.12:1 dark, 9.22:1 black.
- **Signal Red** (light-error, dark-error-text, black-error-text; dark-vote-down and black-vote-down for the down-vote): down-vote active state, Delete hover, footer heart, error text on its tinted fill. A **Danger Fill** token (danger-fill, the same in every theme) backs destructive confirm buttons and error toasts so white text keeps 4.83:1; success toasts use the **Toast Green** token (toast-success-fill, 5.02:1 with white). Text on these fills uses the on-accent white token.

### Neutral
- **Ink** (light-text; white in dark and black): names, comment body, the count, button labels. 13.74:1 on white.
- **Meta Grey** (light-text-muted / dark-text-muted / black-text-muted): time, views, "Sort:", vote score at zero, Reply/Delete, placeholders, hints, column heads. 4.9:1 on white, 5.13:1 dark (on #282c37), 9.67:1 black.
- **Hairline** (light-divider / dark-divider / black-divider): the bar's bottom rule, menu borders, idle reaction-tile borders, dashboard row rules.
- **Field Edge** (light-field-border / dark-field-border / black-field-border): the 1px edge of every field (composer textarea, identity fields, sign-in and dashboard inputs), and the hover border of reaction tiles. At least 3:1 against both the field fill and the page: light 3.29:1 on white and 3.09:1 on #f6f8f9; dark 3.64:1 on #1f232d and 3.23:1 on #282c37; black 3.24:1 on black.
- **Focus Ring** (light-focus-ring / dark-focus-ring / black-focus-ring): the one focus colour for every control, outlines and focused field edges alike. Light uses Post Blue (4.71:1 on white, 4.42:1 on #f6f8f9); dark and black use Pill Blue #69b1ff (6.98:1 on #1f232d, 6.2:1 on #282c37, 6.37:1 on the dark menu, 9.33:1 on black).
- **Menu Surface** (light-menu-surface / dark-menu-surface / black-menu-surface): the only filled surface: the floating account menu and the dashboard dialog.
- **Pane Surface** (light-pane-surface / dark-pane-surface / black-pane-surface, theme key `paneBackground`): the dashboard's second neutral layer. Only the page list (navigation) sits on it, so it never reads as content; fields on it take Menu Surface. Also the fill of the dashboard's comment avatars.
- **Backdrop** (light-backdrop / dark-backdrop / black-backdrop): dims the host page behind the dashboard dialog.
- **Field Fill** (light-input-fill / dark-input-fill / black-input-fill): the shared text input in sign-in and dashboard. The composer's own fields are transparent.
- **Row Tints** (row-hover, row-selected): translucent overlays for hover on rows, menu items, quiet buttons and vote buttons, and for the selected dashboard page. Also the placeholder fill behind an avatar while it loads.
- **Selection** (light-selection / dark-selection / black-selection): text selection inside the widget only, with text kept at Ink.

### Named Rules
**The One Blue Rule.** The accent (#2b6de8) is the only saturated colour that carries meaning. It fills exactly one control per view (Post, or the sign-in primary), and otherwise appears as a border, underline, ring or tint. Green and red exist only on vote icons, the verified mark, errors and destructive actions.

**The Borrowed Ground Rule.** The widget never paints its own page background. Only floating menus get a fill (Menu Surface); everything else is transparent over the host.

**The Host-Proof Rule.** Host CSS never reaches the widget (`src/utils/isolation.ts`). Every element under `#zoomment` and the dashboard dialog (`#zoomment-dialog`) starts from browser defaults (`all: revert` at two IDs of weight, including `::before`, `::after` and placeholders), the roots pin inherited text properties, and a stylis plugin adds three IDs to every styled-components selector so widget rules outrank both. Write components normally: any property a component does not set is the browser default, never the host's. Plain `<svg>`/`<path>` are exempt from the revert (it would drop their attributes) and get a fixed 1em icon rule instead. Only host `!important` rules can still get through.

**The Same Roles Rule.** Dark and black are translations, not redesigns: every role keeps its job and only its value changes per theme.

## Typography

**Body Font:** system-ui (with -apple-system, 'Segoe UI', Roboto, sans-serif)
**Label/Mono Font:** Menlo (with Consolas, monospace), only for the meta tag and code snippets in the owner's connect flow.

**Character:** The reader's own operating-system face, so the widget reads as part of whatever page it lands on. Hierarchy comes from weight (400 / 600 / 700) and a tight 11-16px ramp, not from size jumps or a display face.

The family, 15px size, 1.5 line height and Ink colour are set once on the widget frame; components inherit with `font: inherit`.

### Hierarchy
- **Count** (700, 16px, 1.3, tabular): the "N Comments" count at the start of the top bar. The largest type on the reader's view.
- **Body** (400, 15px, 1.5): comment text and the composer textarea. Dashboard comment bodies run 14px with a 70ch cap.
- **Title** (600, 14px, 1.3): commenter names, panel titles, Post label.
- **UI** (400, 14px, 1.3): the top bar row (views, Sort, Dashboard at 600).
- **Label** (600, 13px): reaction counts, Show replies, section titles in the dashboard; 500 for button labels in the shared button set. Load more uses 600 at 14px.
- **Meta** (400, 12px, 1.4): relative time, Reply/Delete, vote score (600), hints, dashboard meta lines.
- **Micro** (600, 11px, 1.6, tabular): the count pill and the "Powered by" footer (400).
- **Code Entry** (600, 18px, 0.35em tracking, tabular, always LTR): the 6-digit sign-in code field.

### Named Rules
**The Host Face Rule.** No web font is loaded. The frame declares the system stack and every control inherits it; a component that sets its own family other than the mono code stack is a regression.

**The Tabular Numbers Rule.** Every number that can change in place (count, views, reaction counts, vote score, dashboard totals and page counts) uses tabular figures so nothing shifts when it updates.

## Layout

A single column that takes the host container's full width; the widget sets no max-width of its own. Order is fixed: reaction row, top bar with its hairline, composer, list, then the Load more text link and the footer. The owner dashboard opens as a modal dialog over the page; nothing in the column moves.

- **Top bar:** flex row, space-between, 6px/16px gaps, 8px bottom padding, closed by a Hairline. Counts at the start; Sort, Dashboard and the account control at the end (14px between tools).
- **Reaction row:** the first element, no top margin; centred, 10px between tiles (5px narrow), wraps, 40px below it before the bar. 40px is a reaction-only spacing value.
- **Avatar gutter:** composer and comment both use a two-column grid, 40px avatar column plus a 12px gap; replies use 32px. Replies nest inside the parent's text column, so each level indents by one gutter.
- **Comment rhythm:** 12px top and bottom per comment, 2px between header and body, 4px to the action row. No dividers between comments; whitespace separates them.
- **Composer:** 16px above, 16px below; textarea then a right-aligned row holding identity fields (Name, Email, sign-in links) and Post at the end.
- **Load more:** centred text link, 16px above the end of the list.
- **Footer:** no rule; 28px above, centred 11px muted "Powered by" with a muted underlined link and the red heart. Without Load more, the footer alone ends the widget with the same spacing.
- **Spacing scale:** 2, 4, 6, 8, 10, 12, 14, 16, with 32 for the empty state and 40 only under the reaction row. 8 and 12 are the workhorses.

### Responsive
One breakpoint, "narrow" at 480px, applied by both a viewport media query and a container query on the frame (which declares `container-type: inline-size`), so a slim blog column triggers the same layout as a phone.
- Top bar becomes a grid: count and account on the first row, Sort and Dashboard on the second at the start; the account name hides, leaving the 24px avatar and caret.
- Composer gutter tightens to 10px.

### RTL
Language direction is set with `dir` on the widget root (Arabic is RTL). All spacing and positioning uses logical properties (`margin-inline-start`, `inset-inline-end`, `padding-inline`, `text-align: start`), so the layout mirrors without overrides. Only directional icons are flipped explicitly (Back chevron, collapsed row chevron). Comment text keeps its own direction (`dir="auto"`) but aligns with the widget's side. Emails, paths, domains, codes and the meta tag are isolated and forced LTR.

## Elevation & Depth

Flat by default. Depth comes from hairlines and tints, not shadows. A single shadow exists, reserved for floating menus that overlap content.

### Shadow Vocabulary
- **Menu lift** (theme token `menuShadow`: `0 6px 20px` black at 0.12 light, 0.45 dark, 0.6 black): the account menu (with a Hairline border, opening 6px below its trigger) and the dashboard dialog (no border).
- **Focus halo** (`box-shadow: 0 0 0 1px` focus ring): fields on focus, doubling their 1px focus-ring border into a 2px edge.

### Named Rules
**The Hairline Not Box Rule.** Parts are separated by a 1px rule or by whitespace, never by wrapping them in their own card. The sign-in panel sits in the column with no card of its own; the dashboard is the one floating surface big enough to need a dialog.

## Shapes

Soft, small radii on controls; 12px tiles for reactions; full circles for people.
- **2px**: focus outline rounding on inline text links.
- **4px**: bar text buttons and Sort select, vote buttons, dashboard tag and skeleton bars, toasts.
- **6px**: buttons (Post, primary, secondary, quiet), single-line inputs, menu items, Load more hover tint, notice and error boxes.
- **8px**: the composer textarea, floating menus.
- **12px**: reaction tiles and the dashboard dialog.
- **999px**: the account trigger, count pills.
- **50%**: every avatar (24px in the bar, 32px replies, 40px top-level and composer).

Borders are always 1px. Focus is a 2px Focus Ring outline offset by 2px (inset by 2px inside menus and dashboard page rows).

## Components

### Buttons
Small, plain and mostly text. Only Post is filled on the reader's view.
- **Post:** Post Blue fill, white 14px/600 label, 7px 16px padding, 6px radius, aligned to the end under the textarea. Hover moves to accent-hover over 150ms ease-out; while posting it drops to 0.7 opacity with a progress cursor.
- **Primary (sign-in, dashboard):** same fill, 13px/500, 9px 16px; hover 200ms; disabled 0.6 opacity.
- **Secondary:** transparent with a Border-colour 1px edge, Ink label; hover fills with the border colour.
- **Danger:** fixed danger-fill with white text in every theme; hover brightens by 10%. Used only after an emailed-code confirmation.
- **Quiet:** muted 12px/500 text button (Log out, Settings, Back); hover turns Ink on a row tint.
- **Text actions:** Reply and Delete are 12px Meta Grey with no chrome; hover turns Pill Blue (Delete turns red). An open Reply stays Pill Blue.
- **Load more:** a quiet centred text button in Pill Blue, 14px/600, 8px 12px padding, no border or fill; hover adds a row tint (6px radius); while loading it turns Meta Grey.

### Reaction tiles
- **Row:** every configured emotion (de-duplicated) as a tile, centred, 10px gaps, wrapping, 40px below. Group label "Reactions"; aria-busy while a reaction is being saved.
- **Tile:** 56x60px, 12px radius, transparent with a Hairline 1px border; emoji at 22px, count under it at 13px/600 tabular (5px gap). Zero shows as a Meta Grey "0"; other counts are Ink. Hover strengthens the border to Field Edge.
- **Selected:** accent border plus pill-fill tint; border and background ease over 150ms (off under reduced motion).
- **Narrow:** 42x54px tiles, 20px emoji, 5px gaps, applied by both `@media (max-width: 480px)` and `@container (max-width: 480px)` on the frame, so 8 tiles fit one row in a 390px column.
- **Feedback:** a click updates the selection and counts at once (switching moves one count; clicking the selected tile clears it), rolls back if the request fails, and ignores clicks while a request is pending.

### Inputs / Fields
- **Composer textarea:** transparent, Field Edge 1px border, 8px radius, 10px 12px padding, 15px/1.5, min-height 70px (56px in reply), grows to 320px then scrolls, no resize handle. Placeholder in Meta Grey. Focus: Focus Ring border plus a 1px halo, 150ms.
- **Identity fields (Name, Email):** transparent, Field Edge border, 6px radius, 6px 10px, 13px, flexing at a 9em basis and wrapping. Focus: Focus Ring border plus halo. Invalid: error-text border.
- **Shared text input (sign-in, dashboard):** Field Fill background, Field Edge border, 6px radius, 8px 10px, 14px; focus: Focus Ring border plus halo.
- **Code field:** shared input at 18px/600, 0.35em tracking, centred, 9.5em wide, LTR.
- **Caret:** accent in every theme.

### Navigation (top bar)
- **Counts:** bold 16px count, then " · N views" in Meta Grey, baseline-aligned, tabular.
- **Sort:** "Sort:" in Meta Grey, then a chromeless native select in Ink with a 9px caret.
- **Dashboard:** 14px/600 Ink text button; hover Pill Blue; active state Pill Blue with a 2px underline offset 6px.
- **Account control:** 24px round avatar, name (ellipsised at 14em, hidden when narrow) and caret, in a pill-shaped hit area; hover tints the name Pill Blue. Opens a 200-280px menu with a header (name 600, email 12px muted, LTR) over a Hairline, then 7px 10px items on row-tint hover.

### Comment
Avatar in the gutter; then a header of name (14px/600, a 12px green verified check when verified), " · ", time (12px muted); body 15px/1.5 preserving line breaks and wrapping anywhere; then an action row of up and down vote icons (13px) around a 12px/600 tabular score, Reply and Delete, 14px apart. Active votes fill the icon green or red; the score turns Ink when non-zero. "Show replies" is 13px/600 Pill Blue under the thread. Empty state: centred 15px Meta Grey with 32px padding.

### Owner dashboard (dialog)
A modal dialog portalled to the page body (`role="dialog"`, `aria-modal`, labelled by its title). It resets inherited host CSS at its root (system type, 15px/1.5, Ink, start alignment, border-box) and sits at a very high z-index over a Backdrop. Desktop: `min(1080px, 100vw - 48px)` by `min(760px, 100vh - 48px)`, centred, 12px radius, Menu Surface fill, menu lift shadow. At 640px and below (viewport query, since it is fixed to the viewport) it fills the screen with no radius. Opening fades the backdrop and scales the dialog from 0.98 over 150ms (exponential ease-out); both are off under reduced motion. Focus moves to the page search (on phones it stays on the dialog, so the keyboard does not open over the list); Tab is trapped; Esc in a filled search clears it first; otherwise Esc, the backdrop or Close shut it and focus returns to Dashboard. Host scrolling is locked while open and the host's own inline styles are restored exactly.
- **Header** (min-height 56px, Hairline below): "Dashboard" 16px/700 with the domain muted, site totals "N pages · N comments · N views" in 13px Meta Grey with 600 Ink numbers (tabular), then Settings (quiet) and a 36px Close icon button.
- **Pages pane** (320px, its own scroll, Pane Surface fill, Hairline at its end edge): a search field (debounced 250ms), "All comments" (message icon) with the site total, a Hairline, then pages by latest comment, each with a page icon in a 16px column: rows are 6px-rounded, inset 8px; path 13px/500 (ellipsis, full id in the title) with a "new" pill when the latest comment is newer than the last check, and "N comments · N views" in 12px Meta Grey. The selected row takes Row Selected and 600, with `aria-current`. "Load more pages" closes the list when there are more.
- **Comments pane** (its own scroll): header with the page path (or "All comments") 15px/600, the count in Meta Grey ("N matches" while searching), an "Open page" link (http/https only) and a comment search; then rows with a 32px initial avatar in a gutter (Pane Surface fill, Hairline ring, muted 13px/600 initial), and beside it a byline of author 14px/600, relative time, a borderless row-tint "Reply" label and "new" pill, with the email (LTR) on its own muted line below; the row actions are pinned to the top end while the details wrap beside them, and the rule between rows starts at the text column, not under the avatar; Delete is Meta Grey and turns red on hover, focus or press, so a full page of rows is not a column of red; body 14px/1.5 as text, capped at 70ch, clamped to 8 lines with Show more; on All comments the page path as a 12px Meta Grey link with a page icon, turning Pill Blue on hover, so a page reference reads as metadata rather than content. Delete dims the row to 0.4 with Undo and a 2px Field Border line that drains over the 5 seconds (static under reduced motion), then deletes and shrinks the row to one line with no page link; pending deletions are sent when the dialog closes. Counts in the row, pane header and totals update in place. 50 per request with "Load more comments". A search with no results on one page offers "Search all comments for …". Page rows show views only when there are some; the selected row adds Pill Blue text to its tint.
- **States:** skeleton lines (10px, row tint, hairline inset) while loading; "No pages match" / "No comments yet" / "No comments match" in Meta Grey; errors in Error Text with Retry.
- **Phones:** one pane at a time. The page list first; choosing a row shows a fresh comments pane (no leftover search) with "Pages" on its own row above the title, focus moving to the pane title and back to the row. The header and pane heads never shrink. Every control has a 44px touch area (text actions get an invisible overlay, clipped links extra padding), search fields use 16px text so iOS does not zoom, and the full page path wraps instead of truncating.
- **Settings and connect:** Settings (RSS feed link, disconnect, delete account with code confirmation) replaces both panes with its own Back; the connect-site flow opens in the same dialog.

### Motion
Short and functional. Whole widget fades in over 0.5s on mount; state changes on reaction tiles, textarea, Post and rows ease out over 150ms; shared buttons transition background over 200ms; the spinner turns at 0.9s linear. Nothing moves on scroll and nothing bounces. Under prefers-reduced-motion the widget appears at once and all animations and transitions are off.

## Do's and Don'ts

### Do:
- **Do** keep every part in its fixed home: reactions, bar, composer, list, Load more, footer, in that order; the dashboard opens as a dialog over them.
- **Do** let the host's background show through; the only fill is Menu Surface on floating menus.
- **Do** use Post Blue (#2b6de8) for one filled control per view and as border, underline, ring, caret or selection tint elsewhere.
- **Do** separate parts with 1px Hairlines or whitespace, and comments with whitespace alone.
- **Do** put people in 40px round avatars (32px for replies) in a fixed gutter with a 12px gap.
- **Do** inherit the frame's system type stack and use tabular figures for every live number.
- **Do** write spacing and positioning with logical properties and isolate emails, URLs and codes as LTR.
- **Do** honour the 480px narrow layout under both the viewport and the container query.

### Don't:
- **Don't** stack parts into their own boxes: no views card, no separate account row, no panel between composer and list.
- **Don't** load a web font or set a family other than the system stack (mono only for code).
- **Don't** introduce a second accent hue; green and red stay on votes, verification, errors and destructive actions.
- **Don't** add shadows to anything that does not float over content.
- **Don't** paint a background on the widget frame or leak styles outside it; selection colour is scoped to the widget.
- **Don't** use physical left/right properties for layout; RTL must come for free.
