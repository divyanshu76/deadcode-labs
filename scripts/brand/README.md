# Brand icon and share image

The mark is a clay D cut by a code prompt. Every icon comes from one drawing.

```bash
node scripts/brand/icons.mjs        # favicons, app icons and the email logo
node scripts/brand/share-image.mjs  # public/share-card.jpg, 1200 × 630
```

Run `icons.mjs` first: the share image shows the new icon. `share-image.mjs` needs
Chrome or Edge, and an internet connection for the fonts.

- Change the mark in `icons.mjs`. Check it at 16 px, where only the plain version is used.
- Change the card in `share-image.html`, which you can open in a browser.
- WhatsApp, Facebook and LinkedIn keep a card for days. After a redesign, save it under a new
  file name in `share-image.mjs` and `SHARE_IMAGE` in `src/lib/seo.ts`.
