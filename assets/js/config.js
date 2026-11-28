/* ==========================================================================
   macruk — site configuration
   --------------------------------------------------------------------------
   SINGLE SOURCE OF TRUTH for anything unconfirmed.

   Every value marked `null` is deliberately blank. The site renders a labelled
   placeholder instead of inventing it (see MACRUK_CONTEXT.md §14). Fill these
   in as the business confirms them — nothing else needs to change.
   ========================================================================== */

window.MACRUK = {
  brand: {
    name: "macruk",
    wordmarkSuffix: "®",
    tagline: "Ideas Made Real.",
    descriptor: "3D printing · product design · custom manufacturing",
    since: null, // founding date not confirmed
  },

  /* ---------------------------------------------------------------- contact */
  contact: {
    email: null,
    phone: null,
    whatsapp: null,
    address: null,
    hours: null,
    responseTime: null,
  },

  /* ---------------------------------------------------------------- socials */
  social: {
    instagram: null,
    youtube: null,
    linkedin: null,
    facebook: null,
    pinterest: null,
  },

  /* -------------------------------------------------------------- commerce */
  commerce: {
    currency: "INR",
    currencySymbol: "₹",
    locale: "en-IN",
    pricingPublished: false,   // false -> every price renders "Price on request"
    shippingNote: null,
    returnsNote: null,
    deliveryNote: null,
    codAvailable: null,
    taxNote: null,
  },

  /* ----------------------------------------------------------------- legal */
  legal: {
    entity: null,
    gst: null,
    registeredAddress: null,
  },

  /* ------------------------------------------------------- feature switches */
  features: {
    cart: true,
    wishlist: true,
    search: true,
    accounts: false,      // no auth backend yet
    orderTracking: false,
    reviews: false,       // no review data yet
    press: false,         // no press coverage yet
  },

  /* --------------------------------------------------------------- copy deck */
  announcement: [
    "Ideas made real",
    "3D printing · product design · custom manufacturing",
    "Custom printing enquiries open",
    "Made in small batches",
  ],

  newsletter: {
    heading: "Join the macruk list",
    body: "New pieces, print experiments and studio notes. No noise.",
  },

  /* ------------------------------------------------------------------- nav */
  nav: [
    {
      label: "Shop",
      href: "shop.html",
      mega: {
        columns: [
          {
            label: "By category",
            links: [
              { label: "Lighting", href: "shop.html?cat=lighting", note: "02" },
              { label: "Desk & workspace", href: "shop.html?cat=desk", note: "01" },
              { label: "Storage", href: "shop.html?cat=storage", note: "01" },
              { label: "Keychains", href: "shop.html?cat=keychains", note: "02" },
              { label: "Planters", href: "shop.html?cat=planters", note: "01" },
            ],
          },
          {
            label: "Explore",
            links: [
              { label: "All products", href: "shop.html" },
              { label: "Categories", href: "categories.html" },
              { label: "Personalisation", href: "custom-printing.html#personalisation" },
              { label: "Gifting", href: "shop.html?cat=gifting" },
            ],
          },
        ],
        promo: {
          title: "Made to order",
          body: "Each piece is printed after you order it — not pulled from a warehouse shelf.",
          href: "about.html",
          cta: "How we make",
        },
      },
    },
    { label: "Custom printing", href: "custom-printing.html" },
    { label: "Services", href: "services.html" },
    { label: "Macruk LAB", href: "lab.html" },
    { label: "Videos", href: "videos.html" },
    { label: "About", href: "about.html" },
  ],

  footer: {
    columns: [
      {
        title: "Shop",
        links: [
          { label: "All products", href: "shop.html" },
          { label: "Lighting", href: "shop.html?cat=lighting" },
          { label: "Desk & workspace", href: "shop.html?cat=desk" },
          { label: "Keychains", href: "shop.html?cat=keychains" },
          { label: "Planters", href: "shop.html?cat=planters" },
        ],
      },
      {
        title: "Services",
        links: [
          { label: "Custom printing", href: "custom-printing.html" },
          { label: "Personalisation", href: "custom-printing.html#personalisation" },
          { label: "Prototyping", href: "services.html#prototyping" },
          { label: "Small-batch", href: "services.html#batch" },
          { label: "Partnerships", href: "services.html#partnerships" },
        ],
      },
      {
        title: "Learn",
        links: [
          { label: "Macruk LAB", href: "lab.html" },
          { label: "Videos", href: "videos.html" },
          { label: "Materials", href: "lab.html" },
          { label: "About us", href: "about.html" },
          { label: "Contact", href: "contact.html" },
        ],
      },
    ],
  },
};
