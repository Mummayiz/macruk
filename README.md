# macruk — website

A static, no-build prototype of the macruk website. Premium editorial product layout (FIG Living direction) with technical-drawing product art, built for both sides of the business: consumer products and studio services.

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

No build step, no dependencies. Fonts load from Google Fonts; without a connection the site falls back to system fonts.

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
assets/css/style.css  Design system: tokens, header, footer, cards
assets/css/pages.css  Page composition: hero, splits, shop, PDP
assets/js/config.js   ALL unconfirmed business details  ← edit here
assets/js/data.js     Products, services, LAB posts, process, FAQ
assets/js/ui.js       Header/footer, cart, wishlist, search, filters
assets/img/*.svg      Product + diagram illustrations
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
| `features.accounts / orderTracking / reviews / press` | `false` |

Fill a value in and the site updates everywhere — no markup edits.

Set `commerce.pricingPublished: true` and add a `price` to any product in
`data.js` to switch the whole site from "enquire" to real commerce (add-to-bag
becomes the primary action and the cart subtotal switches on).

## What is real vs. simulated

**Working:** navigation, mega menu, search (client-side), category filters,
sort, wishlist (localStorage), cart drawer and quantities (localStorage),
product pages driven by URL, FAQ accordion, scroll reveals, mobile drawer.

**Not connected:** the enquiry form and newsletter show a "design preview"
message and send nothing. Video tiles are placeholders and say so when clicked.
There is no account system, order tracking or payment.

## Deliberate design decisions

- **Product art is line illustration, not photography.** No product photos exist
  yet, so the cards use a consistent technical-drawing language. Replace
  `assets/img/p-*.svg` with real photography when it is shot — the layout is
  built for 4:5 images and needs no change.
- **Warm paper palette + serif italic accent.** Colour and type are provisional
  (final brand colours and logo are unconfirmed). Change the tokens at the top
  of `style.css` and the entire site follows.
- **Honest status.** Products are labelled "In development" because they are.
  No stock levels, no invented specifications, no fabricated reviews or press.

## Next steps

1. Confirm brand colours + final logo (swap the token block and `MARK` in `ui.js`).
2. Shoot product photography and replace the SVGs.
3. Wire the enquiry form to an inbox or CRM.
4. Add an admin dashboard that writes the `config.js` values (currently hand-edited).
5. If the catalogue grows past ~30 products, move to a real backend — this
   front-end is structured to map onto one.
