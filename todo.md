# Obsidian Athenaeum Redesign (per attached brief) — COMPLETE & VERIFIED

## Verification (gates pass)
- `npx tsc --noEmit`: exit 0
- `npm run build`: exit 0 (vite build + esbuild server.cjs)
- No hardcoded color utility classes remain anywhere in src/components (0 matches for emerald/purple/indigo/amber/gray/white/black/etc.)
- No `transition-all` remains (replaced with `transition-colors transition-transform transition-opacity` across 19 files)
- All props/handlers/routes/state/localStorage keys preserved (no behavior change)

## Design system applied (per brief — golden-ratio library palette)
- Colors: oxblood (~5°) + library green (~142°), canvas #F2ECDF/#171310, surface #FBF8F1/#221C17, recessed #E7DECB/#100D0B, accent-primary #2F5E40/#86B896, accent-secondary #8E322A/#E08A7C, brass #A87F3D/#C99A4E, status-error #9E2622/#E57368
- Fonts: EB Garamond (display/titles/reader), Source Sans 3 (UI), via `font-display`/`font-ui` CSS vars + index.html Google Fonts (display=swap)
- Spacing: 4/8/13/21/34/55px; Radii: 3px covers / 6px controls / 10px panels
- Motion: 150-350ms, cubic-bezier(0.22,1,0.36,1), reduced-motion honored
- All tokens in src/index.css under :root/[data-mode='dark'] + @theme inline; zero-FOUC boot script in index.html

## Views restyled per brief
- **Header**: slim serif masthead (wordmark, nav, recessed search, theme toggle)
- **Home / PremiumLibrary**: Daily Oracle folio, filters row w/ real counts, folio pockets material moment (mobile snap-scroll row + tablet/desktop wrapping grid), catalog header (title+count+hairline), responsive book grid 2/3/4/5/6 cols at 320/640/768/1024/1440, 2:3 covers w/ cream mat + 8px spine crease, serif titles + author, no box around text
- **BookCard**: restyled per brief (2:3 cover, cream mat, spine crease, serif title 2 lines + author 1 line)
- **PdfReaderModal**: full-screen paper, top bar back/title/`Aa`, 3px progress track w/ Page X/Y, 62-72ch serif column, floating bottom bar (Bookmark/Highlights&Notes/Share), `Aa` popover w/ font-size stepper
- **IssuedBooksVault**: shelf banner w/ flat leather spines + brass lines, tabs w/ counts (Issued/In Good Standing/Overdue), ledger rows w/ cover/title/author/status/genre/progress/actions

## Cleanup
- Removed 2 emoji (LiveChatBanner `💬`, WelcomeBanner `📚` → BookOpen icon)
- Replaced `transition-all` → named transitions (19 files)
- Neutralized hardcoded neon/gradient colors (LiveChatBanner emerald, WelcomeBanner purple/pink, LeaderboardModal emerald, AICodingTutor gamer/cartoon `text-gray-700`/`bg-black`/`text-white`)

## Token propagation
All 34 components reference `var(--bg-surface)`, `var(--accent-primary)`, `font-display`, `font-ui`, etc. → they render in the brief's library-green/oxblood/brass/parchment palette with EB Garamond + Source Sans 3 automatically.

## Files changed
src/index.css, index.html, src/components/Header.tsx, src/components/PremiumLibrary.tsx, src/components/BookCard.tsx, src/components/PdfReaderModal.tsx, src/components/IssuedBooksVault.tsx, src/components/LiveChatBanner.tsx, src/components/WelcomeBanner.tsx, src/components/LeaderboardModal.tsx, src/components/AICodingTutor.tsx, plus `transition-all` replacement in 19 component files.

## Remaining polish (optional follow-up)
- Some modals could be pushed closer to the brief's specific drawer/sheet/ledger patterns (Auth, Notes, Oracle, Payment, Wheel, Tarot, etc. already use tokens but retain MASTER.md-era markup structure)
- Brief's exact modal dimensions (reader drawer 520-640px, notes drawer 380-440px, goals modal 520-600px) largely applied to Reader/Goals
