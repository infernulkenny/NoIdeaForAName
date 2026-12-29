# The Obsidian Athenaeum — Master Redesign Spec

**Status:** Audit complete · **awaiting explicit approval** before any component or styling file is modified.
**Scope guardrail:** visual design, layout, and motion only. Preserve every feature, route, copy meaning, prop interface, and data/state logic.
**Direction:** Tactile Gothic Library Portal × Spatial UI × Soft Neumorphism. Light Mode = vellum/parchment reading room. Dark Mode = obsidian/midnight-ink reading room.

---

## 1. Audit Summary

### 1.1 Critical build finding
- `src/index.css` does **not** import Tailwind and defines no `@theme` fonts. Current `vite build` emits **5.39 kB CSS with no utility classes** (`.flex`, `.fixed`, `.grid` absent). The 127 kB `dist/` CSS is stale (Dec 13). Every Tailwind class in every component is currently inert.
- **Fix (Batch 0):** add `@import "tailwindcss";` + `@theme inline` token mappings at the top of `src/index.css`, after the Hallmark stamp.

### 1.2 Theme layer conflicts
- `index.html` hardcodes `<html class="dark">` and dark body colors.
- `Header.tsx` owns a local `isLightMode` state that toggles `light`/`dark` classes; it is **not persisted**, **not system-aware**, and resets on reload.
- `ThemeContext.tsx` owns 5 product themes (`gothic`, `gamer`, `magician`, `student`, `cartoon`), applies `theme-*` classes and injects raw `--theme-*` color literals; `index.css` keys dark tokens off `[data-theme='dark']`, which is **never set**.
- `src/index.css` `:root` still holds the old cool grey palette (`#E9EDF0`, `#D1D5DB`, `#718096`, old teal). No required tokens exist. No `prefers-color-scheme` handling, no zero-FOUC boot.

### 1.3 Hallmark sloplint (`--genre atmospheric --scope app`, 37 files)
**869 FAIL · 224 REFLEX · 105 WARN.** Main gates:

| Count | Gate | Finding |
|---:|---|---|
| 430 | 48 FAIL | Arbitrary values / inline color literals instead of tokens (`#080205`, `text-[10px]`, `#8b0000`, etc.) |
| 218 | 64 REFLEX | `font-mono` used on labels instead of only code/figures |
| 161 | 67 FAIL | Uppercase + tracked labels everywhere |
| 149 | 30a FAIL | Emoji used as icons (150+ instances: 🪙 🏆 🎡 🔮 ⚡ 💀 etc.) |
| 92 | 10a FAIL | `transition-all` on interactive elements |
| 32 | 29 WARN | Glassmorphism (`backdrop-blur` over black) |
| 30 | 74 WARN | Default Tailwind palette (`purple-*`, `indigo-*`, `emerald-*`, `gray-*`, `slate-*`) |
| 16 | 2a FAIL | Multi-hue gradients (red→purple, purple→indigo, violet→pink, amber→purple) |
| 14 | 49 WARN | Labels likely to wrap |
| 12 | 19 FAIL | Buzzword copy (advisory only — copy stays, meaning preserved) |
| 8 | F1 WARN | Typographic quotes |
| 6 | 63 FAIL | Middle-dot meta strings |
| 5 | 7a FAIL | Pure `#FFFFFF` |
| 5 | 33 FAIL | `<svg>` without `aria-hidden`/label |
| 2 | 20 FAIL | No Hallmark stamp in CSS |

### 1.4 Other audit findings
- **No inline validation/errors:** 14 `alert()` calls in `App.tsx` (insufficient coins, already issued, premium token needed, unlock success, return, wheel rewards, token claims) plus blocking dialogs. Requirement calls for inline, actionable errors adjacent to the triggering control.
- **Accessibility:** no modal has `role="dialog"`, `aria-modal`, `aria-labelledby`, focus trap, initial focus, or return focus; Escape handling is inconsistent; many icon-only buttons rely on `title` only; icon SVGs lack `aria-hidden`; viewport disables zoom (`maximum-scale=1, user-scalable=no`); tap targets are often `p-1` / 14px; metadata is 9–11px; `#4a4a4a` on `#030303` fails contrast.
- **Overlapping floating widgets:** `AmbientSoundscape` (`fixed bottom-6 right-6 z-40`) and `ThemeSwitcher` (`fixed bottom-6 right-6 z-[100]`) occupy the same corner. Needs a single bottom-right dock.
- **Duplicate chrome:** search input and category pills render twice on the Library tab (Header row 2 + PremiumLibrary hero/pills).
- **Hardcoded / dead CSS:** undefined classes/animations referenced across components: `gothic-glow-crimson`, `villain-glow-red`, `animate-theme-flash`, `animate-spin-slow`, `scrollbar-none`, `font-hand`, `font-cinzel`, `font-garamond`, `--neumorphism-shadow`, `duration-400`, `bg-white/5`, etc. `select` uses invalid `background-right` and a broken data-URI (`%3A`).
- **CLS / overflow risks:** no `scrollbar-gutter: stable`; BookCard uses fixed `h-56` instead of a 2:3 cover well; fixed-width `w-80/w-96` panels; rigid equal 3/4-column grids everywhere; `overflow-x-auto` chip rows without containment rules.
- **Dormant code (preserve, do not wire/unwire):**
  - `BookCard.tsx` is imported in `App.tsx` but never rendered; PremiumLibrary implements its own card grid.
  - PremiumLibrary destructures `onIssue`, `onReturn`, `onUnlockWithCoins` but never calls them.
  - `WelcomeBanner.tsx`, `LiveChatBanner.tsx` are not mounted anywhere.
  - `isMobileFrame` / `setIsMobileFrame` are passed into `Header` but no toggle is rendered there.
  - `services/omniCoderEngine.ts` and `projectCoderEngine.ts` contain generated HTML templates (slate/gray classes); these are generated preview content, not app chrome.
- **Avatar inconsistency:** registration offers 5 avatars (`AuthModal`), type/Profile/Chat/Friends support 8 (`raven, gargoyle, phantom, alchemist, vampire, dragon, wizard, cyberpunk`). All are emoji; render via one shared `AvatarGlyph` component, keep values/logic unchanged.
- **Data inventory:** 58 books across 10 categories (Dark Fantasy 38, Sci-Fi Dystopia 22, Classic Mystery 18, Mythology 15, Gothic Horror 7, Adventure 7, Analytical Non-Fiction 7, Dark Academia 7, Cosmic Horror 4, Cyberpunk 4); rarities Common 3, Rare 16, Epic 26, Mythic 7, Exotic 2; covers from OpenLibrary + 6 local PNGs in `public/`. Ciphers: `CIPHER_CHALLENGES`; tokens: `DISCOUNT_TOKENS`.

---

## 2. Visual Direction

A **tactile Gothic library portal**: think letterpress folios, brass catalog hardware, malachite reading lamps, recessed vellum wells, and raised leather-bound ledgers. Spatial UI supplies depth layering (recessed → surface → raised → floating → modal → toast), restrained perspective on the book shelf and modals, and clear planes. Soft neumorphism is applied **only** as paired raised/pressed states with hue-tinted shadows.

Rules:
- Every raised or pressed surface carries a **1px hairline border** or unmistakable tonal contrast; focus ring is always crisp and visible.
- **No** raw `#000`, pure `#fff`, neutral grey/slate/zinc, purple-to-blue gradients, neon glows, floating blobs, or generic glass cards. Every neutral derives from warm parchment (light) or midnight ink (dark). No `backdrop-blur` glass panels — use solid/grained surfaces and tonal elevation.
- **Editorial asymmetry over uniform grids.** Every view composes primary / secondary / tertiary weight at roughly **61.8% / 23.6% / 14.6%** using a 1.618 column split, type hierarchy, and surface depth — not equal 3-column card walls.
- **Gothic ornament through structure, not decoration:** folio rules, running heads, catalog numerals, double hairlines, drop caps on excerpts, ribbon bookmarks, corner registration marks. No skeuomorphic clutter that hurts readability.
- **Icons:** `lucide-react` only, stroke width 1.75 (1.5 for decorative), sizes **14 / 16 / 20 / 24 / 32**, all decorative icons `aria-hidden="true"`, icon-only buttons get `aria-label`. Emoji are removed from UI chrome and replaced by icons (copy meaning preserved; data keys untouched).

---

## 3. Tokens

Defined in `src/index.css` under `:root, [data-mode='light']` and `[data-mode='dark']`, mirrored into Tailwind with `@theme inline` (`bg-canvas`, `bg-surface`, `bg-recessed`, `text-primary`, `text-secondary`, `text-muted`, `border-hairline`, `shadow-raised`, `shadow-floating`, `shadow-pressed`, `font-display`, `font-ui`, `font-mono`, `rounded-sm/md/lg`, spacing names).

### 3.1 Light Mode (required values verbatim + warm supporting tokens)

```css
:root, [data-mode='light'] {
  color-scheme: light;

  /* Required core */
  --bg-canvas: #F6F1E7;
  --bg-surface: #EFE7D8;
  --bg-recessed: #E5DBC7;
  --text-primary: #231D18;
  --text-secondary: #594E43;
  --accent-primary: #0E6B63;
  --accent-secondary: #A66829;
  --status-error: #A62C2B;
  --border-hairline: rgba(35, 29, 24, 0.14);
  --shadow-raised: -6px -6px 14px rgba(255, 252, 245, 0.85), 6px 6px 14px rgba(138, 121, 93, 0.22);
  --shadow-pressed: inset -4px -4px 10px rgba(255, 252, 245, 0.75), inset 4px 4px 10px rgba(138, 121, 93, 0.25);

  /* Supporting — all warm-derived */
  --bg-elevated: #FBF7EF;
  --bg-header: rgba(246, 241, 231, 0.94);
  --text-muted: #62564A;              /* ≥5.1:1 on canvas/surface/recessed */
  --text-on-accent: #FBF7EF;
  --accent-primary-hover: #0B5A53;
  --accent-primary-soft: rgba(14, 107, 99, 0.12);
  --accent-secondary-strong: #7A4A17; /* AA text/links/active brass (base brass is 4.0:1 on canvas → large text, icons, borders only) */
  --accent-secondary-soft: rgba(166, 104, 41, 0.14);
  --status-success: #2F6B4F;
  --status-success-soft: rgba(47, 107, 79, 0.14);
  --status-error-soft: rgba(166, 44, 43, 0.12);
  --text-on-status: #FBF7EF;
  --border-strong: rgba(35, 29, 24, 0.28);
  --focus-ring: #0E6B63;
  --scrim: rgba(35, 29, 24, 0.52);
  --shadow-floating: -10px -10px 24px rgba(255, 252, 245, 0.78), 12px 18px 36px rgba(110, 94, 68, 0.28);
  --selection-bg: rgba(14, 107, 99, 0.22);
  --selection-text: #231D18;
  --scrollbar-thumb: rgba(35, 29, 24, 0.24);
  --scrollbar-thumb-hover: rgba(14, 107, 99, 0.55);
}
```

### 3.2 Dark Mode (required values verbatim + warm supporting tokens)

```css
[data-mode='dark'] {
  color-scheme: dark;

  /* Required core */
  --bg-canvas: #12151E;
  --bg-surface: #1A1F2C;
  --bg-recessed: #0D1017;
  --text-primary: #F4EFE6;
  --text-secondary: #C4BAA8;
  --accent-primary: #4FD1C5;
  --accent-secondary: #E5A95C;
  --status-error: #FF8A80;
  --border-hairline: rgba(244, 239, 230, 0.14);
  --shadow-raised: -6px -6px 14px rgba(38, 46, 66, 0.45), 6px 6px 14px rgba(6, 8, 13, 0.72);
  --shadow-pressed: inset -4px -4px 10px rgba(38, 46, 66, 0.35), inset 4px 4px 10px rgba(6, 8, 13, 0.78);

  /* Supporting — midnight-ink derived */
  --bg-elevated: #202737;
  --bg-header: rgba(18, 21, 30, 0.94);
  --text-muted: #A99F8E;              /* ≥5.7:1 on surface/elevated */
  --text-on-accent: #0D1017;
  --accent-primary-hover: #6FE0D5;
  --accent-primary-soft: rgba(79, 209, 197, 0.14);
  --accent-secondary-strong: #E5A95C;
  --accent-secondary-soft: rgba(229, 169, 92, 0.14);
  --status-success: #7FD1A8;
  --status-success-soft: rgba(127, 209, 168, 0.14);
  --status-error-soft: rgba(255, 138, 128, 0.14);
  --text-on-status: #0D1017;
  --border-strong: rgba(244, 239, 230, 0.28);
  --focus-ring: #4FD1C5;
  --scrim: rgba(6, 8, 13, 0.72);
  --shadow-floating: -10px -10px 24px rgba(38, 46, 66, 0.5), 12px 18px 36px rgba(4, 6, 10, 0.82);
  --selection-bg: rgba(79, 209, 197, 0.28);
  --selection-text: #F4EFE6;
  --scrollbar-thumb: rgba(244, 239, 230, 0.22);
  --scrollbar-thumb-hover: rgba(79, 209, 197, 0.6);
}
```

### 3.3 Contrast rules
- Body/secondary text: verified ratios — light: primary/canvas 14.8:1, secondary/canvas 7.19:1, secondary/recessed 5.89:1, muted/canvas 6.33:1, muted/recessed 5.18:1; dark: secondary/surface 8.57:1, muted/surface 6.30:1, muted/elevated 5.71:1. All ≥4.5:1 on canvas, surface, recessed.
- Filled primary buttons: `--accent-primary` bg + `--text-on-accent` (light 5.95:1, dark 10.2:1).
- Filled brass buttons: light uses `--accent-secondary-strong` bg + `--text-on-status` (6.97:1); dark uses `--accent-secondary` bg + `--text-on-accent` (9.21:1).
- Status colors verified: light error/canvas 6.18:1, error/surface 5.67:1, success/surface 5.12:1; dark error/surface 7.21:1, success/surface 9.08:1.
- Light-mode `--accent-secondary` (#A66829) is reserved for icons, borders, large display numerals (≥24px / 18.66px bold) and non-text ornament. Use `--accent-secondary-strong` for small text.
- Errors: `--status-error` text on canvas/surface; `--status-error-soft` backgrounds with `--status-error` text.
- Never lower opacity on text tokens to fake a muted color; use `--text-muted` / `--text-secondary`.

---

## 4. Typography

**Families (Google Fonts in `index.html` + local fallbacks):**
- `--font-display`: **Cormorant Garamond** (500, 600, 700 + italics) — editorial serif display for page/modal titles, book titles, folio numerals, pull quotes. Fallback: `'Iowan Old Style', Georgia, 'Times New Roman', serif`.
- `--font-ui`: **Plus Jakarta Sans** (400, 500, 600, 700) — body, controls, labels, navigation. Fallback: `'Segoe UI', system-ui, sans-serif`.
- `--font-mono`: **Fira Code** (400, 500, 600) — code, catalog IDs, tokens, timers, prices, coin counters. Fallback: `ui-monospace, Consolas, monospace`. Slashed zero (`zero` feature) enabled.
- Keep only Cormorant Garamond, Plus Jakarta Sans, and Fira Code in the Google Fonts request; drop Cinzel Decorative and Cinzel (unused once components migrate to `--font-display`).

**Scale (1.618 modular, 14px hard floor, nothing below 14px):**

| Token | Size | Use |
|---|---|---|
| `--text-meta` | 0.875rem / 14px | badges, captions, metadata, folio overlines (min size in the app) |
| `--text-body` | 1rem / 16px | body copy, inputs, buttons |
| `--text-lead` | 1.125rem / 18px | lead paragraphs, excerpts |
| `--text-title-sm` | 1.4375rem / 23px (14×φ) | card titles, modal subheads |
| `--text-title` | 1.625rem / 26px (16×φ) | section titles, modal titles |
| `--text-headline` | 2.625rem / 42px (26×φ) | page section headlines |
| `--text-display` | 4.25rem / 68px (42×φ) | masthead display |
| `--text-hero` | `clamp(2.75rem, 4.2vw + 1.5rem, 5.5rem)` | one hero masthead only |

- Line heights: display 1.05–1.12; headings 1.18; body 1.618; meta 1.45.
- Weights: 400 minimum; no 100–300. Display 600, titles 600, body 400/500, emphasis 600.
- Tracking: tight (-0.012em) on large serif display only. **No uppercase tracked body/mono labels** — write labels in sentence case in `--font-ui` 500/600, or serif italic folio marks ("Folio II · Issued Ledger"). Mono only for code and numeric figures, not prose labels.
- Numerals: apply `font-variant-numeric: slashed-zero tabular-nums; font-feature-settings: "zero" 1, "tnum" 1;` globally to numeric UI (`Coins`, XP, levels, streak, prices, discounts, timers, page counts, ratings, catalog IDs, quiz scores, progress). Prices/passcodes/tokens also use `--font-mono`.
- Literary excerpts (`blockquote`, `.literary-excerpt`): serif display, `--text-lead` or larger, `font-style: italic`, `hanging-punctuation: first;` with fallback `text-indent: -0.42em; padding-left: 0.42em;` and a brass hairline inset rule (no quotation glyph clutter).
- Numeric counters omit the Indian rupee/coin emoji; use Lucide `Coins` / `IndianRupee` glyphs.

---

## 5. Spatial System, Layout & Golden Ratio

```css
--space-3xs: 0.25rem;   /*  4px */
--space-2xs: 0.375rem;  /*  6px */
--space-xs:  0.5rem;    /*  8px */
--space-sm:  0.75rem;   /* 12px */
--space-md:  1rem;      /* 16px */
--space-lg:  1.618rem;  /* 26px */
--space-xl:  2.618rem;  /* 42px */
--space-2xl: 4.236rem;  /* 68px */
--space-3xl: 6.854rem;  /* 110px */

--radius-xs: 6px;
--radius-sm: 10px;
--radius-md: 14px;
--radius-lg: 20px;
--radius-pill: 999px;

--page-max: 82rem;
--gutter: clamp(1rem, 4vw, 2.618rem);
--section-gap: clamp(2.618rem, 5vw, 4.236rem);
--measure: 65ch;
--touch-min: 2.75rem;   /* 44px */
--shadow-weights: 61.8% / 23.6% / 14.6%;
```

- **Golden layout split:** `grid-template-columns: minmax(0, 1.618fr) minmax(0, 1fr)` (or inverse) for primary + secondary zones; tertiary metadata lives in a slim rail, folio line, or caption band. At `<1024px` stack in DOM order; at `<768px` single column with `--gutter`.
- **Visual weight 61.8 / 23.6 / 14.6 per view:** primary content takes ~62% of visual mass (largest surfaces, display type), secondary ~24% (one supporting panel family), tertiary ~15% (metadata, folio marks, counters). Never three identical co-equal card columns as the whole page.
- **View composition recipes:**
  - **Library (Home):** Hero masthead ("The Archives") with the single hero headline, search, and folio rule → **primary column (~62%)**: catalog index bar + responsive book shelf (2 cols ≥640px, 3 cols ≥1280px inside the primary column; first item may span 2 rows as a "featured folio" on wide screens) → **secondary rail (~24–38%)**: Daily Oracle reading as a recessed excerpt folio, token/vault panel as a compact catalog desk → **tertiary**: folio numbering, rarity marks, page counts, return-tomorrow note. The duplicate Header search/pills are simplified so Library has one search surface and one category index (pills/inline index in the primary column); Header row 2 stays only if needed on other tabs.
  - **Issued Vault:** primary ledger (~62%) of issued tomes with due-date stamps, overdue penalty seals and actions; secondary summary/reading-goal rail (~24%); tertiary folio counters (issued count, overdue count, total penalties).
  - **Gothic Ciphers:** primary dossier list (~62%) with cipher/anagram status seals and solve wells; secondary progress/reward rail (~24%); tertiary challenge type/counters.
  - **ChatPage:** primary transcript well (~62%) + present-users rail (~24%); lobby is a centered two-plane folio (create room primary, join room secondary).
  - **Modals:** floating surface, max `min(92vw, 56rem)` (wide tutors/Vault/quiz may use up to 76rem); header folio (title + subtitle + close), scrollable body, footer actions; inside quizzes/games use a 1.618fr play column + 1fr score/progress rail where structure allows.
- **Radii usage:** book covers `--radius-xs`; inputs/wells `--radius-sm`; cards/panels `--radius-md`; modals/floating panels `--radius-lg`; chips/toggles `--radius-pill`. Vary corner treatment (covers tighter than panels) — no single uniform radius everywhere.
- **Buttons never wrap:** `white-space: nowrap`; on `<480px` action groups switch to `flex-direction: column` / full-width buttons, or labels shorten while preserving meaning. Minimum height 44px for interactive controls (icon buttons 44px hit area with 20px glyph).
- **Zero horizontal scroll from 320px:** `min-width: 0` on flex/grid children, `max-width: 100%`, images constrained, no fixed `w-80/96` unguarded panels, `overflow-x: clip` on decorative layers only, chip rows scroll within their own container with edge fade + keyboard-accessibility. `html { scrollbar-gutter: stable; }`.
- **CLS = 0:** reserve `aspect-ratio: 2 / 3` cover wells (skeleton while loading), fixed square avatar slots (`2.5rem / 3rem / 4rem`), reserved heights for banners/tickers/toasts, skeletons matching final geometry, `font-display: swap` with metric-compatible fallbacks.

---

## 6. Surfaces, Elevation & Interactive States

Three elevation tokens: `--shadow-raised` (resting cards, buttons), `--shadow-floating` (modals, dropdowns, dock, toasts), `--shadow-pressed` (inputs, wells, active toggles, pressed buttons).

| Surface | Background | Border | Shadow | Radius |
|---|---|---|---|---|
| Canvas | `--bg-canvas` | — | — | — |
| Raised card / secondary button | `--bg-surface` | `1px solid var(--border-hairline)` | `--shadow-raised` | `--radius-md` |
| Floating panel / modal / menu / dock | `--bg-elevated` (or `--bg-surface`) | `1px solid var(--border-hairline)` | `--shadow-floating` | `--radius-lg` |
| Recessed well / input / reading well / stat tile | `--bg-recessed` | `1px solid var(--border-hairline)` | `--shadow-pressed` | `--radius-sm` |
| Primary action | `--accent-primary` | `1px solid var(--accent-primary-hover)` | `--shadow-raised` + soft accent edge | `--radius-sm` |
| Legacy ornamental panel | `--bg-surface` with subtle double hairline inset | hairline | raised/floating | — |

- **Base neumorphic selector:** control surface 8px radius, padding 10px 14px (never less than 5px 12px for inline chips 36–40px), type 14px or 16px/500. `:focus-visible` ring: `outline: 2px solid var(--focus-ring); outline-offset: 3px;` plus for recessed inputs: border-color `--accent-primary`, `box-shadow: var(--shadow-pressed), 0 0 0 3px var(--accent-primary-soft)`.
- **Pressed/toggle/checkbox/radio active states:** use pressed inset shadow + `translateY(1px)` 150ms; selected state always pairs accent hairline + accent-tinted surface (`--accent-primary-soft`) + a check or filled glyph, never color alone.
- **Hover:** transforms only on pointer devices; raised cards lift ≤2px + `--shadow-floating`; do not scale every card.
- **Disabled:** `opacity: .55` is not enough alone — use recessed surface + `--text-muted` + `cursor: not-allowed`, `aria-disabled`.
- **Dividers/ornament:** 1px `--border-hairline`; double rule (two 1px lines 3px apart) only for folio heads; a 3px brass ribbon mark for active nav.
- **Modal scrim:** solid warm ink `--scrim` (light: warm umber; dark: midnight) — no blur glass. Panel enters with opacity + translateY(8px) + scale(.985) 240ms.
- **Focus & keyboard:** visible focus on every interactive element; modal focus trap (Tab/Shift+Tab), Escape closes, initial focus to first heading/control, return focus to trigger; menus support ArrowUp/Down/Home/End/Escape; tabs support ArrowLeft/Right; wheel spin button keyboard-operable; all close icons ≥44px hit target with `aria-label`.

---

## 7. Iconography, Avatars & Emoji Removal

- **Library:** `lucide-react` (already installed). Sizes: 14 (inline metadata), 16 (buttons/inputs), 20 (nav/controls), 24 (section marks), 32 (empty states/illus). Default stroke 1.75; decorative icons `aria-hidden="true"`; icon-only buttons have `aria-label`.
- **Emoji replacement map (examples):**
  - 🪙 `Coins` · 🏆 `Trophy` · 🏅 `Award` · 🎡 `Dices`/`Gift` · 🔮 `Sparkles` (Tarot) · 🏆 leaderboard `Trophy` · ⚡ `Zap` · 🎲 `Dices` · 💻 `Code2` · 🧭 `Compass` · 🎯 `Target` · 📝 `NotebookPen` · 📖 `BookOpen` · ✍️ `PenLine` · 👁️ `Eye` · ☕ `MessageCircle` (Tea & Gossip) · ⚔️ `Swords` · 💬 `MessagesSquare` · 🎵 `Music` · 🎶 removed · 💀 `Skull` · 😈 `Flame`/`Skull` · 🔒 `Lock` · 🔓 `LockOpen` · 🎒 removed from category labels · ✨ `Sparkles` · 🔥 `Flame` · 👑 `Crown` · 🌌 removed · ✕ `X`.
  - Rarity: Common `BookOpen`, Rare `Feather`, Epic `Flame`, Mythic `Crown`, Exotic `Gem`; always text + icon, color reinforced by token.
- **Avatars:** shared `AvatarGlyph` mapping (visual-only, values unchanged):
  `raven → Bird`, `gargoyle → Mountain`, `phantom → Ghost`, `alchemist → FlaskConical`, `vampire → Moon`, `dragon → Flame`, `wizard → Wand2`, `cyberpunk → Cpu`, default `BookOpen`. Rendered in a raised/recessed coin-like square or circle per context. Remove `AVATAR_MAP` emoji duplicates from Header, ChatPage, FriendsHubModal, UserProfileModal, AuthModal.
- Emoji removal is at render time for data-provided labels (e.g., category labels, wheel sector labels) so stored data keys and logic stay untouched.

---

## 8. Theme Architecture (zero FOUC, system first, persisted)

Preserve the 5 product theme IDs and all bonus-feature logic (`themeId`, `setTheme`, `wheelLuckMultiplier`, `bonusFeatures`, `supportsVillainMode`, brand copy). Add a single **color-mode layer**:

1. **`index.html`**
   - Remove `class="dark"` and hardcoded body colors.
   - Add blocking inline `<script>` in `<head>`:
     ```js
     (function () {
       try {
         var k = 'obsidian-color-mode';
         var s = localStorage.getItem(k);
         var m = (s === 'light' || s === 'dark') ? s
           : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
         document.documentElement.dataset.mode = m;
         document.documentElement.style.colorScheme = m;
       } catch (e) { document.documentElement.dataset.mode = 'dark'; }
     })();
     ```
   - `<meta name="theme-color">` entries for light (#F6F1E7) and dark (#12151E) media queries.
   - Viewport: `width=device-width, initial-scale=1.0, viewport-fit=cover` (remove zoom lock).
   - Fonts: Cormorant Garamond, Plus Jakarta Sans, Fira Code only.
   - `html, body { background: var(--bg-canvas); color: var(--text-primary); }` so first paint is already correct.
2. **`ThemeContext.tsx` (extend, don't break)**
   - Add `mode: 'light' | 'dark'`, `setMode`, `toggleMode` to context (existing `themeId/theme/setTheme` untouched). Initialize from `document.documentElement.dataset.mode`, fall back to `matchMedia`. Effect persists `obsidian-color-mode` and syncs `data-mode` + `colorScheme`. Listen to `prefers-color-scheme` changes only while the user has not saved an explicit choice.
   - Do not write raw color literals from `themeConfig.colors` to `:root`. Rebuild `themeConfig.colors` values as semantic CSS-var aliases (`var(--accent-primary)`, `var(--text-primary)`, …) so the 257 existing `theme.colors.*` inline usages immediately become mode-aware; migrate them to token utilities in batches and fix every string concatenation (e.g., `${theme.colors.primary}30`) and gradient built from two raw colors.
   - `Header.tsx`: remove local `isLightMode` `light`/`dark` class toggling; use context `mode`/`toggleMode` for the persistent mode switch.
   - `ThemeSwitcher.tsx`: keep the 5 feature themes (names, descriptions, bonus summaries, icons → Lucide glyphs). All themes share the unified light/dark token palette; variations are expressed through brand copy, glyph, and enabled bonus features (not palettes). No `linear-gradient(135deg, …)` previews, no `--neumorphism-shadow`, no raw `t.primary + '30'` strings.
3. **Villain Mode (gothic only):** keep logic/toggle; restyle as the "Crimson Proscription" — `--status-error` hairline, `--status-error-soft` banner on `--bg-surface`, warm ink text, `Skull` icon, no gradients/glows/pulses. Banner copy unchanged apart from emoji → icon.
4. **Dormant/legacy CSS aliases:** keep `--bg-base`, `--card`, `--border`, `--accent`, etc. as aliases mapped to new tokens during migration (so unmigrated Tailwind arbitrary classes still resolve), remove at the end.

---

## 9. Motion System

**Tokens:** `--dur-fast: 150ms; --dur-base: 240ms; --dur-slow: 320ms; --dur-slower: 400ms;`
**Easing:** `--ease-out: cubic-bezier(0.22, 1, 0.36, 1); --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1); --ease-standard: cubic-bezier(0.4, 0, 0.2, 1);`
GPU-composited properties only (`transform`, `opacity`, `clip-path`, `filter` sparingly). **No `transition-all`** — name properties (`transition-colors`, `transition-transform`, `transition-shadow`, `transition-opacity`). No bounce, overshoot, infinite decorative pulses/spins (spinners only while genuinely loading). `prefers-reduced-motion: reduce` globally collapses durations to 0.01ms, disables transforms/text-decode/odometer/wipe/collapse animations, and makes JS animations resolve instantly to final state.

| Required target | Real UI target | Plan |
|---|---|---|
| Dark-mode wipe | Header mode toggle | Circular clip-path reveal from toggle using View Transitions API when supported; 320ms `--ease-out` fallback opacity/color crossfade. Instant under reduced motion. |
| Number odometer | Header coin balance; profile/leaderboard/achievements/reading-goal counters | Digit-roll (translateY strip per digit, 240ms `--ease-out`) on value change; static under reduced motion. Pure presentational wrapper. |
| Text decode (one hero headline, once on load) | "The Archives" masthead headline in PremiumLibrary | 400ms character-resolve on first mount per session (`sessionStorage` flag); no layout shift (fixed box / hidden reserve); disabled under reduced motion. Header wordmark stays static. |
| Drag lift | — | **Absent** (Book Trade uses selects, no drag surfaces). Skip and report. |
| Avatar fan-out | — | **Absent** (no avatar stack/cluster UI). Skip and report. |
| Toast stack | Alert/confirmation feedback | Bottom-right stack above dock, max 4 visible, enter 300ms / exit 220ms, auto-dismiss 5s (errors persist until dismissed), `role="status"` / `aria-live`, close button + keyboard dismiss. Successes/status use toasts; actionable errors stay inline adjacent to trigger (see §10). |
| Swipe action + visible button | — | **Absent** (no swipeable rows). Skip and report. |
| Checkmark draw | Correct quiz option, cipher solved, token applied, payment success, goal saved, copy-link confirmation | SVG stroke-dashoffset draw 300ms on the existing status mark replacing instant glyph swap. |
| Carousel depth | — | **Absent** (Daily Oracle quote is static per day, not a carousel). Skip and report. |
| Delete collapse + Undo | NotesModal note delete, GossipFeed post delete | Row height/opacity collapse 240ms then Undo toast with 5s window. **See open decision §13.1** regarding deferred delete callback. |

**Other motion:**
- Modal: scrim fade 180ms; panel opacity+translateY(8px)+scale(.985) 240ms; exit 180ms.
- Dropdown/menu/dock panel: opacity + translateY(6px) 200ms; Arrow-key roving focus.
- Book shelf: staggered card reveal max 6 items (20ms stagger, remaining instant) only on first mount/filter change; hover lift ≤2px + cover scale 1.02 (400ms) on fine pointers only.
- Button press: 150ms pressed shadow + 1px translate; toggle thumb slides 200ms; check/draw 300ms.
- Wheel spin: keep the existing functional spin duration (3.8s) because result timing is tied to state logic; keep functional timers intact. Under reduced motion, resolve visually instantly while preserving the result logic timing; no fake shortening that breaks the game.
- Ambient soundboard playing state: static equalizer glyph with subtle 1.6s transform animation, paused under reduced motion (no spinning headphones).
- Skeletons: 1.4s opacity shimmer, disabled under reduced motion.

---

## 10. Accessibility, Errors & Resilience Checklist

- [ ] All modals: `role="dialog" aria-modal="true" aria-labelledby` (and `aria-describedby` where useful), focus trap, Escape close, initial focus, focus return. ThemeSwitcher / Soundboard / Scholar's Tools menus: `aria-expanded`, `aria-controls`, Escape close, click-outside, arrow-key roving focus.
- [ ] Every icon-only button gets `aria-label`; all decorative SVGs/lucide icons `aria-hidden="true"`.
- [ ] Buttons `white-space: nowrap`; at 320px, action pairs stack or wrap as rows of full-width buttons; touch targets ≥44px.
- [ ] Inline, actionable errors adjacent to the triggering control (not `alert()`): auth fields, token input, payment, oracle, chat connection, friend requests, trade creation, gossip post, goals, notes. Each explains **what went wrong and how to fix it** (`role="alert"`), keeps user input, focuses the field.
- [ ] Global App actions (`alert()` for insufficient coins, already issued, premium token required, unlocked, returned, wheel rewards): replace with an **Action Notice** delivered by a visual-only notice bus to the triggering card/control (inline notice inside the card / relevant panel) and mirrored to toast for off-screen triggers. Copy meaning preserved, emoji removed, actionable fix line added. No component prop interfaces change.
- [ ] Keyboard: all tabs/quizzes/wheel/tarot/cards use real `<button>`s; quiz options operable with Enter/Space and arrow keys; focus visible everywhere; no keyboard traps (focus trap only inside modal).
- [ ] `prefers-reduced-motion: reduce` honored by CSS and JS animation helpers; no essential info conveyed only by motion or color.
- [ ] Contrast: verify all text tokens ≥4.5:1, large text ≥3:1, focus ring ≥3:1 against adjacent colors in both modes; never opacity-dim text below threshold.
- [ ] 320px → 1440px+: zero horizontal scroll, no clipped button text, no overlapping fixed widgets (single bottom-right dock), modals scroll internally with sticky header/footer; long titles wrap/line-clamp gracefully.
- [ ] CLS 0: cover wells `aspect-ratio: 2/3` with skeletons; avatar fixed slots; toast/banner reserved; `scrollbar-gutter: stable`; images have width/height or aspect-ratio.
- [ ] Images: OpenLibrary failures fall back to a locally generated typographic cover (CSS/SVG, no `via.placeholder.com` external call); `alt` text preserved.
- [ ] Safe areas: `env(safe-area-inset-*)` padding for dock/mobile; no zoom lock.

---

## 11. Screen, View & Component Inventory

### 11.1 Screens / Views (App shell)
| Screen / View | Entry | Contents & states | Redesign notes |
|---|---|---|---|
| App shell (`App.tsx`) | always | Header, optional villain banner, main view (`library` / `vault` / `ciphers` or ChatPage by `#chat-*`), footer, AmbientSoundscape, ThemeSwitcher, 22 modals, optional mobile-frame wrapper | Warm canvas, max-width frame `--page-max`, skip-link, unified bottom-right dock for Soundboard + ThemeSwitcher, solid footer with folio rule; villain banner tokenized; keep all state/handlers/routes. |
| Library Archives | tab `library` | TokenDiscountPanel, PremiumLibrary (Daily Oracle quote, hero "The Archives" + search, category pills, favorites-clear chip, empty state, book grid with rarity/premium badges, Read/Return/Unlock button, Premium buy strip) | Golden-ratio layout: masthead hero, primary shelf, side rail (Daily Oracle excerpt folio + token desk), dedupe Header row 2, unified `BookCard` visuals, editorial first-folio emphasis. |
| My Issued Vault | tab `vault` | `IssuedBooksVault`: logged-out gate, empty state, issued list with due dates/overdue penalty, Return, Read | Ledger layout; due-date stamps; overdue uses error tokens + icon; summary rail; 44px actions. |
| Gothic Ciphers | tab `ciphers` | `CryptogramVault`: cipher/anagram challenges, input, reveal/check/status, solved token rewards; logged-out gate | Dossier cards, recessed solve wells, status seals, progress rail, checkmark draw on solve. |
| ChatPage | `#chat-<room>` link | Lobby (create/join room, error), room view (messages, copy link, online users, typing) | Transcript well + present-users rail; message groups; connection banner inline; no glass. |
| Mobile app frame | `isMobileFrame` state (no toggle rendered) | wrapper `max-w-md` around shell | Restyle frame to floating surface; do not add/remove toggle. |

### 11.2 Persistent chrome, overlays & floating widgets
| Component | Role | Redesign notes |
|---|---|---|
| `Header.tsx` | Brand, nav tabs (badge), villain toggle, user cluster (avatar, coins, discount, level, streak, logout) / Enter Vault, search + favorites, category pills, Scholar's Tools disclosure (15 tools), Lounge button, mobile "More Options" menu | Raised sticky/surface header; mode toggle (persistent) replaces local light state; emoji → Lucide; remove duplicate library row (single search/category surface); tools become a structured catalog menu/panel with Lucide icons and sentence-case labels; mobile menu is an accessible sheet/panel; remove undefined classes. |
| `ThemeSwitcher.tsx` | Floating palette button + 5-theme panel with bonus labels | Fold into the dock above/beside Soundboard; raised button with `Palette`; panel lists 5 feature themes with Lucide glyphs, active hairline state, bonus chips; keep theme selection logic and transition logic (restyled fade, no flash overlay hack). |
| `AmbientSoundscape.tsx` | Floating "Obsidian Soundboard" toggle + panel: track art/name/artist/category, progress, prev/play/next, volume, shuffle, category tint | Same dock as ThemeSwitcher (no overlap); raised toggle; floating panel; recessed now-playing well; Lucide controls; range inputs styled as recessed tracks; no purple gradients, no emoji, no noise URL. |
| `TokenDiscountPanel.tsx` | Token input/apply, error/success status, RNG token draw (coin cost) | Recessed input + primary apply; inline status notice; mono tokens; Lucide `Key`, `Dices`, `Check`, `AlertCircle`. |
| `PremiumLibrary.tsx` | Daily Oracle quote, hero masthead + search, category pills, favorites-clear chip, empty state, book grid, premium buy strip | See Library recipe; cover wells 2:3 + skeleton; original typographic fallback cover; card hierarchy (title serif, author/meta sans, rating/price mono); premium strip uses accent-secondary/primary tokens, not red gradient; keep all props/behavior and unused props untouched. |
| `BookCard.tsx` (dormant) | Alternate card implementation with full Issue/Return/Buy/Unlock/Download/Oracle actions | Restyle to shared card system for consistency; do not render it from App. |
| `BookCard` cover/badge surfaces | Rarity labels (`🔴 EXOTIC`, `⚪ COMMON`, etc.), RNG discount badge, premium/unlocked states, issued/overdue status | Icon + label; tokens; no `animate-pulse`; remove emoji. |
| `WelcomeBanner.tsx` (dormant) | 3-step onboarding card | Restyle to tokens/Lucide (no violet gradient bar, no gray); keep unmounted. |
| `LiveChatBanner.tsx` (dormant) | Compact live chat strip with expiry/copy link | Restyle to raised strip/Lucide; keep unmounted. |
| Footer (`App.tsx`) | Two-line description | Surface panel with hairline, serif italic + sans meta ≥14px, token colors. |

### 11.3 Modals (all mounted in `App.tsx`, 22)
| Component | Purpose & key states | Redesign notes |
|---|---|---|
| `AuthModal` | Login/Register switch, 5-avatar picker, inline errors | Folio auth card; recessed inputs + visible labels; avatar glyph grid; inline actionable errors; mode switch as segmented control. No emoji. |
| `PdfReaderModal` | Tabs Reader / Notes / Excerpt; dark filter state; note add/delete; excerpt quote | Recessed vellum reading well, serif excerpt with hanging punctuation, tab rail, note cards, checkmark draw on save, delete collapse + Undo (pending §13.1). |
| `OracleModal` | 4 query types, custom question, loading, error, result | Two-plane folio: query form left (primary) + result reading well right/below; inline error; loading lucide spinner; literary excerpt styling for result. |
| `OracleQuizModal` | 4-question archetype quiz, progress, result + recommended books | Play/result planes, progress as hairline, selected options as raised cards, result folio with book list. |
| `CrazyQuizzesModal` | Trivia categories (incl. Class 9–10 & gothic), question/answer/explanation, scores, villain quiz mode | Tabbed quiz desk; question well + score rail; answer states via tokens + icons; result summary. |
| `ReadingGoalsModal` | Yearly books target, daily minutes, timer play/pause/reset, totals, save | Ledger-style goal stats, tick controls, recessed timer display (mono), progress rules. |
| `NotesModal` | Book selector, add note, search, grouped notes list, delete | Notebook layout: search + form rail, notes shelf; serif excerpts optional; delete Undo (§13.1). |
| `AchievementsModal` | XP/level summary, progress bar, 4 stats, badge grid locked/unlocked | Profile ledger: level crest, progress rule, stat tiles, badge medallions (Lucide); no purple gradients. |
| `DarkWheelModal` | Modes classic/exotic/rng_codes, sector wheel, spin, result panel, coin cost | Centerpiece wheel with token-driven sector palette (replace raw sector color strings where visual-only), recessed pointer, result folio card, disabled/insufficient state inline. Keep spin logic/timing. |
| `TarotModal` | Deck draw, card flip/reveal, meaning + book recommendation | Card table: raised deck, tarot cards with warm foil ornament, flip 400ms, result reading well. No purple/blue gradient cards or emoji. |
| `PaymentModal` | Method tabs UPI/Card/PayPal, processing, success | Checkout folio: order summary primary, payment well secondary, mono card/UPI fields, checkmark draw, inline validation. |
| `LeaderboardModal` | NPC + user rankings (XP/coins/quiz), podium/rows, open Speed Run/store hooks | Catalog table with rank folio numerals, mono figures, highlighted "you" row, responsive stacking at 320px. |
| `SpeedRunQuizModal` | Timed quiz, question/options, skip, results, coin reward | Timer display mono in score rail, progress hairline, option states, result card. |
| `UserProfileModal` | Rename username, 8-avatar picker, Google-sync mock, 4 stat tiles, save | Profile folio: identity header, avatar coin grid, stat tiles recessed, form validation inline. |
| `NumberGuessGame` | Difficulty select, guesses, win/lose, streaks, auth gate | Game card: difficulty chips, recessed number input, feedback well with icons, stat strip. |
| `AICodingTutor` | Large IDE modal: chat, templates/prompt, split editor/preview/console, file tree, settings API key, export/clear | Reframe as a scholar's scriptorium: floating workstation, raised panels, recessed editor/console/reading wells, no glass/cyan-purple gradient header, mono only in code/console, 14px min. Preserve all features and generated previews. |
| `FriendsHubModal` | Tabs Chat / Friends / Gifts; room create/join, socket chat, friend requests (send/accept/decline/remove), shared-book gifts | Three-pane folio; consistent avatar glyphs; chat well; friend lists as catalog rows; message inputs recessed; inline errors. |
| `BookTradeModal` | Offer book select, trade partner select, incoming/outgoing trades, accept/decline | Ledger of trades, select inputs recessed, status seals, empty states. |
| `AlternateEndingModal` | Book selector grid, writing textarea, char count, saved endings list | Writing desk: book shelf picker + recessed writing well + saved endings folio. |
| `OverseerModal` | Access denied, password gate, admin archive user list, search, lock, progress bar | Gated archive: lock folio, password well, searchable ledger, progress rule in accent tokens (no purple→amber gradient), all states restyled. |
| `GossipFeedModal` | Composer (text + image URL), feed posts (likes, comments, delete), comments | Reading-room bulletin: composer folio, post cards, comments recessed, inline errors, delete Undo (§13.1). |
| `BossBattleModal` | Boss list/selection, battle rounds, HP bars, actions, victory/defeat rewards | Illustrated duel folio: boss plate, HP wells with token bars, action bar, result card; no emoji/glow. |

### 11.4 Data & services (no UI redesign unless rendered as chrome)
`src/data/books.ts` (58 books, cipher challenges, tokens), `src/types.ts`, `src/services/omniCoderEngine.ts` / `projectCoderEngine.ts` (generated preview HTML strings — not app chrome; leave logic/templates intact), `server.ts` / `api/` (backend, untouched).

---

## 12. Implementation Batches (after approval)

**Batch 0 — Foundation:** Hallmark stamp + Tailwind import + full token system + base/typography/utility classes in `src/index.css`; `index.html` (boot script, fonts, meta, viewport); `ThemeContext` mode layer + `themeConfig` token aliases; shared visual primitives (`Modal` shell, `InlineNotice`, `ToastHost`/notice bus, `Numeric`/odometer, `AvatarGlyph`, `CheckDraw`, `Icon` size helpers) as new files under `src/components/ui/`. Verify: `npx tsc --noEmit`, `npm run build`, CSS contains utilities and tokens.

**Batch 1 — Shell & three tabs:** App shell/footer/villain banner/dock; Header; ThemeSwitcher; AmbientSoundscape; TokenDiscountPanel; PremiumLibrary; BookCard; IssuedBooksVault; CryptogramVault; ChatPage. Verify tsc/build.

**Batch 2 — Reading, identity & commerce modals:** AuthModal, PdfReaderModal, OracleModal, PaymentModal, NotesModal, ReadingGoalsModal, AchievementsModal, UserProfileModal. Verify tsc/build.

**Batch 3 — Games & rankings:** DarkWheelModal, TarotModal, OracleQuizModal, CrazyQuizzesModal, SpeedRunQuizModal, NumberGuessGame, BossBattleModal, LeaderboardModal. Verify tsc/build.

**Batch 4 — Social, creative & dormant:** FriendsHubModal, BookTradeModal, AlternateEndingModal, GossipFeedModal, OverseerModal, AICodingTutor, WelcomeBanner, LiveChatBanner. Verify tsc/build.

**Batch 5 — Verification & polish:** `npx tsc --noEmit`; `npm run build`; run app (`npm run dev`), Playwright (if installed; otherwise browser tooling) screenshots at **320 / 768 / 1440px** in **light + dark** plus reduced-motion pass; check zero horizontal scroll, button label wrapping, touch targets, focus rings, keyboard modal flow, contrast spot checks, CLS, inline errors, toast stack, undo flow, and sloplint delta (`sloplint` rerun before/after). Final report: files changed, applied vs skipped motions, remaining issues.

Each batch keeps existing exports/props/handlers/routes/state shape intact; no feature wiring changes; copy meaning preserved (emoji removed as decoration, wording kept).

---

## 13. Open Decisions for Approval

1. **Delete + Undo semantics (Notes, Gossip posts):** true Undo without changing data logic means deferring the existing delete callback until the 5s Undo toast expires (pressing Undo cancels the timer; same callback, same data shapes). This is a minor timing/interaction addition, not a data-model change. **Default plan:** implement as deferred-commit Undo. Alternative: skip Undo and report it as skipped to keep delete timing identical.
2. **5 theme presets:** preserved as feature presets (bonus features, brand copy, glyph, wheel luck) while sharing the unified light/dark palette, per the single token system requirement. No separate neon/purple/cartoon palettes. Confirm this interpretation.
3. **Dormant components:** `BookCard`, `WelcomeBanner`, `LiveChatBanner`, `isMobileFrame` stay exactly as wired today (BookCard restyled but not mounted; WelcomeBanner/LiveChatBanner restyled but not mounted; no new toggle). Confirm not to wire/unwire anything.
4. **Actionable error placement beyond local forms:** for global handlers in `App.tsx` (e.g., insufficient coins on a shelf card), plan is an inline notice rendered inside the triggering card/panel via a visual-only notice bus, plus a toast fallback if the trigger is off-screen. No prop interface changes. Confirm acceptable vs. a single top-of-section notice bar.

---

**No source files have been modified. Reply with approval (and answers to the open decisions if any) to begin Batch 0.**
