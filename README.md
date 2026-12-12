# Touch of Love Agency website (copy of the live Wix site)

A static copy of https://www.touchofloveagency.com, taken December 2026, ready to replace the Wix site.

- `index.html`, `about-us.html`, `faq.html` (Services), `contact-us.html`: desktop pages
- `m/`: the phone versions of the same pages (phones are redirected there automatically, as on Wix)
- `assets/`: all images, fonts, styles and videos, plus `tola-runtime.js`, which runs the slideshow, background videos, welcome popup, phone menu and contact form

Run locally: `npm install` then `npm run dev`. `npm run build` writes a deployable copy to `dist/`.

Still to do before going live:
- The contact form shows "Thanks for submitting!" but does not send anywhere yet (see `wireForm` in `assets/tola-runtime.js`).
- The "Let's Chat!" buttons open the Contact page (Wix live chat only works on Wix).
- The map shows the same pin as the live site, which is Wix's default San Francisco office, not the agency's address.
