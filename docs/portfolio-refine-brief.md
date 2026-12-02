# Portfolio `/` refine brief (Impeccable, 2026-11-24)

Executor: Antigravity (Hydrogen, High). Reviewer: Claude. Source critique: `.impeccable/critique/` (22/36). Owner decisions: refine + reorder, Activity trimmed to one row, copy limited to spelling and PRODUCT.md writing rules.

### Ground rules
- Read `AGENTS.md` (this Next.js version has breaking changes: check `node_modules/next/dist/docs/` before touching framework APIs), `PRODUCT.md`, `DESIGN.md`, and `.claude/skills/impeccable/reference/craft-floor.md` before any edit.
- Work on a new branch `refine/portfolio-impeccable` from `main`. Do **not** stage or commit `data/chinese-progress.json` (an automated sync writes it). Do not commit unless the owner asks.
- This is a **refinement**: keep the visual world, palette, fonts, motion, owner-kept effects (DESIGN.md → "Effects kept on purpose"), and all factual copy. Only the copy edits listed below are allowed.
- Writing rules: no em-dashes, sentence case, no "not X, but Y". **"Chemistery" is a brand name (chemisteryacademy.com), not a typo: keep it.**
- New values go into `app/globals.css` tokens (`--pf-*`, `--fs-*`, `--sp-*`) first; no new inline font sizes/colors. Prefer moving existing inline styles into classes when you touch them.
- Every change must work in light **and** dark mode (`html[data-color-mode='dark']`), at 375px, 768px, 1024px, 1440px, and under `prefers-reduced-motion: reduce`.

### 1. Mobile bugs (P1)
- `app/components/Timeline.js:73`: the inline `display:'flex'` on `.pf-timeline-node` beats the `display:none` at `globals.css:1530`. Move `display/justifyContent/alignItems` (and the inner dot's inline styles) into a `.pf-timeline-node` / `.pf-timeline-dot` class in `globals.css`, so the ≤768px rule hides it and the grid collapses to one column.
- `globals.css` `@media (max-width: 480px)` block (~line 1578): stats stack vertically but `.pf-stat-cell:not(:last-child)` keeps `border-right`. Set `border-right: 0` there (keep the top divider that `.pf-stat-cell + .pf-stat-cell` provides).

### 2. Section order (`app/(portfolio)/page.js`)
New order: Hero → Stats → Projects → **Experience (Timeline) → Education → Certifications → Activity** → Contact → Footer. Give `<main>` `id="main"`.

### 3. Activity, one row (`app/components/Activity.js` + CSS)
- Replace `.pf-activity-stack` with a `.pf-activity-row`: 3 equal panels in one row ≥1100px, 1 column ≤768px (2+1 in between is fine). Panels must be compact (no panel taller than ~420px at desktop).
- **Xom Data panel**: keep total ("74 problems solved"), language split and level split; restyle the filled "Explore solutions" button (`.pf-activity-cta`, ~`globals.css:1157`) as a text link with the arrow icon, so it no longer competes with page CTAs.
- **GitHub panel**: keep identity header + contribution chart only. Remove the 4 stat tiles (Repositories/Stars/Followers/Following, `Activity.js:200-205`), the note, and the "Most used languages" list. Remove fetch code/state that becomes unused; keep the error fallback for what remains.
- **Chinese panel**: title "Chinese learning" (sentence case). Show 2 stats only: Longest streak and Total reviews (from `data/chinese-progress.json` `stats`). Remove the heatmap render and its now-unused helpers/CSS (`buildHeatmapWeeks`, `getWeekMonthLabels`, `.pf-cn-heatmap-*`). Keep the import of `data/chinese-progress.json` and its shape unchanged, because `scripts/sync-anki-progress.mjs` writes it daily.
- Keep one "Live/Synced" badge per panel as today, but use the same muted style for all three.

### 4. Contact closes on the primary action (`page.js:239-260`)
- `.pf-contact-btns`: `btn--primary` "Download resume" (same `href` + `download` as the hero button) and `btn--secondary` "Book a coffee chat" (same Calendly link as hero). Reuse the hero's two links via a small shared constant instead of duplicating.
- Below, a new `.pf-contact-direct` line in `--fs-small`, `--c-text-2`: email as a plain `mailto:tomtran.workcontact@gmail.com` text link and phone as a `tel:+84398434620` text link. Keep the heading and subtitle text unchanged.
- Replace every Gmail compose URL with `mailto:`: `page.js:31`, `page.js:250`, `app/components/Footer.js:68`.

### 5. Nav (`app/components/SiteChrome.js`, `MobileDrawer.js`)
- `NAV_LINKS`: drop "Home" (the logo already links home); rename "Timeline" → "Experience"; reorder to match the new section order: Work, Experience, Education, Certifications, Activity, Contact, Blog, Teaching.
- Right side: the bordered pill (`.pf-nav-route`) becomes **"Resume"** with a download icon, linking to `/documents/resume-tran-vo-manh-tuan.pdf` with `download`. "Teaching ↗" moves into the plain desktop link list (last item, keeps the ↗).
- Pass `cta={{ label: 'Download resume', href: '/documents/resume-tran-vo-manh-tuan.pdf' }}` to `<MobileDrawer>` (check `MobileDrawer.js:215-230`, add `download` support if it lacks it).
- Stop unmounting the nav on scroll-down. Keep `<motion.nav>` always mounted and animate `y` (`0` ↔ `'-100%'`) from `navVisible`. Add `onFocusCapture={() => setNavVisible(true)}` so keyboard focus reveals it. Remove the `AnimatePresence` wrapper if unused.
- Add a skip link as the first focusable element: `<a href="#main" className="pf-skip-link">Skip to content</a>`. In the CSS it is visually hidden until `:focus-visible`, then shows top-left above the nav (`z-index` above `--z-nav`).

### 6. Projects (`app/components/Projects.js`)
- Heading "My Works" → **"My work"** (`:349`).
- Subtitle "What I do at 2 AM on a Saturday" breaks PRODUCT.md's no-filler-subtitle rule. Replace it with: **"Investment analysis, market research, and data projects, each with its deck, dashboard, or code"**. The owner reviews this line in the diff.
- Typos: `:72` "Transational" → "Transnational"; `:83` "Cosmo - a sensory -first premium product" → "Cosmo, a sensory-first premium product"; `:92` "Chemistery — Chemistry Course Platform" → "Chemistery: Chemistry Course Platform". Search the rest of `projects`/`certs`/`data/experiences.js` for other em-dashes and spaced hyphens used as dashes, and fix them the same way.
- Evidence line on each card: add a helper `evidenceFor(proj)` that returns de-duplicated labels from `link`, `githubLink`, `dashboardLink`: `drive.google.com`/`docs.google.com` → "Deck", `github.com` → "GitHub", `datastudio.google.com`/`lookerstudio.google.com` → "Dashboard", anything else → "Live site". Render it as a quiet meta line (`--fs-label`, `--c-text-2`, joined with " · ", small icon optional) under the description. Do not add new tags.
- Hover: remove the image `scale(1.10)` zoom (`:254`). Keep the owner-kept tilt and lift.
- Tool tags (`:17-32`): drop the per-brand rainbow colors and use the neutral `.tag` primitive (single-blue palette).
- Replace inline font sizes (`:271`, `:445`) with `--fs-*` tokens.

### 7. Certifications (`app/components/Certifications.js`)
- Ease `[0.34, 1.56, 0.64, 1]` (`:23`) → `[0.22, 1, 0.36, 1]` (DESIGN.md: no overshoot).
- Gate the hover scale (`:237`) behind `useReducedMotion()`.
- Reorder the `certs` array so "Financial Modelling in Excel" and "Foundations of BI" come first. Text stays the same.

### 8. Hero, typography, consistency
- `ROLES` (`page.js:19-24`) → sentence case: "Finance and investment analysis", "Data-driven strategy", "Python and SQL modeling", "Business intelligence". Keep the `// ` prefix and the typewriter (owner-kept).
- Typewriter a11y: wrap the animated span in `aria-hidden="true"` and add a visually-hidden static `<span>` that lists all four roles.
- Remove the non-owner-listed `whileHover={{ scale: 1.03 }}` on `.pf-hero-art` (`page.js:155`).
- Add `aria-hidden="true"` to the Lottie container (`HeroLottie.js`) and the GoToTop icon (`Gototop.js:37`).
- Section subtitles: remove inline `fontWeight: 500` in Projects/Activity/Timeline so all intros share weight 400; remove the redundant inline `fontWeight/margin` on `.pf-section-title` and set them in the class. Raise `.pf-section-subtitle` line-height to 1.55.
- Tonal hierarchy: `--pf-text-secondary` (#4a4a4a) is almost the same as `--pf-text` (#404040). Change it to a cooler mid-tone (start from `#5a6472`) that keeps **≥4.5:1** on `--pf-bg` and `--pf-bg-soft`. Do the same check for the dark-mode value. Report the measured ratios.
- Timeline card title (`Timeline.js` ~`:119`): render role and organization on two lines (organization as a smaller `--c-text-2` line) instead of joining with " - ". Same words. Replace its inline font size with a token.

### 9. Detector marker + docs
- `app/components/HeroAurora.js:48`: add `radial-spotlight-glow` to the `data-impeccable-ignore` list, so the owner-kept aurora stops flagging.
- Update `DESIGN.md`: section order; nav (Resume pill, Teaching as a link, always-mounted nav, skip link); contact pattern (resume + coffee buttons, direct line as text); Activity one-row pattern; project card evidence line; new `--pf-text-secondary` value; aurora ignore marker name.

### Out of scope (do not touch)
Hero Lottie, `<tomtran/>` wordmark, the `// ` prefix, cursor, aurora, halo, tilt, Timeline description copy ("My first..."), footer tagline and links, contact heading/subtitle, project categories, `/teaching` and `/blog` pages.

### Done when
`npm run lint` and `npm run build` pass. `.claude/skills/impeccable/scripts/impeccable detect --json` on the changed `.js` files exits 0. No console errors at `http://localhost:3000`. Report the list of changed files, the contrast ratios, and anything you could not do.
