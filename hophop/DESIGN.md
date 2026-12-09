# HopHop Education: design system

The one-page site for HopHop Education, a tuition centre in Singapore for Primary and Secondary students. This file describes the system as built. The values live in `css/tokens.css`; the components live in `css/site.css`. Change a token there, then update this file.

## Direction: a sticker book

The page should feel like a child's exercise book with stickers in it: thick black outlines like the bunny's, flat colour, things slightly tilted as if stuck on by hand. Everything playful sits on a calm, readable base: left-aligned text, plenty of space, one clear action (send an enquiry).

The site is a **Persuade** page. Its one job is to get a parent to send an enquiry.

## Rules from the brand guide

- Never invent or estimate fees, class sizes, results, dates, addresses or parent quotes. Use a placeholder in [square brackets] until the real fact is supplied.
- No em dashes. British spelling (programme, colour, organise).
- One bunny pose per use. Never flip, recolour or distort it, and never crop it through the face.
- Left-aligned text, except the hero headline block, which is centred by the brief.
- No all-caps labels, no single coloured word inside a headline, no arrows on buttons.
- Animation only where it adds something, and everything respects "reduce motion".
- Send drafts to Jonathan before anything is printed or posted.

## Colour

| Token | Value | Role |
|---|---|---|
| `--red` | #EE3F45 | Primary. Hero, sticky bar, footer, main submit button. |
| `--sky` | #62BDE8 | The helmet blue. Small accents and icon fills only, never text. |
| `--blue-light` | #C9E6F8 | Section background (Subjects, Home), Primary book cover. |
| `--cream` | #FAF5ED | Section background (About, Programmes, Small groups). |
| `--mustard` | #F4C84D | Occasional accent: bean bag, Home tile, Secondary book cover. |
| `--ink` | #1A1A1A | Text and every outline. |
| `--white` | #FFFFFF | Cards, stickers, form, white section. |
| `--ink-soft` | #4D4A45 | Secondary text (8.3:1 on cream). |
| `--placeholder-bg` | #FCE7A8 | Highlight behind an undecided fact in running text. |
| `--sticky` | #FFE58A | Sticky notes for undecided blocks. |
| `--rule` | sky at 55% | Lines in the exercise-book timetable. |

**Contrast on red.** White on #EE3F45 is 3.87:1, so white is used on red only for large text: the hero headline and the hero lead (24 px, or 20 px bold on phones). Small text on red (nav links, footer links, tile numbers) is ink, at 4.5:1.

Section backgrounds follow this order: red hero, cream, light blue, cream, white, cream, light blue, red footer. Neighbouring sections never share a colour.

## Type

| Role | Font | Size | Weight |
|---|---|---|---|
| Hero headline | Source Serif 4 | `--fs-display`, 40 to 80 px | 600 |
| Statements (About, Home) | Source Serif 4 | `--fs-statement`, 36 to 64 px | 600 |
| Section headings (h2) | Source Serif 4 | `--fs-h2`, 30 to 44 px | 600 |
| Card headings (h3) | Source Serif 4 | 23 px | 600 |
| Hero lead | Inter | `--fs-lead`, 20 to 24 px | 500 (700 on phones) |
| Body | Inter | 17 px, line height 1.6 | 400 |
| Small / labels / buttons | Inter | 15 to 17 px | 600 |
| Fine print | Inter | 13 px | 400 to 600 |

- Headings use Source Serif 4 with tight tracking (-0.01em to -0.02em) and `text-wrap: balance`. Everything you click or fill in (buttons, tiles, labels, inputs) uses Inter.
- Body paragraphs use `text-wrap: pretty` and stay under about 60 characters wide.
- Both fonts are self-hosted as variable woff2 files in `fonts/` and preloaded.

## Space and shape

- 4 px base scale: `--s-1` 4 px up to `--s-10` 128 px.
- Section padding `--section-pad`: 72 to 136 px. Page gutter `--gutter`: 20 to 48 px. Content width 1180 px.
- `--outline` 3 px solid ink: the bunny's line weight. Used on tiles, stickers, books, hop squares, the form and the polaroid.
- Radii: 8 px for inputs, 10 to 12 px for tiles and squares, 22 px for stickers, fully round for chips and labels.
- Tilts are small, between -3 and +3 degrees, and vary from item to item so nothing looks stamped.

## Icons

`assets/icons.svg` is a sprite of hand-drawn icons in the bunny's style. Use one as:

```html
<svg class="ic" aria-hidden="true"><use href="assets/icons.svg#i-book"/></svg>
```

Available: `i-book`, `i-maths`, `i-science`, `i-chinese`, `i-puzzle`, `i-bulb`, `i-team`, `i-steps`, `i-chat`, `i-trial`, `i-calendar`, `i-notes`, `i-phone`, `i-mail`, `i-pin`.

To draw a new one: 48 x 48 viewBox, ink stroke 3.2, round caps and joins, at most two flat fills from the palette, no gradients, no thin detail lines. Sizes: `.ic` 48 px, `.ic--lg` 72 px, `.ic--sm` 26 px.

## Components

**Hero.** Red, centred headline, lead and one white "Let's begin" button. The large bunny head (`assets/bunny-head-large.webp`) sits on the bottom edge, half over the next section, always whole.

**Sticky bar and hopscotch board.** Appears after the hero. Tiles 1, 2, 3|4, 5, 6|7, Home link to the sections. A mustard bean bag hops to the tile of the section in view. Visited tiles turn white, the current tile is ink. On phones the brand word and Enquire button hide and the board fills the bar.

**Section markers.** Each section starts with the matching hopscotch tile (`.tile-mark`): a white, outlined, slightly tilted square with the number. The last one is the mustard Home tile.

**Polaroid (About).** White frame with a 3 px outline, tilted 2.5 degrees, holding a 4:3 photo. Until the photo exists it shows a sticky note that describes the photo needed.

**Points (About).** Three columns divided by a dashed rule, each with an icon, an h3 and a line of text. No boxes.

**Stickers (Subjects).** White cards, 3 px outline, 22 px radius and a white die-cut edge (`--die-cut`). Each has its own tilt and straightens when hovered. "Other subjects" is cream with a dashed outline, because it is not decided yet.

**Exercise books (Programmes).** White page with spiral rings across the top (`#rings` symbol), a coloured cover peeking out behind (blue for Primary, mustard for Secondary), a round label, and a ruled timetable for class size, schedule and fee.

**Hop squares (How it starts).** Three outlined squares, the middle one raised, with a large outlined number and dotted arcs drawn between them. On phones they stack and step to the right.

**Sticky notes.** Yellow note with a strip of tape, slightly tilted. Used for anything not yet supplied: the photo, the parent quote, the resources.

**Placeholders in text.** `<span class="ph">[Class size]</span>`: a soft yellow highlight around the bracketed text, so it is easy to find and replace.

**Buttons.** Inter 600, rounded. Variants: white (on red), ink (Enquire Now), red (Send enquiry), outline (inside the books). No arrows.

**Form.** White card with a 3 px outline. Fields: name, WhatsApp number (+65 prefix, 8 digits starting with 6, 8 or 9), child's level, subject chips, optional message. Errors appear under the field in dark red. The form posts to `[FORM ENDPOINT]` until a real one is set.

## Motion

GSAP 3 (vendored in `vendor/`), with ScrollTrigger, MotionPathPlugin, and ScrollSmoother on desktop only.

- Hero text rises in once on load. The bunny head pops up over the edge.
- The bean bag hops along the board in arcs, spinning half a turn per hop and squashing on landing. When it lands on Home, the "Let's begin." heading bounces and the Home tile wiggles.
- The scooter bunny rides in from the right, the way it faces, when the Home section comes into view.
- Stickers straighten on hover.

With reduced motion: no smooth scrolling, no hops (the bean bag is simply placed on its tile), no entrances.

## Responsive

Breakpoints at 1080, 860, 600 and 370 px. Every grid uses `minmax(0, 1fr)` so nothing overflows on a phone. Check at 1440 x 900 and 390 x 844 before shipping.

## Placeholders still to fill

Tutor photo and name, parent quote, class size, schedule, fees, levels offered per subject, other subjects, resources, WhatsApp number, email, address, form endpoint.
