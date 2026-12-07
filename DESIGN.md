---
version: alpha
name: leonardcl-com
description: Visual system of leonardcl.com, Leonard Christopher Limanjaya's personal site (React 18, Vite 5, Tailwind 3.4). A warm bone-paper page with near-black ink, a Fraunces serif display voice, Inter body text and JetBrains Mono labels. One ultramarine accent carries links, focus of attention and data; a pink blush is the second voice, used for italic title words, diamonds and quote marks. Corners are square, depth is hairlines and a faint paper grain, and the motion is quiet, once-only and gated to mouse devices for hover.

colors:
  primary: "#3538CD"
  primary-dim: "#8A8CE0"
  secondary: "#D6336C"
  neutral: "#FAF9F5"
  ink: "#191918"
  ink-muted: "#6B6A64"
  hairline: "#E6E4DC"
  hairline-strong: "#C9C7BD"
  graph-line: "#D9D7CD"
  code-surface: "#F0EFE9"
  on-ink: "#FAF9F5"

typography:
  display-hero:
    fontFamily: "Fraunces, ui-serif, Georgia, serif"
    fontSize: 96px
    fontWeight: 500
    lineHeight: 0.95
    letterSpacing: -0.025em
  display-page:
    fontFamily: "Fraunces, ui-serif, Georgia, serif"
    fontSize: 72px
    fontWeight: 500
    lineHeight: 1.02
  headline-section:
    fontFamily: "Fraunces, ui-serif, Georgia, serif"
    fontSize: 60px
    fontWeight: 500
    lineHeight: 1.25
  headline-row:
    fontFamily: "Fraunces, ui-serif, Georgia, serif"
    fontSize: 30px
    fontWeight: 500
    lineHeight: 36px
  title:
    fontFamily: "Fraunces, ui-serif, Georgia, serif"
    fontSize: 24px
    fontWeight: 500
    lineHeight: 32px
  lead-serif:
    fontFamily: "Fraunces, ui-serif, Georgia, serif"
    fontSize: 24px
    fontWeight: 300
    lineHeight: 1.625
  wordmark:
    fontFamily: "Fraunces, ui-serif, Georgia, serif"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.025em
  body-lg:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: 20px
    fontWeight: 400
    lineHeight: 1.625
  body-article:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.85
  body-md:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.625
  body-sm:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.625
  label-button:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
  label-md:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
  label-kicker:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0.25em
  label-eyebrow:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: 11px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.3em
  label-micro:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: 10px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.2em
  code:
    fontFamily: "JetBrains Mono, monospace"
    fontSize: 0.9em
    fontWeight: 400

rounded:
  none: 0px
  code: 3px
  sm: 4px
  full: 9999px

spacing:
  gutter: 24px
  gutter-sm: 40px
  section: 64px
  section-sm: 96px
  nav-height: 56px
  scroll-offset: 80px
  site-max: 72rem
  header-gap: 40px
  header-gap-sm: 56px
  row: 32px
  row-md: 40px
  card: 32px
  card-sm: 40px

components:
  page:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.ink}"
    typography: "{typography.body-md}"
  top-nav:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.label-md}"
    height: 56px
  top-nav-link-active:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.ink}"
    typography: "{typography.label-md}"
  nav-wordmark:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.ink}"
    typography: "{typography.wordmark}"
  scroll-progress:
    backgroundColor: "{colors.primary}"
    height: 2px
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-ink}"
    typography: "{typography.label-button}"
    rounded: "{rounded.none}"
    padding: 12px 20px
  button-primary-hover:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-ink}"
  button-outline:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.ink}"
    typography: "{typography.label-md}"
    rounded: "{rounded.none}"
    padding: 6px 12px
  button-outline-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-ink}"
  menu-toggle:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.ink}"
    typography: "{typography.label-md}"
    rounded: "{rounded.none}"
    padding: 10px 16px
  text-link:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.ink}"
    typography: "{typography.label-button}"
  text-link-hover:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.primary}"
  hero-kicker:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.primary}"
    typography: "{typography.label-kicker}"
  hero-name:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.ink}"
    typography: "{typography.display-hero}"
  hero-tagline:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.body-lg}"
  section-eyebrow:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.label-eyebrow}"
  section-diamond:
    backgroundColor: "{colors.secondary}"
    size: 6px
  section-title:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.ink}"
    typography: "{typography.headline-section}"
  section-title-italic:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.secondary}"
    typography: "{typography.headline-section}"
  about-lead:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.ink}"
    typography: "{typography.lead-serif}"
  work-row:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.ink}"
    typography: "{typography.headline-row}"
    rounded: "{rounded.none}"
    padding: 40px 0px
  work-row-hover:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.primary}"
  work-meta:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.label-md}"
  timeline-item:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.ink}"
    typography: "{typography.title}"
  timeline-date-career:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.primary}"
    typography: "{typography.label-md}"
  timeline-dot:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.primary}"
    rounded: "{rounded.full}"
    size: 12px
  publication-row:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.ink}"
    typography: "{typography.title}"
    padding: 28px 0px
  blog-card:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.ink}"
    typography: "{typography.title}"
    rounded: "{rounded.none}"
    padding: 40px
  blog-tag:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.secondary}"
    typography: "{typography.label-eyebrow}"
    rounded: "{rounded.full}"
    padding: 4px 10px
  article-body:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.ink}"
    typography: "{typography.body-article}"
  article-link:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.primary}"
    typography: "{typography.body-article}"
  article-code:
    backgroundColor: "{colors.code-surface}"
    textColor: "{colors.ink}"
    typography: "{typography.code}"
    rounded: "{rounded.code}"
    padding: 0.15em 0.4em
  footer:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.label-md}"
    padding: 96px 40px
  footer-column-label:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.ink}"
    typography: "{typography.label-eyebrow}"
  text-selection:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-ink}"
  scrollbar-thumb:
    backgroundColor: "{colors.hairline-strong}"
    rounded: "{rounded.sm}"
    width: 8px
  divider:
    backgroundColor: "{colors.hairline}"
    height: 1px
  skill-graph-edge:
    backgroundColor: "{colors.graph-line}"
    textColor: "{colors.ink}"
  unused-accent-dim:
    backgroundColor: "{colors.primary-dim}"
---

# leonardcl.com design system

The visual system of leonardcl.com, written from the repo's `tailwind.config.js`, `src/index.css`, `src/components/v2/*` and the blog stylesheet on 2026-11-08. If this file and the site's CSS ever disagree, the CSS wins: fix this file.

## Overview

leonardcl.com is a one-page portfolio plus a blog and eight small playground pages. It reads like a quiet engineering notebook printed on warm paper: a bone background (`{colors.neutral}`, Tailwind `bone`, #FAF9F5) with a 3.5% fractal-noise grain fixed over the whole viewport, near-black ink text (`{colors.ink}`, #191918), and a faint dot grid behind the hero that lights up in the accent colour under the cursor.

The voice is set by three type families with fixed jobs. **Fraunces**, a soft optical-size serif, carries every name, title and lead paragraph, often with one word in light italic. **Inter** carries running text. **JetBrains Mono** carries everything that behaves like metadata or a control: nav links, buttons, dates, tags, eyebrows, numbers. Lowercase mono labels ("email me", "github", "menu") are part of the personality.

Colour is restrained. One ultramarine (`{colors.primary}`, Tailwind `accent`, #3538CD) means "this is live": links on hover, the active nav item, the scroll progress bar, the hero kicker, career dates, text selection. One blush pink (`{colors.secondary}`, Tailwind `blush`, #D6336C) is the human, second voice: the italic word in each section title, the small rotated diamond before every eyebrow, quote marks, education dates. Nothing else on the page is saturated.

**Key characteristics**
- Warm bone canvas with grain, never pure white.
- Serif display at weight 500, with a light (300) italic word in blush for contrast inside the same heading.
- Mono lowercase for every control and every piece of metadata.
- Square corners everywhere; the only round shapes are dots, the blog tag pill and inline code.
- Hairline borders (`{colors.hairline}`) and whitespace do the structuring; there are no filled cards on the home page.
- Motion is a short rise on first view, a few decorative loops that pause off screen, and hover effects that exist only for a mouse. Experience is scrubbed by scroll too: the line fills to the reading line, and a sticky panel's numerals and stipple map follow the role being read. Selected Work is scrubbed by scroll: each frame wipes open (clip-path) as it enters, its picture settles from 1.06 and drifts up to 24px slower than the frame, its loop plays only on screen; a mouse gets a 1.03 zoom and a "view ↗" label that follows it. Reduced motion: posters only, nothing moves.

## Colors

The Tailwind theme (`tailwind.config.js`, `theme.extend.colors`) defines seven colours. The YAML names map to them as shown.

### Brand
- **Ultramarine / Primary** (`{colors.primary}`, Tailwind `accent`, #3538CD): links on hover, active nav underline, the 2px scroll progress bar, hero kicker, career timeline line and dates, publication years, lit hero dots, `::selection` background, scrollbar thumb on hover, bold text inside blog articles. Contrast on bone 7.67:1.
- **Accent Dim** (`{colors.primary-dim}`, Tailwind `accentdim`, #8A8CE0): defined in the theme but used by no component. See Known Gaps.
- **Blush / Secondary** (`{colors.secondary}`, Tailwind `blush`, #D6336C): italic word in section titles and the footer heading, the 6px rotated diamond before eyebrows, hero quote marks, the education timeline line, blog tag pill text, the "·" separators in the footer motto, link hover inside articles, the italic "0" of the 404 page, the pulsing diamond of the route loader. Contrast on bone 4.38:1, which passes for large text only.

### Surface
- **Bone / Neutral** (`{colors.neutral}`, Tailwind `bone`, #FAF9F5): page background, set three times (inline on `<html>` and `<body>`, and `!important` in `index.css`) so no white flash shows before CSS loads; also `theme-color`, scrollbar track and the fill inside timeline dots. The nav uses it at 85% opacity with `backdrop-blur-md`; blog cards at 60% with `backdrop-blur-sm`.
- **Code Surface** (`{colors.code-surface}`, #F0EFE9): inline `code` and `pre` blocks in blog articles only.
- **On Ink** (`{colors.on-ink}`, #FAF9F5): the same bone, used as text on ink and on ultramarine fills.

### Text
- **Ink** (`{colors.ink}`, Tailwind `ink`, #191918): headings, body in articles, primary button fill. Contrast on bone 16.70:1. Opacity variants appear in a few places: `ink/90` (About lead), `ink/70` (footer motto).
- **Ink Muted** (`{colors.ink-muted}`, Tailwind `inkmuted`, #6B6A64): body copy on the home page, nav links at rest, metadata, eyebrows, footer links. Contrast on bone 5.15:1.

### Lines
- **Hairline** (`{colors.hairline}`, Tailwind `line`, #E6E4DC): every border and divider: nav bottom edge, section rules, work and publication row separators, thumbnails, blog card border, article image and `pre` borders, `hr`.
- **Hairline Strong** (`{colors.hairline-strong}`, #C9C7BD): the resting 1px underline of `.u-link`, the scrollbar thumb and the Firefox scrollbar colour.
- **Graph Line** (`{colors.graph-line}`, #D9D7CD): edges of the hero skill constellation (`SkillConstellation.tsx`).

### Decorative tints
These live in component code, not in the theme, and are listed so nobody re-invents them: blobs are `accent/10` and `blush/10` radial pools; hero dots are ink at 8% and 4%, lit dots ultramarine at 55% and 25%; the work-row hover wash is ultramarine at 4%.

## Typography

### Families
Loaded from Google Fonts in `index.html`, non-blocking (`media="print"` swapped to `all` on load, `display=swap`):
- **Fraunces** (variable: optical size 9 to 144, weight 300 to 700, roman and italic). Tailwind `font-display`.
- **Inter** (variable: optical size 14 to 32, weight 300 to 700, roman and italic). Tailwind `font-sans`, the default on `.App`.
- **JetBrains Mono** (weight 300 to 700, roman and italic). Tailwind `font-mono`.
- **Quicksand** is also requested and mapped to `font-quicksand`, but no component uses it. See Known Gaps.

Fallbacks are Tailwind's default serif, sans and mono stacks.

### Scale

| Token | Family | Size | Weight | Line height | Tracking | Where |
|---|---|---|---|---|---|---|
| `{typography.display-hero}` | Fraunces | `clamp(2.75rem, 7.2vw, 6rem)`, so 44px to 96px | 500; middle line italic 300 | 0.95 | -0.025em | Hero name, three stacked lines |
| `{typography.display-page}` | Fraunces | 48px, 72px from `sm` | 500; second line italic 300 blush | 1.02 | 0 | Blog index title |
| `{typography.headline-section}` | Fraunces | 36px, 60px from `sm` | 500 | 1.25 | 0 | Section titles, footer "Contact" |
| `{typography.headline-row}` | Fraunces | 24px, 30px from `sm` | 500 | 36px | 0 | Work row titles |
| `{typography.title}` | Fraunces | 20px, 24px from `sm` | 500 | 32px | 0 | Timeline titles, publication titles (18px to 20px) |
| `{typography.lead-serif}` | Fraunces | 20px, 24px from `sm` | 300 | 1.625 | 0 | About lead |
| `{typography.wordmark}` | Fraunces | 18px | 600 | 28px | -0.025em | "leonard**cl**." with `cl` in ultramarine and the dot in blush |
| `{typography.body-lg}` | Inter | 18px, 20px from `sm` | 400 | 1.625 | 0 | Hero tagline |
| `{typography.body-article}` | Inter | 17px (1.0625rem) | 400 | 1.85 | 0 | Blog article body |
| `{typography.body-md}` | Inter | 16px | 400 | 1.625 | 0 | Default body, project descriptions |
| `{typography.body-sm}` | Inter | 15px | 400 | 1.625 | 0 | About notes, timeline bullet points |
| `{typography.label-button}` | JetBrains Mono | 14px | 400 | 20px | 0 | Hero buttons and text links |
| `{typography.label-kicker}` | JetBrains Mono | 12px, 14px from `sm` | 400 | 20px | 0.25em, uppercase | Hero kicker, ultramarine |
| `{typography.label-md}` | JetBrains Mono | 12px | 400 | 16px | 0 to 0.025em | Nav links, dates, tags, row numbers, footer links |
| `{typography.label-eyebrow}` | JetBrains Mono | 11px | 400 | 16px | 0.3em, uppercase | Section eyebrows, blog tag (0.2em) |
| `{typography.label-micro}` | JetBrains Mono | 10px | 400 | 16px | 0.2em, uppercase | Reward-signal caption |
| `{typography.code}` | JetBrains Mono | 0.9em | 400 | inherit | 0 | Inline code in articles |

Blog article headings (`markdown-styles.module.css`) are Fraunces 500: h1 2.5em / 1.1, h2 1.75em / 1.2, h3 1.35em. Bold inside articles is weight 600 in ultramarine; blockquotes are italic ink-muted with a 2px blush left rule.

### Principles
- Serif for names and titles, sans for reading, mono for anything a reader scans or clicks. Do not swap these roles.
- Emphasis inside a heading is a light italic word in blush, not bold.
- Mono labels are lowercase in running UI ("email me", "contact", "menu") and uppercase only when tracked wide as an eyebrow or kicker.
- On touch screens every `input`, `select` and `textarea` is forced to 16px so iOS does not zoom on focus.

## Layout

- **Container:** `max-w-site` = 72rem (1152px), centred, with 24px side padding (`px-6`) that grows to 40px from 640px (`sm:px-10`). The blog article column is narrower, `max-w-3xl` (48rem).
- **Section rhythm:** 64px top and bottom (`py-16`), 96px from `sm` (`py-24`). Section headers sit 40px above their content, 56px from `sm`.
- **Nav:** fixed, 56px tall (`h-14`); `scroll-padding-top: 80px` keeps anchored headings clear of it. The hero adds 96px top padding (`pt-24`) for the same reason; the blog index adds 144px (`pt-36`).
- **Grids:** hero `6fr / 6fr` from `lg` with a 40px gap; About `4fr / 8fr` from `lg` with a 64px gap (the lead, bio and now lines left; the four domain cards right, 2-up from `sm`); Selected Work: LUMINA and Batara as feature rows, media `3fr / 2fr` (about 60%) on alternating sides from `md` with a 56px gap, then the other projects as a two-column card grid (figure on top, an odd last card spans both columns, figure beside the text); every figure is a 16:9 frame in full colour, paper figures whole on their own paper white (#FBF9F7); Experience and Education `7fr / 5fr` from `lg` with a 64px gap (both timelines left, one shared sticky panel right; Education's header sits in the left column); publications `150px / 1fr` from `sm` with a 40px gap; footer link columns 3-up from `sm`.
- **Rows, not cards:** Experience and Publications are lists separated by hairlines; publication rows 28px. Work's two feature rows keep the hairlines (40px padding, 64px from `md`); its other projects are cards.
- **Spacing scale:** Tailwind's default 4px scale. The values that recur are 24, 32, 40, 56, 64 and 96px; the YAML `spacing` block records those.

## Elevation & Depth

The home page is flat. Depth comes from three quiet layers instead of shadows:

| Layer | Treatment | Where |
|---|---|---|
| Paper grain | Fixed SVG fractal noise at 3.5% opacity, `z-index: 9999`, `pointer-events: none` | Whole viewport, every page |
| Colour pools | `.blob` radial gradients in `accent/10` or `blush/10`, drifting on an 18s loop | Hero corners, footer corner, blog index |
| Frosted bar | `bg-bone/85` plus `backdrop-blur-md` and a hairline bottom border | Fixed nav |
| Hairlines | 1px `{colors.hairline}` | All structure |
| Tilt lift | `perspective: 900px`, inner content `translateZ(28px)` on hover, `shadow-xl` tinted `accent/5`, border to `accent/50` | Blog post cards only, mouse only |

The hero adds a faint 26px dot grid (ink at 8%) masked to fade at the edges, and a second grid of ultramarine dots visible only inside a 240px spotlight that follows the cursor through two CSS variables (`--mx`, `--my`).

## Shapes

| Token | Value | Use |
|---|---|---|
| `{rounded.none}` | 0px | Default for everything: buttons, thumbnails, rows, blog cards, the menu toggle |
| `{rounded.code}` | 3px | Inline code in articles |
| `{rounded.sm}` | 4px | Scrollbar thumb; a few controls inside playground pages |
| `{rounded.full}` | 9999px | Timeline dots, the blog tag pill, sliders and markers in playground pages |

Other recurring shapes: the **diamond**, a 6px square rotated 45 degrees in blush, marks every section eyebrow and the blog article header (a 10px version pulses on the route loader); the **↗ arrow** marks external links; line icons are 24×24, stroke 1.6, round caps and joins, `currentColor` (`Icons.tsx`); section titles no longer carry one.

Project pictures are real artifacts of each project (a paper or report figure printed onto the bone paper with a multiply blend, a screenshot, a photo), exported at 16:10 (960×600 WebP in `src/assets/work/`) and shown uncropped at 16:10, in greyscale on desktop and turning to colour with a 1.04 scale on hover. Each carries a mono `fig. 01 · <source>` caption, as the Playground tiles do. Never an AI-generated picture.

## Components

### Navigation
**`top-nav`**: fixed bar, 56px, bone at 85% with blur and a hairline bottom border. Left: the Fraunces wordmark (`nav-wordmark`). Right from `md`: lowercase mono links at 12px in ink-muted, 28px apart; the link for the section under the middle of the screen turns ink (`top-nav-link-active`, `aria-current="location"`), and one 1px ultramarine underline slides between the links as you scroll (500ms, transform only; it fades out in place where no link is active). A `contact` outline button closes the row. Under the bar sits **`scroll-progress`**, a 2px ultramarine line whose `scaleX` follows page scroll.

**Phone menu**: below `md` a `menu` / `close` toggle (`menu-toggle`, hairline border, 10px by 16px padding) opens a full-width list of 14px mono rows, each 14px padded with a hairline between, dropping in with a 30ms stagger. The active row is ultramarine. Escape closes it.

### Buttons and links
**`button-primary`** ("email me"): ink fill, bone text, mono 14px, 12px by 20px padding, square, 1px ink border. Hover fills ultramarine; press scales to 0.97. 150ms ease-out on colour, border and transform. The 404 page's "back to home" is the same button in 12px uppercase mono with 0.2em tracking and 12px by 24px padding.

**`button-outline`** ("contact" in the nav): 1px ink border, ink text, mono 12px, 6px by 12px padding. Hover inverts to ink fill and bone text.

**`text-link`** (`.u-link`): mono or body text with a 1px `{colors.hairline-strong}` underline 4px below. On mouse hover a 2px blush-to-ultramarine gradient sweeps across it, the text turns ultramarine and lifts 2px (0.5s, `cubic-bezier(0.22, 1, 0.36, 1)`).

Plain footer and metadata links are mono 12px ink-muted and turn ultramarine on hover. On touch they get 8px vertical padding (`[@media(pointer:coarse)]:py-2`) for a bigger target.

### Hero
**`hero-kicker`** (role and location, mono, uppercase, 0.25em tracking, ultramarine) → **`hero-name`** (three Fraunces lines; "Christopher" in light italic) → **`hero-tagline`** (Inter 18 to 20px, ink-muted, max 36rem) → the button row. From `lg` the right half holds the interactive skill constellation; below `lg` it is replaced by one static mono line of capabilities.

### About domain cards
About splits `4fr / 8fr` from `lg`. Left: the serif lead, the bio, then three mono "now" lines (12px, an ultramarine 6px dot, an ink-muted label 72px wide, the value in ink). Right: four equal cards (Software Development, Artificial Intelligence, Robot Development, Electrical Engineering), no box. Each card is a column: a still 32px line icon in ultramarine or blush (alternating) and a Fraunces title (22px at `lg`, one line), then a 1px left rule holding the note in `body-sm` and, pinned to the bottom, a row of proof chips (mono 12px, ultramarine, hairline border, trailing →) that jump to the proof on this page (a Selected work row by its `#work-<slug>` id, the Playground, Publications or Experience), so the chip rows of cards side by side share a top line. The cards arrive as a 2x2 diagonal (0, 90, 90, 180ms). Mouse hover or keyboard focus only turns the rule ultramarine and underlines the chip labels; nothing lifts or loops. Every chip names a fact already on the page.

### Section header
**`section-eyebrow`** row: blush diamond (`section-diamond`), a lowercase personal question in uppercase-tracked mono ("what have i created?"), a hairline rule filling the row, and a still line icon. Below it the **`section-title`** in Fraunces with the last word as **`section-title-italic`** (light italic blush). They arrive in order: the eyebrow fades up 8px (600ms), the rule draws from the left (800ms, +100ms), the title slides up out of an `overflow: hidden` mask (800ms, +120ms).

### Lists
**`work-row`**: full-width link. Two-digit mono number, Fraunces title with a ↗ that appears on mouse hover (always visible on touch), Inter description, mono `year · tags` line (`work-meta`), and a 260px greyscale 16:10 picture with its `fig.` caption from `md` (above the text on phones). Hover: title and number turn ultramarine and shift 4px right, a 4% ultramarine wash fades in behind the row, the thumbnail regains colour.

**`timeline-item`**: a 2px hairline track whose tone-coloured fill follows the reading line (40% down the viewport) as you scroll, a 12px bone dot with a 2px tone border centred on it that fills with the tone and a 4px halo while its item is the one being read, a mono date in the tone colour (an open end reads "2025 — now"; below `lg` the place follows in ink-muted, "2022 — 2025 · Busan, South Korea"), a Fraunces title (tone-coloured while read), the organisation on its own Inter ink-muted line, bullets with a hanging indent behind a 5px tone diamond at a 62ch measure, and the item's tools as mono 11px hairline chips (square, ink-muted), only words already in its bullets (Education has none: its one bullet is the list). From `lg`, items away from the reading line dim to 0.55, scrubbed. Mouse hover un-dims, lifts the text 2px over a 4% tone tint and fills the dot at 30%. Career uses ultramarine (`timeline-date-career`, `timeline-dot`); education uses a blush line and dot with ink-muted dates, since blush fails AA at 12px.

**`journey-panel`** (`ExperienceTimeline.tsx`, `JourneyMap.tsx`, from `lg` only, `aria-hidden`): one sticky panel beside both timelines (top 96px) for the role being read: a mono `experience · 02 / 04` index, its years in Fraunces numerals (60px to 84px, start year ink 500, "— end" light italic in the tone), the organisation in Fraunces 24px, the place in mono 12px. Under it a stipple map from Korea down to East Java (Natural Earth 1:50m at 0.5°, `journeyMask.ts` from `scripts/build-land-mask.mjs`), a plane tilted away from you with land dots in ink at 20% to 42% (darker toward you), a sparse faint sea grid and faded edges; the place being read glows as a pool of tone-coloured dots with a solid point, a country-level place (WaveAI: South Korea) lights the whole country with no point, a role with no known place lights nothing, and known cities are faint rings. An arc lifts off the plane from the previous city in reading order (as the footer's Seoul-Surabaya arc does) and the light rides it.

**`publication-row`**: mono year in ultramarine (shown once per year group), Fraunces title with ↗ when linked, Inter authors with a mono venue.

### Playground
**`playground-sheet`** (`Playground.tsx`, `src/data/playground.ts`): the eight demo pages as a hairline specimen sheet, `gap-px` on a `line` background with bone tiles, between Selected work and Experience, so the newest work is one scroll from the top. The two demos tied to published research (Breaking the fog, the RAG pipeline) take the wide slots: 3 of 6 columns from `lg`, full width on phones; the other six take 2 of 6 from `lg` and pair up on phones. Each **`play-tile`** is one link: a 16:10 media frame (hairline border, ultramarine at 40% and a 1.03 scale on mouse hover), a mono caption `fig. 01 · <kind>` (phones keep only the figure number on small tiles), a Fraunces title that turns ultramarine with the `work-arrow` →, and one Inter line (hidden on small tiles below `sm`).

Media is real: three tiles are recordings of the live demos (`src/assets/playground/*.mp4`, 640×400 H.264, crossfaded at the loop point, `preload="none"`), played only while 25% on screen; the rest are stills of the demos, and Play the air is an SVG of the 21 hand points it tracks. A `pause previews` text button stops every loop; under reduced motion they start paused.

### Blog
**`blog-card`**: hairline border, bone at 60% with a light blur, 32px padding (40px from `sm`), square. A **`blog-tag`** pill (1px border at `blush/30`, blush mono 11px uppercase), mono date and reading time, Fraunces 24px to 32px title, Inter excerpt, "read article →" in mono 14px. Mouse hover tilts the card in 3D and lifts its contents.

**`article-body`**: 48rem column, Inter 17px with 1.85 line height. **`article-link`**: ultramarine, 1px underline offset 3px, blush on hover. **`article-code`**: `{colors.code-surface}` with 3px corners; `pre` blocks add a hairline border and scroll horizontally. Images are capped at 32em and 90% width with a hairline border. Syntax colours come from highlight.js `a11y-light`; maths from KaTeX.

### Footer
**`footer`**: hairline top border, 96px vertical padding from `sm`. A plain Fraunces "Contact" title, the email as a `.u-link`, one Inter line on mentoring and ProjekinAja Studio, then three columns: wordmark, "elsewhere" links, "playground" links (`footer-column-label` headings: 11px uppercase mono tracked 0.3em like the section eyebrows, medium weight in ink, 12px above their links). External links end in ↗; internal links carry no arrow. Last line: copyright in 11px mono and the motto glyphs "悟 · 修 · 成" in Fraunces with blush dots.

**`footer-globe`** (`HandGlobe.tsx`, `globeCanvas.ts`): a stippled palm-up hand holds an Earth drawn on a canvas (device-pixel-ratio aware): 7,000 Fibonacci-sphere dots, land from Natural Earth 1:50m land (public domain; `scripts/build-land-mask.mjs`, 1° mask, no Antarctica), ocean dots faint, front dots larger and brighter toward you and the light, back hemisphere skipped; an atmosphere ring, a night side, a soft highlight, Seoul and Surabaya as pulsing blush points and a comet that runs the arc between them every 6 s. It spins slowly (slower on hover); fine pointers can drag it with inertia, and a drag never follows the link. The server page shows `public/globe-still.webp` (its first frame, `scripts/capture-globe-still.mjs`) until the canvas draws.

**`footer-embers`**: one vertical axis, computed from the hand's tracking joints (the mouth of the cup, midway between the thumb tip and the index fingertip), carries the globe, the embers and the scroll lift. Pixel embers swirl up from the palm's cup toward the globe: 40 alive at once (22 under 640px), each born at a random point in the cup and rising 60 to 110px over 2 to 4s on a helix round the axis (1 to 1.5 turns on the way up), through a funnel that opens upward, narrow in the cup and about the globe's width at the top, with a little per-ember jitter and wander so it is not a perfect spring. Seen slightly from above: the front of the swirl sits lower, larger and brighter, the back smaller and dimmer. Each is a crisp square on a 2px grid, growing as it rises (2px in the cup, 3 or 4px near the globe), with a faint square halo one size up; about one in five turns into a JetBrains Mono 0 or 1 for a moment. They flicker, fade in at birth and fade out at the end of their life or just below the globe's lower edge. Colours: mostly blush and a warm amber (#E07000, embers only, not a token), a few ultramarine at 0.7 alpha so their solid squares do not read as soot; plain stacking, because adding half-transparent colours turns muddy brown on the paper. A faint amber-to-blush glow sits in the palm under them. They are drawn on a canvas at a whole device-pixel ratio with `image-rendering: pixelated` (fixed pool, nothing allocated per frame), layered between the hand and the globe and driven by the globe's `useFrameWhileVisible` loop. Pointer parallax by layer (globe and orbit 14px, hand 4px, spring-smoothed, fine pointers only): the ember layer moves sideways with the globe, so the swirl stays centred under it, and up and down with the hand, so it keeps leaving the cup. As the footer scrolls in, the globe rises out of the palm (scroll-linked) and the embers fade in. All by transform and opacity, from cached offsets. Reduced motion: one still frame with six still pixels up the funnel, no parallax, no drag. `npm run check:ring` proves the axis (ember origin within 2px of the globe's centre x at four pointer positions).

**Motion elsewhere:** the page has two big motion moments, the hero and the footer; between them nothing loops or drifts on its own, and motion comes from scrolling or hovering. The hero constellation moves with the pointer by depth (big nodes more, labels follow), nodes near the cursor brighten and their edges draw in, and the dot grid drifts the other way more slowly; as the hero scrolls away its content eases up 48px and fades to 0.55, scrubbed with scroll (rAF-throttled, one transform and opacity). Reduced motion turns all of it off.

### Small system details
**`focus-ring`**: every focusable element shows a 2px ultramarine outline 3px outside it on keyboard focus (`:focus-visible` in `index.css`); `.u-link` also takes its hover underline and colour on focus. **`text-selection`**: ultramarine background, bone text. **`scrollbar-thumb`**: 8px WebKit scrollbar, hairline-strong thumb with 4px corners, ultramarine on hover; Firefox uses `scrollbar-width: thin` with the same colours. **`divider`**: 1px hairline.

## Do's and Don'ts

### Do
- Keep the canvas bone (#FAF9F5) with the grain overlay. Set it on `html` and `body` as well as in Tailwind so a slow load never flashes white.
- Use `{colors.primary}` for one meaning: live, active or linked. Use `{colors.secondary}` for one meaning: the personal second voice (italic words, diamonds, quote marks, education).
- Put names and titles in Fraunces 500, reading text in Inter, controls and metadata in lowercase JetBrains Mono.
- Separate content with hairlines and whitespace. Prefer a row list over a grid of cards.
- Keep corners square unless the shape is a dot or a pill tag.
- Gate every hover effect to mouse devices. Tailwind's `future.hoverOnlyWhenSupported` does this for `hover:` utilities; hand-written CSS uses `@media (hover: hover) and (pointer: fine)`.
- Give touch users the information hover would have shown (the ↗ on work rows stays visible on touch) and an `:active` opacity of 0.6 as press feedback.
- Use blush only at 24px and above, or as decoration, until its contrast gap is fixed.

### Don't
- Don't add a global `* { transition }`. It was removed on purpose; each element names the properties it animates.
- Don't start a new `requestAnimationFrame` loop by hand. Use `src/components/v2/useFrameWhileVisible.ts`, which only ticks while the element is on screen (a `display: none` element still runs a bare rAF loop).
- Don't drive per-frame or per-mousemove updates through React state. Write to a ref or a CSS variable, as the hero spotlight and nav progress bar do.
- Don't use pure white, pure black, a third saturated colour or gradients outside the existing link sweep, blobs and timeline lines.
- Don't round buttons, rows or thumbnails.
- Don't fade the hero name in from opacity 0: it is the largest paint, and `.rise-blur-visible` deliberately animates only position and blur so first paint is not held back.
- Don't use the Quicksand family or the legacy Tailwind keyframes (`float`, `moveLeft`, `fade`) for new work.

## Responsive Behavior

| Breakpoint (Tailwind default) | Width | Changes |
|---|---|---|
| base | under 640px | 24px gutters; 64px section padding; hero kicker breaks onto two lines; work thumbnail full width above the text; skills shown as a static mono line; one-column everything |
| `sm` | 640px | 40px gutters; 96px section padding; larger titles; publications get the 150px year column; footer links 3-up |
| `md` | 768px | Desktop nav replaces the menu toggle; work rows switch to text plus 260px greyscale thumbnail |
| `lg` | 1024px | Hero splits 6/6 and shows the skill constellation; About splits 4/8; footer link columns stay 3-up |

Touch handling (`index.css`): no tap highlight, `touch-action: manipulation` on links and controls (no double-tap delay), no font inflation, 16px form fields on coarse pointers, range sliders padded to a 27px touch height while the drawn track stays 3px.

## Motion

One easing family: `cubic-bezier(0.22, 1, 0.36, 1)` (a soft ease-out), also Tailwind's default and `ease-out` timing (`tailwind.config.js`). Springy pops (`cubic-bezier(0.34, 1.56, 0.64, 1)`) remain only in the hero constellation's node pop and the tic-tac-toe demo; the timeline dot no longer overshoots.

- **Scroll reveal** (`Reveal.tsx`, `.reveal`): opacity 0 and 16px down to resting, 0.7s, once, when 12% of the element is visible. Lists stagger with `transitionDelay` (60 to 100ms per item, capped at 240 to 320ms). `<Reveal parts>` keeps its box still and reveals its `[data-part]` children 80ms apart (12px rise, 600ms): Selected work rows bring in the title, the description, the meta line and the caption that way, while the picture wipes open left to right (`clip-path`, 800ms) and settles from 1.04 to 1.
- **Route transitions**: in-site links use react-router's `viewTransition` (View Transitions API; a plain navigation where unsupported). Routes load through the router's `lazy`, so the old page stays until the new one is ready; the page cross-fades (340ms), the nav (`view-transition-name: site-nav`) holds still, and a Playground tile's title grows into the demo page's H1 (`page-title`, 480ms, `PageTitle.tsx`), which then skips its own rise.
- **Hero entrance**: `.rise-blur` (30px rise, 6px blur, fade, 1.1s) staggered 100ms to 850ms; the name uses `.rise-blur-visible` with no fade so it counts as painted immediately.
- **Title mask**: section titles slide up 110% inside an `overflow: hidden` mask, 800ms after a 120ms wait for the eyebrow.
- **Timeline and journey panel** (one rAF-throttled passive scroll listener, transform and opacity only, positions measured on resize): the line's fill is scrubbed to the reading line; dots pop in at 0.2s on first view; the dot of the item being read lights (300ms); from `lg` the other items dim by distance. When the active role changes the panel's entries slide 16px and fade (opacity 280ms, transform 450ms) in the scroll direction, and the map's light glides along its arc over the next 14% of a screen of scrolling (or 60% of a short item), eased in the map's `useFrameWhileVisible` loop; the pool on the ground fades while the light is in the air. Reduced motion: the line is full, nothing dims, entries swap without moving and the map jumps.
- **Hover** (mouse only): 150ms for buttons, 300ms for title colour and shifts, 0.5s for the link underline sweep, 0.7s for thumbnail colour and scale.
- **Ambient loops** (hero and footer only): blobs 18s; the footer globe and embers; the hero constellation runs on `useFrameWhileVisible`, so it stops off screen and costs nothing on phones where it is hidden; the muted Playground recordings play only while on screen and stop with their pause buttons.
- **Phone menu**: rows drop 6px in 220ms with a 30ms stagger; closing is instant.
- **Scrolling**: `scroll-behavior: smooth` on `html`; hash links scroll into view after an 80ms delay on route change.
- **Reduced motion**: under `prefers-reduced-motion: reduce` every animation and transition is cut to 0.01ms and one iteration, smooth scroll is off, view transitions are instant, and every staged entrance (`.reveal`, header parts, `[data-part]`, the work wipe) is shown resolved; the JS loops and the hero scrub read `prefersReducedMotion()` once per mount.

```yaml
motion:
  ease-out: cubic-bezier(0.22, 1, 0.36, 1)        # reveals, hero, links, tilt, menu
  ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1)  # timeline dot, constellation node, tic-tac-toe cells
  duration-press: 150ms        # buttons: colour, border, scale 0.97
  duration-hover: 300ms        # title colour and shifts, icon nudges
  duration-menu: 220ms         # phone menu rows, 30ms stagger, no exit animation
  duration-link-sweep: 500ms   # .u-link underline
  duration-reveal: 700ms       # .reveal, 16px rise, once, threshold 0.12
  duration-hero: 1100ms        # .rise-blur / .rise-blur-visible, 30px rise, 6-8px blur
  duration-title-mask: 800ms         # after the eyebrow (600ms) and rule (800ms)
  duration-route: 340ms              # page cross-fade; shared title 480ms
  timeline: scroll-scrubbed fill; lit dot 300ms; panel entries 280ms fade / 450ms 16px slide; map glide over 14% of a screen
  stagger-list: 60-100ms per item, capped at 240-320ms
  ambient-loops: blob 18s (blog index, 404); demo videos only while 25% on screen
  reduced-motion: all animations and transitions 0.01ms, one iteration; smooth scroll off; reveals resolved; JS loops check prefersReducedMotion()
```

Easter eggs share the system: five quick clicks on the wordmark (or the Konami code) send a small RL agent on a bicycle across the screen (`RewardSignal.tsx`).

## Iteration Guide

1. Start from the Tailwind theme names (`bone`, `ink`, `inkmuted`, `line`, `accent`, `blush`) in code; the YAML names here are their spec-friendly aliases.
2. New section: wrap it in `max-w-site mx-auto px-6 sm:px-10 py-16 sm:py-24`, open with `SectionHeader` (eyebrow question, title, italic word, icon) and wrap its blocks in `Reveal`.
3. New list: hairline-separated rows with a mono number or date, a Fraunces title and Inter body.
4. New animation: decide whether it must run at all, gate hover to mouse, use the shared easing, register it under the reduced-motion rule, and use `useFrameWhileVisible` for anything per-frame.
5. Check contrast with a script before using a colour for small text.

## Known Gaps

- **Blush small text fails WCAG AA.** #D6336C on #FAF9F5 is 4.38:1 (AA needs 4.5:1 below 24px, or 18.66px bold). Education timeline dates moved to ink-muted (5.15:1) on 2026-12-07; blush is still used at 11px for the blog tag pill and the reward-signal caption.
- **`accentdim` (#8A8CE0) is defined but unused** (2.89:1 on bone, so it could not carry text anyway). It is listed as `{colors.primary-dim}` only to match the Tailwind config.
- **Quicksand is still loaded from Google Fonts** and mapped to `font-quicksand`, but nothing uses it. The Tailwind comment calls it "legacy pages"; those pages now use the v2 palette and fonts.
- **Unused keyframes**: Tailwind defines `riseIn`, `float`, `moveLeft` and `fade`; no component uses them. `App.css` still holds Vite starter rules (`.logo`, `.card`, `.read-the-docs`) that match nothing on the site.
- **Smooth scroll is declared twice** (`index.css` and `App.css`); harmless, but the second copy is redundant.
- **Lint warnings left on purpose:** `contrast-ratio` on `section-title-italic` and `blog-tag` (blush on bone, 4.38:1). The title word is 36px to 60px and passes the 3:1 large-text bar; the tag is 11px and is the real failure above.
- **`token-like-ignored` lint warning on `motion`:** the motion values sit in a fenced yaml block in the Motion section on purpose; the spec has no motion group, so the linter notes the block and ignores it.
- The linter's contrast check needs a solid background, so components that sit straight on the page list `{colors.neutral}` as their background even where the CSS sets none.
- **Menu toggle is under 44px.** Its code comment aims for a ~44px tap target, but 12px mono with a 16px line, 10px vertical padding and a 1px border comes to about 38px tall.
