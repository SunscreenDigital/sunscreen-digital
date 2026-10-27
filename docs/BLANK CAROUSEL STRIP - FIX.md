# Task: Find and fix the Safari "collapsed marquee / blank carousel strip" bug

## Background (confirmed root cause from another site)
A sliding card carousel worked in Chrome/Firefox but showed blank stretches in Safari
(macOS and iOS). The cause:

- Each card's size was set only with **flex-basis**, e.g. `flex: 0 0 280px`, `flex-basis: 280px`,
  Tailwind `basis-[280px]` / `flex-[0_0_280px]`.
- The cards sat inside a wrapper that has no width of its own and sizes to its contents
  (`width: max-content`, `w-max`, `fit-content`, `inline-flex`, an auto-width flex item
  with `flex-shrink: 0`, absolutely positioned, or floated).
- When Safari works out that wrapper's width, it ignores the flex-basis and counts only the
  cards' margins/gaps. In the confirmed case, 8 cards × 24px margin = 192px, instead of 2,432px.
- The result: the duplicated card sets stack on top of each other, `translateX(-100%)` moves
  only the tiny collapsed width, and Safari doesn't draw past the collapsed box, so most of
  the strip shows as empty background.

**The fix:** give the card an explicit `width` instead of relying on flex-basis:
```css
/* before */
.item { flex: 0 0 280px; }
/* after */
.item { flex: none; width: 280px; }
```
Do the same for every breakpoint/media query override of that item.

## Steps
1. **Search** the codebase (CSS, `<style>` blocks, Tailwind classes, inline styles) for
   flex-basis sizing:
   - `flex: 0 0 <length>`, `flex: 0 0 auto` combined with a basis, `flex-basis:`
   - Tailwind: `basis-*`, `flex-[0_0_*]`
2. For each hit, **trace up the parent chain**. It's a real occurrence only if some ancestor
   sizes to its contents (see the list above). Pay special attention to marquees, logo
   strips, tickers, auto-scrolling galleries, and anything with a `@keyframes` translate.
   - Not an occurrence: the parent has a definite width (e.g. `width: 100%`, a percentage
     width on the item, a grid with fixed tracks). Leave those alone.
3. **Fix** each real occurrence: replace the flex-basis with `flex: none; width: <same length>;`
   (keep `min-width`/`max-width` if they were present). Change nothing else: no new JS,
   libraries, or animation rewrites. If the item needs to stay flexible, use
   `flex-shrink: 0; width: <length>;` instead.
4. **Leave alone** unrelated suspects unless you have evidence for them. In the confirmed
   case, these were tried and did NOT fix it: removing `var()` from `@keyframes`,
   `transform: translateZ(0)` on the masked parent, and moving the animation to JavaScript.
   Exception: if you see `mask-image` without `-webkit-mask-image`, add the prefixed line;
   older Safari needs it.
5. **Verify** with measurement, not appearance:
   - Install Playwright WebKit outside the project (a temp dir; don't add it to project deps):
     `npm i playwright && npx playwright install webkit`.
   - Load the page at a viewport where the carousel is visible (often ≥1024px wide) and run:
     ```js
     [...document.querySelectorAll('<wrapper selector>')].map(el => el.offsetWidth + '/' + el.scrollWidth)
     ```
     **Pass** = `offsetWidth === scrollWidth` for each wrapper/copy, and the track width is
     about copies × one copy's width. **Fail** = `offsetWidth` is much smaller than `scrollWidth`.
   - Do NOT treat "a card is under every point" as a pass: collapsed, overlapping copies
     still cover the strip in Playwright.
   - Playwright's WebKit is the latest engine and doesn't reproduce every Safari drawing bug.
     It also may not decode AVIF on Windows, so grey image boxes there are a test-browser
     limit, not a site bug. Final confirmation is real Safari (BrowserStack macOS Safari,
     or an iPhone/iPad).
6. **Report:** list each file:line changed, the before/after measurements, and any hits you
   decided were not occurrences (with the reason). Don't commit or deploy unless asked.
