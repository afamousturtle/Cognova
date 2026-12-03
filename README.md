# Cognova Technologies

A responsive company website based on `Cognova.md`. Company content and debate excerpts are taken from that document. Marketplace titles and descriptions are explicitly labeled illustrative concepts, created for the requested browsing experience. The design uses navy, white, silver-blue layered CSS geometry and restrained typography. There is no brain model.

## Preview

Run `python3 -m http.server 4173 --directory dist` and open http://localhost:4173. No installation or build step is required.

## Main pages

- Cognova: the company introduction, ecosystem, mission, Access Initiative, people, timeline and business model.
- The Mirror Debate: five editorial argument summaries in an independent typographic layout. Attribution distinguishes source summaries from direct quotations.
- Marketplace: 48 illustrative SkillPacks across eight categories, with search, category filtering, sorting and device-local selection. No checkout or booking is performed.

Main tabs support arrow keys, Home and End. `#debate` and `#marketplace` open their corresponding page directly.

## Interactions

Product Ecosystem tabs support mouse, touch and keyboard navigation (Left, Right, Home and End). Ethical debates use native disclosure controls. The decorative 3D layered structure responds to pointer movement and respects reduced-motion preferences.

## Files

- `dist/index.html`: source-based company content and page structure
- `dist/style.css`: responsive styling and CSS 3D geometry
- `dist/app.js`: main tabs, product tabs, marketplace controls and pointer interaction
- `dist/catalog.js`: illustrative SkillPack catalog

Fonts load from Google Fonts with local fallbacks. The website does not process purchases, bookings or clinical information.

## Deployment

The existing `.github/workflows/pages.yml` publishes `dist` to GitHub Pages when pushed to `main` or manually run. Resource paths support repository subpath hosting.
