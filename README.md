# Cognova Technologies

A responsive company website based on `Cognova.md`. Company content is taken from that document. Marketplace titles and descriptions are explicitly labeled illustrative concepts, created for the requested browsing experience. The design uses navy, white, silver-blue layered CSS geometry and restrained typography. There is no brain model.

## Preview

Run `python3 -m http.server 4173 --directory dist` and open http://localhost:4173. No installation or build step is required.

## Main pages

- Cognova: the company introduction, ecosystem, mission, Access Initiative, people, timeline and business model.
- Cognova Learn: simulated personal center with 48 illustrative SkillPacks, an interactive Studio globe, demo booking and cancellation, and three downloadable demo certificates. The profile assumes Singapore; Singapore is selected as the nearest Studio using great-circle distances. The eight Studio locations, appointment slots and personal records are illustrative. Bookings are browser-local and do not reserve clinical services.

Main tabs support arrow keys, Home and End. `#learn` opens Cognova Learn directly; the previous `#marketplace` link remains compatible.

## Interactions

Product Ecosystem tabs support mouse, touch and keyboard navigation (Left, Right, Home and End). Ethical debates use native disclosure controls. The decorative 3D layered structure responds to pointer movement and respects reduced-motion preferences.

## Files

- `dist/index.html`: source-based company content and page structure
- `dist/style.css`: responsive styling and CSS 3D geometry
- `dist/app.js`: main tabs, product tabs, marketplace controls and pointer interaction
- `dist/catalog.js`: illustrative SkillPack catalog
- `dist/learn.js`: personal center tabs, globe, demo booking and certificate exports

Fonts load from Google Fonts with local fallbacks. The website does not process purchases, bookings or clinical information.

## Deployment

The existing `.github/workflows/pages.yml` publishes `dist` to GitHub Pages when pushed to `main` or manually run. Resource paths support repository subpath hosting.

## Demo state

The profile is Maya Tan in Singapore. Appointment dates are June 12–25, 2045, within the fictional setting. Studio-local time zones are shown alongside slots and confirmations. Local storage preserves selections and simulated bookings; booked slots are disabled until cancellation. Certificates carry explicit demo labels, including exported SVG documents. The globe uses coarse, hand-authored geographic outlines and is not a navigation map.
