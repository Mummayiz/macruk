/* Browser-local prototype flows. Not a payment, authentication, or backend system. */
(function () {
  "use strict";
  var key = "macruk.";
  function get(k, fb) { try { var v = localStorage.getItem(key + k); return v ? JSON.parse(v) : fb; } catch (_) { return fb; } }
  function set(k, v) { try { localStorage.setItem(key + k, JSON.stringify(v)); } catch (_) {} }
  function esc(v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
  var root = document.getElementById("commerceRoot");
  if (!root) return;
  var page = document.body.getAttribute("data-page");
  var products = window.MACRUK_DATA.products;
  var edits = get("productEdits", {});
  products.forEach(function (p) { if (edits[p.id]) Object.keys(edits[p.id]).forEach(function (k) { p[k] = edits[p.id][k]; }); });

  function selection() {
    var lines = get("cart", []);
    if (!lines.length) return '<p>Your bag is empty. <a class="link-u" href="shop.html">Browse the collection</a></p>';
    return '<ul class="commerce-list">' + lines.map(function (l) {
      var p = products.filter(function (x) { return x.id === l.id; })[0];
      return p ? '<li><img src="' + esc(p.img) + '" alt=""><span><b>' + esc(p.name) + '</b><small>Quantity ' + Number(l.qty) + '</small></span><a href="product.html?id=' + esc(p.id) + '">View</a></li>' : "";
    }).join("") + '</ul><p class="form-note">No prices are published and this request does not create a paid order.</p>';
  }
  function renderCheckout() {
    root.innerHTML = '<div class="commerce-card">' + selection() + '<form data-flow="quote" class="commerce-form"><h2>Contact details</h2><label>Name<input name="name" autocomplete="name" required></label><label>Email<input name="email" type="email" autocomplete="email" required></label><label>Notes<textarea name="notes" rows="4" placeholder="Anything we should know?"></textarea></label><button class="btn btn--primary" type="submit">Send quote request</button><p class="form-note">Saved only in this browser. No email is sent to macruk yet.</p></form><div class="form-msg" role="status"></div></div>';
  }
  function renderAccount() {
    var profile = get("profile", null), orders = get("orders", []);
    root.innerHTML = '<div class="commerce-card">' + (profile ? '<h2>Hello, ' + esc(profile.name) + '</h2><p class="muted">' + esc(profile.email) + '</p><button class="btn btn--ghost" data-signout>Clear local profile</button>' : '<form data-flow="profile" class="commerce-form"><h2>Save a local profile</h2><label>Name<input name="name" autocomplete="name" required></label><label>Email<input name="email" type="email" autocomplete="email" required></label><button class="btn btn--primary">Save on this device</button></form>') + '<h2>Your enquiry history</h2>' + renderOrders(orders.filter(function (o) { return profile && o.email.toLowerCase() === profile.email.toLowerCase(); })) + '<p class="form-note">No password or sensitive information is stored. This browser profile is not an online account.</p></div>';
  }
  function renderOrders(orders) {
    if (!orders.length) return '<p class="muted">No locally stored enquiries yet.</p>';
    return '<ul class="commerce-orders">' + orders.map(function (o) { return '<li><a href="track.html?id=' + encodeURIComponent(o.id) + '"><b>' + esc(o.id) + '</b></a><span>' + esc(o.status) + '</span><small>' + esc(new Date(o.date).toLocaleString()) + '</small></li>'; }).join("") + '</ul>';
  }
  function renderTrack() {
    root.innerHTML = '<div class="commerce-card"><form data-flow="track" class="commerce-form"><label>Reference ID<input name="id" value="' + esc(new URLSearchParams(location.search).get("id") || "") + '" required></label><label>Email used on request<input name="email" type="email" required></label><button class="btn btn--primary">Look up request</button></form><div id="trackResult" class="track-result"></div></div>';
  }
  function renderAdmin() {
    var orders = get("orders", []), enquiries = get("enquiries", []), subscribers = get("subscribers", []), cfg = get("localConfig", {});
    root.innerHTML = '<div class="admin-tabs"><button data-tab="overview">Overview</button><button data-tab="products">Products</button><button data-tab="settings">Contact settings</button><button data-tab="data">Enquiries & export</button></div><section class="commerce-card admin-pane" data-pane="overview"><h2>Local activity</h2><p>' + orders.length + ' quote requests · ' + enquiries.length + ' enquiry forms · ' + subscribers.length + ' newsletter emails</p><p class="form-note">Records exist only in this browser; they are not received by the business.</p><h3>Quote requests</h3>' + renderOrders(orders) + '</section><section class="commerce-card admin-pane" data-pane="products" hidden><h2>Edit concept catalogue</h2><p class="form-note">These local edits do not publish prices or change the source files.</p>' + products.map(function (p) { return '<form data-product="' + esc(p.id) + '" class="commerce-form admin-product"><h3>' + esc(p.id) + '</h3><label>Name<input name="name" value="' + esc(p.name) + '"></label><label>Tagline<input name="tagline" value="' + esc(p.tagline) + '"></label><label>Status<input name="status" value="' + esc(p.status) + '"></label><button class="btn btn--ghost">Save locally</button></form>'; }).join("") + '</section><section class="commerce-card admin-pane" data-pane="settings" hidden><h2>Local contact settings</h2><form data-flow="settings" class="commerce-form"><label>Business email<input name="email" type="email" value="' + esc(cfg.email || "") + '"></label><label>Phone<input name="phone" value="' + esc(cfg.phone || "") + '"></label><button class="btn btn--primary">Save on this device</button></form><p class="form-note">Not public site configuration. To publish confirmed facts, update assets/js/config.js.</p></section><section class="commerce-card admin-pane" data-pane="data" hidden><h2>Enquiries and data</h2><p>' + enquiries.length + ' locally saved forms · ' + subscribers.length + ' newsletter entries</p><button class="btn btn--ghost" data-export>Download local data JSON</button> <button class="btn btn--ghost" data-clear-local>Clear local prototype data</button><p class="form-note">Export contains personal contact details. Store it securely.</p><h3>Recent form enquiries</h3><ul class="commerce-orders">' + enquiries.slice(0, 30).map(function (e) { return '<li><b>' + esc(e.id) + '</b><span>' + esc(e.type) + '</span><small>' + esc(JSON.stringify(e.fields)) + '</small></li>'; }).join("") + '</ul></section>';
    root.querySelectorAll('[data-tab]').forEach(function (b) { b.onclick = function () { root.querySelectorAll('[data-pane]').forEach(function (p) { p.hidden = p.getAttribute('data-pane') !== b.getAttribute('data-tab'); }); }; });
  }
  if (page === "checkout") renderCheckout();
  if (page === "account") renderAccount();
  if (page === "track") renderTrack();
  if (page === "admin") renderAdmin();

  document.addEventListener("submit", function (e) {
    var f = e.target;
    if (f.matches('[data-flow="quote"]')) {
      e.preventDefault(); var fd = new FormData(f), orders = get("orders", []), cart = get("cart", []);
      var order = { id: "MR-" + Date.now().toString(36).toUpperCase(), date: new Date().toISOString(), name: fd.get("name"), email: fd.get("email"), notes: fd.get("notes"), items: cart, status: "Saved locally — not sent" };
      orders.unshift(order); set("orders", orders); set("cart", []);
      root.innerHTML = '<div class="commerce-card"><p class="eyebrow">Request saved on this device</p><h2>Reference ' + esc(order.id) + '</h2><p>Your selection has been stored locally. It has not been sent to macruk and no payment was taken.</p><a class="btn btn--primary" href="track.html?id=' + encodeURIComponent(order.id) + '">View request</a> <a class="btn btn--ghost" href="shop.html">Continue browsing</a></div>';
    }
    if (f.matches('[data-flow="profile"]')) { e.preventDefault(); var fd2 = new FormData(f); set("profile", { name: fd2.get("name"), email: fd2.get("email") }); renderAccount(); }
    if (f.matches('[data-flow="settings"]')) { e.preventDefault(); var fd3 = new FormData(f); set("localConfig", { email: fd3.get("email"), phone: fd3.get("phone") }); f.insertAdjacentHTML("beforeend", '<p class="form-note">Saved in this browser.</p>'); }
    if (f.matches('[data-flow="track"]')) { e.preventDefault(); var fd4 = new FormData(f); var o = get("orders", []).filter(function (x) { return x.id.toLowerCase() === String(fd4.get("id")).trim().toLowerCase() && x.email.toLowerCase() === String(fd4.get("email")).trim().toLowerCase(); })[0]; document.getElementById("trackResult").innerHTML = o ? '<p><b>' + esc(o.id) + '</b> · ' + esc(o.status) + '</p><small>' + esc(new Date(o.date).toLocaleString()) + '</small>' : '<p>No matching local request found.</p>'; }
    if (f.hasAttribute("data-product")) { e.preventDefault(); var id = f.getAttribute("data-product"), fd5 = new FormData(f), all = get("productEdits", {}); all[id] = { name: fd5.get("name"), tagline: fd5.get("tagline"), status: fd5.get("status") }; set("productEdits", all); products.filter(function (p) { return p.id === id; })[0] && Object.assign(products.filter(function (p) { return p.id === id; })[0], all[id]); f.insertAdjacentHTML("beforeend", '<p class="form-note">Saved locally. Reload to apply throughout this page.</p>'); }
  });
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-signout]")) { localStorage.removeItem(key + "profile"); renderAccount(); }
    if (e.target.closest("[data-export]")) { var blob = new Blob([JSON.stringify({ orders: get("orders", []), enquiries: get("enquiries", []), subscribers: get("subscribers", []), profile: get("profile", null) }, null, 2)], { type: "application/json" }); var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "macruk-local-data.json"; a.click(); URL.revokeObjectURL(a.href); }
    if (e.target.closest("[data-clear-local]") && confirm("Clear browser-local orders, enquiries, newsletter entries, and profile?")) { ["orders", "enquiries", "subscribers", "profile", "cart", "wish", "productEdits", "localConfig"].forEach(function (k) { localStorage.removeItem(key + k); }); location.reload(); }
  });
})();
