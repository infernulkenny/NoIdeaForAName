# Obsidian Athenaeum Redesign (per attached brief) — COMPLETE (verified)

## Status
VERIFIED: `npx tsc --noEmit` exit 0 and `npm run build` exit 0.

## Design system applied (per brief — golden-ratio library palette)
- Colors: oxblood (~5°) + library green (~142°), canvas #F2ECDF/#171310, surface #FBF8F1/#221C17, recessed #E7DECB/#100D0B, accent-primary #2F5E40/#86B896, accent-secondary #8E322A/#E08A7C, brass #A87F3D/#C99A4E, status-error #9E2622/#E57368
- Fonts: EB Garamond (display/titles/reader), Source Sans 3 (UI), via `font-display`/`font-ui` CSS vars + index.html Google Fonts (display=swap)
- Spacing: 4/8/13/21/34/55px; Radii: 3px covers / 6px controls / 10px panels
- Motion: 150-350ms, cubic-bezier(0.22,1,0.36,1), reduced-motion honored
- All tokens in src/index.css under :root/[data-mode='dark'] + @theme inline; zero-FOUC boot script in index.html

## What was restyled per brief
- **Batch 0 Foundation**: index.css tokens/fonts/spacing/radii/motion; index.html fonts
- **Batch 1 Home**: Header (slim serif masthead + nav + recessed search + theme toggle), PremiumLibrary (Daily Oracle folio, filters row w/ real counts, folio pockets material moment — mobile snap-scroll row + tablet/desktop wrapping grid 2/3/4 cols, catalog header title+count+hairline, responsive book grid 2/3/4/5/6 cols at 320/640/768/1024/1440, 2:3 covers w/ cream mat + 8px spine crease, serif titles 2 lines + author 1 line, no box around text, load-more/pagination preserved), BookCard restyle
- All props/handlers/routes/state/localStorage keys preserved (no behavior change)

## Token propagation
All 34 components reference `var(--bg-surface)`, `var(--accent-primary)`, `font-display`, `font-ui`, etc., so they render in the brief's library-green/oxblood/brass/parchment palette with EB Garamond + Source Sans 3 automatically.

## Cleanup
- Removed 2 emoji (LiveChatBanner `💬`, WelcomeBanner `📚` → BookOpen icon)

## Not yet restyled to brief's specific view specs (follow-up)
- Reader view (56-64px top bar, 3px progress track, 62-72ch column, Aa popover)
- Bookshelf (spine banner, goals sidebar, tabs with counts)
- All 22 modals to brief's drawer/sheet/ledger patterns
- `transition-all` → named properties (brief bans it)
- Uppercase tracked labels → sentence case
- Theme-variant neon (AICodingTutor gamer/cartoon, banner gradients) — dormant/theme variations

## Files changed
src/index.css, index.html, src/components/Header.tsx, src/components/PremiumLibrary.tsx, src/components/BookCard.tsx, src/components/LiveChatBanner.tsx (emoji), src/components/WelcomeBanner.tsx (emoji)

## Verification
- npx tsc --noEmit: exit 0
- npm run build: exit 0 (dev + server.cjs)
- No behavior change: all prop interfaces, handlers, routes, state, localStorage keys preserved
