/* ==========================================================================
   macruk — content model
   --------------------------------------------------------------------------
   Products listed here are the six initial concepts explored by the company.
   They are marked "In development": no availability, price, spec or colour is
   confirmed. Do not add invented specs — extend the `specs` array only with
   real values, otherwise leave them null (they render as a placeholder).
   ========================================================================== */

window.MACRUK_DATA = {
  categories: [
    { id: "lighting",  name: "Lighting",         note: "Home decor",       icon: "lamp",   count: 1 },
    { id: "desk",      name: "Desk & workspace", note: "Everyday tools",   icon: "desk",   count: 1 },
    { id: "storage",   name: "Storage",          note: "Small objects",    icon: "box",    count: 1 },
    { id: "keychains", name: "Keychains",        note: "Carry & fidget",   icon: "key",    count: 2 },
    { id: "planters",  name: "Planters",         note: "Living things",    icon: "plant",  count: 1 },
    { id: "custom",    name: "Made for you",     note: "Custom work",      icon: "custom", count: 0 },
  ],

  products: [
    {
      id: "halo-lamp",
      name: "Halo Table Lamp",
      category: "lighting",
      categoryLabel: "Home decor & lighting",
      status: "In development",
      tagline: "A soft glow, printed in layers.",
      blurb:
        "A decorative table lamp for bedrooms, desks and reading corners. The shade is designed to diffuse light into a warm, even pool rather than a hard spot.",
      story:
        "Halo began as a study in how a printed surface behaves when light passes through it. Thin walls and concentric layer lines turn the shade itself into the diffuser — so the object you see in daylight is the same object that lights the room at night.",
      specs: [
        { k: "Material", v: null },
        { k: "Dimensions", v: null },
        { k: "Colours", v: null },
        { k: "Lead time", v: null },
      ],
      options: { colours: [], sizes: [] },
      tags: ["Decor", "Lighting", "Desk"],
      img: "assets/img/products/halo-lamp.jpg",
    },
    {
      id: "grid-organizer",
      name: "Grid Desk Organizer",
      category: "desk",
      categoryLabel: "Desk & workspace",
      status: "In development",
      tagline: "Everything within reach.",
      blurb:
        "A modular desk tray for pens, pencils, brushes and the small things that migrate across a workspace. Compartments are sized around what people actually keep on a desk.",
      story:
        "Most organisers are one fixed shape. Grid is built as a set of nesting trays so a workspace can grow one compartment at a time — start with pens, add a tray for clips, cards or a phone.",
      specs: [
        { k: "Material", v: null },
        { k: "Dimensions", v: null },
        { k: "Colours", v: null },
        { k: "Lead time", v: null },
      ],
      options: { colours: [], sizes: [] },
      tags: ["Workspace", "Storage", "Study"],
      img: "assets/img/products/grid-organizer.jpg",
    },
    {
      id: "pebble-box",
      name: "Pebble Mini Box",
      category: "storage",
      categoryLabel: "Storage & accessories",
      status: "In development",
      tagline: "A small box with a good lid.",
      blurb:
        "A compact storage box for earbuds, jewellery, cables or a small gift. The lid seats flush and lifts away cleanly — no hinges to break.",
      story:
        "Pebble is the piece we use to test tolerances. A lid that closes with a soft, satisfying seat tells you more about a printer than any spec sheet — so it became a product in its own right.",
      specs: [
        { k: "Material", v: null },
        { k: "Dimensions", v: null },
        { k: "Colours", v: null },
        { k: "Lead time", v: null },
      ],
      options: { colours: [], sizes: [] },
      tags: ["Storage", "Gifting", "Travel"],
      img: "assets/img/products/pebble-box.jpg",
    },
    {
      id: "orbit-keychain",
      name: "Orbit Spinner Keychain",
      category: "keychains",
      categoryLabel: "Keychains & fidget",
      status: "In development",
      tagline: "Something to do with your hands.",
      blurb:
        "A printed keychain with a spinning centre that turns on a printed axle. Small enough for a pocket, tactile enough to be worth carrying.",
      story:
        "The spinner is printed as a single assembly. Getting a part to move freely straight off the build plate is the whole challenge — and the whole point.",
      specs: [
        { k: "Material", v: null },
        { k: "Dimensions", v: null },
        { k: "Colours", v: null },
        { k: "Lead time", v: null },
      ],
      options: { colours: [], sizes: [] },
      tags: ["Fidget", "Everyday carry", "Gifting"],
      img: "assets/img/products/orbit-keychain.jpg",
    },
    {
      id: "dock-keychain",
      name: "Dock Phone Keychain",
      category: "keychains",
      categoryLabel: "Mobile & everyday",
      status: "In development",
      tagline: "A stand that lives on your keys.",
      blurb:
        "A compact accessory that folds phone-holder and keychain into one object, so a stand is always with you instead of left on a desk.",
      story:
        "Dock came from a simple annoyance: watching something on a phone with nothing to prop it against. The answer had to be small enough to forget about until it was needed.",
      specs: [
        { k: "Material", v: null },
        { k: "Dimensions", v: null },
        { k: "Colours", v: null },
        { k: "Lead time", v: null },
      ],
      options: { colours: [], sizes: [] },
      tags: ["Everyday carry", "Travel", "Utility"],
      img: "assets/img/products/dock-keychain.jpg",
    },
    {
      id: "terra-planter",
      name: "Terra Detachable Planter",
      category: "planters",
      categoryLabel: "Home decor & planters",
      status: "In development",
      tagline: "Two parts, one small garden.",
      blurb:
        "A planter with a separate base that lifts away — so the pot can be moved, watered or repotted without carrying the whole thing across a desk.",
      story:
        "Detachable construction is a printing advantage: the pot and the tray can be printed in different colours, replaced independently, and cleaned without dislodging the plant.",
      specs: [
        { k: "Material", v: null },
        { k: "Dimensions", v: null },
        { k: "Colours", v: null },
        { k: "Lead time", v: null },
      ],
      options: { colours: [], sizes: [] },
      tags: ["Plants", "Decor", "Desk"],
      img: "assets/img/products/terra-planter.jpg",
    },
  ],

  services: [
    {
      id: "prototyping",
      n: "01",
      title: "Rapid prototyping",
      desc:
        "Turn a CAD file or a rough concept into something you can hold, test and show. Useful for form studies, fit checks and investor or client demos.",
      tags: ["Concept models", "Design validation", "Engineering models"],
    },
    {
      id: "batch",
      n: "02",
      title: "Small-batch manufacturing",
      desc:
        "Limited runs of an approved design for startups and small businesses — subject to equipment capacity and technical feasibility.",
      tags: ["Limited runs", "Repeatable parts", "Jigs & fixtures"],
    },
    {
      id: "personalisation",
      n: "03",
      title: "Personalisation",
      desc:
        "Names, initials, custom text, colours and dimension changes applied to an existing macruk design, or to a piece made for the occasion.",
      tags: ["Names & initials", "Custom colour", "Gifting"],
    },
    {
      id: "partnerships",
      n: "04",
      title: "Design partnerships",
      desc:
        "Work with macruk on a product line, a run of components or an educational programme. We are open to long-term collaboration.",
      tags: ["Studios", "Institutions", "Brands"],
    },
  ],

  process: [
    { t: "Enquiry", d: "Tell us what you need — a product, a part, a file or just an idea.", tag: "You" },
    { t: "Reference or model", d: "Share a 3D model, a drawing or reference images. Rough is fine.", tag: "You" },
    { t: "Design review", d: "We check feasibility: geometry, strength, tolerances and print orientation.", tag: "Macruk" },
    { t: "Quotation", d: "You receive a written quote covering material, machine time and finishing.", tag: "Macruk" },
    { t: "Approval", d: "Production starts only after you approve the quote and the design.", tag: "You" },
    { t: "Production", d: "The part is printed, post-processed and checked against the agreed brief.", tag: "Macruk" },
    { t: "Quality check", d: "Dimensions, surface and function are verified before anything is packed.", tag: "Macruk" },
    { t: "Delivery", d: "Packed and dispatched. Timelines confirmed with your quote.", tag: "Macruk" },
  ],

  lab: [
    {
      id: "what-is-3d-printing",
      kicker: "Start here",
      title: "What 3D printing actually is",
      desc:
        "A plain-language introduction to additive manufacturing — how a digital file becomes a physical object, and why the process is different from cutting or moulding.",
      read: "6 min",
      img: "assets/img/lab-01.svg",
    },
    {
      id: "how-printers-work",
      kicker: "Machines",
      title: "How a 3D printer builds a layer",
      desc:
        "The anatomy of an FDM printer: the gantry, the hotend, the build plate, and the quiet choreography that turns filament into a solid part.",
      read: "8 min",
      img: "assets/img/lab-02.svg",
    },
    {
      id: "materials",
      kicker: "Materials",
      title: "Choosing a material, not a favourite",
      desc:
        "Strength, flexibility, heat resistance and finish all pull in different directions. A practical way to pick a material for the job in front of you.",
      read: "7 min",
      img: "assets/img/lab-03.svg",
    },
    {
      id: "design-for-printing",
      kicker: "Design",
      title: "Design rules for printed parts",
      desc:
        "Overhangs, wall thickness, tolerances and orientation — the constraints that make a printed part strong instead of fragile.",
      read: "9 min",
      img: "assets/img/lab-04.svg",
    },
    {
      id: "common-problems",
      kicker: "Troubleshooting",
      title: "Ten prints that went wrong",
      desc:
        "Warping, stringing, layer shifts and the rest. What each failure looks like, what causes it, and what to change next time.",
      read: "10 min",
      img: "assets/img/lab-05.svg",
    },
    {
      id: "finishing",
      kicker: "Finishing",
      title: "From build plate to product",
      desc:
        "Support removal, sanding, assembly and packaging — the unglamorous half of manufacturing that decides how a product feels in the hand.",
      read: "5 min",
      img: "assets/img/lab-06.svg",
    },
  ],

  videos: [
    { id: "v1", title: "Orbit — turntable render", dur: "0:04", cat: "3D concept render", img: "assets/img/products/orbit-keychain.jpg", video: "assets/video/orbit-keychain.mp4" },
    { id: "v2", title: "Halo — turntable render", dur: "0:04", cat: "3D concept render", img: "assets/img/products/halo-lamp.jpg", video: "assets/video/halo-lamp.mp4" },
    { id: "v3", title: "Grid — turntable render", dur: "0:04", cat: "3D concept render", img: "assets/img/products/grid-organizer.jpg", video: "assets/video/grid-organizer.mp4" },
    { id: "v4", title: "Pebble — turntable render", dur: "0:04", cat: "3D concept render", img: "assets/img/products/pebble-box.jpg", video: "assets/video/pebble-box.mp4" },
    { id: "v5", title: "Terra — turntable render", dur: "0:04", cat: "3D concept render", img: "assets/img/products/terra-planter.jpg", video: "assets/video/terra-planter.mp4" },
    { id: "v6", title: "Dock — turntable render", dur: "0:04", cat: "3D concept render", img: "assets/img/products/dock-keychain.jpg", video: "assets/video/dock-keychain.mp4" },
  ],

  faqs: [
    {
      q: "Do you print from my own file?",
      a: "Yes. Send an STL, STEP or OBJ file and we will review it for printability before quoting. If you only have reference images or a rough sketch, we can still start a conversation about what is possible.",
    },
    {
      q: "What does a custom print cost?",
      a: "Pricing depends on material, volume, print time and finishing, so it is quoted per job rather than published as a rate card. You receive a written quote before anything is produced.",
    },
    {
      q: "How long does an order take?",
      a: "Lead time is confirmed with each quote and depends on the part and current machine capacity. We do not publish a blanket timeline until capacity is confirmed.",
    },
    {
      q: "Can I order a single piece?",
      a: "Yes. Single pieces, small batches and repeat runs are all possible — batch work is simply quoted with volume in mind.",
    },
    {
      q: "Can you add a name or logo?",
      a: "Personalisation such as names, initials, custom text and colour changes is part of the service. Logos and third-party artwork are accepted only with the appropriate permission.",
    },
    {
      q: "Are the products on this site available now?",
      a: "The collection shown here is in development. Prices, specifications and availability are being finalised — register your interest and we will contact you when a piece is ready.",
    },
  ],
};
