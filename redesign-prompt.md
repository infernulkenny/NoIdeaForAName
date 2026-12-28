Redesign the interface of this whole project so it looks deliberately designed, not AI-generated or vibe-coded. Change the look and motion only. Keep all features, routes, copy meaning and data logic working.

BEFORE CODING
Read the codebase and list every screen and shared component. Name what currently looks generic or broken, and propose a short plan (colors, type, spacing, motion). Wait for my approval.

VISUAL STYLE
- Soft neumorphism: raised and pressed surfaces with shadows tinted to the background or accent color, never plain grey or black.
- Neumorphism must not hide controls. Buttons, inputs and focus states need a visible border or color contrast, not shadow alone.
- Soft, subtle gradients. No purple-to-blue hero gradients, glowing blobs, emoji icons or identical card grids.
- One consistent scale for spacing, corner radius and shadow depth.

COLOR (light and dark, as CSS variables; adjust if my brand needs it)
- Light: background #E9EDF0, text #1F2A33, accent #0F6E68, second accent #B4533A, error #A32D3A
- Dark: background #1B2126, text #E8EDF0, accent #5CC8BC, second accent #F0A088, error #FF9AA2
- Meet WCAG AA contrast in both modes. Follow the system setting on first visit and remember the user's choice.

TYPOGRAPHY
- Body text at least 16px and weight 400 or higher. Nothing under 14px, no thin fonts.
- Use a font with a slashed zero and turn it on (font-variant-numeric: slashed-zero).
- Hang opening quotation marks outside the text edge, with a fallback where hanging-punctuation isn't supported.

LAYOUT
- Button labels stay on one line. Shorten labels or stack buttons rather than shrinking text.
- No horizontal page scroll from 320px wide upward.
- No layout shift: reserve space for images, fonts, loading states and scrollbars.
- Error messages say what went wrong and how to fix it, next to where it happened.

MOTION
Use each effect only where it has a real job. If no suitable element exists, skip it and tell me.
- Dark mode wipe: theme toggle
- Number odometer: changing stats or totals
- Text decode: one headline, once
- Drag lift: reorderable items
- Avatar fan-out: grouped avatars
- Toast stack: notifications
- Swipe action: list rows on touch, with a button alternative
- Checkmark draw: successful completion
- Carousel depth: existing carousels
- Delete collapse: removed items, with undo

Keep transitions about 150–400ms and smooth, animating transform and opacity where possible. Respect prefers-reduced-motion, and make everything usable by keyboard.

DONE MEANS
Check every screen at 320, 768 and 1440px in both modes. Run the build and tests. Report what changed, what you skipped and anything still wrong.
