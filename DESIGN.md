---
name: ANOTE
description: Czech medical reports written from the doctor–patient conversation. The site performs live transcription.
colors:
  primary: "#089999"
  primary-dark: "#067373"
  aqua: "#35c2d4"
  periwinkle: "#8e9bff"
  background: "#fbfcfc"
  surface: "#ffffff"
  mist: "#f2f6f6"
  border: "#e3eaea"
  ink: "#0a1214"
  ink-3: "#1b282b"
  text-secondary: "#4b5a5c"
  text-tertiary: "#5c6b6d"
  record: "#d9352b"
  app-record: "#3a9688"
  success: "#16a34a"
  error: "#dc2626"
  mint-tint: "#e3f6f3"
  lilac-tint: "#e9ebff"
typography:
  display:
    fontFamily: "Mona Sans, system-ui, sans-serif"
    fontSize: "clamp(2.9rem, 8.6vw, 6rem)"
    fontWeight: 560
    lineHeight: 0.98
    letterSpacing: "-0.035em"
    fontVariation: '"wdth" 112'
  headline:
    fontFamily: "Mona Sans, system-ui, sans-serif"
    fontSize: "clamp(2.4rem, 6vw, 4.8rem)"
    fontWeight: 560
    lineHeight: 0.98
    letterSpacing: "-0.035em"
    fontVariation: '"wdth" 112'
  title:
    fontFamily: "Mona Sans, system-ui, sans-serif"
    fontSize: "clamp(2.2rem, 4.4vw, 3.5rem)"
    fontWeight: 560
    lineHeight: 1.04
    letterSpacing: "-0.03em"
    fontVariation: '"wdth" 108'
  title-sm:
    fontFamily: "Mona Sans, system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 560
    lineHeight: 1.04
    letterSpacing: "-0.03em"
    fontVariation: '"wdth" 108'
  body-lead:
    fontFamily: "Mona Sans, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.625
  body:
    fontFamily: "Mona Sans, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.75
  body-sm:
    fontFamily: "Mona Sans, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "Mona Sans, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.01em"
  caption:
    fontFamily: "Mona Sans, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0.12em"
  wordmark:
    fontFamily: "Mona Sans, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 600
    letterSpacing: "0.02em"
    fontVariation: '"wdth" 118'
rounded:
  field: "16px"
  chip: "20px"
  panel: "24px"
  card: "28px"
  story: "32px"
  stage-sm: "36px"
  stage: "48px"
  pill: "9999px"
spacing:
  gutter: "20px"
  gutter-sm: "24px"
  stage-inset: "12px"
  stage-inset-sm: "20px"
  block: "64px"
  section: "112px"
  section-lg: "144px"
  subsection-lg: "160px"
components:
  pill-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    height: "44px"
    padding: "0 6px 0 20px"
  pill-ink-hover:
    backgroundColor: "{colors.ink-3}"
  pill-ink-lg:
    height: "56px"
    padding: "0 8px 0 24px"
  pill-light:
    backgroundColor: "rgba(255, 255, 255, 0.8)"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    height: "44px"
    padding: "0 20px"
  pill-light-hover:
    backgroundColor: "{colors.surface}"
  pill-white:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    height: "56px"
    padding: "0 8px 0 24px"
  pill-on-dark:
    backgroundColor: "rgba(255, 255, 255, 0.07)"
    textColor: "{colors.surface}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    height: "56px"
    padding: "0 24px"
  arrow-knob:
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    size: "32px"
  arrow-knob-lg:
    size: "40px"
  nav-bar:
    backgroundColor: "rgba(255, 255, 255, 0.55)"
    rounded: "{rounded.pill}"
    height: "60px"
    padding: "0 8px 0 20px"
  nav-bar-scrolled:
    backgroundColor: "rgba(255, 255, 255, 0.75)"
  segmented-control:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.pill}"
    padding: "6px"
  segmented-control-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
    height: "44px"
    padding: "0 24px"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.card}"
    padding: "24px"
  story-card:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
    rounded: "{rounded.story}"
    padding: "32px"
  floating-chip:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.chip}"
    padding: "16px"
  stage:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
    rounded: "{rounded.stage}"
    padding: "112px 24px"
  input:
    backgroundColor: "rgba(242, 246, 246, 0.6)"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "14px 16px"
  input-focus:
    backgroundColor: "{colors.surface}"
  accordion-item:
    backgroundColor: "{colors.mist}"
    rounded: "{rounded.panel}"
    padding: "20px 24px"
  accordion-item-open:
    backgroundColor: "{colors.surface}"
  tag:
    backgroundColor: "rgba(10, 18, 20, 0.05)"
    textColor: "{colors.text-secondary}"
    rounded: "{rounded.pill}"
    padding: "4px 12px"
  icon-pill:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "10px 24px 10px 10px"
---

# Design System: ANOTE

## Overview

**Creative North Star: "The Live Route"**

The site performs the product. Headlines write themselves in like live speech-to-text, and one teal ribbon, drawn by the scroll, leads the visitor from the spoken conversation to the finished report. Everything else stays quiet so those two moves read: an airy near-white ground with soft aurora fields of mint, aqua and lilac, near-black ink for type, and the teal of the app icon's ring as the one brand voice.

The world has two materials. The light one is white cards and floating white UI chips, tilted a degree or two, with long soft shadows on the aurora ground. The dark one is ink: rounded story cards and full-width ink stages that frame proof (the demo video), close a page (the CTA band) or end the site (the footer with its giant ANOTE wordmark). Controls are pills. The primary pill is black, and a round spectrum knob carries its arrow. Persuade pages (home, pricing, report types, security, demo) run at low density: one statement per band of the viewport, set in big semi-expanded display type. Read pages (/obory, /clanky, FAQ, legal) use the same type and colour in one quiet left-aligned column.

The direction contract explicitly refuses the category's usual landing page: a split hero with a badge row, three equal icon cards and a zig-zag feature list. Proof is the working product (the live demo phone, real app screenshots, the sample report), never decoration.

**Key Characteristics:**
- One family, Mona Sans. Display type runs semi-expanded at weight 560. Text stays at normal width.
- Headings type in by animating colour only, so every character paints on the first frame.
- One scroll-drawn ribbon in the teal → aqua → periwinkle spectrum. The spectrum stays rare everywhere else.
- Black pills with a round spectrum knob. White pills on dark stages.
- Dark ink story cards paired with tilted white chips that show the app's UI.
- Long, soft, ink-tinted shadows on light surfaces. Radial aqua glows on dark ones.
- Everything is round: pills, 20–48px containers, circles for icons and knobs.

## Colors

Ink on air with one teal voice. A three-stop spectrum appears only where something moves or leads.

### Primary
- **Ring Teal** (#089999): the app icon's ring, and binding for the brand. Used for the ring in the logo, the second line of the hero h1, the type-in caret, the focus outline (2px, 3px offset), the slider fill, list markers, icons on the light ground and the first stop of the spectrum. It measures 3.48:1 on white, so as text it only works at large sizes.
- **Deep Ring Teal** (#067373): teal at text size. Used for Czech report abbreviations (NO, RA, FA), the doctor speaker tag, tick glyphs, icons inside mist discs and source links. It measures 5.66:1 on white and 5.2:1 on mist.

### Secondary
- **Signal Aqua** (#35c2d4): the spectrum's middle stop. Also used for the waveform bars (teal to aqua), radial glows on ink (rgba(53, 194, 212, 0.2–0.4)), the "generating" status on the dark report panel and the text selection highlight at 28%.
- **Periwinkle** (#8e9bff): the spectrum's last stop. Also used for the patient speaker tag (15% tint), the cloud-mode route segment and glows on ink. Periwinkle *text* on light ground is #4d58c4 (5.3:1 on its tint). On ink it is #aab3ff. The deeper indigo tones #3b45a8 (active "Cloud" segment) and #6f7cf0 (cloud transcriber disc) belong only to the mode switch.

### Neutral
- **Clinic Air** (#fbfcfc): the page ground behind everything.
- **Chart White** (#ffffff): cards, chips, light pills, focused inputs, the white half of the light/dark pairs.
- **Teal Mist** (#f2f6f6): quiet fills. Used for closed accordion rows, icon discs, the slider value badge, inactive selector chips, inputs at rest (60%), the disclaimer box (70%) and table heads.
- **Hairline** (#e3eaea): 1px borders on cards, pills, inputs and dividers. Floating chips use the slightly lighter #e8eeee.
- **Night Ink** (#0a1214): all headings and UI text, primary pills, story cards, stages and the footer. `text-primary` is an alias of the same value.
- **Lifted Ink** (#1b282b): the hover state of ink pills.
- **Slate** (#4b5a5c): body copy and leads (7:1 on the ground).
- **Faded Slate** (#5c6b6d): placeholders, slider scale ends and the arrows between workflow steps. It measures about 5.6:1 on white and 5.1:1 on mist.
- **Mint Wash** (#e3f6f3) and **Lilac Wash** (#e9ebff): alternate card tones in the template marquee and the visit-type grid, rotated with white and ink cards.

White on ink uses a fixed ladder of opacities: 100% for headings, 85% for emphasis, 70% for body (9.5:1), 60% for links (7.2:1) and 50% for notes (5.3:1).

### Status
- **Record Red** (#d9352b): the recording dot, the stop button and the microphone node in the mode diagram.
- **App Record Green** (#3a9688): the app's own record button, mirrored in the hero demo phone and the "Nahrát" step pills. It is a literal in components, not an `@theme` token.
- **Success** (#16a34a) for the "copied" tick. **Error** (#dc2626) for field errors and failed requests.

### Named Rules
**The Three Forms Rule.** The spectrum (`linear-gradient(100deg, #089999 0%, #35c2d4 52%, #8e9bff 100%)`) takes three forms only. It is a **line** (the ribbon, its route segments in the mode switch, the connectors in the report showcase, the waveform bars). It is **letters in motion** (each typed character passes through it, then settles in ink). It is a **disc** (the arrow knob and the round icon discs that share its shape, 24–64px, always with an ink glyph). It never fills a surface, a border, static text, a card, a button body or a slider, and sliders fill solid teal.

**The Small Teal Rule.** Ring Teal is 3.48:1 on white. Any teal text under 24px (or under 18.66px bold) is Deep Ring Teal.

**The Tinted Ink Rule.** Dark means #0a1214, a near-black that leans toward the teal, and every neutral leans the same way. No surface is pure black. The phone's dynamic island is hardware, not a surface.

## Typography

**Display Font:** Mona Sans, variable, width axis loaded (fallback system-ui, sans-serif)
**Body Font:** Mona Sans at normal width (100)
**Label Font:** Mona Sans, semibold

**Character:** One family does both jobs through its width axis. Display type runs semi-expanded at weight 560 with tight tracking, which makes headlines broad, calm and confident. Text drops back to normal width so long Czech sentences stay compact and readable.

### Hierarchy
- **Display** (560, width 112, tracking -0.035em, leading 0.98): the hero h1 at clamp(2.9rem, 8.6vw, 6rem) and page-header h1s at clamp(2.8rem, 7.4vw, 5.6rem). Big result numbers use it too: the calculator's hours at clamp(4.5rem, 9vw, 7rem) and the recording timer at 52px.
- **Headline** (same `.display` voice): section h2s at clamp(2.4rem, 6vw, 4.8rem), rising to 5rem for the home's largest section heads. Story-card h3s at clamp(2.4rem, 4.4vw, 3.6rem). Closing CTA headings. Hub h1s and article h1s at clamp(2.1rem, 5.4vw, 3.9rem).
- **Title** (560, width 108, tracking -0.03em, leading 1.04): sub-section heads inside a section at clamp(2.2rem, 4.4vw, 3.5rem), the comparison heading, content h2s at clamp(1.6rem, 3.2vw, 2.15rem) and legal h2s.
- **Title small** (same `.display-tight` voice, 22–28px): card titles (visit types 28px, marquee cards 26px, hub cards 1.55rem), demo panel titles (22px), the footer tagline and the mobile menu links (28px).
- **Lead** (400, 17–18px rising to 20px from 640px, leading 1.625, Slate): the one line under a display heading, capped at about 35–36rem.
- **Body** (400, 17px, leading 1.75, max 68ch): prose on Read pages. Cards and panels use 15–16px at leading 1.625.
- **Label** (600, tracking -0.01em): 15px in pills, 16px in large pills, 13–14px on chips, tags and selector chips.
- **Caption** (600, 12–13px, uppercase, tracking 0.12em): names a *container*, such as a panel ("Přepis", "Lékařská zpráva"), a footer column or the phone boundary in the mode diagram.
- **Wordmark** (`.wide`, width 118, 600): the ANOTE logo at 19px with +0.02em tracking, the giant footer wordmark at clamp(5rem, 21vw, 19rem) with -0.03em tracking and leading 0.8, and the short report codes (NO, RA, OA, FA).

**`.display` or `.display-tight`?** Use `.display` for the single biggest statement of a page or section: h1s, section h2s, story-card h3s, closing CTA headings and big numbers. Use `.display-tight` for anything subordinate that still speaks in the display voice: sub-section heads, card and panel titles, content h2s, menu links and the footer tagline. Its slightly narrower width and looser leading (1.04 against 0.98) suit smaller sizes and headings that wrap to three lines, where Czech carons on capitals (Ž, Ř, Č) need room. Both apply `text-wrap: balance`.

Use `.tabular` for every number that counts or aligns: timers, the calculator, slider values, phone numbers and dates.

### Named Rules
**The Typed Heading Rule.** Type-in (`TypeIn`) belongs to the hero h1, page-header h1s (`PageHeader`, the contact page, the /obory and /clanky hubs), the three "how it works" story-card h3s and the home page's closing CTA h2 (`BottomCTA` compact). Nothing else types in: other section h2s, the inner-page `CtaBand` headings, article h1s and card titles are static. Type-in animates `color` only. Every character is painted from the first frame, so the h1 stays the LCP element and search engines and screen readers read the finished heading.

**The One Family Rule.** Mona Sans only. The display voice comes from width (112 or 108) and weight 560, never from a second family or a system display face.

**The No Eyebrow Rule.** No small label sits above a display heading. The uppercase caption names a container. It never introduces a section heading.

## Layout

The spatial model is a centred column of bands, not a grid of tiles. Persuade sections centre their heading and lead, then open into one composition: the phone arc, story rows, the mode diagram, a marquee or the calculator. Read pages are left-aligned in a single column.

- **Containers:** 1180px for the nav and most sections. 1400px for dark stages. 72rem for the hero text and 64rem for page headers (both centred). A 50rem read column on /obory and /clanky, 46rem for legal pages. Prose is capped at 68ch, leads at about 35–36rem.
- **Gutters:** 20px, or 24px from 640px.
- **Rhythm:** 112px between sections (144px from 640px). The features section separates its three sub-blocks by 112px (160px from 640px). A heading sits 64–96px above its content. Page headers start 144px from the top (176px from 640px) to clear the fixed nav.
- **Two-column rows** (story rows, the mode switch, the marquee intro, the calculator) split about 1 : 1.05 from 1024px and stack below. Story rows alternate sides.
- **Breakpoints:** Tailwind defaults (640, 768, 1024, 1280). The hero arc shows three phones below 1024px and five above. The ribbon weaves left and right only when its row box is at least 960px wide; narrower, it becomes a centred spine running in the gaps between stacked cards. The demo video switches to 9:16 below 640px.
- **Mobile:** paired CTAs stack at full width (max 320px). Trust pills become a one-column list. The comparison table and content tables become one card per row.

### Named Rules
**The Stage Inset Rule.** Dark stages (demo video, CTA band, contact form, footer) never touch the viewport edge. They float 12px in (20px from 640px) with 36px corners (48px from 640px).

## Elevation & Depth

Depth is a hybrid. Tonal layering does the structure: the Clinic Air ground, Chart White surfaces on it, Teal Mist fills inside them, and ink as the inverse layer. Shadows add lift only to things that float. Every shadow is long and soft, offset downward with a negative spread and tinted from ink, never a grey or hard-edged drop. On ink, depth comes from light, not shadow. The aurora ground uses two blurred radial fields (mint rgba(104, 226, 200, 0.42) top-left, lilac rgba(170, 160, 255, 0.36) top-right, 80px blur) plus an aqua field behind the hero. It sits behind the hero, page headers and hubs.

### Shadow Vocabulary
- **Rest** (`box-shadow: 0 1px 2px rgba(10, 18, 20, 0.06)`): pills and panels resting on the ground. Used for trust pills, marquee section pills, the segmented control, contact pills and content tables.
- **Lift** (`box-shadow: 0 8px 24px -12px rgba(10, 18, 20, 0.18), 0 2px 6px rgba(10, 18, 20, 0.04)`): the open accordion item, the timer pill, the demo tooltip and related-link hover.
- **Raise** (`box-shadow: 0 24px 48px -24px rgba(10, 18, 20, 0.28), 0 4px 10px rgba(10, 18, 20, 0.05)`): card hover and the calculator shell.
- **Float** (`box-shadow: 0 40px 80px -32px rgba(10, 18, 20, 0.35), 0 8px 18px rgba(10, 18, 20, 0.06)`): story cards, the dark report panel, the pricing plan, the mobile menu sheet and the cookie bar.
- **Chip** (`box-shadow: 0 22px 44px -22px rgba(10, 18, 20, 0.32), 0 2px 6px rgba(10, 18, 20, 0.05)`): floating tilted chips.
- **Ink pill** (`box-shadow: 0 14px 30px -14px rgba(10, 18, 20, 0.7)`) and **white pill** (`box-shadow: 0 14px 30px -16px rgba(0, 0, 0, 0.6)`): primary pills.
- **Phone** (`box-shadow: 0 50px 90px -40px rgba(10, 18, 20, 0.55), inset 0 0 0 1px rgba(255, 255, 255, 0.06)`): the phone frame.
- **Coloured casts:** the record buttons cast their own colour (rgba(8, 120, 110, 0.8) and rgba(240, 70, 60, 0.85)). The video frame casts aqua (`0 60px 120px -40px rgba(53, 194, 212, 0.35)`).

### Named Rules
**The Long Shadow Rule.** A shadow drops downward, its negative spread is at least half its blur, and its colour is ink at low alpha. It reads as lift, never as an outline.

**The Glow on Ink Rule.** Inside dark surfaces, depth is a radial aqua or periwinkle glow (20–40% alpha) bleeding in from a corner or from below. Never put a drop shadow inside a dark panel.

## Shapes

Everything is round. Anything you press, toggle or read as a label is a full pill. Containers take larger radii as their role grows:

- 16px for inputs and the node rows of the mode diagram.
- 20px for floating chips, related links and chat bubbles (with one 6px "tail" corner on the speaker's side).
- 24px for accordion rows, small table cards and the disclaimer box.
- 28px for cards, demo panels, the form, the video frame, the mobile menu sheet and the cookie bar.
- 32px for story cards, the report showcase panels and the comparison table.
- 36px, rising to 48px from 640px, for stages and the footer. The mode diagram and the calculator shell stay at 36px.
- 40px, used only for the pricing plan.
- The phone frame is `17% / 8%`, with its screen at `14% / 6.6%`.

Circles carry meaning: the knob, icon discs (36–44px), record buttons (58px) and the Ring (a 6.4 stroke on an 8.6 radius in a 24-unit box).

Floating chips tilt between -3° and +3°. A secondary chip overlaps the main chip's corner with the opposite tilt. Hero phones fan out at ±7° and ±13°. Borders are 1px hairlines. A dashed 2px ink/15% border marks only the phone boundary in the mode diagram.

## Components

### Buttons (PillLink / PillButton)
Black, round and confident. The knob is the only colour on it.
- **Shape:** full pill (9999px).
- **Tones:** `ink` is the default on the light ground. `light` is white at 80% with a hairline and backdrop blur, for the secondary action on light. `white` is the primary on dark stages. `onDark` is white at 7% with a white/15 border, for the secondary action on dark.
- **Sizes:** `md` is 44px tall at 15px. `lg` is 56px tall at 16px.
- **Knob:** a 32px (md) or 40px (lg) spectrum disc with an ink arrow (lucide ArrowRight, stroke 2.25), set 6px or 8px from the right edge. It is on by default only for `ink`. Pass `knob` for `white` or for a lone `light` pill. Pass `knob={false}` for neutral choices such as the cookie bar.
- **Hover / Focus:** ink turns to Lifted Ink. Light turns fully white with a darker border. The knob slides 2px right and its arrow turns -45° (500ms, expo out). Press scales the pill to 0.98. Focus uses the global 2px teal outline. Disabled is 50% opacity. Loading swaps the icon for a 16px spinning ring and sets `aria-busy`.
- **Icon slot:** an optional leading lucide icon, such as a filled Play on "Podívejte se, jak to funguje".
- `Button.tsx` (primary, secondary, ghost, no knob) matches the pill look but has no caller. New work uses PillLink and PillButton.

**The One Knob Rule.** In a group of actions only the primary carries the knob, and its partner is plain. A lone action may carry it in any tone.

### Chips and tags
- **Floating chip:** white, 20px corners, #e8eeee border, the Chip shadow, 16px padding (20px from 640px), tilted. It holds app-like UI: the recording timer and waveform, transcript lines, report rows, action pills.
- **Tag:** a 12–13px medium pill. On light it is ink at 5% with Slate text. On ink it is white at 10% with white/80 text. Used for report sections inside cards.
- **Speaker tag:** the doctor uses teal at 10% with Deep Ring Teal. The patient uses periwinkle at 15% with #4d58c4.
- **Icon pill** (trust strip, contact links, marquee section pills): a white pill with a hairline and the Rest shadow. A 32–40px disc sits on the left (mist with a Deep Ring Teal icon, ink with a white icon, or the spectrum with ink text for report codes), followed by a 14–17px semibold label.
- **Selector chip** (visit type in the demo): mist with Slate text. Selected is ink with white text and a small ink shadow. Minimum height 40px. The focus ring is drawn through `has-[:focus-visible]`.
- **Status pill** (demo): teal at 10% with Deep Ring Teal for "transcribing". On ink, white at 8% with aqua for "generating", and emerald for "done".
- **Workflow steps** (Nahrát → Stop → Kopírovat → Odeslat e-mailem) mirror the app's own buttons: a darker App Record Green (#2f7f73, so the white label reaches 4.5:1), Record Red, white with a hairline, ink.

### Segmented control (Lokálně / Cloud)
A white pill track (6px padding, hairline, Rest shadow) holding 44px segments. The active segment is a shared-layout pill that springs between options (stiffness 260, damping 30): ink for "Lokálně", indigo #3b45a8 for "Cloud". Built as `role="radiogroup"`. Flipping it redraws the route below: the transcriber node moves inside or outside the dashed phone boundary, and the route segments redraw top-down (600ms) in teal → aqua for local or aqua → periwinkle for cloud.

### Cards / Containers
- **Card:** white, 28px corners, hairline, 24px padding (28px from 640px). On hover it rises 4px, its border darkens to ink/10 and it takes the Raise shadow (500ms, expo out). `Card.tsx` encodes this. Hub cards and visit-type cards inline the same recipe.
- **Card tones:** white, Mint Wash, Lilac Wash and ink, rotated so neighbours differ. When a card in the set carries a spectrum disc, it is an ink card.
- **Story card:** ink, 32px corners, the Float shadow, 32px padding (44px from 640px), at least 340px tall from 1024px. A 288px aqua radial glow sits in the top-right corner. The `.display` h3 types in at the top, and the white/70 body is pinned to the bottom 48px below. It always sits beside its tilted chips, never alone.
- **Light/dark pair:** a white shell (36px corners, 12px padding, the Raise shadow) holding a white working half and an ink result half (28px corners), as in the calculator. The pricing plan is the inverse: ink at 40px with an inset white list.
- **Stage:** an ink panel up to 1400px wide (see the Stage Inset Rule) with a radial aqua → periwinkle glow, a centred white `.display` heading, white/70 text, and one white knob pill plus an optional `onDark` pill. `CtaBand` is the stage that closes every inner page.
- **Mode diagram:** a mist/70 panel with 36px corners. Nodes are white 16px-radius rows with 36px icon discs. The report node is ink with a spectrum disc.

### Inputs / Fields
- **Style:** 16px corners, hairline, mist at 60%, 14px × 16px padding, 16px ink text, Faded Slate placeholder. The label is 14px semibold ink, 6px above the field.
- **Focus:** the fill turns white, the border turns teal, and a 4px teal/15 ring appears (no outline). Hover darkens the border to ink/20.
- **Error / Disabled:** an error border plus 14px error text with `role="alert"`. Checkboxes are 18px with a teal accent.
- **Range slider:** an 8px track (#e8eeee) filled in solid teal up to `--pct`. The 24px ink thumb has a 4px white border and an ink shadow, scales to 1.15 on press, and gains a 4px teal/35 ring on focus. The value sits in a mist badge (tabular, 17px).

### Accordion
FAQ and report sections. Closed rows are mist with no border. An open row turns white with a hairline and the Lift shadow (24px corners). The toggle is a 36px disc: ink with a white plus when closed, spectrum with an ink minus when open. Panels open by animating `grid-template-rows` (500ms, expo out). Content is 16px Slate, max 68ch. Only one row is open at a time.

### Navigation
- **Bar:** a fixed glass pill 12px from the top (16px from 640px), 60px tall, max 1180px. At rest it is white at 55% with a medium blur and a white/60 border. Past 12px of scroll it becomes white at 75% with a strong blur and a long soft shadow.
- **Content:** the Ring logo with ANOTE on the left. Links sit centred, 14.5px medium Slate, turning ink with an ink/4% pill on hover. The active link is ink on an ink/6% pill with `aria-current`. The language toggle is 13px semibold, tracking 0.06em. An ink "Vyzkoušet demo" pill with its knob sits on the right.
- **Mobile:** a two-bar toggle that crosses into an X opens a glass sheet (28px corners, white at 90%, Float shadow). Its links are set in `.display-tight` at 28px with hairline dividers, followed by full-width demo and language pills.
- **Footer:** an ink stage on a four-column grid (1.4 : 1 : 1 : 1). It holds the `.display-tight` tagline, 44px round icon buttons with white/15 borders, caption-style column headings and 15px links at white/60 that turn white on hover. It ends in the giant `.wide` ANOTE wordmark, with the teal Ring standing in for the O.
- **Breadcrumbs:** 14px Slate with a 14px Faded Slate chevron. The current page is semibold ink.

### Type-in heading (signature)
`TypeIn` splits a heading into character spans, each delayed by `speed` ms (32 by default, 42 in the hero). Each character runs 1100ms from ghost (ink at 10%, or white at 14% on ink) through periwinkle, aqua and teal to the line's own ink (`cubic-bezier(0.2, 0.7, 0.2, 1)`). A teal caret blinks three times after the last character. `trigger="load"` runs in pure CSS from the server render, for h1s. `trigger="view"` arms only headings still below 90% of the viewport and runs them when they scroll in, so nothing on screen ever blanks. A line can set its own ink (the hero's second line is Ring Teal). The heading carries the full text as `aria-label`.

### The ribbon (signature)
One SVG path behind the "how it works" rows: 24px wide with round caps, in a vertical teal → aqua → periwinkle → teal gradient. It is drawn by scroll progress (from the rows' top at 80% of the viewport to their bottom at 65%), smoothed by a spring (stiffness 140, damping 32, mass 0.4). It weaves between the cards on wide rows and becomes a 14px centred spine when stacked. Content sits above it (`z-10`). Under reduced motion it is fully drawn.

### Phone (signature)
A graphite body (#0d1517, `17% / 8%` corners, 3.2% bezel) with a dynamic island. It holds either a real app screenshot under a status-bar band (`PhoneScreenshot`) or the working demo (`HeroPhoneDemo`). Inside the phone the app's own palette applies (slate #0f172a text, #f1f5f9 ground, App Record Green record button), because it is a picture of the app, not the site.

### Marquee (signature)
Two rows moving in opposite directions (70s and 55s, linear), each list rendered twice with the copy `aria-hidden`. The edges fade through a mask, and hovering pauses the rows. Use it for the exam templates and the report's own sections. It stops under reduced motion.

### Motion (all components)
- **Easing:** expo out, `cubic-bezier(0.16, 1, 0.3, 1)`, for lifts, knobs, accordions, route redraws and the hero rise.
- **Durations:** 300ms for colour and border changes, 500ms for lift, knob and accordion, 600ms for route redraws, 1.3s for the hero phone rise (140px, staggered 0.1–0.36s).
- **Live loops:** the waveform (1.1s), the recording dot pulse (1.5s) and the skeleton shimmer (1.5s).
- **Reduced motion:** CSS sets typed characters straight to ink and stops the caret, marquee, waveform, pulse and skeleton. Smooth scrolling turns off. Framer Motion components use `duration: 0`, and the ribbon is drawn in full. The demo video does not autoplay and shows its controls instead.

## Do's and Don'ts

### Do:
- **Do** keep the spectrum to its three forms: the ribbon and its route lines, letters while they type, and round discs (the arrow knob and its sibling icon discs) with an ink glyph.
- **Do** fill sliders, progress and other UI in solid Ring Teal (#089999).
- **Do** use Deep Ring Teal (#067373) for any teal text under 24px. Ring Teal is only 3.48:1 on white.
- **Do** reserve type-in for the hero h1, page-header h1s and the three story-card h3s, and animate colour only, so the h1 paints on the first frame and stays the LCP element.
- **Do** use `.display` for the one big statement of a section and `.display-tight` for everything subordinate in the display voice.
- **Do** close every inner page with `PageHeader` at the top and `CtaBand` at the bottom.
- **Do** pair every dark story card with tilted white chips (−3° to +3°, Chip shadow) that show real app UI.
- **Do** give only the primary action in a group the knob.
- **Do** use lucide line icons (stroke 2, 14–20px). Inline SVG only for brand marks lucide lacks (Facebook, Instagram).
- **Do** always declare Framer Motion `initial`/`animate`, and switch to `transition: { duration: 0 }` for reduced motion. The server renders the initial state, so dropping the props leaves elements invisible.
- **Do** keep `html { position: relative }` in globals.css. Scroll-linked animations (`useScroll`) measure against the root and break without it.
- **Do** set every number that counts or aligns in `.tabular`.

### Don't:
- **Don't** put the spectrum on a surface, a border, a card, a button body, static text or a slider.
- **Don't** type in section h2s, inner-page CTA headings, article h1s or card titles, and never animate a heading's opacity or position.
- **Don't** put an eyebrow or kicker label above a heading. The uppercase caption only names a container.
- **Don't** use emoji as icons. Dictionary ✅ / ❌ marks render as drawn lucide ticks and crosses.
- **Don't** pass a component a class that conflicts with its own base classes. `cn()` is plain `clsx` without tailwind-merge, so both classes ship and the winner depends on stylesheet order.
- **Don't** use Faded Slate (#5c6b6d) for body copy. It passes for captions and scale labels (about 5.6:1 on white), but running text takes Slate (#4b5a5c).
- **Don't** set white text on ink below 50% opacity for anything people need to read.
- **Don't** use pure black (#000) for surfaces or text. Dark is Night Ink (#0a1214).
- **Don't** use grey or hard-edged drop shadows, or drop shadows inside dark panels.
- **Don't** let a dark stage touch the viewport edge.
- **Don't** add a second typeface or a system display face.
- **Don't** build a split hero with a badge row, three equal icon cards or a zig-zag feature list.
