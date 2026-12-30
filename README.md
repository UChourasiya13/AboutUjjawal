<<<<<<< HEAD
# Executive Demo (Angular)

Standalone Angular 19 app built from the animated hero design (`playground.html`).

## Run
    npm install
    npm start            # http://localhost:4200

## Build for deployment
    npm run build        # output: dist/executive-demo/browser

Upload `dist/executive-demo/browser` to any static host (Netlify, Vercel, S3/CloudFront, Azure Static Web Apps, GitHub Pages, nginx).
The app is a fixed, non-scrolling viewport. Each nav item opens its own page (`#/about`, `#/work`, …) using hash routing, so no server rewrite rules are needed.

## Edit content
All text lives in `src/app/content.ts` (placeholders marked `PLACEHOLDER`).

## Notes
- Clouds are drawn inline as SVG (no external images).
- Transitions: timing lives in `src/app/transition.service.ts` (camera fly-through a cloud, white-out, new screen approaches). Cloud images are in `src/assets/clouds/`.
- Pages: edit `src/app/page/` for layout. Wind/birds live in `src/app/scene/`; any element can sway with the wind via `[windSway]`.
- Hero character images are in `src/assets/hero/`.
- Fonts (Dancing Script, Plus Jakarta Sans) load from Google Fonts.
=======
# AboutUjjawal
UjjawalPortfolio 
>>>>>>> 8d1fdc579f10e02baf2185cdb711a8f9d2de2534
