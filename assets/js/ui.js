/* ==========================================================================
   macruk — site behaviour
   No build step. Plain classic script so it also works from file://
   ========================================================================== */

(function () {
  "use strict";

  var C = window.MACRUK || {};
  var D = window.MACRUK_DATA || { products: [], categories: [], services: [], lab: [], videos: [], process: [], faqs: [] };
  try {
    var localProductEdits = JSON.parse(localStorage.getItem("macruk.productEdits") || "{}");
    D.products.forEach(function (p) { if (localProductEdits[p.id]) Object.assign(p, localProductEdits[p.id]); });
  } catch (ignore) {}
  var commerce = C.commerce || { pricingPublished: false, currencySymbol: "₹", locale: "en-IN" };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ------------------------------------------------------------------ util */

  var store = {
    get: function (k, fb) {
      try { var v = localStorage.getItem("macruk." + k); return v === null ? fb : JSON.parse(v); }
      catch (e) { return fb; }
    },
    set: function (k, v) {
      try { localStorage.setItem("macruk." + k, JSON.stringify(v)); } catch (e) {}
    }
  };

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function money(v) {
    if (!commerce.pricingPublished || v === null || v === undefined) {
      return '<span class="price-tbd">Price on request</span>';
    }
    try {
      return commerce.currencySymbol + Number(v).toLocaleString(commerce.locale);
    } catch (e) {
      return commerce.currencySymbol + v;
    }
  }

  function tbd(label) { return '<span class="tbd">' + esc(label) + "</span>"; }

  function byId(id) { return D.products.filter(function (p) { return p.id === id; })[0]; }

  function toast(msg) {
    var el = $("#toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "toast";
      el.className = "toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("is-on");
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.classList.remove("is-on"); }, 2600);
  }

  /* ----------------------------------------------------------------- icons */

  var I = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.6-3.6 3.4-5.5 7-5.5s6.4 1.9 7 5.5"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 20s-7.5-4.6-7.5-9.4A4.1 4.1 0 0 1 12 7.6a4.1 4.1 0 0 1 7.5 3C19.5 15.4 12 20 12 20z"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M5.5 8h13l-1 12h-11z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 8h16M4 16h16"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    chev: '<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg>',
    arrow: '<svg class="arrow" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 12h15M13 6l6 6-6 6"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M8 5l12 7-12 7z"/></svg>',
    cat: {
      lamp: '<path d="M14 21h20l-4-11H18z"/><path d="M24 21v13"/><path d="M15 38h18"/>',
      desk: '<path d="M16 17h16v19a5 5 0 0 1-5 5h-6a5 5 0 0 1-5-5z"/><path d="M21 17V6M27 17V10"/>',
      box: '<path d="M10 18l14-7 14 7-14 7z"/><path d="M10 18v13l14 7 14-7V18"/><path d="M24 25v13"/>',
      key: '<circle cx="17" cy="31" r="6"/><path d="M21.5 26.5L35 13M31 9l6 6M27.5 12.5l5 5"/>',
      plant: '<path d="M14 27h20l-3 13H17z"/><path d="M24 27c0-9 6-14 11-14 0 7-4 13-11 14z"/><path d="M24 27c0-6-5-10-9-10 0 6 4 10 9 10z"/>',
      custom: '<circle cx="24" cy="24" r="7"/><path d="M24 6v7M24 35v7M6 24h7M35 24h7"/>'
    }
  };

  var MARK = '<svg class="brand__mark" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M16 3.5 27.5 10v12L16 28.5 4.5 22V10z"/>' +
    '<path d="M4.5 10 16 16.5 27.5 10M16 16.5v12" stroke-opacity=".45"/>' +
    '<path d="M9 19.5v-4M13 21.8v-8M20 21.8v-5" stroke="#C25B34" stroke-width="2" stroke-linecap="round"/></svg>';

  /* --------------------------------------------------------------- storage */

  var cart = store.get("cart", []);
  var wish = store.get("wish", []);

  function cartCount() { return cart.reduce(function (n, l) { return n + l.qty; }, 0); }

  function saveCart() { store.set("cart", cart); paintCounts(); }
  function saveWish() { store.set("wish", wish); paintCounts(); }

  function paintCounts() {
    var cc = $("[data-cart-count]");
    var wc = $("[data-wish-count]");
    if (cc) { cc.textContent = cartCount(); cc.setAttribute("data-empty", cartCount() === 0); }
    if (wc) { wc.textContent = wish.length; wc.setAttribute("data-empty", wish.length === 0); }
  }

  function addToCart(id, qty) {
    var line = cart.filter(function (l) { return l.id === id; })[0];
    if (line) line.qty += (qty || 1);
    else cart.push({ id: id, qty: qty || 1 });
    saveCart();
    var p = byId(id);
    toast((p ? p.name : "Item") + " added to your bag");
  }

  function setQty(id, qty) {
    cart = cart.map(function (l) { return l.id === id ? { id: id, qty: qty } : l; })
               .filter(function (l) { return l.qty > 0; });
    saveCart();
    renderCartDrawer();
  }

  function toggleWish(id) {
    var i = wish.indexOf(id);
    if (i > -1) { wish.splice(i, 1); toast("Removed from saved"); }
    else { wish.push(id); toast("Saved to your list"); }
    saveWish();
    $$('[data-wish="' + id + '"]').forEach(function (b) { b.classList.toggle("is-on", wish.indexOf(id) > -1); });
    if ($("#drawer") && $("#drawer").getAttribute("data-mode") === "wish") renderWishDrawer();
  }

  /* ---------------------------------------------------------------- header */

  function isCurrent(href) {
    var here = location.pathname.split("/").pop() || "index.html";
    var target = href.split("?")[0];
    return target === here;
  }

  function megaMarkup(item) {
    var m = item.mega;
    var cols = m.columns.map(function (c) {
      return '<div class="mega__col"><div class="mega__label">' + esc(c.label) + "</div>" +
        c.links.map(function (l) {
          return '<a class="mega__link" href="' + l.href + '">' + esc(l.label) +
            (l.note ? "<span>" + esc(l.note) + "</span>" : "") + "</a>";
        }).join("") + "</div>";
    }).join("");
    return '<div class="nav__item">' +
      '<a class="nav__link" href="' + item.href + '">' + esc(item.label) + " " + I.chev + "</a>" +
      '<div class="mega">' + cols +
        '<div class="mega__promo"><span class="mono" style="color:var(--accent)">Studio note</span>' +
        "<strong>" + esc(m.promo.title) + "</strong>" +
        '<p class="small muted">' + esc(m.promo.body) + "</p>" +
        '<a class="link-u" href="' + m.promo.href + '">' + esc(m.promo.cta) + "</a></div>" +
      "</div></div>";
  }

  function headerMarkup() {
    var links = C.nav.map(function (item) {
      if (item.mega) return megaMarkup(item);
      var cur = isCurrent(item.href) ? ' aria-current="page"' : "";
      return '<div class="nav__item"><a class="nav__link" href="' + item.href + '"' + cur + ">" + esc(item.label) + "</a></div>";
    }).join("");

    var track = C.announcement.map(function (a) { return "<span>" + esc(a) + "</span>"; }).join("");
    track += track;

    return '<a class="skip" href="#main">Skip to content</a>' +
      '<div class="announce"><div class="announce__track">' + track + "</div></div>" +
      '<header class="site-header" id="siteHeader"><div class="container nav">' +
        '<a class="brand" href="index.html" aria-label="macruk — home">' + MARK +
          '<span class="brand__word">macruk<sup>®</sup></span></a>' +
        '<nav class="nav__links" aria-label="Primary">' + links + "</nav>" +
        '<div class="nav__spacer"></div>' +
        '<div class="nav__actions">' +
          '<button class="icon-btn" data-open="search" aria-label="Search products">' + I.search + "</button>" +
          '<a class="icon-btn icon-btn--account" href="account.html" aria-label="Your account">' + I.user + "</a>" +
          '<button class="icon-btn" data-open="wish" aria-label="Saved items">' + I.heart +
            '<span class="count" data-wish-count data-empty="true">0</span></button>' +
          '<button class="icon-btn" data-open="cart" aria-label="Your bag">' + I.bag +
            '<span class="count" data-cart-count data-empty="true">0</span></button>' +
          '<button class="icon-btn menu-toggle" data-open="menu" aria-label="Open menu">' + I.menu + "</button>" +
        "</div>" +
      "</div></header>";
  }

  /* ---------------------------------------------------------------- footer */

  function footerMarkup() {
    var cols = C.footer.columns.map(function (c) {
      return '<div class="foot-col"><h4>' + esc(c.title) + "</h4><ul>" +
        c.links.map(function (l) { return '<li><a href="' + l.href + '">' + esc(l.label) + "</a></li>"; }).join("") +
        "</ul></div>";
    }).join("");

    var socials = Object.keys(C.social).filter(function (k) { return C.social[k]; });
    var socialMarkup = socials.length
      ? '<div class="foot-social">' + socials.map(function (k) {
          return '<a href="' + C.social[k] + '" target="_blank" rel="noopener">' + esc(k) + "</a>";
        }).join("") + "</div>"
      : '<p class="small" style="color:rgba(247,243,237,.35);margin-top:.5rem">Social profiles ' + tbd("to be confirmed") + "</p>";

    return '<footer class="site-footer"><div class="container">' +
      '<div class="foot-top">' +
        '<div class="foot-brand">' +
          '<a class="brand" href="index.html">' + MARK + '<span class="brand__word">macruk<sup>®</sup></span></a>' +
          "<p>" + esc(C.brand.descriptor) + ". A creative manufacturing studio turning digital designs into physical products — and custom ideas into real objects.</p>" +
          '<div class="newsletter"><label class="sr-only" for="nl-foot" hidden>Email</label>' +
            '<input id="nl-foot" type="email" placeholder="Your email" data-newsletter>' +
            "<button type=\"button\" data-newsletter-btn>Join</button></div>" +
          socialMarkup +
        "</div>" + cols +
      "</div>" +
      '<div class="foot-bottom"><span>© ' + new Date().getFullYear() + " macruk · " +
        (C.legal.entity ? esc(C.legal.entity) : "Legal entity " + tbd("to be confirmed")) + "</span>" +
        '<div class="foot-bottom__links">' +
          '<a href="contact.html">Contact</a><a href="about.html">About</a>' +
      '<a href="lab.html">Macruk LAB</a><a href="track.html">Find enquiry</a><a href="admin.html">Local dashboard</a><a href="contact.html#faq">FAQ</a>' +
        "</div>" +
        '<span>' + esc(C.brand.tagline) + "</span>" +
      "</div></div></footer>";
  }

  /* ------------------------------------------------------------- overlays  */

  function overlaysMarkup() {
    return '<div class="drawer-scrim" data-close></div>' +
      '<aside class="drawer" id="drawer" aria-hidden="true" aria-label="Panel">' +
        '<div class="drawer__head"><span class="drawer__title" id="drawerTitle">Bag</span>' +
          '<button class="icon-btn" data-close aria-label="Close">' + I.close + "</button></div>" +
        '<div class="drawer__body" id="drawerBody"></div>' +
        '<div class="drawer__foot" id="drawerFoot" hidden></div>' +
      "</aside>" +
      '<div class="search-panel" id="searchPanel" aria-hidden="true">' +
        '<div class="search-panel__inner">' +
          '<div class="search-panel__bar">' + I.search +
            '<input id="searchInput" type="search" placeholder="Search products, categories, ideas" autocomplete="off" aria-label="Search">' +
            '<button class="icon-btn" data-close aria-label="Close search">' + I.close + "</button></div>" +
          '<div class="search-results" id="searchResults"></div>' +
        "</div></div>";
  }

  function openDrawer(mode) {
    var d = $("#drawer");
    d.setAttribute("data-mode", mode);
    if (mode === "cart") renderCartDrawer();
    if (mode === "wish") renderWishDrawer();
    if (mode === "menu") renderMenuDrawer();
    d.classList.add("is-open");
    d.setAttribute("aria-hidden", "false");
    $(".drawer-scrim").classList.add("is-open");
    document.body.classList.add("is-locked");
  }

  function closeAll() {
    var d = $("#drawer");
    if (d) { d.classList.remove("is-open"); d.setAttribute("aria-hidden", "true"); }
    var s = $("#searchPanel");
    if (s) { s.classList.remove("is-open"); s.setAttribute("aria-hidden", "true"); }
    var sc = $(".drawer-scrim");
    if (sc) sc.classList.remove("is-open");
    document.body.classList.remove("is-locked");
  }

  function renderMenuDrawer() {
    $("#drawerTitle").textContent = "Menu";
    $("#drawerFoot").hidden = true;
    var items = C.nav.concat([
      { label: "Contact", href: "contact.html" },
      { label: "Categories", href: "categories.html" },
      { label: "Account", href: "account.html" },
      { label: "Find enquiry", href: "track.html" }
    ]);
    $("#drawerBody").innerHTML = '<nav class="drawer-nav">' + items.map(function (i) {
      return '<a href="' + i.href + '">' + esc(i.label) + "<span>→</span></a>";
    }).join("") + '<button type="button" data-open="wish">Saved items <span>→</span></button></nav>' +
      '<p class="small muted" style="margin-top:1.5rem">' + esc(C.brand.tagline) + "</p>";
  }

  function renderCartDrawer() {
    $("#drawerTitle").textContent = "Your bag";
    var body = $("#drawerBody");
    var foot = $("#drawerFoot");

    if (!cart.length) {
      body.innerHTML = '<div class="empty-state">' + I.bag +
        "<p>Your bag is empty.</p>" +
        '<a class="btn btn--ghost btn--sm" href="shop.html">Browse the collection</a></div>';
      foot.hidden = true;
      return;
    }

    body.innerHTML = cart.map(function (l) {
      var p = byId(l.id);
      if (!p) return "";
      return '<div class="cline">' +
        '<div class="cline__media"><img src="' + p.img + '" alt=""></div>' +
        "<div><div class=\"cline__title\">" + esc(p.name) + "</div>" +
          '<div class="cline__meta">' + esc(p.categoryLabel) + "</div>" +
          '<div class="qty"><button data-qty="-1" data-id="' + p.id + '" aria-label="Decrease">−</button>' +
            "<span>" + l.qty + "</span>" +
            '<button data-qty="1" data-id="' + p.id + '" aria-label="Increase">+</button></div></div>' +
        '<div style="text-align:right"><div class="small">' + money(p.price) + "</div>" +
          '<button class="cline__remove" data-remove="' + p.id + '">Remove</button></div>' +
      "</div>";
    }).join("");

    foot.hidden = false;
    foot.innerHTML =
      '<div style="display:flex;justify-content:space-between;margin-bottom:.35rem">' +
        '<span class="mono" style="color:var(--muted)">Subtotal</span><strong>' +
        (commerce.pricingPublished ? "Calculated at checkout" : "Quoted per order") + "</strong></div>" +
      '<p class="form-note" style="margin-bottom:.9rem">' +
        (commerce.pricingPublished
          ? "Shipping and taxes calculated at checkout."
          : "Pricing is not published yet — every order is quoted individually before production.") + "</p>" +
      '<a class="btn btn--primary btn--block" href="checkout.html">Request a quote</a>';
  }

  function renderWishDrawer() {
    $("#drawerTitle").textContent = "Saved";
    var foot = $("#drawerFoot");
    foot.hidden = true;
    var items = wish.map(byId).filter(Boolean);
    if (!items.length) {
      $("#drawerBody").innerHTML = '<div class="empty-state">' + I.heart +
        "<p>Nothing saved yet.</p>" +
        '<a class="btn btn--ghost btn--sm" href="shop.html">Find something</a></div>';
      return;
    }
    $("#drawerBody").innerHTML = items.map(function (p) {
      return '<div class="cline"><div class="cline__media"><img src="' + p.img + '" alt=""></div>' +
        '<div><div class="cline__title"><a href="product.html?id=' + p.id + '">' + esc(p.name) + "</a></div>" +
        '<div class="cline__meta">' + esc(p.categoryLabel) + "</div>" +
        '<div class="small" style="margin-top:.4rem">' + money(p.price) + "</div></div>" +
        '<button class="cline__remove" data-remove-wish="' + p.id + '">Remove</button></div>';
    }).join("");
  }

  /* ---------------------------------------------------------------- search */

  function runSearch(q) {
    var out = $("#searchResults");
    if (!out) return;
    q = (q || "").trim().toLowerCase();
    if (!q) {
      out.innerHTML = '<p class="mono" style="color:var(--muted)">Try “lamp”, “keychain”, “desk”, “custom”</p>';
      return;
    }
    var hits = D.products.filter(function (p) {
      return (p.name + " " + p.categoryLabel + " " + p.tags.join(" ") + " " + p.tagline).toLowerCase().indexOf(q) > -1;
    });
    if (!hits.length) {
      out.innerHTML = '<p class="small muted">No products match “' + esc(q) + '”.</p>' +
        '<a class="link-u" style="margin-top:1rem" href="contact.html">Ask us about a custom piece →</a>';
      return;
    }
    out.innerHTML = hits.map(function (p) {
      return '<a class="sresult" href="product.html?id=' + p.id + '"><img src="' + p.img + '" alt="">' +
        '<div><div class="sresult__t">' + esc(p.name) + "</div>" +
        '<div class="sresult__c">' + esc(p.categoryLabel) + "</div></div></a>";
    }).join("");
  }

  /* --------------------------------------------------------------- render  */

  function card(p, i) {
    var saved = wish.indexOf(p.id) > -1;
    return '<article class="pcard" data-reveal style="--d:' + (i % 4) * 70 + 'ms">' +
      '<a class="pcard__media" href="product.html?id=' + p.id + '" aria-label="' + esc(p.name) + '">' +
        '<span class="pcard__flag">Concept render' + (p.status ? ' · ' + esc(p.status) : '') + "</span>" +
        '<img src="' + p.img + '" alt="' + esc(p.name) + '" loading="lazy">' +
      "</a>" +
      '<button class="pcard__wish' + (saved ? " is-on" : "") + '" data-wish="' + p.id + '" aria-label="Save ' + esc(p.name) + '" aria-pressed="' + saved + '">' + I.heart + "</button>" +
      '<div class="pcard__body">' +
        '<div class="pcard__cat">' + esc(p.categoryLabel) + "</div>" +
        '<h3 class="pcard__title"><a href="product.html?id=' + p.id + '">' + esc(p.name) + "</a></h3>" +
        '<div class="pcard__price">' + money(p.price) + "</div>" +
      "</div></article>";
  }

  function catCard(c) {
    return '<a class="cat-card" href="' + (c.id === "custom" ? "custom-printing.html" : "shop.html?cat=" + c.id) + '">' +
      '<svg viewBox="0 0 48 48" stroke-linecap="round" stroke-linejoin="round">' + (I.cat[c.icon] || "") + "</svg>" +
      "<span>" + esc(c.name) + "</span><small>" + esc(c.note) + "</small></a>";
  }

  function labCard(a, i) {
    return '<a class="lcard" href="lab.html#' + a.id + '" data-reveal style="--d:' + (i % 3) * 80 + 'ms">' +
      '<div class="lcard__media"><img src="' + a.img + '" alt="" loading="lazy"></div>' +
      '<div class="lcard__k"><span>' + esc(a.kicker) + "</span><span>·</span><span>" + esc(a.read) + "</span></div>" +
      '<h3 class="lcard__t">' + esc(a.title) + "</h3>" +
      '<p class="lcard__d">' + esc(a.desc) + "</p></a>";
  }

  function videoCard(v, i) {
    return '<article class="vcard" data-video="' + esc(v.video || "") + '" data-title="' + esc(v.title) + '" data-poster="' + esc(v.img) + '" data-reveal style="--d:' + (i % 4) * 70 + 'ms">' +
      '<div class="vcard__media"><img src="' + v.img + '" alt="" loading="lazy">' +
        '<span class="vcard__dur">' + esc(v.dur) + "</span>" +
        '<div class="vcard__play"><span>' + I.play + "</span></div>" +
        '<div class="vcard__cap">' + esc(v.title) + "</div></div>" +
      '<div class="lcard__k" style="margin-top:.6rem"><span>' + esc(v.cat) + "</span></div></article>";
  }

  function serviceCard(s, i) {
    return '<article class="card" data-reveal style="--d:' + (i % 4) * 70 + 'ms">' +
      '<span class="card__n">' + esc(s.n) + "</span>" +
      '<h3 class="card__t">' + esc(s.title) + "</h3>" +
      '<p class="card__d">' + esc(s.desc) + "</p>" +
      '<div class="card__tags">' + s.tags.map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("") + "</div></article>";
  }

  function catTile(c) {
    var href = c.id === "custom" ? "custom-printing.html" : "shop.html?cat=" + c.id;
    return '<a class="cat-tile" href="' + href + '">' +
      '<span class="cat-tile__ico"><svg viewBox="0 0 48 48" stroke-linecap="round" stroke-linejoin="round">' + (I.cat[c.icon] || "") + "</svg></span>" +
      '<span class="cat-tile__body"><span class="cat-tile__t">' + esc(c.name) + "</span>" +
        '<span class="cat-tile__d">' + esc(c.note) + "</span></span>" +
      '<span class="cat-tile__n">' + (c.count ? ("0" + c.count).slice(-2) : "—") + "</span></a>";
  }

  function stepRow(s, i) {
    return '<div class="step"><span class="step__n">' + ("0" + (i + 1)).slice(-2) + "</span>" +
      '<div><div class="step__t">' + esc(s.t) + '</div><p class="step__d">' + esc(s.d) + "</p></div>" +
      '<span class="step__tag">' + esc(s.tag) + "</span></div>";
  }

  function faqRow(f) {
    return '<div class="acc__item"><button class="acc__btn" aria-expanded="false">' + esc(f.q) +
      '<span class="acc__ico"></span></button>' +
      '<div class="acc__panel"><div><p>' + esc(f.a) + "</p></div></div></div>";
  }

  function initCollections() {
    var map = [
      ["#homeCats", function () { return D.categories.map(catCard).join(""); }],
      ["#homeProducts", function () { return D.products.slice(0, 4).map(card).join(""); }],
      ["#homeLab", function () { return D.lab.slice(0, 3).map(labCard).join(""); }],
      ["#homeVideos", function () { return D.videos.slice(0, 4).map(videoCard).join(""); }],
      ["#labGrid", function () { return D.lab.map(labCard).join(""); }],
      ["#videoGrid", function () { return D.videos.map(videoCard).join(""); }],
      ["#servicesGrid", function () { return D.services.map(serviceCard).join(""); }],
      ["#catGrid", function () { return D.categories.map(catTile).join(""); }],
      ["#processList", function () { return D.process.map(stepRow).join(""); }],
      ["#faqList", function () { return D.faqs.map(faqRow).join(""); }]
    ];
    map.forEach(function (pair) {
      var el = $(pair[0]);
      if (el) el.innerHTML = pair[1]();
    });
  }

  /* --------------------------------------------------------------- reveals */

  function observeReveals() {
    var els = $$("[data-reveal]").filter(function (e) { return !e.classList.contains("in"); });
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ------------------------------------------------------------ page inits */

  function initShop() {
    var grid = $("#shopGrid");
    if (!grid) return;
    var params = new URLSearchParams(location.search);
    var initial = params.get("cat");

    var boxes = $$("[data-filter-cat]");
    boxes.forEach(function (b) { if (b.value === initial) b.checked = true; });

    function apply() {
      var cats = boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.value; });
      var list = cats.length ? D.products.filter(function (p) { return cats.indexOf(p.category) > -1; }) : D.products.slice();

      var sort = $("#shopSort") ? $("#shopSort").value : "featured";
      if (sort === "az") list.sort(function (a, b) { return a.name.localeCompare(b.name); });
      if (sort === "za") list.sort(function (a, b) { return b.name.localeCompare(a.name); });

      grid.innerHTML = list.map(card).join("");
      $("#shopCount").textContent = list.length + (list.length === 1 ? " piece" : " pieces");
      observeReveals();
    }

    boxes.forEach(function (b) { b.addEventListener("change", apply); });
    if ($("#shopSort")) $("#shopSort").addEventListener("change", apply);
    if ($("#shopClear")) $("#shopClear").addEventListener("click", function () {
      boxes.forEach(function (b) { b.checked = false; }); apply();
    });
    if ($("#filtersToggle")) $("#filtersToggle").addEventListener("click", function () {
      var panel = $(".filters");
      var open = panel.classList.toggle("is-open");
      $("#filtersToggle").setAttribute("aria-expanded", String(open));
    });
    ["#filtersClose", "#filtersScrim"].forEach(function (sel) {
      if ($(sel)) $(sel).addEventListener("click", function () {
        $(".filters").classList.remove("is-open");
        if ($("#filtersToggle")) $("#filtersToggle").setAttribute("aria-expanded", "false");
      });
    });
    apply();
  }

  function initProduct() {
    var root = $("#pdp");
    if (!root) return;
    var id = new URLSearchParams(location.search).get("id");
    var p = byId(id) || D.products[0];

    document.title = p.name + " — macruk";

    root.innerHTML =
      '<div class="pdp__gallery"><div class="pdp__main"><img src="' + p.img + '" alt="Concept render of ' + esc(p.name) + '"></div>' +
        '<p class="form-note">Concept render for visualisation. Final product may differ.</p></div>' +
      '<div class="pdp__info">' +
        '<div class="pdp__crumb" id="pdpCrumb"></div>' +
        '<h1 class="pdp__h1">' + esc(p.name) + "</h1>" +
        '<p class="lede" style="font-size:1rem">' + esc(p.tagline) + "</p>" +
        '<div class="pdp__price">' + money(p.price) + '<span class="mono" style="color:var(--muted)">' + esc(p.status) + "</span></div>" +
        '<p style="color:var(--ink-2);font-size:.92rem">' + esc(p.blurb) + "</p>" +
        '<div class="pdp__opts">' +
          '<div class="opt-row"><span class="opt-row__l">Colour</span><div class="swatches">' +
            (p.options.colours.length ? p.options.colours.map(function (c) {
              return '<button class="swatch">' + esc(c) + "</button>";
            }).join("") : '<span class="small muted">Colour options ' + tbd("to be confirmed") + "</span>") +
          "</div></div>" +
          '<div class="opt-row"><span class="opt-row__l">Personalisation</span>' +
            '<span class="small muted">Names, initials and custom text available on request</span></div>' +
        "</div>" +
        '<div class="pdp__buy">' +
          '<button class="btn btn--primary" style="flex:1" data-add="' + p.id + '">' + (commerce.pricingPublished ? 'Add to bag' : 'Add to quote list') + '</button>' +
          '<button class="btn btn--ghost" data-wish="' + p.id + '" aria-label="Save">' + I.heart + "</button>" +
        "</div>" +
        '<p class="form-note">' + (commerce.pricingPublished
          ? "Made to order. Lead time confirmed at checkout."
          : "This is a concept in development. Add it to a quote request; no payment is taken and availability is unconfirmed.") + "</p>" +
        '<div class="pdp__specs">' + p.specs.map(function (s) {
          return '<div class="spec"><span class="spec__k">' + esc(s.k) + "</span><span>" +
            (s.v ? esc(s.v) : tbd("to be confirmed")) + "</span></div>";
        }).join("") + "</div>" +
        '<div style="margin-top:1.5rem"><h3 class="h3" style="font-size:1.05rem;margin-bottom:.5rem">The idea</h3>' +
          '<p style="color:var(--muted);font-size:.9rem">' + esc(p.story) + "</p></div>" +
        '<div class="card__tags">' + p.tags.map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("") + "</div>" +
      "</div>";

    var crumb = $("#pdpCrumb");
    if (crumb) {
      crumb.innerHTML = '<a href="shop.html">Shop</a><span>/</span><a href="shop.html?cat=' + p.category + '">' +
        esc(p.categoryLabel) + "</a><span>/</span><span>" + esc(p.name) + "</span>";
    }

    var related = D.products.filter(function (x) { return x.id !== p.id; }).slice(0, 3);
    var rg = $("#related");
    if (rg) { rg.innerHTML = related.map(card).join(""); observeReveals(); }
  }

  function initForms() {
    $$("form[data-demo]").forEach(function (f) {
      f.addEventListener("submit", function (e) {
        e.preventDefault();
        var msg = f.querySelector(".form-msg");
        var payload = {};
        new FormData(f).forEach(function (value, name) { payload[name] = value; });
        var inbox = store.get("enquiries", []);
        inbox.unshift({ id: "ENQ-" + Date.now().toString(36).toUpperCase(), date: new Date().toISOString(), type: f.getAttribute("data-kind") || "Enquiry", fields: payload });
        store.set("enquiries", inbox);
        if (msg) {
          msg.classList.add("is-on");
          msg.innerHTML = "<span>Saved in this browser</span><span>Your message is saved locally for this prototype; it has not been sent to macruk.</span>";
        }
        toast("Enquiry saved on this device");
      });
    });

    $$("[data-newsletter-btn]").forEach(function (b) {
      b.addEventListener("click", function () {
        var input = b.parentElement.querySelector("input");
        if (input && input.value) { var subs = store.get("subscribers", []); if (subs.indexOf(input.value) < 0) subs.push(input.value); store.set("subscribers", subs); toast("Saved on this device"); input.value = ""; }
        else toast("Enter an email to preview the flow");
      });
    });

    $$("[data-newsletter]").forEach(function (i) {
      i.addEventListener("keydown", function (e) {
        if (e.key === "Enter") { e.preventDefault(); var b = i.parentElement.querySelector("[data-newsletter-btn]"); if (b) b.click(); }
      });
    });
  }

  function initConfigBindings() {
    $$("[data-cfg]").forEach(function (el) {
      var parts = el.getAttribute("data-cfg").split(".");
      var v = C;
      for (var i = 0; i < parts.length; i++) { v = v ? v[parts[i]] : null; }
      if (v) {
        el.textContent = v;
        var pre = el.getAttribute("data-href-prefix");
        if (pre && el.tagName === "A") el.setAttribute("href", pre + v);
      } else {
        el.innerHTML = tbd(el.getAttribute("data-label") || "to be confirmed");
        if (el.tagName === "A") el.removeAttribute("href");
      }
    });
  }

  function initFaq() {
    $$(".acc__btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var item = btn.closest(".acc__item");
        var open = item.classList.contains("is-open");
        $$(".acc__item", item.parentElement).forEach(function (i) {
          i.classList.remove("is-open");
          var b = i.querySelector(".acc__btn");
          if (b) b.setAttribute("aria-expanded", "false");
        });
        if (!open) { item.classList.add("is-open"); btn.setAttribute("aria-expanded", "true"); }
      });
    });
  }

  function initHeaderState() {
    var h = $("#siteHeader");
    if (!h) return;
    var onScroll = function () { h.classList.toggle("is-stuck", window.scrollY > 12); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ------------------------------------------------------------------ boot */

  function boot() {
    document.body.insertAdjacentHTML("afterbegin", headerMarkup());
    document.body.insertAdjacentHTML("beforeend", footerMarkup() + overlaysMarkup());

    paintCounts();
    initHeaderState();
    initCollections();
    initConfigBindings();
    initForms();
    initFaq();
    initShop();
    initProduct();

    // delegated clicks
    document.addEventListener("click", function (e) {
      var t = e.target.closest("[data-open],[data-close],[data-add],[data-wish],[data-qty],[data-remove],[data-remove-wish],.vcard");
      if (!t) return;

      if (t.hasAttribute("data-open")) {
        var mode = t.getAttribute("data-open");
        if (mode === "search") {
          var sp = $("#searchPanel");
          sp.classList.add("is-open"); sp.setAttribute("aria-hidden", "false");
          document.body.classList.add("is-locked");
          runSearch("");
          setTimeout(function () { $("#searchInput").focus(); }, 120);
        } else openDrawer(mode);
        return;
      }
      if (t.hasAttribute("data-close")) { closeAll(); return; }
      if (t.hasAttribute("data-add")) { addToCart(t.getAttribute("data-add")); return; }
      if (t.hasAttribute("data-wish")) { toggleWish(t.getAttribute("data-wish")); return; }
      if (t.hasAttribute("data-qty")) {
        var id = t.getAttribute("data-id");
        var line = cart.filter(function (l) { return l.id === id; })[0];
        setQty(id, (line ? line.qty : 0) + Number(t.getAttribute("data-qty")));
        return;
      }
      if (t.hasAttribute("data-remove")) { setQty(t.getAttribute("data-remove"), 0); return; }
      if (t.hasAttribute("data-remove-wish")) { toggleWish(t.getAttribute("data-remove-wish")); return; }
      if (t.classList.contains("vcard")) {
        if (t.getAttribute("data-video")) {
          var player = document.getElementById("videoPlayer");
          if (!player) {
            player = document.createElement("div"); player.id = "videoPlayer"; player.className = "video-player";
            player.innerHTML = '<div class="video-player__box"><button class="video-player__close" aria-label="Close video">×</button><video controls playsinline></video><p></p></div>';
            document.body.appendChild(player);
            player.addEventListener("click", function (ev) { if (ev.target === player || ev.target.closest(".video-player__close")) { player.querySelector("video").pause(); player.classList.remove("is-open"); } });
          }
          var v = player.querySelector("video"); v.src = t.getAttribute("data-video"); v.poster = t.getAttribute("data-poster");
          player.querySelector("p").textContent = t.getAttribute("data-title") + " · concept render";
          player.classList.add("is-open"); v.play().catch(function () {});
        } else toast("Video not published yet");
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeAll();
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        var sp = $("#searchPanel");
        sp.classList.add("is-open"); document.body.classList.add("is-locked");
        runSearch(""); setTimeout(function () { $("#searchInput").focus(); }, 100);
      }
    });

    var si = $("#searchInput");
    if (si) si.addEventListener("input", function () { runSearch(si.value); });

    observeReveals();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
