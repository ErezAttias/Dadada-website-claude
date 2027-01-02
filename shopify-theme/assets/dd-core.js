/* dadada theme · core: helpers, bag, wishlist, overlays, header, search, cards */
(function () {
  "use strict";
  var T = window.DDT, D = window.DD = { inits: [] };
  var $ = D.$ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = D.$$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var esc = D.esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  // cents in, the store's own money format out; whole amounts drop the .00
  var money = D.money = function (cents) {
    cents = Math.round(cents);
    var whole = cents % 100 === 0, n = (cents / 100).toLocaleString("en-US", { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 });
    return T.money.replace(/\{\{\s*\w+\s*\}\}/, n);
  };
  /* short name and clean picture of a product, when the theme has them */
  D.slug = function (s) { return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); };
  D.nice = function (handle, title) { var p = T.map && T.map.p[handle]; return (p && p.n) || title; };
  D.clean = function (handle, finish) { var p = T.map && T.map.p[handle], i = p && p.i; if (!i) return ""; var f = finish == null ? Object.keys(i)[0] : D.slug(finish || "default-title"); return i[f] ? T.map.u[i[f]] : ""; };
  D.img = function (u, w) { return u ? u + (u.indexOf("?") > -1 ? "&" : "?") + "width=" + w : ""; };
  D.reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  D.loadVideo = function (v) { if (v.dataset.loaded) return; $$("source", v).forEach(function (s) { s.src = s.dataset.src; }); v.load(); v.dataset.loaded = 1; };
  D.play = function (v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); };
  // every section registers init(root); the theme editor runs it again for the section it reloads
  D.section = function (sel, fn) { D.inits.push([sel, fn]); };
  D.run = function (root) { D.inits.forEach(function (x) { $$(x[0], root).forEach(function (el) { if (el.dataset.ready) return; el.dataset.ready = 1; fn(x[1], el); }); }); function fn(f, el) { try { f(el); } catch (e) { console.error(e); } } D.reveal(root); syncWish(root); };

  /* ---------- overlays: one scrim, focus kept inside, Esc closes ---------- */
  var scrim = $("#scrim"), openEl = null, lastFocus = null;
  function trap(e) {
    if (!openEl || e.key !== "Tab") return;
    var f = $$('a[href], button:not([disabled]), input, select, textarea, summary, [tabindex]:not([tabindex="-1"])', openEl).filter(function (x) { return x.offsetParent !== null; });
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  }
  function openLayer(el, focusSel) {
    if (openEl && openEl !== el) closeLayer(true);
    lastFocus = document.activeElement; openEl = el;
    el.classList.add("open"); scrim.classList.add("on"); document.body.style.overflow = "hidden";
    setTimeout(function () { var t = (focusSel && $(focusSel, el)) || $("button, a, input", el); if (t) t.focus(); }, 60);
  }
  function closeLayer(silent) {
    if (!openEl) return;
    openEl.classList.remove("open"); scrim.classList.remove("on"); document.body.style.overflow = "";
    var mb = $("#menuBtn"); if (mb) mb.setAttribute("aria-expanded", "false");
    openEl = null;
    if (!silent && lastFocus && lastFocus.focus) lastFocus.focus();
  }
  scrim.addEventListener("click", function () { closeLayer(); });

  /* ---------- bag: Shopify's cart, drawn in the drawer ---------- */
  var bag = $("#bag"), cart = T.cart, busy = false;
  function post(url, body) { return fetch(url + ".js", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(body) }).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.description || j.message || T.t.error); return j; }); }); }
  function refresh() { return fetch(T.routes.cart + ".js", { headers: { Accept: "application/json" } }).then(function (r) { return r.json(); }).then(function (c) { cart = c; renderBag(); syncBadges(); return c; }); }
  // items: [{ h, k, id, price }]. Two pieces that are one of the store's own sets go in as that set, when it costs less.
  D.quote = function (items, combos) {
    var left = items.slice(), out = { sub: 0, save: 0, add: [], sets: [] };
    items.forEach(function (x) { out.sub += x.price; });
    for (;;) {
      var best = null;
      combos.forEach(function (c) {
        var got = c.parts.map(function (p) { return left.filter(function (x) { return x.h === p[0] && x.k === p[1]; })[0]; });
        if (!got[0] || !got[1]) return;
        var save = got[0].price + got[1].price - c.price;
        if (save > 0 && (!best || save > best.save)) best = { id: c.id, title: c.title, save: save, got: got };
      });
      if (!best) break;
      left = left.filter(function (x) { return best.got.indexOf(x) < 0; });
      out.sets.push(best); out.save += best.save; out.add.push({ id: best.id, quantity: 1 });
    }
    left.forEach(function (x) { out.add.push({ id: x.id, quantity: 1 }); });
    out.total = out.sub - out.save;
    return out;
  };
  // items: [{ id, quantity, properties }]
  D.add = function (items, opts) {
    if (busy) return Promise.resolve(); busy = true;
    return post(T.routes.add, { items: items }).then(refresh).then(function () { if (!(opts && opts.silent)) openBag(true); return true; }).catch(function (e) { D.toast(e.message); return false; }).then(function (ok) { busy = false; return ok; });
  };
  function change(key, qty) {
    if (busy) return; busy = true; bag.classList.add("busy");
    post(T.routes.change, { id: key, quantity: qty }).then(function (c) { cart = c; renderBag(); syncBadges(); }).catch(function (e) { D.toast(e.message); return refresh(); }).then(function () { busy = false; bag.classList.remove("busy"); });
  }
  function openBag(added) { renderBag(added); openLayer(bag, added ? "#bagFoot .btn-primary" : null); }
  function renderBag(added) {
    var body = $("#bagBody"), foot = $("#bagFoot"), t = T.t;
    if (!cart.item_count) {
      body.innerHTML = '<div class="empty"><p class="h4" style="color:var(--ink)">' + esc(t.empty) + "</p><p>" + esc(t.emptySub) + '</p><a class="btn btn-primary" href="' + T.cribsUrl + '">' + esc(t.shopCribs) + "</a></div>";
      foot.innerHTML = ""; return;
    }
    body.innerHTML = (added ? '<p class="small" role="status" style="color:var(--orange-ink);font-weight:700;margin-bottom:6px">✓ ' + esc(t.added) + "</p>" : "") + cart.items.map(function (l) {
      var props = l.properties ? Object.keys(l.properties).filter(function (k) { return k[0] !== "_" && l.properties[k]; }).map(function (k) { return '<div class="li-meta">' + esc(k) + ": " + esc(l.properties[k]) + "</div>"; }).join("") : "";
      return '<div class="line-item"><a class="li-img" href="' + esc(l.url) + '"><img src="' + esc(D.clean(l.handle, l.variant_title || "") || D.img(l.image, 200)) + '" alt=""></a><div><a class="li-name" href="' + esc(l.url) + '">' + esc(D.nice(l.handle, l.product_title)) + "</a>" + (l.variant_title ? '<div class="li-meta">' + esc(l.variant_title) + "</div>" : "") + props + (l.line_level_discount_allocations || []).map(function (d) { return '<div class="li-meta li-off">' + esc(d.discount_application.title) + " −" + money(d.amount) + "</div>"; }).join("") +
        '<div class="qty" role="group" aria-label="' + esc(l.product_title) + '"><button type="button" data-key="' + esc(l.key) + '" data-q="' + (l.quantity - 1) + '" aria-label="Decrease">−</button><span>' + l.quantity + '</span><button type="button" data-key="' + esc(l.key) + '" data-q="' + (l.quantity + 1) + '" aria-label="Increase">+</button></div> <button type="button" class="li-remove" data-key="' + esc(l.key) + '" data-q="0">' + esc(t.remove) + '</button></div><b class="price">' + money(l.final_line_price) + "</b></div>";
    }).join("");
    var types = cart.items.map(function (l) { return l.handle; }), has = function (re) { return types.some(function (h) { return re.test(h); }); };
    if (has(/convertible/) && !has(/dresser(?!s)|bundle|set$/)) body.insertAdjacentHTML("beforeend", '<a class="bag-set" href="/collections/bundle-save"><b>Add the matching dresser</b><span>Crib and dresser, one set price</span></a>');
    foot.innerHTML = '<div class="sum-row"><span>' + esc(t.subtotal) + '</span><span class="price">' + money(cart.items_subtotal_price) + "</span></div>" +
      (cart.cart_level_discount_applications || []).map(function (d) { return '<div class="sum-row" style="color:var(--orange-ink);font-weight:700"><span>' + esc(d.title) + "</span><span>−" + money(d.total_allocated_amount) + "</span></div>"; }).join("") +
      '<div class="sum-row"><span>' + esc(t.shipping) + "</span><span>" + esc(t.free) + "</span></div>" +
      '<div class="sum-row total"><span>' + esc(t.total) + '</span><span class="price">' + money(cart.total_price) + "</span></div>" +
      '<a class="btn btn-primary block" href="' + T.routes.root.replace(/\/$/, "") + '/checkout">' + esc(t.checkout) + '</a><p class="small muted" style="text-align:center">' + esc(t.note) + "</p>";
  }
  bag.addEventListener("click", function (e) {
    var q = e.target.closest("[data-key]"); if (q) { change(q.dataset.key, +q.dataset.q); return; }
    if (e.target.closest("[data-close-bag]")) closeLayer();
  });

  /* ---------- wishlist, kept in this browser ---------- */
  var KEY = "dd-wish", wish = (function () { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } })();
  D.wish = function () { return wish.slice(); };
  function syncWish(root) { $$("[data-wish]", root).forEach(function (b) { b.setAttribute("aria-pressed", wish.indexOf(b.dataset.wish) > -1); }); }
  function toggleWish(b) {
    var h = b.dataset.wish, i = wish.indexOf(h), on = i < 0;
    if (on) wish.push(h); else wish.splice(i, 1);
    try { localStorage.setItem(KEY, JSON.stringify(wish)); } catch (e) {}
    syncWish(); syncBadges(); b.classList.remove("pop"); void b.offsetWidth; if (on) b.classList.add("pop");
    D.toast(on ? b.dataset.name + " " + T.t.savedTo : T.t.removedFrom);
    document.dispatchEvent(new CustomEvent("dd:wish"));
  }
  function syncBadges() {
    var n = cart.item_count, bc = $("#bagCount"), wc = $("#wishCount");
    if (bc) { bc.textContent = n || ""; bc.classList.toggle("on", n > 0); $("#bagBtn").setAttribute("aria-label", "Bag, " + n + " item" + (n === 1 ? "" : "s")); }
    if (wc) { wc.textContent = wish.length || ""; wc.classList.toggle("on", wish.length > 0); }
  }
  var toastT;
  D.toast = function (msg) { var t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove("on"); }, 3200); };

  /* ---------- product cards ---------- */
  function wakeLife(c) { var l = c && c.querySelector("img.life[data-src]"); if (l) { l.src = l.dataset.src; l.removeAttribute("data-src"); } }
  document.addEventListener("pointerover", function (e) { wakeLife(e.target.closest && e.target.closest(".pcard")); });
  function pickSwatch(b) {
    var card = b.closest(".pcard"), m = $(".pcard-media", card), d = b.dataset;
    $$(".sw", card).forEach(function (x) { var on = x === b; x.setAttribute("aria-checked", on); x.tabIndex = on ? 0 : -1; });
    $(".cut", m).src = d.img; m.classList.toggle("has-cut", !!d.top); m.classList.toggle("is-photo", !d.top); if (d.top) m.style.setProperty("--top", d.top);
    $(".pcard-price", card).innerHTML = b.hasAttribute("data-out") ? esc(T.t.soldOut) : '<span class="price">' + d.price + (d.was ? "<s>" + d.was + "</s>" : "") + "</span>";
    $(".pcard-fin", card).textContent = b.title;
    $$("a[href]", card).forEach(function (a) { a.href = d.url; });
  }
  document.addEventListener("click", function (e) {
    var s = e.target.closest(".pcard .sw"); if (s) { pickSwatch(s); return; }
    var w = e.target.closest("[data-wish]"); if (w) { e.preventDefault(); toggleWish(w); return; }
    var a = e.target.closest("[data-add]"); if (a) { e.preventDefault(); D.add([{ id: +a.dataset.add, quantity: 1 }]); }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { if (openEl) { e.preventDefault(); closeLayer(); } else if (mega && mega.classList.contains("open")) { closeMega(); $("#megaBtn").focus(); } }
    trap(e);
    var b = e.target.closest && e.target.closest(".pcard .sw"); if (!b) return;
    var all = $$(".sw", b.parentNode), k = all.indexOf(b), n = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") n = all[(k + 1) % all.length];
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = all[(k + all.length - 1) % all.length];
    if (n) { e.preventDefault(); n.click(); n.focus(); }
  });

  /* ---------- header ---------- */
  var mega = $("#mega"), closeMega = function () {};
  function wakeImgs(el) { $$("img[data-src]", el).forEach(function (i) { i.src = i.dataset.src; i.removeAttribute("data-src"); }); }
  D.section("#hdr", function (hdr) {
    var btn = $("#megaBtn", hdr), all = $("#mgAll", hdr), all0 = all && [all.href, all.innerHTML], megaT, hoverAt = 0;
    mega = $("#mega", hdr);
    if (btn && mega) {
      var cats = $$(".mg-cat", mega), lists = $$(".mg-grid", mega), intro = $(".mg-intro", mega);
      var reset = function () { cats.forEach(function (x) { x.classList.remove("on"); }); lists.forEach(function (l) { l.hidden = true; }); if (intro) intro.hidden = false; all.href = all0[0]; all.innerHTML = all0[1]; };
      cats.forEach(function (a) {
        var f = function () { var l = $('.mg-grid[data-c="' + a.dataset.c + '"]', mega); if (!l) { reset(); return; } cats.forEach(function (x) { x.classList.toggle("on", x === a); }); lists.forEach(function (x) { x.hidden = x !== l; }); if (intro) intro.hidden = true; all.href = a.href; all.innerHTML = esc(a.dataset.all) + ' <span aria-hidden="true">→</span>'; };
        a.addEventListener("mouseenter", f); a.addEventListener("focus", f);
      });
      var openMega = function () { wakeImgs(mega); clearTimeout(megaT); mega.classList.add("open"); btn.setAttribute("aria-expanded", "true"); hdr.classList.add("mega-on"); };
      closeMega = function () { reset(); mega.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); hdr.classList.remove("mega-on"); };
      btn.addEventListener("click", function () { if (mega.classList.contains("open") && Date.now() - hoverAt > 600) closeMega(); else openMega(); });
      [btn, mega].forEach(function (el) { el.addEventListener("mouseenter", function () { if (matchMedia("(hover:hover)").matches) { if (!mega.classList.contains("open")) hoverAt = Date.now(); openMega(); } }); el.addEventListener("mouseleave", function () { megaT = setTimeout(closeMega, 180); }); });
      document.addEventListener("click", function (e) { if (!e.target.closest("#mega") && !e.target.closest("#megaBtn")) closeMega(); });
    }
    var sheet = $("#sheet"); // the phone menu and the search panel sit next to the header
    $("#menuBtn", hdr).addEventListener("click", function () { wakeImgs(sheet); this.setAttribute("aria-expanded", "true"); openLayer(sheet); });
    sheet.addEventListener("click", function (e) { if (e.target.closest("[data-close-sheet]")) closeLayer(); });
    $("#bagBtn", hdr).addEventListener("click", function (e) { e.preventDefault(); openBag(false); });
    var lastY = scrollY;
    function onScroll() {
      var y = scrollY, over = document.body.classList.contains("home-page");
      hdr.classList.toggle("over", over && y < innerHeight * 0.75);
      hdr.classList.toggle("scrolled", !over || y > 10);
      hdr.classList.toggle("hide", y > 400 && y > lastY + 4 && !(mega && mega.classList.contains("open")));
      if (y < lastY - 4 || y < 400) hdr.classList.remove("hide");
      lastY = y;
    }
    addEventListener("scroll", onScroll, { passive: true }); onScroll(); syncBadges();
    initSearch();
  });
  D.section("#strip", function (el) {
    var m = $$(".strip-msg", el), i = 0;
    if (!D.reduce && m.length > 1) setInterval(function () { m[i].classList.remove("on"); i = (i + 1) % m.length; m[i].classList.add("on"); }, 4000);
  });

  /* ---------- search: Shopify's predictive search ---------- */
  function initSearch() {
    var s = $("#search"), q = $("#q"), res = $("#searchRes"), timer, seq = 0, idle = res.innerHTML;
    $("#searchBtn").addEventListener("click", function (e) { e.preventDefault(); wakeImgs(s); openLayer(s, "#q"); });
    s.addEventListener("click", function (e) { if (e.target.closest("[data-close-search]")) closeLayer(); var g = e.target.closest("[data-sugg]"); if (g) { q.value = g.dataset.sugg; go(); q.focus(); } });
    document.addEventListener("keydown", function (e) { if (e.key === "/" && !/input|textarea|select/i.test(e.target.tagName) && !openEl) { e.preventDefault(); wakeImgs(s); openLayer(s, "#q"); } });
    q.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(go, 220); });
    function go() {
      var v = q.value.trim(), n = ++seq;
      if (v.length < 2) { res.innerHTML = idle; return; }
      fetch(T.routes.search + ".json?q=" + encodeURIComponent(v) + "&resources[type]=product,article&resources[limit]=8&resources[options][unavailable_products]=last").then(function (r) { return r.json(); }).then(function (j) {
        if (n !== seq) return;
        var r = j.resources.results, ps = r.products || [], as = r.articles || [];
        res.innerHTML = (ps.length ? '<p class="label muted" style="margin-bottom:12px">' + esc(T.t.products) + '</p><div class="search-res">' + ps.map(function (p) { return '<a href="' + esc(p.url) + '"><span class="im"><img' + (D.clean(p.handle) ? ' class="ph"' : "") + ' src="' + esc(D.clean(p.handle) || D.img(p.image, 400)) + '" alt="" loading="lazy"></span><b>' + esc(D.nice(p.handle, p.title)) + '</b><span class="small muted">' + (parseFloat(p.price_max) > parseFloat(p.price_min) ? esc(T.t.from) + " " : "") + money(Math.round(parseFloat(p.price_min || p.price) * 100)) + (parseFloat(p.compare_at_price_min) > parseFloat(p.price_min) ? " <s>" + money(Math.round(parseFloat(p.compare_at_price_min) * 100)) + "</s>" : "") + "</span></a>"; }).join("") + "</div>" : "") +
          (as.length ? '<p class="label muted" style="margin:24px 0 12px">' + esc(T.t.stories) + '</p><div class="stack" style="--s:8px">' + as.map(function (a) { return '<a class="link" href="' + esc(a.url) + '">' + esc(a.title) + "</a>"; }).join("") + "</div>" : "") +
          (ps.length || as.length ? '<p class="mt-m"><a class="link" href="' + T.routes.searchPage + "?q=" + encodeURIComponent(v) + '">' + esc(T.t.all) + " →</a></p>" : '<p class="h4">' + esc(T.t.noResults) + " “" + esc(v) + "”.</p>");
      }).catch(function () {});
    }
  }

  /* ---------- footer columns fold on phones ---------- */
  D.section("#ftr", function (f) {
    var mq = matchMedia("(max-width: 720px)"), navs = $$(".ftr-top nav", f);
    navs.forEach(function (n) { var h = $("h3", n), t = h.textContent; h.innerHTML = '<button type="button" class="ftr-tg">' + esc(t) + "</button><span>" + esc(t) + "</span>"; $("button", h).addEventListener("click", function () { var on = n.classList.toggle("ftr-tg-off"); this.setAttribute("aria-expanded", !on); }); });
    function draw() { navs.forEach(function (n) { n.classList.toggle("ftr-tg-off", mq.matches); $("button", n).setAttribute("aria-expanded", !mq.matches); }); f.classList.toggle("is-acc", mq.matches); }
    mq.addEventListener("change", draw); draw();
  });

  /* ---------- reveal on scroll ---------- */
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -6% 0px" }) : null;
  D.reveal = function (root) { $$(".rv:not(.in)", root).forEach(function (el) { if (io) io.observe(el); else el.classList.add("in"); }); };

  document.addEventListener("DOMContentLoaded", function () { renderBag(); D.run(document); syncBadges(); });
  document.addEventListener("shopify:section:load", function (e) { D.run(e.target); });
})();
