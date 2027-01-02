/* dadada theme · sections: home page, product page, collection, wishlist */
(function () {
  "use strict";
  var D = window.DD, T = window.DDT.t, $ = D.$, $$ = D.$$, esc = D.esc, money = D.money, reduce = D.reduce;

  // hover photos on cards come after the page has loaded
  addEventListener("load", function () { setTimeout(function () { $$("#best img.life[data-src]").forEach(function (i) { i.src = i.dataset.src; i.removeAttribute("data-src"); }); }, 300); });

  D.section("#hero", function (root) {
    var wide = matchMedia("(min-width: 721px)").matches, vs = $$("video", root), vid = vs.filter(function (v) { return v.classList.contains(wide ? "v-wide" : "v-phone"); })[0] || vs[0];
    if (!vid) return;
    vs.forEach(function (v) { v.hidden = v !== vid; });
    vid.addEventListener("playing", function () { vid.classList.add("on"); });
    if (D.reduce || (navigator.connection && navigator.connection.saveData)) return;
    var start = function () { D.loadVideo(vid); D.play(vid); };
    var idle = function () { if ("requestIdleCallback" in window) requestIdleCallback(start, { timeout: 1500 }); else setTimeout(start, 600); };
    if (document.readyState === "complete") idle(); else addEventListener("load", idle, { once: true }); // the film waits until the page itself has loaded
  });
  D.section("#mani-sec", function (root) {
    var mh = $("#mani", root);
    (function split(node) { [].slice.call(node.childNodes).forEach(function (n) { if (n.nodeType === 3) { var frag = document.createDocumentFragment(); n.textContent.split(/(\s+)/).forEach(function (part) { if (!part) return; if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(part)); else { var sp = document.createElement("span"); sp.className = "wd"; sp.textContent = part; frag.appendChild(sp); } }); n.parentNode.replaceChild(frag, n); } else if (n.nodeType === 1 && n.tagName !== "svg") split(n); }); })(mh);
    var words = $$(".wd", mh);
    function lightWords() { var r = mh.getBoundingClientRect(), vh = innerHeight; var prog = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.25))); var lit = Math.ceil(prog * words.length); words.forEach(function (w, i) { w.classList.toggle("lit", i < lit); }); mh.classList.toggle("done", lit >= words.length); }
    addEventListener("scroll", lightWords, { passive: true }); lightWords();
  });
  D.section("#best", function (root) {
    var modes = $$(".modes [role=tab]", root);
    function mode(b) {
      modes.forEach(function (t) { var on = t === b; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; $("#" + t.getAttribute("aria-controls"), root).hidden = !on; });
      $("#best-h", root).innerHTML = b.dataset.h;
      D.reveal($("#" + b.getAttribute("aria-controls"), root));
    }
    modes.forEach(function (b, i) { b.addEventListener("click", function () { mode(b); }); b.addEventListener("keydown", function (e) { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); var n = modes[1 - i]; n.focus(); mode(n); } }); });

  });
  D.section("#stl", function (root) {
    if (!$(".stl-room", root)) return;
    var track = $("#stlTrack", root), rooms = $$(".stl-room", track), cur = 0, timer, hc = $("#hotCard", root), stl = root, openHot = null;
    function go(n) {
      cur = (n + rooms.length) % rooms.length; track.style.transform = "translateX(" + -100 * cur + "%)";
      rooms.forEach(function (r, k) { var on = k === cur; if (on) r.removeAttribute("aria-hidden"); else r.setAttribute("aria-hidden", "true"); $$(".hot", r).forEach(function (h) { h.tabIndex = on ? 0 : -1; }); });
      $("#stlNum", root).textContent = "0" + (cur + 1) + " / 0" + rooms.length; $("#stlName", root).textContent = rooms[cur].dataset.name; closeHot();
    }
    function auto() { clearInterval(timer); if (!reduce) timer = setInterval(function () { if (!openHot) go(cur + 1); }, 7000); }
    $("#stlPrev", root).addEventListener("click", function () { go(cur - 1); auto(); });
    $("#stlNext", root).addEventListener("click", function () { go(cur + 1); auto(); });
    var sx = null; track.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true }); track.addEventListener("touchend", function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) { go(cur + (dx < 0 ? 1 : -1)); auto(); } sx = null; });
    function closeHot() { if (openHot) openHot.setAttribute("aria-expanded", "false"); openHot = null; hc.hidden = true; }
    track.addEventListener("click", function (e) {
      var h = e.target.closest(".hot"); if (!h) return; e.stopPropagation();
      if (openHot === h) return closeHot(); closeHot(); openHot = h; h.setAttribute("aria-expanded", "true");
      var d = h.dataset;
      hc.innerHTML = '<span class="im"><img src="' + d.img + '" alt=""></span><span><b>' + esc(d.name) + "</b><span>" + (d.fin ? esc(d.fin) + " · " : "") + d.price + '</span><span class="row">' + (d.vid ? '<button type="button" class="btn btn-primary sm" data-add="' + d.vid + '">' + esc(T.addToBag) + "</button>" : '<span class="small muted">' + esc(T.soldOut) + "</span>") + '<a class="link small" href="' + d.url + '">Details</a></span></span>';
      hc.hidden = false;
      var sr = stl.getBoundingClientRect(), hr = h.getBoundingClientRect(), w = hc.offsetWidth, cx = hr.left + hr.width / 2 - sr.left;
      hc.style.left = Math.max(16, Math.min(sr.width - w - 16, cx - w / 2)) + "px";
      var below = hr.top - sr.top < sr.height * 0.5;
      hc.style.top = below ? hr.bottom - sr.top + 10 + "px" : ""; hc.style.bottom = below ? "" : sr.bottom - hr.top + 10 + "px";
      clearInterval(timer);
    });
    document.addEventListener("click", docClose); function docClose(e) { if (openHot && !e.target.closest("#hotCard") && !e.target.closest(".hot")) { closeHot(); auto(); } }
    function escHot(e) { if (e.key === "Escape" && openHot) { var h = openHot; closeHot(); h.focus(); } }
    document.addEventListener("keydown", escHot);
    auto();
  });
  // mix and match: one whole piece per column. The dresser follows the crib until someone picks a dresser,
  // and its finish follows the crib's finish until someone picks a finish.
  D.section("#pair", function (root) {
    var data = JSON.parse($("#pairData", root).textContent), P = data.products, O = { cribs: data.cribs, dressers: data.dressers }, M = data.mates, off = data.off, C = data.combos || [];
    function items() { return SLOTS.map(function (s) { var h = s[2][pick[s[1]]], f = P[h].finishes[fin[s[1]]]; return { h: h, k: slug(f.name), id: f.id, price: f.price }; }); }
    function slug(n) { return n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
    if (!O.cribs.length || !O.dressers.length) return;
    O.cribs.forEach(function (c) { if (O.dressers.indexOf(M[c]) < 0) M[c] = O.dressers[0]; });
    var SLOTS = [["Crib", "c", O.cribs], ["Dr", "d", O.dressers]];
    var pick = { c: 0, d: 0 }, fin = { c: 0, d: 0 }, own = { d: false, f: false };
    function mate() { return O.dressers.indexOf(M[O.cribs[pick.c]]); }
    function mateFinish() {
      var n = P[O.cribs[pick.c]].finishes[fin.c].name, fs = P[O.dressers[pick.d]].finishes;
      var want = /almond/i.test(n) ? "almond milk + walnut" : /walnut/i.test(n) ? "white + walnut" : /^white$/i.test(n) ? "white" : "white + natural";
      var k = fs.findIndex(function (f) { return f.ok && f.name.toLowerCase() === want; });
      return k > -1 ? k : Math.max(0, fs.findIndex(function (f) { return f.ok; }));
    }
    function follow() { if (!own.d && pick.d !== mate()) { pick.d = mate(); own.f = false; } if (!own.f) fin.d = mateFinish(); }
    function shot(k, id, f) { var x = P[id]; return x.finishes[f].mm || x.mm || x.finishes[f].img; }
    // each slot is a track: photos sit side by side on it and a soft spring moves the track, so a press in the
    // middle of a move just carries on. A new finish, or a dresser that follows the crib, fades in place instead.
    var lib = {}, tracks = {};
    function photo(src) {
      var i = lib[src];
      if (!i) {
        i = lib[src] = new Image(); i.alt = ""; i.src = src;
        if (/dd-mm-p-/.test(src)) i.className = "shot";
        i.ready = i.decode ? i.decode().catch(function () {}) : Promise.resolve();
      }
      return i;
    }
    function drop(i) { if (i.fade) { i.fade.cancel(); i.fade = null; } if (i.parentNode) i.parentNode.removeChild(i); }
    function fade(i, on, done) {
      var from = i.fade ? getComputedStyle(i).opacity : on ? 0 : 1, a = i.animate([{ opacity: from }, { opacity: on ? 1 : 0 }], { duration: 420, easing: "ease-in-out", fill: "both" });
      if (i.fade) i.fade.cancel();
      i.fade = a;
      a.onfinish = function () { if (done) done(); else { a.cancel(); i.fade = null; } };
    }
    function place(t) { $$("img", t.el).forEach(function (i) { i.style.transform = i.at === t.pos ? "" : "translate3d(" + (i.at - t.pos) * t.gap + "px,0,0)"; }); }
    function run(t) {
      if (t.raf) return;
      var last = 0;
      t.raf = requestAnimationFrame(function step(now) {
        var W = 10, dt = last ? Math.min(.034, (now - last) / 1000) : .016, d = t.pos - t.to, c = t.v + W * d, e = Math.exp(-W * dt);
        last = now;
        t.pos = t.to + (d + c * dt) * e; t.v = (t.v - W * c * dt) * e;
        var done = Math.abs(t.pos - t.to) < .0008 && Math.abs(t.v) < .01;
        if (done) { t.pos = t.to; t.v = 0; }
        place(t);
        if (done) { t.raf = 0; $$("img", t.el).forEach(function (i) { if (i.at !== t.to) drop(i); }); } else t.raf = requestAnimationFrame(step);
      });
    }
    function show(el, src, dir) {
      var t = tracks[el.id] || (tracks[el.id] = { el: el, pos: 0, v: 0, to: 0, raf: 0, n: 0 }), n = photo(src);
      if (t.src === src) return;
      t.src = src;
      var at = t.n += reduce ? 0 : dir || 0;
      n.ready.then(function () {
        var now = t.src === src, here = $$("img", el).filter(function (i) { return i !== n && i.at === at; });
        if (!now && at === t.n) return;
        if (n.parentNode !== el || n.at !== at) { drop(n); n.at = at; el.appendChild(n); if (here.length && !reduce && n.animate) fade(n, true); }
        else if (n.fade) fade(n, true);
        here.forEach(function (i) { if (reduce || !i.animate) drop(i); else fade(i, false, function () { drop(i); }); });
        if (at === t.n) t.to = at;
        t.gap = el.closest(".mm-col").offsetWidth * .9;
        place(t);
        if (t.pos !== t.to) run(t);
      });
    }
    function pairDraw(moved, dir) {
      var sub = 0;
      follow();
      SLOTS.forEach(function (s) {
        var k = s[1], id = s[2][pick[k]], x = P[id], f = x.finishes[fin[k]], el = $("#mm" + s[0], root), nm = $("#mm" + s[0] + "N", root), sw = $('[data-s="' + k + '"]', root);
        // crib finishes have their own product photo; dressers are only photographed in their first finish
        var src = shot(k, id, fin[k]);
        sub += f.price;
        el.href = nm.href = x.url; nm.textContent = x.full;
        $("#mm" + s[0] + "P", root).textContent = money(f.price);
        if (k === "d") $("#mmNote", root).textContent = x.mm && x.finishes[fin.d].name !== x.mmName ? "Photo shows " + x.mmName : "";
        if (sw.dataset.id !== id) {
          if (sw.dataset.id && !reduce && sw.animate) [nm.parentNode, sw].forEach(function (t) { t.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, easing: "ease-out" }); });
          sw.dataset.id = id; sw.innerHTML = x.finishes.map(function (o, i) { return '<button type="button" class="sw" data-n="' + i + '" aria-label="' + esc(o.name) + '" title="' + esc(o.name) + '" style="background:' + o.sw + '"></button>'; }).join(""); }
        $$("button", sw).forEach(function (b, i) { b.setAttribute("aria-pressed", i === fin[k]); });
        show(el, src, k === moved ? dir : 0);
      });
      var ok = P[O.cribs[pick.c]].finishes[fin.c].ok && P[O.dressers[pick.d]].finishes[fin.d].ok, btn = $("#addSet", root);
      var q = D.quote(items(), off ? [] : C);
      $("#pairWas", root).textContent = off || q.save ? money(sub) : ""; $("#pairNow", root).textContent = money(off ? Math.round(sub * (1 - off / 100)) : q.total);
      btn.disabled = !ok; btn.textContent = ok ? btn.dataset.label : T.soldOut;
    }
    function swap(k, by) {
      var a = k === "c" ? O.cribs : O.dressers, n = a.length;
      pick[k] = (pick[k] + by + n) % n;
      fin[k] = Math.max(0, P[a[pick[k]]].finishes.findIndex(function (f) { return f.ok; })); if (k !== "c") { own.d = pick.d !== mate(); own.f = false; }
      pairDraw(k, by);
    }
    $$(".mm-col", root).forEach(function (c) {
      var k = c.dataset.k, x0 = null, st = $(".mm-st", c);
      c.addEventListener("click", function (e) {
        var a = e.target.closest(".mm-ar"), b = e.target.closest(".sw");
        if (a) swap(k, +a.dataset.go);
        else if (b) { fin[k] = +b.dataset.n; if (k === "d") own.f = true; pairDraw(); }
      });
      st.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
      st.addEventListener("touchend", function (e) { var dx = e.changedTouches[0].clientX - x0; if (x0 !== null && Math.abs(dx) > 45) swap(k, dx < 0 ? 1 : -1); x0 = null; }, { passive: true });
    });
    pairDraw();
    // all the photos are ready before the section is on screen, so no press waits for the network
    var pio = new IntersectionObserver(function (es) {
      if (!es.some(function (e) { return e.isIntersecting; })) return;
      pio.disconnect();
      SLOTS.forEach(function (s) { s[2].forEach(function (id) { photo(shot(s[1], id, 0)); }); });
      O.cribs.forEach(function (id) { P[id].finishes.forEach(function (f, i) { photo(shot("c", id, i)); }); });
    }, { rootMargin: "900px 0px" });
    pio.observe($(".mm-duo", root));
    
    $("#addSet", root).addEventListener("click", function () { D.add(D.quote(items(), off ? [] : C).add); });

  });
  D.section("#homes", function (root) {
    if (!$(".fc", root)) return;
    var fan = $("#fan", root), cards = $$(".fc", fan), N = cards.length, center = Math.min(4, N - 1), inView = false, bar = $("#fanBar", root), row = matchMedia("(max-width: 720px)");
    function rowLayout() {
      var mid = fan.scrollLeft + fan.clientWidth / 2, best = 1e9;
      cards.forEach(function (c, i) { var x = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (x < best) { best = x; center = i; } });
      cards.forEach(function (c, i) {
        c.removeAttribute("aria-hidden"); c.classList.toggle("now", i === center);
        var v = $("video", c); if (!v) return;
        if (inView && !D.reduce && Math.abs(i - center) <= 1) D.loadVideo(v);
        if (inView && !D.reduce && i === center) { var pp = v.play(); if (pp && pp.catch) pp.catch(function () {}); } else v.pause();
      });
      var max = fan.scrollWidth - fan.clientWidth; bar.style.transform = "translateX(" + (max > 0 ? fan.scrollLeft / max : 0) * (N - 1) * 100 + "%)";
    }
    bar.style.width = 100 / N + "%";
    function layout() {
      if (row.matches) { rowLayout(); return; }
      cards.forEach(function (c, i) {
        var d = ((i - center) % N + N + N / 2) % N - N / 2; // -N/2 .. N/2
        c.dataset.d = Math.max(-3, Math.min(3, d));
        c.setAttribute("aria-hidden", Math.abs(d) > 2);
        var v = $("video", c);
        if (v) { if (inView && Math.abs(d) <= 2 && !D.reduce) { D.loadVideo(v); var pp = v.play(); if (pp && pp.catch) pp.catch(function () {}); } else v.pause(); }
      });
    }
    function step(n) { center = (center + 2 * n + N) % N; layout(); }
    $("#fanPrev", root).addEventListener("click", function () { step(-1); });
    $("#fanNext", root).addEventListener("click", function () { step(1); });
    var raf = 0; fan.addEventListener("scroll", function () { if (!raf && row.matches) raf = requestAnimationFrame(function () { raf = 0; rowLayout(); }); }, { passive: true });
    function onRow() { layout(); } row.addEventListener("change", onRow);
    var sx = null; fan.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true }); fan.addEventListener("touchend", function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; if (!row.matches && Math.abs(dx) > 40) step(dx < 0 ? 1 : -1); sx = null; });
    var fio = new IntersectionObserver(function (es) { es.forEach(function (e) { inView = e.isIntersecting; if (inView) { fan.classList.add("in"); countUp(); } layout(); }); }, { threshold: .25 });
    fio.observe(fan); layout();
    function countUp() { var el = $("#homesN", root); if (!el || el.dataset.done || D.reduce) return; el.dataset.done = 1; var t0 = performance.now(); (function st(t) { var k = Math.min(1, (t - t0) / 1500), e = 1 - Math.pow(1 - k, 4); el.textContent = Math.round(+el.dataset.n * e).toLocaleString("en-US"); if (k < 1) requestAnimationFrame(st); })(t0); }
  });
  // film feed: each film loads near the screen and plays while mostly visible; two rows at a time
  D.section("#feedSec", function (root) {
    var tiles = $$(".ft", root), end = $("#feedEnd", root), shown = 0;
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { var v = $("video", e.target); if (e.isIntersecting && e.intersectionRatio > .55 && !D.reduce) { D.loadVideo(v); D.play(v); } else v.pause(); }); }, { threshold: [0, .55, .9] });
    function rows() { return matchMedia("(max-width: 899px)").matches ? 4 : 8; }
    function more() { tiles.slice(shown, shown + rows()).forEach(function (t) { t.hidden = false; io.observe(t); }); shown = Math.min(tiles.length, shown + rows()); $("#feedMsg", root).textContent = shown + " films"; if (shown >= tiles.length) { $("#feedMore", root).hidden = true; var l = $("#feedLink", root); if (l) l.hidden = false; } }
    $("#feedMore", root).addEventListener("click", more);
    more();
  });
  D.section("#toddler", function (root) {
    if (!$(".stage", root)) return;
    var stages = $$(".stage", root), imgs = $$("#todImgs img", root), now = $("#todNow", root), si = 0, sti, picked = false;
    function setStage(n) {
      si = n; stages.forEach(function (s, k) { s.setAttribute("aria-selected", k === n); }); imgs.forEach(function (im, k) { im.classList.toggle("on", k === n); });
      now.innerHTML = "<b>" + $("em", stages[n]).innerHTML + "</b><span>" + $("span", stages[n]).innerHTML + "</span>";
    }
    function autoStage() { clearInterval(sti); if (!reduce && !picked) sti = setInterval(function () { setStage((si + 1) % stages.length); }, 5000); }
    // on a touch screen a choice is final: the photo no longer changes by itself
    function pickStage(k) { if (!matchMedia("(hover:hover)").matches) picked = true; setStage(k); autoStage(); }
    stages.forEach(function (s, k) { s.addEventListener("click", function () { pickStage(k); }); s.addEventListener("mouseenter", function () { if (matchMedia("(hover:hover)").matches) pickStage(k); }); });
    var tp = null, todBox = $("#todImgs", root);
    todBox.addEventListener("touchstart", function (e) { tp = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
    todBox.addEventListener("touchend", function (e) {
      if (!tp) return; var t = e.changedTouches[0], dx = t.clientX - tp[0], dy = t.clientY - tp[1]; tp = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) pickStage(Math.max(0, Math.min(stages.length - 1, si + (dx < 0 ? 1 : -1))));
    });
    var tio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { imgs.forEach(function (im) { im.loading = "eager"; }); autoStage(); } else clearInterval(sti); }); }); tio.observe(root);
    setStage(0);
  });
  /* ---------- product page ---------- */
  D.section("#pdp", function (root) {
    var data = JSON.parse($("#pdpData", root).textContent), vs = data.variants, img = $("#galImg", root), vid = $("#galVid", root), box = $(".gal-thumbs", root), cur = vs.filter(function (v) { return v.id === data.current; })[0] || vs[0], qty = 1;
    var thumbs = $$("[data-g]", box);
    function show(t) {
      thumbs.forEach(function (x) { x.setAttribute("aria-pressed", x === t); });
      var d = t.dataset;
      img.hidden = !!d.video; vid.hidden = !d.video;
      if (d.video) { if (vid.dataset.v !== d.video) { vid.dataset.v = d.video; vid.poster = d.src; vid.src = d.video; } D.play(vid); vid.setAttribute("aria-label", d.alt); } else { vid.pause(); img.src = d.src; img.alt = d.alt; img.classList.toggle("photo", d.fit === "cover"); }
    }
    thumbs.forEach(function (t) { t.addEventListener("click", function () { show(t); }); });
    // the gallery shows the finish in hand plus the pictures that belong to every finish
    function gallery() {
      var n = 0, first = null;
      thumbs.forEach(function (t) { var f = t.dataset.fin, own = !f || f === cur.key, on = own && n < data.max; t.hidden = !on; if (on) n++; if (!first && f === cur.key) first = t; });
      show(first || thumbs.filter(function (t) { return !t.hidden; })[0] || thumbs[0]);
    }
    /* an add-on that comes in the same finish follows the finish picked; two-tone pieces follow their first colour */
    function match() {
      $$(".addon", root).forEach(function (l) {
        var s = $("script", l); if (!s) return;
        var all = JSON.parse(s.textContent).filter(function (x) { return x.ok; }), first = cur.title.split(/ [+\/] /)[0].toLowerCase();
        var v = all.filter(function (x) { return x.k === cur.key; })[0] || all.filter(function (x) { return x.t.toLowerCase() === first; })[0];
        if (!v) return;
        var c = $("[data-addon]", l); c.dataset.addon = v.id; c.dataset.price = v.p;
        $("img", l).src = v.img; $("small", l).textContent = v.t; $(".addon-p", l).textContent = "+" + money(v.p);
      });
    }
    function total() { var t = cur.price * qty; $$("[data-addon]:checked", root).forEach(function (c) { t += +c.dataset.price; }); return t; }
    function draw() {
      $("#pdPrice", root).innerHTML = '<span class="price">' + money(cur.price) + (cur.was > cur.price ? "<s>" + money(cur.was) + "</s>" : "") + "</span>";
      var label = cur.ok ? T.addToBag + " · " + money(total()) : T.soldOut, add = $("#pdAdd", root), sb = $("#sbAdd", root);
      add.textContent = label; add.disabled = !cur.ok; sb.disabled = !cur.ok; sb.textContent = cur.ok ? T.addToBag : T.soldOut;
      var ap = $("#pdAp", root); if (ap) ap.setAttribute("data-amount", (cur.price / 100).toFixed(2));
      $("#sbMeta", root).textContent = (cur.title ? cur.title + " · " : "") + money(cur.price);
      var nm = $("#pdFin", root); if (nm) nm.textContent = cur.title;
      var pre = $("#pdPre", root); if (pre) pre.hidden = !cur.pre;
      $("#pdId", root).value = cur.id;
      var one = $("#pkOne", root); if (one) one.textContent = money(cur.price);
    }
    function pick() {
      var sel = $$("[data-opt]", root).map(function (g) { var b = $('[aria-pressed="true"]', g); return b ? b.dataset.v : g.value; });
      var v = vs.filter(function (x) { return x.options.every(function (o, i) { return o === sel[i]; }); })[0];
      if (!v) return; cur = v; gallery(); match(); draw();
      var u = new URL(location.href); u.searchParams.set("variant", v.id); history.replaceState(null, "", u);
    }
    $$("[data-opt]", root).forEach(function (g) {
      if (g.tagName === "SELECT") { g.addEventListener("change", pick); return; }
      g.addEventListener("click", function (e) { var b = e.target.closest("[data-v]"); if (!b) return; $$("[data-v]", g).forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); pick(); });
    });
    $$("[data-addon]", root).forEach(function (c) { c.addEventListener("change", draw); });
    function add(e) {
      if (e) e.preventDefault(); if (!cur.ok) return;
      var items = [{ id: cur.id, quantity: qty }], pr = {};
      // notes that the pre-order app leaves in the form travel with the piece
      $$('#pdForm [name^="properties["]', root).forEach(function (i) { if (i.value) pr[i.name.slice(11, -1)] = i.value; });
      if (Object.keys(pr).length) items[0].properties = pr; var plan = $('#pdForm [name="selling_plan"]', root); if (plan && plan.value) items[0].selling_plan = plan.value;
      $$("[data-addon]:checked", root).forEach(function (c) { items.push({ id: +c.dataset.addon, quantity: 1 }); });
      D.add(items).then(function () { $$("[data-addon]:checked", root).forEach(function (c) { c.checked = false; }); draw(); });
    }
    // the pre-order app renames the buy button; a finish that is in stock gets its own label back
    new MutationObserver(function () { var b = $("#pdAdd", root); if (!cur.pre && b.textContent.trim() !== (cur.ok ? T.addToBag + " · " + money(total()) : T.soldOut)) draw(); }).observe($("#pdAdd", root), { childList: true, characterData: true, subtree: true });
    $("#pdForm", root).addEventListener("submit", add); $("#sbAdd", root).addEventListener("click", add);
    var sb = $("#stickyBuy", root), seen = {}, sio = new IntersectionObserver(function (es) { es.forEach(function (e) { seen[e.target.id] = [e.isIntersecting, e.boundingClientRect.top < 0]; }); var a = seen.pdAdd, g = seen.galMain, vis = !!a && !a[0] && (a[1] || !!g && !g[0] && g[1]); sb.classList.toggle("on", vis); sb.setAttribute("aria-hidden", !vis); $("#sbAdd", root).tabIndex = vis ? 0 : -1; });
    sio.observe($("#pdAdd", root)); sio.observe($("#galMain", root));
    gallery(); match(); draw();
  });

  /* ---------- collection: Shopify's filters and sorting, without a reload ---------- */
  D.section("#coll", function (root) {
    if (root.hasAttribute("data-own")) {
      var grid = $(".pgrid", root), cards = $$(".pcard", grid), sel = $("#sort", root), f = "";
      function drawOwn() {
        var w = f.split(",").map(function (x) { return x.trim(); }).filter(Boolean), list = cards.slice(), n = 0;
        if (sel.value) list.sort(function (a, b) { return (a.dataset.p - b.dataset.p) * (sel.value === "lo" ? 1 : -1); });
        list.forEach(function (c) { var on = !w.length || w.some(function (x) { return c.dataset.k.indexOf(x) > -1; }); c.hidden = !on; if (on) n++; grid.append(c); });
        $("#collCount", root).textContent = n + " of " + cards.length + " pieces";
      }
      sel.addEventListener("change", drawOwn);
      root.addEventListener("click", function (e) { var b = e.target.closest("button.filter"); if (!b) return; f = b.dataset.f; $$("button.filter", root).forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); drawOwn(); });
      return;
    }
    function load(url) { root.classList.add("busy"); var u = new URL(url, location.href); history.replaceState(null, "", u); u.searchParams.set("section_id", root.dataset.section); fetch(u).then(function (r) { return r.text(); }).then(function (h) { var n = new DOMParser().parseFromString(h, "text/html").querySelector("#coll"); root.replaceWith(n); D.run(n.parentNode); }); }
    var s = $("#sort", root); if (s) s.addEventListener("change", function () { var u = new URL(location.href); u.searchParams.set("sort_by", s.value); u.searchParams.delete("page"); load(u); });
    root.addEventListener("click", function (e) { var a = e.target.closest("a.filter"); if (a) { e.preventDefault(); load(a.href); } });
  });

  /* ---------- journal: filter by subject, twelve at a time ---------- */
  D.section("#journal", function (root) {
    var cards = $$(".jgrid .jcard", root), more = $("#jMore", root), f = "", shown = 12;
    function draw() {
      var list = cards.filter(function (c) { return !f || c.dataset.c === f; });
      cards.forEach(function (c) { c.hidden = true; }); list.slice(0, shown).forEach(function (c) { c.hidden = false; });
      $("#jCount", root).textContent = list.length + " stories"; more.hidden = shown >= list.length;
    }
    $$("button.filter", root).forEach(function (b) { b.addEventListener("click", function () { f = b.dataset.v; shown = 12; $$("button.filter", root).forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); draw(); }); });
    more.addEventListener("click", function () { shown += 12; draw(); }); draw();
  });
  /* ---------- a story: contents on the side, reading line on top ---------- */
  D.section("#story", function (root) {
    var body = $("#artBody", root), prog = $("#artProg", root), toc = $("#artToc", root), hs = $$("h2", body).filter(function (h) { return h.textContent.trim(); }), links = [];
    if (hs.length > 1) hs.forEach(function (h, i) { if (!h.id) h.id = "part-" + (i + 1); var a = document.createElement("a"); a.href = "#" + h.id; a.textContent = h.textContent.trim(); toc.append(a); links.push(a); }); else toc.hidden = true;
    function onS() { var r = body.getBoundingClientRect(), c = -1; prog.style.transform = "scaleX(" + Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight))) + ")"; hs.forEach(function (h, i) { if (h.getBoundingClientRect().top < innerHeight * .3) c = i; }); links.forEach(function (a, i) { a.classList.toggle("on", i === c); }); }
    addEventListener("scroll", onS, { passive: true }); onS();
  });

  /* ---------- wishlist page ---------- */
  D.section("#wishPage", function (root) {
    function draw() {
      var list = D.wish(), grid = $(".pgrid", root); $("#wishEmpty", root).hidden = !!list.length;
      Promise.all(list.map(function (h) { return fetch("/products/" + encodeURIComponent(h) + "?section_id=api-card").then(function (r) { return r.ok ? r.text() : ""; }); })).then(function (h) { grid.innerHTML = h.join(""); D.run(grid); });
    }
    document.addEventListener("dd:wish", draw); draw();
  });
})();
