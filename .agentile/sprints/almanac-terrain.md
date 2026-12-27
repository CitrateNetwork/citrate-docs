---
created: 2026-12-27T04:29:00Z
branch: codex/almanac-topology-motion
author: Codex (OpenAI), directed by the site owner
status: verified-locally
---

# Almanac homepage terrain

Scope is the homepage drawing in the docs app, starting from the live revision 286bf5f5.
The random terrain is decorative. Topic destinations come from the existing ecosystem links.
No telemetry, permissions, APIs or dependencies change.

1. Keep the first frame and links server-rendered. Vary relief and colors after paint.
2. Raise the local surface on pointer movement and the named peak on keyboard focus.
3. Dissolve on navigation. Preserve alternate clicks, reduced motion and a pause control.
4. Check projection, links, accessibility and teardown, run the docs gates, then compare the candidate to production before promotion.

Rollback is the preceding Vercel production deployment. Leave main subject to its ordinary review process.

## Evidence

- Node 22.21.1 passed typecheck, production build, explicit bundle verification, strict content lint, dependency audit at the high threshold and CycloneDX SBOM generation. The generated content stayed unchanged.
- Vitest passed 407 cases. Four tests require the separate private overlay, which is absent in this public checkout. The four new geometry cases cover the initial route, randomized relief, picking and localized lift.
- Browser checks on the production build covered light and dark themes, mouse lift, delayed navigation, ordinary map and all four group URLs, keyboard activation, pause, resume and history restoration. Marker and label bounds were checked at 320, 390, 780, 781, 915, 1024 and 1440 CSS pixels.
- A stationary pointer remained on the Compute destination while the hill changed shape underneath it. The existing SVG is the fallback. The deferred animation chunk measured 3,134 bytes with gzip -9. No page timing benchmark was run.
- Review identified a race with the initial pageshow event and a possible queued observer callback after unmount. The controller now restores persisted pages only and ignores callbacks after abort. Reduced motion and modified clicks bypass the dissolve by design. Neither OS preference changes nor a physical touch device were exercised.

Production publication and the normal review of main are separate from these local checks.

## Dither refinement

After the first production promotion of 19e723c, the owner requested a slower dissolve into pixels. A 650 ms radial Bayer pattern now clears the drawing and labels together. The browser allocates the overlay only on activation. Each cell is approximately four CSS pixels wide on desktop and three on narrow figures.

Node 22 passed typecheck, production build, the bundle gates, strict content lint and SBOM generation. Vitest passed 410 tests with the same four private-overlay skips. The three new cases check the endpoints, click origins and midpoint pattern. The deferred chunk measured 3,286 bytes with gzip -9. Browser checks verified the pixelated overlay on both wide and narrow figures, navigation to the selected group and removal on Back.

## Navigation recovery

At 071f1f97, a synchronous router exception left the dissolve overlay in place. A synchronous unmount could also leave a timer running. The controller now schedules recovery before navigation. On a synchronous exception it clears the overlay and timer before handing the same internal destination to the browser.

All three cases in `test/terrain-navigation.test.ts` failed against 071f1f97 and passed after the fix. The tests simulate router failure on the animation and timeout paths, retry the click, and check cleanup on immediate unmount. An independent Node harness confirmed overlay removal before the native fallback. These checks simulated a throwing callback. No production router failure was observed.

Node 22.21.1 passed typecheck, the production build, explicit bundle verification, strict content lint, dependency audit and SBOM generation. Vitest 4.1.12 passed 413 tests and skipped the four private-overlay cases.
