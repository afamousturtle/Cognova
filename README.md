# Cognova Technologies

Website for Cognova Technologies, Singapore. *Become more.*

The site is the Cognova company site plus a signed-in account page, Cognova Learn, for SkillPacks, Studio bookings and certificates. The account page opens from the avatar button in the header. Company content follows `Cognova.md`, the Cognova brand and content reference.

## Preview

Run `python3 -m http.server 4173 --directory dist` and open http://localhost:4173. No installation or build step is required.

## Pages

- **Cognova**: a minimal one-page site: statement, key numbers, the seven-step Synthetic Learning process (with the technology behind it), products, impact, vision and values, Access Initiative, research, leadership, milestones and a short FAQ. Details open on demand.
- **My account (Cognova Learn)**: the member's account page, with 48 SkillPacks to browse and select, the Cognova Studio network on an interactive globe with booking and cancellation, and Cognova Certified certificates that open in a full-size online view. The nearest Studio is chosen by great-circle distance from the member's location.

`#account` opens the account page directly; the older `#learn` and `#marketplace` links still work. Header links return to the matching section of the company site.

## Interactions

The Product Ecosystem tabs support mouse, touch and keyboard navigation (Left, Right, Home and End). The globe can be dragged or turned with the arrow keys. The 3D layered structure in the hero follows the pointer and respects reduced-motion preferences.

## Files

- `dist/index.html`: page content and structure
- `dist/style.css`: responsive styling and CSS 3D geometry
- `dist/app.js`: main tabs, product tabs, SkillPack browsing and pointer interaction
- `dist/catalog.js`: SkillPack catalog
- `dist/learn.js`: Cognova Learn tabs, Studio globe, bookings and the online certificate viewer
- `dist/assets/`: logo and leadership portraits

Fonts load from Google Fonts with local fallbacks. Selections and bookings are kept in the browser's local storage.

## Deployment

`.github/workflows/pages.yml` publishes `dist` to GitHub Pages when pushed to `main` or run manually. Resource paths support hosting under a repository subpath.
