# Design system

Source of truth: `app/globals.css`. Anything not listed here should be added here (and to the CSS) before it is used in a component. Checked against the [Impeccable](https://impeccable.style/slop) catalog.

## Typography

One family for both routes: **Source Sans 3** (`--font-portfolio`, `app/fonts.js`), with the Vietnamese subset. Hierarchy comes from size and weight, not from a second family.

| Token | Size | Use |
|---|---|---|
| `--fs-caption` | 12px | Chart axis labels only (heatmap months, weekdays, legend) |
| `--fs-label` | 14px | Floor for anything a person reads: tags, meta, nav, footnotes |
| `--fs-small` | 15px | Secondary text in cards, nav links, descriptions |
| `--fs-body` | 17px | Paragraphs |
| `--fs-lead` | 17 to 20px | Hero and section lead text |
| `--fs-h3` | 20px | Card titles |
| `--fs-modal-title` | 24px | Project modal titles |
| `--fs-h2` | 32 to 48px | Section titles |
| `--fs-display` | 36 to 60px | Reserved for hero headlines |

Rules:
- Headings use weight 700 and `text-wrap: balance`; paragraphs use `text-wrap: pretty` (set globally).
- Body line-height 1.6 to 1.7. Paragraph measure capped near 68ch.
- Sentence case everywhere. Uppercase + letter-spacing is not used.
- Letter-spacing only on large headings (-0.02em).

## Color

Each route has its own palette, mapped to shared role tokens so primitives work on both.

| Role (`--c-*`) | `/` (`--pf-*`) | `/teaching` (`--teach-*`) |
|---|---|---|
| `--c-brand` | `--pf-brand` #0c498f | `--teach-brand` #f98603 |
| `--c-brand-deep` | `--pf-brand-deep` #003865 | `--teach-brand-deep` #ffb866 (orange chalk) |
| `--c-ink` | `--pf-ink` #172636 | `--teach-ink` #f4f6fc (chalk) |
| `--c-text` | `--pf-text` #404040 | `--teach-text` #dde3f3 |
| `--c-text-2` | `--pf-text-secondary` #5a6472 (dark `#9fb0c1`) | `--teach-text-secondary` |
| `--c-border` | `--pf-border` | `--teach-border` |

Both palettes have dark-mode overrides under `html[data-color-mode='dark']`. Bright orange is a fill color only; text on light surfaces uses `--teach-brand-deep`. No gradients on text, buttons, or backgrounds. The scroll progress bar is a solid accent.

## Shape

| Token | Value | Use |
|---|---|---|
| `--r-sm` | 6px | Tags, category labels, small chips |
| `--r-md` | 12px | Cards, panels, drawers, carousel on mobile |
| `--r-lg` | 20px | Large photos, modals, hero carousel |
| `--r-pill` | 999px | Buttons and filter tabs only |

Cards use one edge treatment: a 1px border at rest, shadow only on hover. No cards nested inside cards; inner groups use dividers and spacing.

## Spacing

`--sp-1` to `--sp-8` = 4, 8, 12, 16, 24, 32, 48, 72px. Section padding is 4rem (`/`) and 4.5rem (`/teaching`) on desktop, 2.5 to 3rem on mobile. Headings sit closer to their own content than to the section above.

## Primitives (`globals.css`)

- `.btn` + `.btn--primary` / `.btn--secondary`: min height 44px, pill radius. One primary per block.
- `.tag`: static label, `--r-sm`, 14px. Not a button.
- `.card`: surface + 1px border + `--r-md`.
- `.level-bar` (`/teaching` course cards): 8px track, grey segment for the current band, brand segment for the target band. Decorative (`aria-hidden`); the "Trình độ" text beside it carries the meaning.
- `.teach-stories` / `.teach-story`: testimonials in CSS columns (`column-width: 20rem`), each card kept whole. Used instead of a grid so seven cards do not leave an orphan row.
- Sticky Zalo bar (`StickyZaloBar.js`): mobile only (max 768px), 48px button, shown after the hero, hidden at the contact section and footer. The go-to-top button sits above it.

Touch targets: at least 44px for buttons and icon links, at least 32px for carousel and pagination dots (the visible dot stays small inside a larger hit area).

## Motion

Entrances use ease-out `cubic-bezier(0.22, 1, 0.36, 1)`, 0.5 to 0.65s, no overshoot. Hover lifts are 3 to 8px.

### Effects kept on purpose

These are signature effects the owner chose to keep. They are marked with `data-impeccable-ignore` and all switch off under `prefers-reduced-motion: reduce`.

| Effect | Where | Ignore marker |
|---|---|---|
| Custom cursor (dot + follower) | `app/components/Cursor.js` | (component returns null under reduced motion) |
| Aurora blobs + hero halo | `HeroAurora.js`, `.pf-hero-halo` in `page.js` | `radial-gradient-halo soft-spotlight glassmorphism radial-spotlight-glow` |
| Typewriter role line | `app/(portfolio)/page.js` | `decorative-blinking-cursor` |
| 3D tilt with glare | `TiltCard.js` (Projects, Certifications) | `glassmorphism` |
| Hover scale on hero buttons | `page.js` (framer-motion) | none needed |
| 3D solar eclipse theme toggle | `ThemeToggle.js`, `eclipseRenderer.js` | `radial-gradient-halo radial-spotlight-glow` |

Modal backdrops keep a light `backdrop-filter: blur()` because it separates layers.

## `/` world: portfolio

- **Section order:** Hero → Stats → Projects → Experience (Timeline) → Education → Certifications → Activity → Contact → Footer. `<main>` has `id="main"`.
- **Navigation (`SiteChrome.js`, `MobileDrawer.js`):** `<a href="#main" class="pf-skip-link">` is the first focusable element (visually hidden until `:focus-visible`, positioned above `--z-nav`). Links follow the section order (`Work`, `Timeline` (anchor `#experience`, matching the section heading), `Education`, `Certifications`, `Activity`, `Contact`, `Blog`, `Teaching ↗`), with the `.pf-nav-route` pill reserved for the `Resume` menu and both resume downloads passed as the mobile drawer CTAs (English filled, Chinese outlined). `<motion.nav>` stays mounted and animates `y` (`0` ↔ `-100%`), revealing on `onFocusCapture`.
- **Resume menu (`ResumeMenu.js`):** Every resume button (hero, nav pill, contact) is a disclosure: it opens `.pf-resume-menu-list` with `English` and `中文（繁體）` PDF links (44px rows, `--r-md` panel). Closes on Escape, outside press, focus leaving, or choosing a file. The footer lists both links directly. File paths live only in `RESUMES`.
- **Project cards (`Projects.js`):** Neutral `.tag` primitives (single-blue palette) without per-brand rainbow colors, no cover image hover zoom, and a quiet `.pf-project-evidence` meta line (`Deck`, `GitHub`, `Dashboard`, `Live site`) below the description. A project with a `mark` field shows it as `.tag.pf-project-mark` (award icon, `--pf-border-strong` border) above the card title and beside the category in the modal.
- **Activity (`Activity.js`):** `.pf-activity-row` renders three compact panels in one row at `≥1100px` (two columns `769px–1100px`, one column `≤768px`): GitHub (identity + contribution chart), Xom Data practice (total + language/level breakdown + text-link CTA), and Chinese learning (Current streak, Longest streak and Total reviews). All three share one muted `.pf-live-badge` style.
- **Contact (`page.js`):** Closes on the primary action (`Download resume` + `Book a coffee chat`), followed by `.pf-contact-direct` with plain `mailto:` and `tel:` text links in `--fs-small` / `--c-text-2`.

## `/teaching` world: chalkboard and notebook

Direction chosen by the owner (decision page, pinned in their words), then each section rolled in Impeccable live mode with three variants and the owner's pick. Palette 3 from the owner's reference image: orange `#f98603`, navy `#0e1733`, white `#f4f6fc`, peach `#ffe4ca`.

Rules
- Ground: navy board with a dot grid (SVG background on `.teaching-body`). Light and dark mode are both the board; dark is a deeper navy (`#080e22`).
- Orange is for things to press or notice (Zalo, prices, active filters). Peach (`--teach-paper`) is paper: name card, featured course, featured student, CTA slip, footer badge. Paper surfaces redeclare `--c-*` tokens (and `.btn--secondary` needs its own transparent background there, because it takes `--c-surface`, the board navy).
- Detail is the notebook: `.course-modal-panel` overrides `--teach-*` and `--c-*` to paper, with SVG ruled lines and a red margin line. The same ruled-paper background is used by the hero course page.
- Numerals (bands, prices, contact lines) use `--teach-mono`. Long mono lines need `overflow-wrap: anywhere`.
- The AI flavour is visual language only (prompt line, dot grid, monospace numerals). The page must not claim any AI feature.
- Tilted paper (name card, hero page, slip, badge, featured cards) is static and switched off under `prefers-reduced-motion` or below 800px where noted.

Section map (all styles in `app/globals.css`)

| Section | Component | Classes | Picked in live mode |
|---|---|---|---|
| Hero | `HeroSection.js` | inline `<style>`: `.hero-*` | board left (headline, prompt line with goal buttons `teach:goal`, Zalo), notebook page right with the course list, name card clipped on top |
| Courses | `CoursesSection.js` | `.course-grid`, `.course-card`, `.course-card--feature` | the popular course is a large paper card, the rest compact, 4 columns |
| Testimonials | `TestimonialsSection.js` | `.story-feature`, `.story-grid`, `.story-card` | first student featured on paper, six compact cards |
| About | `AboutSection.js` | `.about-profile`, `.about-photo`, `.about-stats` | text left, tilted polaroid right, dashed monospace stats strip |
| CTA | `CTASection.js` | `.cta-slip` | peach slip pinned to the board, contact line under a dashed tear line |
| Class photo | `ClassMomentsSection.js` | `.moment-frame`, `.moment-shot`, `.moment-nav` | viewfinder frame with corner brackets and a mono counter |
| Footer | `TeachingFooter.js` | `.tf`, `.tf-badge`, `.tf-lists` | lanyard name-tag badge plus chalk link lists |

Kept effects: the blinking prompt cursor in the hero is marked `data-impeccable-ignore="decorative-blinking-cursor"` and stops under reduced motion.
