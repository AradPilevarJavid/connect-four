---
name: Connect Four
description: A midnight arcade cabinet in glass and neon for the classic drop-four strategy game.
colors:
  midnight: "#060913"
  midnight-raised: "#0a1024"
  navy-surface: "#111a3a"
  panel: "rgba(17, 26, 56, 0.66)"
  panel-strong: "rgba(15, 24, 54, 0.92)"
  hairline: "rgba(148, 175, 255, 0.14)"
  hairline-strong: "rgba(148, 175, 255, 0.3)"
  text: "#f4f7ff"
  muted: "#9badd8"
  dim: "#7384b1"
  ember-coral: "#ff5f6d"
  coral-soft: "#ff9aa2"
  coral-deep: "#c4264a"
  coral-glow: "rgba(255, 95, 109, 0.32)"
  plasma-cyan: "#2fe6d6"
  cyan-soft: "#9ffcf5"
  cyan-deep: "#0a7f91"
  cyan-glow: "rgba(47, 230, 214, 0.28)"
  victory-gold: "#ffd166"
  iris: "#8fa8ff"
typography:
  display:
    fontFamily: "Space Grotesk Variable, Space Grotesk, system-ui, sans-serif"
    fontSize: "clamp(50px, 7.4vw, 82px)"
    fontWeight: 700
    lineHeight: 0.95
    letterSpacing: "-0.055em"
  headline:
    fontFamily: "Space Grotesk Variable, Space Grotesk, system-ui, sans-serif"
    fontSize: "34px"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.045em"
  title:
    fontFamily: "Space Grotesk Variable, Space Grotesk, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Space Grotesk Variable, Space Grotesk, system-ui, sans-serif"
    fontSize: "15.5px"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "0em"
  label:
    fontFamily: "Space Grotesk Variable, Space Grotesk, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0.18em"
  mono:
    fontFamily: "JetBrains Mono Variable, JetBrains Mono, ui-monospace, monospace"
    fontSize: "26px"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.04em"
rounded:
  xs: "5px"
  sm: "12px"
  md: "20px"
  lg: "24px"
  xl: "28px"
  2xl: "32px"
  3xl: "34px"
  pill: "999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "18px"
  lg: "24px"
  xl: "34px"
  2xl: "44px"
components:
  mode-card:
    backgroundColor: "linear-gradient(150deg, rgba(255, 255, 255, 0.075), rgba(255, 255, 255, 0.025))"
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
    padding: "17px 18px"
  continue-btn:
    backgroundColor: "rgba(255, 255, 255, 0.035)"
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
    padding: "15px 18px"
  btn-ghost:
    backgroundColor: "rgba(255, 255, 255, 0.045)"
    textColor: "{colors.text}"
    rounded: "{rounded.sm}"
    padding: "9px 13px"
  btn-primary:
    backgroundColor: "linear-gradient(135deg, #8fa8ff 0%, #2fe6d6 100%)"
    textColor: "{colors.midnight}"
    rounded: "{rounded.sm}"
    padding: "9px 13px"
  player-card:
    backgroundColor: "linear-gradient(160deg, rgba(25, 39, 84, 0.76), rgba(10, 17, 40, 0.82))"
    textColor: "{colors.text}"
    rounded: "{rounded.lg}"
    padding: "20px 18px 18px"
  board-frame:
    backgroundColor: "linear-gradient(165deg, #1b2d6b 0%, #111c4b 48%, #0a1337 100%)"
    rounded: "{rounded.2xl}"
    padding: "18px"
  modal-card:
    backgroundColor: "linear-gradient(160deg, rgba(28, 43, 94, 0.95), rgba(9, 15, 36, 0.97))"
    textColor: "{colors.text}"
    rounded: "{rounded.xl}"
    padding: "34px 32px 28px"
  toast:
    backgroundColor: "rgba(13, 21, 47, 0.94)"
    textColor: "{colors.text}"
    rounded: "{rounded.pill}"
    padding: "11px 18px"
  toast-error:
    backgroundColor: "rgba(42, 16, 28, 0.94)"
    textColor: "#ffc8cc"
  kbd:
    backgroundColor: "rgba(255, 255, 255, 0.06)"
    textColor: "{colors.muted}"
    rounded: "{rounded.xs}"
    padding: "0 5px"
    height: "18px"
---

# Design System: Connect Four

## Overview

**Creative North Star: "Midnight Arcade Cabinet"**

The desktop app is a sleek, backlit arcade console after hours: a deep navy stage holding one luminous board, two glowing player signals, and a single gold victory light. The mood is confident, luminous, and playfully competitive. The palette is dark by default — only the discs, active states, and winner treatment carry strong saturation — so the game reads as a premium tabletop object rather than a utility window.

The material language is layered glass over a staged gradient: drifting blurred orbs, a faint dot grid, frosted panels with 1px periwinkle hairlines, inset top highlights, and deep soft shadows. The board is the tactile centerpiece — recessed circular cells with concave inner shadows and glossy, domed discs with specular highlights. Space Grotesk gives the interface a tight, modern display voice, while JetBrains Mono is reserved for timers, column numbers, and shortcut keycaps. Motion is cinematic and ambient: discs drop with a slight overshoot, status dots pulse, glow orbs drift, and winning cells breathe gold — all of which collapses to effectively zero duration under `prefers-reduced-motion`.

The confirmed anti-reference is flat monochrome minimalism. White or high-key surfaces, unlayered solids, and stark black-and-white styling are off-brand; the dark stage and ambient glow are the identity. Ambience still stays subordinate to play: glows are soft, copy is sparse, and the board remains the brightest, most detailed object on screen. This system governs the React frontend in `desktop/src/styles.css` and `desktop/src/components/`.

**Key Characteristics:**
- Deep navy layered stage (`#060913` → `#111a3a`) with drifting blurred glow orbs and a masked dot grid.
- Frosted glass surfaces with 1px translucent periwinkle hairlines and inset top highlights.
- Two player signals — ember coral for X and plasma cyan for O — plus victory gold reserved for wins.
- Recessed circular cells and glossy domed discs as the signature tactile element.
- Tight Space Grotesk display typography paired with JetBrains Mono for timers, labels, and keycaps.
- Generous radii (12–34px on surfaces and controls) and cinematic motion that respects reduced motion.

## Colors

A deep navy stage with two luminous player signals — ember coral for X and plasma cyan for O — and gold reserved for victory.

### Primary
- **Plasma Cyan** (#2fe6d6, canonical oklch(83.6% 0.139 185.6)): Primary interactive signal — O / Player 2 discs, focus rings, active column highlight, primary button gradient end, AI chips, and timer fill. Use **Cyan Soft** (#9ffcf5) for small text on dark (eyebrows, symbol labels, active status copy) and **Cyan Deep** (#0a7f91) only inside disc shading.
- **Cyan Glow** (rgba(47, 230, 214, 0.28)): Soft ambient halo for active cyan elements; never used as a flat fill.

### Secondary
- **Ember Coral** (#ff5f6d, canonical oklch(69.7% 0.194 18.6)): Player 1 / X signal — coral discs, the two-player mode icon, full-column hover warning, and low-time timer warning (rendered as #ff8790). Use **Coral Soft** (#ff9aa2) for small text on dark and **Coral Deep** (#c4264a) inside disc shading.
- **Coral Glow** (rgba(255, 95, 109, 0.32)): Halo for active coral player state and error emphasis.

### Tertiary
- **Victory Gold** (#ffd166, canonical oklch(88.0% 0.135 86.1)): Victory state only — modal emblem, eyebrow, winner card border and glow, and winning-cell ring (animated with rgba(255, 209, 102, 0.55–0.85)).
- **Iris** (#8fa8ff, canonical oklch(74.8% 0.129 270.8)): Structural blue accent — primary button gradient start, board top-left sheen, and the cool counterpart in the background gradient.

### Neutral
- **Midnight** (#060913): Base page background behind the staged gradient; also the dark text color on the primary gradient button.
- **Midnight Raised** (#0a1024): Mid-stop of the stage and radial gradient layers.
- **Navy Surface** (#111a3a): The deepest opaque raised surface tone; anchors the board and glass fills.
- **Panel** (rgba(17, 26, 56, 0.66)) and **Panel Strong** (rgba(15, 24, 54, 0.92)): Translucent glass fills for cards and overlays with backdrop blur.
- **Hairline** (rgba(148, 175, 255, 0.14)) and **Hairline Strong** (rgba(148, 175, 255, 0.3)): 1px borders on glass surfaces; stronger step marks hover, focus-adjacent, or toast borders.
- **Text** (#f4f7ff): Primary ink for titles, names, timers, and disc-adjacent copy.
- **Muted** (#9badd8): Secondary ink — subtitles, role lines, inactive statuses, keycap labels.
- **Dim** (#7384b1): Tertiary ink — footer facts, hint bar, column labels, timer captions.

### Named Rules
**The Player Color Lock Rule.** Coral always means X / Player 1; cyan always means O / Player 2; gold always means winner. Never swap accents or reuse them for unrelated decoration that could imply a player.

**The Signal-on-Dark Rule.** Accent colors live as luminous signals — disc bodies, glows, gradients, borders — against navy surfaces. Large backgrounds stay in the midnight family so the discs are the brightest objects in play.

## Typography

**Display / Body Font:** Space Grotesk Variable (fallback Space Grotesk, system-ui, sans-serif). A geometric grotesk with slightly quirky terminals; tight negative tracking at display sizes gives an arcade-poster voice, while body copy stays open at 1.55 line-height.

**Label-Mono Font:** JetBrains Mono Variable (fallback JetBrains Mono, ui-monospace, monospace). Reserved for machine-like data — countdown timers, board column numbers, symbol chips, and keyboard keycaps — and uses tabular numerals for stable timers.

### Hierarchy
- **Display** (700, clamp(50px, 7.4vw, 82px), line-height 0.95, tracking -0.055em): Menu title only; the word "Four" carries the coral-to-cyan gradient with a soft coral drop shadow.
- **Headline** (700, 34px, line-height 1.05, tracking -0.045em): Result modal title; centered and tight against the eyebrow.
- **Title** (700, 18px, line-height 1.2, tracking -0.025em): Top-bar brand name; player names and mode-card titles use 15px at weight 650 with -0.01em to -0.015em tracking.
- **Body** (400–650, 15.5px, line-height 1.55, max-width 470px): Menu subtitle; supporting copy sits at 12.5–14px (mode descriptions, modal subtitle, player roles) and uses muted ink.
- **Label** (600, 11px, uppercase, tracking 0.18em): Eyebrow pills and micro-labels; the modal eyebrow tightens to 0.2em, timer captions use 10px at 0.13em, AI chips use 9.5px at 0.08em.
- **Mono** (600, 26px, tracking -0.04em, tabular-nums): Countdown timers; board column labels use 12px/500, keycaps 10px, and symbol chips 10px/700.

### Named Rules
**The Grotesk-Voice-Mono-Data Rule.** Space Grotesk speaks for the interface; JetBrains Mono only reports data and shortcuts. Never set headings, buttons, or body paragraphs in mono.

**The Tight-Display Rule.** Display and headline sizes tighten tracking (-0.055em and -0.045em) with near-unit line-height; body and supporting copy stay open and unrushed.

## Layout

The app is a fixed-viewport stage (`overflow: hidden`, full height) with no page scroll; every screen is composed to fit. The background stacks two large radial glows (blue-iris top-left, cyan bottom-right) over a 158deg midnight linear gradient, a 34px dot grid masked by a radial fade, and three blurred ambient orbs (430px, 540px, 360px; 90px blur) that drift slowly.

- **Menu screen:** Centered glass card, `min(720px, 100%)`, padding 40px 44px 32px, radius 34px. Content order is eyebrow pill, display title, 470px subtitle, two-column mode grid (1fr 1fr, 14px gap), full-width continue button, and a centered footer fact row.
- **Game screen:** Max-width 1260px with responsive outer padding `clamp(14px, 2.3vw, 24px)` / `clamp(18px, 3vw, 36px)`. A top bar holds the brand, mode pill, and Save/Menu buttons. The main grid is `200px minmax(0, 610px) 200px` with areas `"p1 board p2"`, centered, 26px gap. The board area stacks column labels above a max-610px board frame (18px padding, 12px cell gap). A hint bar sits at the bottom.
- **Breakpoints:** At `max-width: 1020px`, the main grid becomes two 270px columns with player cards above a centered board (`"p1 p2" / "board board"`), row gap 16px, column gap 20px. At `max-width: 640px`, the mode grid collapses to one column, the mode pill and hint bar hide, player roles hide, player cards tighten to 14px 13px padding, avatars shrink to 42px, and timers drop to 21px.
- **Spacing rhythm:** 4px base with recurring steps at 8, 12, 14, 18, 24, 28, 34, and 44px; 12px (`--cell-gap`) and 18px (`--frame-pad`) keep the board cell geometry aligned with its labels and column hit areas.
- **Board geometry:** Columns are dynamic via CSS grid `repeat(cols, minmax(0, 1fr))`; the 7×6 default and 6×6 saved boards share the same gap, pad, and aspect-ratio-1 cells.

### Named Rules
**The Board-First Rule.** The playfield is always the largest, centered surface (max 610px); player cards flank at 200px and chrome stays peripheral.

**The Fold-at-Two Rule.** Below 1020px, player cards move above the board; below 640px, secondary chrome hides so the board keeps maximum width and legibility.

## Elevation & Depth

Layered glass with ambient glow. There is no flat-surface mode: depth comes from translucent fills, backdrop blur, 1px hairlines, inset top highlights, deep down-shadows, and accent glows that switch on with state. Containers read as lifted glass; the board reads as a recessed display case; cells read as holes punched into it; discs read as glossy pieces lit from above-left.

**Shadow Vocabulary**
- **Stage shadow** — `0 42px 100px rgba(0, 0, 0, 0.55), 0 0 80px rgba(47, 230, 214, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.1)`: menu card and other large stage panels.
- **Modal shadow** — `0 42px 96px rgba(0, 0, 0, 0.62), 0 0 72px rgba(47, 230, 214, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.1)`: result modal.
- **Board shadow** — `0 36px 74px rgba(0, 0, 0, 0.52), 0 0 0 1px rgba(7, 11, 27, 0.85), inset 0 2px 1px rgba(255, 255, 255, 0.18), inset 0 -24px 44px rgba(4, 8, 24, 0.55)`: beveled, recessed board frame.
- **Card shadow** — `0 18px 46px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.075)`: player cards at rest.
- **Active-card glow** — `0 22px 48px rgba(0, 0, 0, 0.36), 0 0 32px var(--glow), inset 0 1px 0 rgba(255, 255, 255, 0.13)`: lifted 3px when a player's turn is active; swaps to a gold glow (`0 0 34px rgba(255, 209, 102, 0.22)`) on the winner.
- **Cell recess** — `inset 0 11px 18px rgba(0, 0, 0, 0.72), inset 0 -3px 7px rgba(120, 160, 255, 0.13), inset 0 0 0 2px rgba(70, 100, 200, 0.19), 0 1px 0 rgba(255, 255, 255, 0.12)`: concave board holes.
- **Disc shadow** — `0 9px 18px rgba(0, 0, 0, 0.4)` plus accent glow (`0 0 22px rgba(255, 95, 109, 0.24)` or `0 0 22px rgba(47, 230, 214, 0.22)`) and inset shading; corrects to darker insets of `rgba(70, 0, 22, 0.45)` (coral) or `rgba(0, 42, 52, 0.45)` (cyan).
- **Control lift** — primary button `0 12px 28px rgba(47, 230, 214, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.5)`, rising to `0 16px 34px rgba(47, 230, 214, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.55)` on hover; ghost buttons use an inset top highlight `inset 0 1px 0 rgba(255, 255, 255, 0.05)`.
- **Toast shadow** — `0 16px 42px rgba(0, 0, 0, 0.48)` with 16px backdrop blur.
- **Ambient glow** — three orbs with 90px blur at 0.13–0.18 alpha; they are background atmosphere, never interactive.

**Backdrop blur vocabulary:** 24px menu card, 18px player cards, 16px toast, 9px modal backdrop, 90px ambient orbs.

### Named Rules
**The Lit-From-Above Rule.** Raised glass gets a 1px inset top highlight and a deep down-shadow; recessed surfaces (cells, board interior) get inset shadows instead. Never mix the two cues on one element.

**The Glow-Means-State Rule.** Accent glows switch on for active turn, winner, dropping disc, focus, or error; inactive elements keep their glow off. Ambient orb glow is the only constant glow.

## Shapes

The form language is soft-console geometry: generously rounded rectangular surfaces, pill-shaped tags and buttons, and perfect circles reserved for discs, cells, avatars, status dots, and footer dots.

- **Radii:** menu card 34px; board frame 32px; modal card 28px; player card 24px; mode cards, continue button, column hit areas, and modal emblem 20px; top-bar buttons and brand mark 11–12px; keycaps and AI chips 5–6px; pills, toasts, and timer tracks fully rounded (999px).
- **Borders:** 1px solid hairlines in translucent periwinkle; active player cards and winning states swap the border to a `color-mix` of the accent at 62% transparency.
- **Clipping:** menu card, player card, board frame, and buttons use `overflow: hidden` so child glow layers and inset sheens stay inside the radius.
- **Sequence of depth:** board frame (32px radius, 18px pad) → column overlay buttons (20px radius, transparent fill) → circular cells (50%) → circular discs at 86% of cell width.
- **Gloss treatment:** every disc has a radial highlight at 35% 30%, a blurred specular ellipse at the top-left rotated -28deg, and inner shadow at the bottom; ghost discs drop the gloss and show a 2px rgba(255, 255, 255, 0.4) inset ring.
- **Motion forms:** dropping discs animate translateY from `calc(var(--fall-rows, 6) * -104%)` with a slight overshoot curve (0.4s, cubic-bezier(0.2, 0.82, 0.3, 1.08)); cards rise 14px and scale from 0.985 (0.5s); modals rise 14px and scale from 0.96 (0.32s); toasts slide up 10px (0.25s); orbs drift over 16s; winning cells pulse gold over 1.45s with a 0.35s delay; active status dots pulse at 1.5s; low timers pulse opacity at 0.9s.

### Named Rules
**The Soft-Console Rule.** Big surfaces are rounded 20–34px, controls 12–20px, keycaps 5px; only discs, cells, avatars, and status dots are true circles.

## Components

### Menu Mode Cards
- **Character:** the primary choice tiles — glassy, hover-lit cards with a tinted icon well.
- **Shape & color:** 20px radius, padding 17px 18px, 1px hairline border, soft white gradient fill over the glass panel, 46px icon well (14px radius, dark fill) with coral or cyan icon and inset glow. Title 15px/650, description 12.5px muted.
- **States:** hover lifts -2px, strengthens the border to rgba(148, 175, 255, 0.42), shifts to an iris-tinted gradient, adds `0 18px 38px rgba(0, 0, 0, 0.3)`, and fades in a radial iris highlight at 18% 0%. Focus-visible: 2px cyan outline, 2px offset. Active: click returns through the same transition without extra press styling.

### Continue Button
- **Character:** a full-width, quiet glass bar that wakes up in cyan on hover.
- **Shape & color:** 20px radius, padding 15px 18px, 1px hairline border, rgba(255, 255, 255, 0.035) fill, 14px/600 text, 18px folder icon, inline hint pill (999px, 11px) when no save exists.
- **States:** hover lifts -2px and tints cyan (`rgba(47, 230, 214, 0.08)` fill, rgba(47, 230, 214, 0.4) border, `0 14px 34px rgba(0, 0, 0, 0.28)`); disabled drops to 0.46 opacity with not-allowed cursor; loading swaps the label to "Loading saved game..." while disabled.

### Top-Bar Buttons
- **Character:** compact glass controls with icon, label, and keycap.
- **Ghost button (`.btn-ghost`):** 12px radius, padding 9px 13px, 12.5px/600 text, rgba(255, 255, 255, 0.045) fill, hairline border, inset top highlight; hover lifts -1px, brightens fill to rgba(255, 255, 255, 0.085) and border to hairline-strong. Disabled drops to 0.4 opacity.
- **Primary button (`.btn-primary`):** 12px radius, 9px 13px padding (modal actions use 12px 14px / 13px), iris-to-cyan gradient, midnight text, 1px translucent white border, cyan lift shadow; hover lifts -1px with `filter: brightness(1.06)` and a stronger glow. Used for "Play Again" in the result modal.
- **Focus:** all buttons share a 2px cyan outline at 2px offset.

### Keycaps (`kbd`)
- **Character:** tiny monospace key tokens that teach shortcuts without a manual.
- **Shape & color:** 5px radius, min-width/height 18px, padding 0 5px, 10px JetBrains Mono, muted ink, rgba(255, 255, 255, 0.06) fill, rgba(255, 255, 255, 0.1) border, `0 1px 0 rgba(0, 0, 0, 0.25)` lip. Non-interactive; never add hover or cursor styles.

### Pills and Chips
- **Mode pill:** 999px radius, padding 6px 12px, 11.5px/550 muted ink, rgba(255, 255, 255, 0.04) fill, hairline border; hidden below 640px.
- **Menu eyebrow:** 999px pill, padding 7px 14px, 11px/600 uppercase 0.18em cyan-soft text, rgba(47, 230, 214, 0.08) fill, rgba(47, 230, 214, 0.22) border, 14px spark icon.
- **AI chip / symbol chip:** AI chip is 5px radius, 9.5px/700 uppercase cyan-soft on cyan tint; symbol chip is 19px square, 6px radius, 10px/700 mono in coral-soft (X) or cyan-soft (O) with matching tinted border.

### Player Cards
- **Character:** frosted side panels that act as living scoreboards for each player.
- **Shape & color:** 24px radius, padding 20px 18px 18px, glass gradient fill, 1px hairline, 18px backdrop blur, card shadow. Accent custom properties (`--accent`, `--accent-soft`, `--glow`) switch per symbol: coral for X, cyan for O. A 54px circular avatar holds a disc at full size; name 15px/650; role line 11.5px muted; status row 12px/550.
- **States:** active lifts -3px, tints border with accent at 62%, adds accent glow and shows a radial accent wash behind the header; status dot turns accent with 12px glow and pulses; status copy uses accent-soft. Winner switches border/status to gold with gold glow. Timer value is 26px mono tabular; at ≤10s while active it turns #ff8790 and pulses opacity. Timer track is 5px, 999px radius, with an accent gradient fill and glow that animates width over 0.2s linear.

### Board
- **Character:** a lit, recessed display case with glossy pieces; the visual anchor of the app.
- **Frame:** max-width 610px, padding 18px, 32px radius, navy gradient with an iris radial sheen, 1px periwinkle border, board shadow, and a subtle corner sheen overlay at z-index 4.
- **Labels:** a grid matching the board columns; 12px/500 JetBrains Mono dim ink; active column turns text ink, lifts -1px, and gains a 14px cyan text glow.
- **Cells:** 1:1 aspect ratio, 50% radius, dark radial gradient, cell recess shadow, 0.35s shadow transition. Winning cells animate an inset gold ring and outer gold glow over 1.45s, with discs brightened and saturated.
- **Discs:** 86% of cell, 50% radius, radial-gradient body, inner bottom shadow, inner top highlight, outer drop shadow (`0 9px 18px rgba(0, 0, 0, 0.4)`), and accent glow. Dropping discs use the 0.4s drop-in animation; ghost discs are 34% opacity with a white inset ring, no gloss, saturation 0.85, and a 1.8s float.
- **Column overlay buttons:** transparent, 20px radius, filling the cell area; hover/active show a faint cool blue wash (`rgba(125, 211, 252, 0.1)` to 0.015) with an inset ring; full columns warn with a faint coral wash; focus-visible uses a 2px cyan outline at -2px inset. They carry `aria-label="Drop in column N"`.

### Toast
- **Character:** a floating pill of confirmation or warning above the bottom edge.
- **Shape & color:** 999px radius, padding 11px 18px, 13px/550 text, rgba(13, 21, 47, 0.94) fill, hairline-strong border, 16px backdrop blur, toast shadow, `role="status"`. Error tone switches to rgba(42, 16, 28, 0.94) fill, rgba(255, 95, 109, 0.48) border, #ffc8cc text. Enters from 10px below over 0.25s and auto-dismisses after 2.6s.

### Result Modal
- **Character:** a celebratory glass card over a blurred dark scrim.
- **Backdrop:** fixed full-screen, rgba(3, 6, 16, 0.64) with 9px blur and 0.25s fade; centers a `min(440px, 100%)` card with 24px outer padding.
- **Card:** 28px radius, padding 34px 32px 28px, glass gradient fill, 1px hairline, modal shadow, 0.32s rise-and-scale entrance. Contents: 62px emblem tile (20px radius) with gold tint and trophy icon for wins, or cyan tint and spark icon for draws; 11px/650 uppercase gold eyebrow at 0.2em; 34px/700 title; 14px muted subtitle; two-column action grid with primary "Play Again" and ghost "Main Menu" (12px 14px padding, 13px text, 11px gap).
- **States:** draw swaps eyebrow and emblem to cyan and marks the emblem with `.draw`.

## Do's and Don'ts

### Do:
- **Do** keep coral locked to X / Player 1 and cyan locked to O / Player 2, with gold (#ffd166) strictly for victory.
- **Do** layer midnight gradients, ambient glow orbs, and translucent glass panels with 18–24px backdrop blur for primary surfaces.
- **Do** put a 1px hairline (rgba(148, 175, 255, 0.14)) on glass containers and step to rgba(148, 175, 255, 0.3) on hover.
- **Do** use the cyan focus ring (2px solid, 2px offset; -2px inset on column buttons) on every interactive control.
- **Do** set UI and display copy in Space Grotesk and timers, column labels, symbol chips, and keycaps in JetBrains Mono.
- **Do** keep discs glossy and dimensional with radial gradients, a top-left specular highlight, inset bottom shadow, and a 9px drop shadow.
- **Do** let motion stay cinematic and ambient (orb drift, pulsing active dots, 0.4s drop-in, gold win glow) while collapsing all animation under `prefers-reduced-motion`.

### Don't:
- **Don't** use flat monochrome minimalism, white panels, or high-key light surfaces; the dark staged atmosphere is the identity.
- **Don't** swap coral and cyan roles or reuse player accents for non-game decoration.
- **Don't** use square corners on cards, panels, or controls (minimum 12px on controls, 20px on cards).
- **Don't** apply accent glow to inactive elements; glow always signals state.
- **Don't** set headings, labels, or buttons in JetBrains Mono, or data readouts in Space Grotesk.
- **Don't** introduce a third font family or replace the existing font pair without a system update.
- **Don't** let chrome crowd the board: keep the 610px playfield dominant and hide the mode pill, player roles, and hint bar at ≤640px.
