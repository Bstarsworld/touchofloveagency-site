# Touch of Love Agency website (copy of the live Wix site)

Started as a static copy of https://www.touchofloveagency.com (December 2026), then redesigned with the same colors, wording, photos and videos.

- `index.html`, `about-us.html`, `faq.html` (Services), `contact-us.html`: the four pages. One layout fits phones and computers.
- `assets/site.css`: all styles (colors are at the top). `assets/site.js`: phone menu, video slideshow, welcome popup and contact form.
- `assets/img/`: two replacement photos for blurry originals (Unsplash License, free to use).
- `m/`: old phone-page addresses, which now forward to the matching page.
- The rest of `assets/` holds the original Wix files; the old pages used them.

Run locally: `npm install` then `npm run dev`. `npm run build` writes a deployable copy to `dist/`.

Contact form: messages are emailed to info@touchofloveagency.com through FormSubmit (formsubmit.co). The first message sent from the live site triggers a one-time activation email to that inbox; click its link, or messages will not be delivered. To change the address, edit `FORM_EMAIL` at the top of `assets/site.js`.
