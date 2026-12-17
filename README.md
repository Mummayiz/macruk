# macruk — website

A static, no-build website prototype for macruk. Product images and short videos are procedural 3D concept renders, not photographs or footage of manufactured products.

## Run it

Double-click `index.html`, or use the local server (recommended — keeps everything on one origin):

```bat
open-site.bat
```

Or manually:

```powershell
cd D:\macruk
python -m http.server 8099
# http://127.0.0.1:8099
```

No site build step. Fonts load from Google Fonts; without a connection the site falls back to system fonts. The optional render pipeline has its own Puppeteer dependency and is not needed to run the site.

## Deployment

The production site is hosted on Vercel at <https://macruk.vercel.app/>. The
Vercel project is connected to the GitHub repository, so pushes to `main`
trigger production deployments. `.vercelignore` keeps the local rendering
toolchain and large frame captures out of the uploaded site.

## Structure

```
index.html            Home
shop.html             Collection + filters
categories.html       Category index
product.html          Product detail (?id=halo-lamp)
custom-printing.html  Custom printing + personalisation
services.html         Prototyping / small batch / partnerships
lab.html              Macruk LAB (education)
videos.html           Video index
about.html            Brand + philosophy
contact.html          Enquiry form + FAQ
checkout.html         Local quote request flow (no payment)
account.html          Browser-local profile and history
track.html            Browser-local enquiry lookup
admin.html            Browser-local prototype dashboard
assets/css/style.css  Design system: tokens, header, footer, cards
assets/css/pages.css  Page composition: hero, splits, shop, PDP
assets/js/config.js   ALL unconfirmed business details  ← edit here
assets/js/data.js     Products, services, LAB posts, process, FAQ
assets/js/ui.js       Header/footer, cart, wishlist, search, filters
assets/js/commerce.js Browser-local quote, account, tracking, admin flows
assets/img/products/  Procedural 3D concept renders
assets/video/         Turntable concept-render MP4s
tools/render/         Reproducible Three.js/Puppeteer render pipeline
```

## The placeholder rule

Nothing unconfirmed has been invented. Every unknown renders as a labelled chip
(`• to be confirmed` / `Price on request`) rather than a made-up value.

All of it lives in `assets/js/config.js`:

| Field | Current state |
| --- | --- |
| `contact.email / phone / whatsapp / address / hours` | `null` → "to be confirmed" |
| `social.*` | `null` → hidden, replaced with a note |
| `legal.entity / gst / registeredAddress` | `null` → placeholder in footer |
| `commerce.pricingPublished` | `false` → every price reads "Price on request" |
| `commerce.shippingNote / returnsNote / deliveryNote` | `null` |
| `features.accounts / orderTracking / reviews / press` | local prototype flows only; reviews/press stay off |

Fill a value in and the site updates everywhere — no markup edits.

Do not publish prices until confirmed. When real pricing and fulfilment are
ready, connect a secure backend and payment provider; this static prototype
intentionally does not charge customers.

## What is real vs. simulated

**Working in this browser:** navigation, search, category filters, sorting,
wishlist and quote list (localStorage), product pages, FAQ, video playback,
quote-request reference IDs, local profile, local enquiry lookup, local admin
catalogue edits, enquiry archive and JSON export.

**Not connected:** quote requests, forms, newsletter and admin records are not
sent to macruk or shared between browsers. The local profile is not
authentication; the admin page has no security boundary. There is no payment,
real order fulfilment or cross-device tracking. A backend is required before
accepting customer submissions or using the dashboard for business operations.

## Deliberate design decisions

- **Visuals are concept renders, not product photography.** Product concepts
  are modelled procedurally in `tools/render/scene.js`, captured with
  Puppeteer/Three.js and encoded as MP4 turntables with ffmpeg. Replace these
  with photos and footage of approved physical products before launch.
- **Warm paper palette + serif italic accent.** Colour and type are provisional
  (final brand colours and logo are unconfirmed). Change the tokens at the top
  of `style.css` and the entire site follows.
- **Honest status.** Products are labelled "In development" because they are.
  No stock levels, no invented specifications, no fabricated reviews or press.

## Next steps

1. Confirm brand colours + final logo (swap the token block and `MARK` in `ui.js`).
2. Confirm the concepts, then capture photography/video of actual products.
3. Connect enquiries and newsletter signup to a secure service.
4. Implement real authentication, admin permissions, database storage and
   payment/fulfilment before enabling commerce.
5. Replace local prototype flows with the backend before production use.
