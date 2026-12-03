# Cognova Technologies

Website for Cognova Technologies, Singapore. *Become more.*

The site is the Cognova company site plus a signed-in account page, Cognova Learn, for SkillPacks, Studio bookings and certificates. The account page opens from the avatar button in the header. Company content follows `Cognova.md`, the Cognova brand and content reference.

## Preview

Run `python3 -m http.server 4173 --directory dist` and open http://localhost:4173. No installation or build step is required.

## Pages

- **Overview** (`#overview`): the product page. The hero, key numbers, the eight SkillPack fields with prices, how it works in three beats (Map, Compute, Write), products, impact, the Access Initiative, vision, leadership, milestones and a short FAQ.
- **Technology** (`#technology`): how Synthetic Learning works. A system diagram, specifications, the five core technologies, the seven-stage pipeline, safety, what it does and doesn't do, and the published research.
- **My account (Cognova Learn)**: Maya Tan's member dashboard, with a sidebar for Overview (her Spanish SkillPack moving through the seven-step pipeline, with timestamps and results), SkillPacks (the Marketplace, with prices, study time saved and pack details), Sessions (upcoming bookings, a world map of Studios with a route from Singapore, and booking, past sessions), Brain & Vault (an animated wiring map showing the Spanish delta, sealed scans and rollback) and Certificates (viewed online). The account's date is Friday 9 June 2045.

A sticky bar under the header switches between Overview and Technology, Apple-style, and its Book a session button opens the booking form. `#account` opens the account page directly, `#store` opens its SkillPacks and `#book` its booking form. The older `#learn` and `#marketplace` links still work.

## Interactions

The Product Ecosystem tabs support mouse, touch and keyboard navigation (Left, Right, Home and End). The 3D layered structure in the hero follows the pointer and respects reduced-motion preferences.

## Files

- `dist/index.html`: page content and structure
- `dist/style.css`: responsive styling and CSS 3D geometry
- `dist/app.js`: page switching, product tabs and pointer interaction
- `dist/catalog.js`: SkillPack catalog
- `dist/learn.js`: the account dashboard: pipeline, SkillPack store, bookings and Studio map, wiring-map animation and certificates
- `dist/assets/`: logo and leadership portraits

Fonts load from Google Fonts with local fallbacks. Selections and bookings are kept in the browser's local storage.

## Deployment

`.github/workflows/pages.yml` publishes `dist` to GitHub Pages when pushed to `main` or run manually. Resource paths support hosting under a repository subpath.
