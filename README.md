# Touch of Love Agency website (copy of the live Wix site)

A static copy of https://www.touchofloveagency.com, taken December 2026, ready to replace the Wix site.

- `index.html`, `about-us.html`, `faq.html` (Services), `contact-us.html`: desktop pages
- `m/`: the phone versions of the same pages (phones are redirected there automatically, as on Wix)
- `assets/`: all images, fonts, styles and videos, plus `tola-runtime.js`, which runs the slideshow, background videos, welcome popup, phone menu and contact form

Run locally: `npm install` then `npm run dev`. `npm run build` writes a deployable copy to `dist/`.

Contact form: messages are emailed to info@touchofloveagency.com through FormSubmit (formsubmit.co). The first message sent from the live site triggers a one-time activation email to that inbox; click its link, or messages will not be delivered. To change the address, edit `FORM_EMAIL` at the top of `assets/tola-runtime.js`.
