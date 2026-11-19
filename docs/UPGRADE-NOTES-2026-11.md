# AUREN Studio — UI polish pass

## Changes
- Fixed the header's primary “Start a project” action with a high-contrast lime surface and explicit dark text, including forced text-fill color so theme-level styles cannot make the label disappear.
- Moved the mobile display-settings entry into the responsive navigation drawer. The full preferences panel remains available and retains theme, accent, and reduced-motion preferences.
- Refined compact header spacing, mobile drawer controls, focus/hover feedback, and settings icon treatment.
- Added lightweight CSS 3D orbit geometry around the existing WebGL hero artwork and subtle dimensional hover treatment to existing showcase cards. No additional 3D runtime dependency was introduced.
- Preserved the existing routes, content, animation system, admin area, and API contracts.

## Verification
- `node --test server/test/*.test.js test/*.test.js`: 29 tests passed.
- `npm run build` could not complete in this environment because the uploaded `node_modules` directory is incomplete (`vite/client` and `@types/node` are missing). An attempted dependency restore did not complete before the environment timeout. Run `npm ci` followed by `npm run build` locally with Node 22.12+.
