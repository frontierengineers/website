# Frontier Engineers website (frontierengineers.com)

A static site: plain HTML, CSS and JS. No build step, no cookies, no trackers.
Upload everything in this folder to any static host.

## Details to add later

Phone, office address, and the PE firm license number were left off for launch. When ready, add them to
the contact section of `index.html`, the footer licensure note, and the Contact sections of the legal pages.
The Terms' governing-law clause refers to the state of the firm's principal place of business; name the state there if you prefer.

## Connect the contact form

1. Create a free form at https://formspree.io and point it at your inbox.
2. In `index.html`, replace `YOUR_FORM_ID` in `action="https://formspree.io/f/YOUR_FORM_ID"`.
3. Until you do this, the form opens the visitor's email app instead.

If you pick a different form service, update the Privacy Policy §5, which names Formspree.

## Hosting

Hosted on GitHub Pages from this repository's `main` branch. Pushing to `main` updates the live site.
The `CNAME` file holds the custom domain; DNS for frontierengineers.com is managed at GoDaddy.

## Files

- `index.html`: homepage (hero video, services, approach, reality capture, contact dialog)
- `privacy.html`, `terms.html`, `accessibility.html`: legal pages
- `assets/video/hero-1080.mp4` (desktop) and `hero-540.mp4` (mobile): compressed from the 4K original
- `assets/img/`: logos (white and navy), favicon, poster frame, social share image
- `assets/fonts/`: Inter (menu, buttons, labels), self-hosted under the SIL Open Font License
- `robots.txt`, `sitemap.xml`, `site.webmanifest`
