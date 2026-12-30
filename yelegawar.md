# Master Web Design & Development Prompt: Multi-Page "Glass-Brutalist" Indie Bookstore

> **How to use this prompt:** Copy everything below the horizontal rule and paste it into your AI coding assistant (or hand it to a developer). You can swap out the `[Tech Stack]` and `[Brand Name]` placeholders in Section 1 before running it.

---

## 1. Role & Project Overview

Act as a **Senior Frontend Architect and UI/UX Design Engineer**. Build a complete, responsive, multi-page web application for an independent cultural bookstore and publishing archive called **[Brand Name, e.g., MONOLITH PRESS]**.

The website must seamlessly fuse three distinct visual and interactive paradigms into one cohesive aesthetic—**"Glass-Brutalism"**:
1. **Brutalism (Structural Foundation):** Unapologetic grid layouts, raw thick borders, hard-offset shadows, high-contrast color blocking, and technical monospace typography.
2. **Glassmorphism (Elevated Interactive Layers):** Frosted, translucent panels (`backdrop-filter`) layered strategically over vibrant photography, book art, and bold gradients—strictly engineered to pass WCAG accessibility contrast ratios.
3. **Motion & Scroll-Driven UI (Choreography):** Crisp micro-interactions, GPU-accelerated parallax depth, and scroll-linked reveal transitions that guide user attention while keeping durations short and strictly respecting `prefers-reduced-motion`.

**Target Tech Stack:** `[Choose one: Pure HTML5 / Modern CSS3 / Vanilla JS (3 separate .html files) — OR — React + Vite + React Router + Tailwind CSS]`
*(Ensure all three pages are genuinely distinct routes/webpages with persistent shared state for user authentication and shopping cart items via `localStorage`.)*

---

## 2. Design System & Visual Language

Define all colors, spacing, borders, blurs, and animation timings as centralized CSS Custom Properties (`:root` design tokens).

### A. Brutalism Foundation
- **Layout Philosophy:** Exposed structural gridlines, asymmetrical editorial splits, modular content blocks, and unapologetic information density inspired by independent art books, zines, and Swiss/Brutalist architecture.
- **Borders & Shadows:**
  - Crisp `2px` to `4px` solid borders (`#0A0A0A` in light sections; `#F4F4F0` in dark sections).
  - Hard, zero-blur offset drop shadows: `box-shadow: 6px 6px 0px #0A0A0A;` (cards) and `4px 4px 0px #0A0A0A;` (buttons).
  - Sharp corners (`border-radius: 0px`) for primary structural blocks, contrasted selectively with subtle radii (`4px–8px`) only on floating glass badges or pills if needed.
- **High-Contrast Color Palette:**
  - **Raw Canvas:** `#F4F4F0` (Off-white archival paper) and `#0D0D0D` (Deep Obsidian ink for dark contrast sections).
  - **Primary Text:** `#0A0A0A` (Ink Black) and `#FFFFFF` (Pure White on dark blocks).
  - **Unapologetic Accent Blocks:** Acid Chartreuse (`#CCFF00`), Signal Vermilion (`#FF3B00`), and Electric Cobalt (`#2B00FF`).
- **Typography:**
  - **Display Headings:** Oversized, tight-tracking geometric/grotesque sans-serif (e.g., `Syne`, `Archivo Black`, or `Space Grotesk`), uppercase for major section headers.
  - **Body, Metadata & UI Controls:** System/technical monospace font (`JetBrains Mono`, `Space Mono`, `IBM Plex Mono`, or `ui-monospace`) used for navigation links, ISBN numbers, prices, filter tags, form labels, and buttons.

### B. Glassmorphism Layering & Contrast Accessibility
- **Restrained, Strategic Placement:** Do **not** make every element glass. Use frosted glass exclusively for elevated functional surfaces—specifically the **sticky navigation bar**, **floating hero spotlight cards**, **book quick-view modals**, **slide-over cart drawer**, **catalog filter bar**, and the **Login/Auth card**.
- **Rich Backdrops Required:** Glassmorphism is invisible on flat white backgrounds. Every frosted panel must sit over rich visual texture: bold multi-stop mesh gradients, architectural/editorial photography, or high-contrast color blocks.
- **Exact CSS Glass Recipe & Fallbacks:**
  - Apply transparency *only* via `background-color` (e.g., `rgba(244, 244, 240, 0.65)` for light glass or `rgba(13, 13, 13, 0.72)` for dark glass)—**never** use the CSS `opacity` property on the container.
  - Use moderate, GPU-friendly blur values (`backdrop-filter: blur(12px) saturate(140%)`) and always include `-webkit-backdrop-filter` for Safari compatibility.
  - Frame glass panels with a subtle specular rim (`1px solid rgba(255, 255, 255, 0.45)`) nested inside or paired with a crisp brutalist border (`2px solid #0A0A0A`) so the hybrid aesthetic feels intentional.
  - **Feature Detection Fallback:** Wrap blur rules in `@supports (backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))` and provide a solid high-opacity fallback (`background: rgba(244, 244, 240, 0.96)`) for unsupported browsers.
- **WCAG Accessibility Guardrails (Mandatory):**
  - Enforce a minimum **4.5:1 contrast ratio** for normal body text and **3:1** for large display text against worst-case underlying backgrounds.
  - Keep glass tint opacity at **55%–72%** behind text so background imagery never compromises legibility.
  - Avoid low-contrast mid-gray secondary text on glass; establish text hierarchy using **font weight, uppercase monospace styling, and size** rather than washed-out colors.
  - Respect `@media (prefers-contrast: more)` and `@media (prefers-reduced-transparency: reduce)` by switching frosted panels to solid opaque high-contrast fills.

---

## 3. Motion & Scroll-Driven UI Specification

Engineer motion to feel snappy, purposeful, and physical—never sluggish or disorienting.

### A. Modern CSS Scroll-Driven Animations
Use the native **CSS Scroll-Driven Animations API** (`animation-timeline`) with graceful JavaScript `IntersectionObserver` fallbacks for browsers without native support:
1. **Top Reading/Scroll Progress Bar:** Fixed `4px` accent bar attached to the viewport top using `animation-timeline: scroll(root block)` and `animation-fill-mode: both` scaling `scaleX(0)` to `scaleX(1)`.
   - *Technical Note:* Always declare `animation-timeline` and `animation-range` **after** any `animation` shorthand property so it is not reset to `auto`.
2. **Scroll-Linked Reveal Transitions:** Apply `animation-timeline: view()` with `animation-range: entry 5% cover 28%` on editorial cards, book items, and typography blocks so elements cleanly reveal (`opacity: 0 -> 1` and short `translateY(24px) -> translateY(0)`) as they enter the viewport.
3. **Parallax Depth Layers:** Create subtle vertical depth on hero editorial photography and background geometric blocks using `animation-timeline: view()` across `animation-range: cover` (translating background imagery modestly from `-12%` to `+12%` relative to foreground brutalist text and floating glass cards).

### B. Tactile Micro-Interactions
- **Short Durations:** Keep hover/focus transitions crisp (`150ms–220ms`) and modal/drawer entrances quick (`250ms–320ms`) using decisive easing (`cubic-bezier(0.2, 0, 0, 1)`).
- **Brutalist Mechanical Press:** On hover/active, primary buttons physically press down (`transform: translate(4px, 4px)`) while their hard drop shadow compresses (`box-shadow: 2px 2px 0px #0A0A0A`), creating tactile click feedback.
- **GPU Performance Strictness:** Animate **only** compositor-friendly properties (`transform` and `opacity`). Never animate `backdrop-filter`, `width`, `height`, or `top/left` properties.

### C. Vestibular Accessibility (`prefers-reduced-motion`)
- **Progressive Opt-In Pattern:** Wrap all parallax shifts, large spatial translations, scroll-scrubbed movements, and infinite marquee/ticker loops inside `@media (prefers-reduced-motion: no-preference)`.
- **Safe Reduced-Motion Fallback:** Under `@media (prefers-reduced-motion: reduce)`:
  - Disable parallax and spatial sliding (`transform: none`).
  - Replace reveal animations with instant state visibility or a subtle, short opacity cross-fade (`150ms`).
  - Pause any continuous scrolling marquees/tickers.
  - Sync any JavaScript animation logic using `window.matchMedia('(prefers-reduced-motion: reduce)')` with a live `change` event listener.

---

## 4. Multi-Page Architecture (3 Distinct Webpages)

Build **three separate, fully linked pages** sharing a consistent persistent header, cart state, and authentication session.

### Page 1: Homepage (`index.html` or `/`)
*Purpose: Cultural identity, editorial storytelling, high-impact visual showcase, and funneling visitors into the Bookstore and Member Login.*

1. **Sticky Glassmorphic Header:**
   - Frosted translucent bar spanning full width with a sharp `2px` bottom brutalist border.
   - Left: Bold brutalist wordmark logo.
   - Center: Monospace links (`HOME`, `BOOKSTORE`, `CURATED`, `MANIFESTO`) with stark active-page indicator block.
   - Right: Live **Cart Button** with item count badge, plus dynamic **Login / Member Profile Button** (links directly to the Login page; displays username & logout option once signed in).
2. **Layered Hero Section:**
   - Full-viewport dramatic composition combining a vivid abstract gradient/architectural photographic background (parallax layer), massive high-contrast brutalist display headline, and a **floating Glassmorphic "Edition of the Month" Card** showing a featured book with a mechanical CTA button linking to the Bookstore.
3. **Kinetic Typographic Ticker:**
   - Full-bleed high-contrast horizontal marquee band (`#CCFF00` background, `#0A0A0A` bold mono text) listing genres, indie presses, and drops. Pauses on hover and remains static under `prefers-reduced-motion`.
4. **Scroll-Driven Editorial Showcase (Asymmetric Bento Grid):**
   - Mixed-size brutalist grid blocks featuring *"Independent Press Releases"*, *"Design & Brutalist Architecture"*, and *"Rare Zines"*.
   - Incorporates `view()` scroll reveal transitions and frosted glass caption strips layered over high-res imagery.
5. **Curatorial Manifesto & Visual Depth Band:**
   - Split sticky-left / scrolling-right section where a pinned brutalist manifesto stays fixed while visual book spreads and glass pull-quote cards scroll past with subtle parallax depth.
6. **Brutalist Footer:**
   - Heavy monochrome block grid with oversized sitemap links (Homepage, Bookstore, Login/Register), an accessible newsletter signup input, and monospace copyright metadata.

---

### Page 2: Dedicated Bookstore Catalog (`bookstore.html` or `/store`)
*Purpose: Functional, ultra-usable e-commerce catalog with rich filtering, quick-view inspection, and persistent cart management.*

1. **Catalog Hero Banner & Scroll Progress Bar:**
   - Compact brutalist header strip displaying total archive count, live status indicator (`● ARCHIVE ONLINE`), and a top scroll-driven progress bar.
2. **Sticky Glassmorphic Filter & Control Bar:**
   - Sits directly beneath the main navbar with frosted glass backing over the scrolling book grid.
   - **Live Search Input:** Brutalist boxed search field filtering by title, author, or ISBN in real time.
   - **Category Filter Pills:** Interactive tactile toggles (`ALL`, `ARCHITECTURE`, `DESIGN THEORY`, `SCI-FI`, `ZINES`, `PHILOSOPHY`).
   - **Format & Sort Controls:** Filter by format (`Hardcover`, `Paperback`, `Limited Zine`) and sort by `Featured`, `Price: Low–High`, `Price: High–Low`, or `Newest`.
3. **Responsive Brutalist Book Grid (12+ Realistic Mock Titles):**
   - Each book card has a thick black border, hard offset shadow, crisp placeholder/generated editorial cover art, category tag, monospace metadata (`Author`, `Year`, `ISBN`, `Format`, `Price`), and a tactile **Add to Cart** button.
   - Hover micro-interaction reveals a frosted glass **"Quick View"** bar over the lower portion of the book cover without hiding key info on touch devices.
4. **Glassmorphic Quick-View Modal:**
   - Clicking a book opens a centered frosted-glass modal framed by brutalist borders over a dimmed backdrop.
   - Shows enlarged cover, full synopsis, page count, publisher specs, edition status, and an **Add to Cart** button. Traps keyboard focus and closes cleanly via `Escape` key or backdrop click.
5. **Glassmorphic Slide-Over Cart Drawer:**
   - Accessible from any page via the navbar cart icon.
   - Lists added books, quantity increment/decrement buttons, item removal, live subtotal calculation, and a **"Proceed to Checkout"** button (if the user is not logged in, clearly notifies them and links directly to the Login page to authenticate before checkout).

---

### Page 3: Dedicated Login & Account Portal (`login.html` or `/login`)
*Purpose: A visually striking, completely separate authentication & member experience that showcases Glassmorphism over layered art.*

1. **Distinct Full-Viewport Split or Layered Composition:**
   - **Background Canvas:** Full-screen animated/layered architectural mesh gradient combined with oversized subtle brutalist watermark typography or grid coordinates—creating rich depth behind the authentication interface.
   - Top-left minimal brutalist **"← BACK TO HOME"** and **"BROWSE BOOKSTORE →"** navigation links so users never feel trapped.
2. **Centered Glassmorphic Auth Card (Brutalist Framed):**
   - High-contrast frosted glass container (`backdrop-filter: blur(16px)`, `background: rgba(244, 244, 240, 0.72)` or dark glass variant) bounded by a crisp `3px solid #0A0A0A` border and `8px 8px 0px #0A0A0A` shadow.
   - **Mode Switcher Tabs:** Stark brutalist tab bar switching smoothly between **SIGN IN**, **CREATE ACCOUNT**, and **RESET PASSWORD** (without leaving the page).
3. **Form Controls & Micro-Interactions:**
   - Monospace uppercase labels (`EMAIL ADDRESS`, `PASSWORD`, `MEMBER HANDLE`).
   - High-contrast brutalist inputs with thick focus rings (`outline: 3px solid #2B00FF; outline-offset: 2px;`).
   - Interactive **Show/Hide Password** toggle button, custom brutalist checkbox for *"Keep me signed in"*, and inline client-side validation with crisp accessible error/success banners (`aria-live="polite"`).
   - Mock Social/SSO login buttons (`CONTINUE WITH GITHUB`, `CONTINUE WITH GOOGLE`) styled in stark brutalist monochrome.
4. **Functional Mock Session & Member View:**
   - Submitting valid Sign In or Register credentials saves a session object (`user`, `email`, `memberId`) to `localStorage`, triggers a clean confirmation toast, and either redirects to the Bookstore/Homepage or transforms the panel into a **Member Dashboard Preview** showing their reading list, saved cart items, and a **Sign Out** button.

---

## 5. Quality, Accessibility & Verification Checklist

Before finalizing the code, verify every item below:
- [ ] **Three Distinct Pages:** Homepage, Bookstore, and Login exist as separate webpages/routes with seamless navigation between them.
- [ ] **Persistent State:** Cart items and logged-in user status persist across page transitions and reloads via `localStorage`.
- [ ] **WCAG Contrast Compliance:** All text over glassmorphic panels meets at least `4.5:1` contrast (`3:1` for large text) with `@supports` fallbacks for browsers lacking `backdrop-filter`.
- [ ] **Scroll-Driven & Motion Hygiene:** Scroll-linked progress bar, `view()` reveals, and parallax depth run smoothly on GPU (`transform`/`opacity` only), and `animation-timeline` is declared *after* `animation` shorthands.
- [ ] **Reduced Motion Respected:** Testing with `prefers-reduced-motion: reduce` cleanly disables parallax, stops tickers, and replaces spatial motion with instant/subtle opacity changes.
- [ ] **Full Keyboard & Screen Reader Support:** Semantic HTML5 landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`), visible `:focus-visible` states on every interactive control, proper `<label>` bindings, and `Escape`-key dismissal for modals and drawers.
- [ ] **Responsive Breakpoints:** Flawless layout adaptation across mobile (`375px`), tablet (`768px`), and desktop (`1440px+`), including a frosted-glass mobile navigation drawer.