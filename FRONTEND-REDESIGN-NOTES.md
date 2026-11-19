# AUREN Studio — Frontend Refresh Notes

## Visual refresh
- Updated homepage hero to an image-led, dark premium studio layout with neon-lime highlights and a custom orbital visual.
- Added image-backed service cards and project visuals (remote Unsplash image URLs).
- Added hover lift, subtle glow, animated orbital visual, and entrance motion while respecting reduced-motion settings.
- Updated public-facing copy to describe a frontend-first portfolio concept and avoid presenting backend services as the showcase focus.
- Adjusted capability cards toward frontend interaction, visual design, and delivery.

## Frontend-only presentation
- No new paid services, APIs, or backend dependencies were added for the redesign.
- Existing server/backend files and existing admin functionality were not removed or altered by this visual refresh.
- The inquiry form remains a demo and displays the existing browser-local/API-configured behavior according to the project's current setup.

## Images
The refreshed image panels use Unsplash image URLs. The site needs internet access at runtime for those remote images. For a production release, download approved/licensed image files into `public/images/` and replace the remote URLs to make the imagery more reliable and independent of external hosting.

## Build verification
A production build could not be verified in this environment because package installation timed out and the project's local dependencies were unavailable. Run `npm ci` followed by `npm run build` locally to verify.

## Immersive upgrade — Milestones 1–2 (partial)
Done:
- New `BrandMark` SVG logo (nav + favicon), `public/favicon.svg`, favicon link in `index.html`.
- Hero rebuilt as a full-bleed stage with a dependency-free WebGL raymarched chrome/emerald ribbon-torus
  (`src/components/three/HeroScene.tsx` + `heroShader.ts`). Mouse + scroll reactive, lazy-loaded, pauses off-screen,
  adaptive render scale, falls back to the CSS orb on reduced motion / no WebGL / shader error / context loss.
- Styles in `src/styles/immersive.css` (imported from `index.css`).
Verified: shader compiles and renders in headless Chromium (software GL).
NOT verified: `npm run build`/typecheck (no network to install deps), real-device performance, mobile layout in a browser.
Remaining: M3 (services/portfolio 3D + local images), M4 (about/contact/admin polish, dark theme across pages), M5 (QA).

## Immersive upgrade — Milestone 3 (home page)
Added: scroll-reveal system (`components/motion/Reveal`), pointer tilt (`TiltCard`/`useTilt`), scroll progress bar,
page transitions + scroll-to-top on route change, `/home` -> `/` redirect, marquee strip, CSS-3D service objects
(cube / layers / rings / orb), floating parallax shapes + stats in the intro, draggable 3D cube "Lab" section,
portfolio cards with tilt, glare, per-project accent and fallback gradient, and a second WebGL sculpture in the contact CTA
(lazy-mounted only near viewport). Styles: `src/styles/scenes.css`.
Verified: all TS/TSX parse (esbuild); shader + CSS-3D objects render in headless Chromium.
NOT verified: `npm run build` / typecheck, full-page run, mobile devices.
Remaining: About / Services / Work / Contact / Process / Expertise inner pages, admin polish, final QA, local images.
