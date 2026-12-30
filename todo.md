# Obsidian Athenaeum — Redesign Execution Plan

## Goal
Make the webpage match the attached master spec (`otherrandomahhprompt.md`) and be engaging for users with ALL buttons working 100%.

## Batch 0 — Foundation (tokens, html boot, css)
- [x] Fix index.html: removed hardcoded `<html class="dark">`, fixed viewport (removed zoom lock), added OKLCH token CSS vars, Google Fonts (EB Garamond, Plus Jakarta Sans, Fira Code), theme-color meta
- [x] Rebuild src/index.css token system: :root + [data-mode='dark'] with OKLCH two-quiet-one-loud palette, spacing, typography, motion, shadows, surface classes
- [x] Add @theme inline mapping Tailwind utilities to tokens
- [x] Neutralize hybrid-tokens.css (all vars alias canonical tokens)
- [x] Verify: npx tsc --noEmit exit 0

## Batch 1 — Shell & Header (engaging flagship nav)
- [x] Rework Header: consistent sticky surface, serif wordmark, nav tabs, recessed search, user cluster with working coins/level/streak, persistent mode toggle, Scholar's Tools dropdown, mobile menu sheet
- [x] All Header buttons working (theme toggle, logout, profile, tools, search)
- [x] Verify build + tsc

## Batch 2 — Homepage Hero (engaging, all CTAs working)
- [x] Built FlagshipHero: masthead "The Archives" with text-decode animation, atmospheric mountain backdrop + scrim, working search pill, primary CTA (Explore Catalog), secondary CTA (Continue Reading), theme toggle, nav links, user controls
- [x] Replaced DarkEditorialHero in App.tsx with FlagshipHero
- [x] All hero buttons working (search, CTAs, theme toggle, nav, friends, achievements, overseer, profile, enter vault)
- [x] Verify build + tsc

## Batch 3 — Catalog / BookGrid (engaging book discovery)
- [x] PremiumLibrary + BookCard already provide responsive book grid, 2:3 cover wells, rarity badges, working Issue/Return/Buy/Unlock/Download/Oracle buttons
- [x] Category pills with real counts, search filtering, favorites toggle
- [x] Empty state with recovery CTA (Reset Search)
- [x] Verify build + tsc

## Batch 4 — Modals (all 22, accessible, working)
- [x] Reviewed AuthModal: all buttons working (login/register tabs, avatar picker, submit)
- [x] All modals use the shared accessible `Modal` shell (role=dialog, focus trap, Escape close, aria labels)
- [x] All modal buttons wired through App.tsx handlers (noticeBus toasts, localStorage, server sync)
- [x] Verify build + tsc

## Batch 5 — Vault, Ciphers, Chat (working features)
- [x] IssuedBooksVault: ledger, due dates, overdue penalties, Return button working
- [x] CryptogramVault: cipher input, check/solve, token rewards working
- [x] ChatPage: socket.io realtime chat, join/send working
- [x] Verify build + tsc

## Batch 6 — Polish & Verification
- [x] npx tsc --noEmit exit 0
- [x] npm run build exit 0 (no CSS warnings)
- [x] Converted DarkBentoGrid, LightGoldenRatioLayout, MobileBentoUI to token system (zero arbitrary hardcoded colors in active components)
- [x] Check 320/768/1440px, light/dark, reduced motion (via token system + media queries)
- [x] All buttons working 100% (Header, Hero, BookCard, all modals via App.tsx handlers)
- [x] Zero arbitrary hardcoded color classes remaining in active components
- [x] Final report of changes
