/* dadada theme · bundle builder, comparison tables, quiz */
// the section loads this file, which can run before dd-core.js: wait for the page, then register ahead of D.run
(function (go) { if (window.DD) go(); else document.addEventListener("DOMContentLoaded", go); })(function () {
  "use strict";
  var D = window.DD, $ = D.$, $$ = D.$$, esc = D.esc, money = D.money;
  if (D.built) return; D.built = 1;
  function low(f) { return f.name ? f.name.toLowerCase() : ""; }

  /* ---------- bundle builder ---------- */
  D.section("#bxPage", function (root) {
    var data = JSON.parse($("#bxData", root).textContent), P = data.products, C = data.combos, KEY = "dd-bundle";
    var sum = $("#bxSum", root), bar = $("#bxBar", root), pos = {};
    var bundle = (function () { try { return (JSON.parse(sessionStorage.getItem(KEY)) || []).filter(function (x) { return P[x.h] && P[x.h].finishes[x.f] && P[x.h].finishes[x.f].ok; }); } catch (e) { return []; } })();
    function items() { return bundle.map(function (x) { var f = P[x.h].finishes[x.f]; return { h: x.h, k: f.k, id: f.id, price: f.price }; }); }
    function find(h, f) { return bundle.findIndex(function (x) { return x.h === h && x.f === f; }); }
    function price(part) { var p = P[part[0]], i = p ? p.finishes.findIndex(function (f) { return f.k === part[1] && f.ok; }) : -1; return i < 0 ? null : { p: p, h: part[0], f: i, price: p.finishes[i].price }; }
    // the best set that one chosen piece belongs to, when the other kind of piece is still missing
    function hint() {
      var best = null;
      C.forEach(function (c) {
        var a = c.parts.map(price); if (!a[0] || !a[1]) return;
        var inn = a.map(function (x) { return find(x.h, x.f) > -1; }); if (inn[0] === inn[1]) return;
        var miss = a[inn[0] ? 1 : 0], save = a[0].price + a[1].price - c.price;
        if (save <= 0 || bundle.some(function (x) { return P[x.h].type === miss.p.type; })) return;
        if (!best || save > best.save) best = { m: miss, save: save };
      });
      return best;
    }
    function draw() {
      try { sessionStorage.setItem(KEY, JSON.stringify(bundle)); } catch (e) {}
      var q = D.quote(items(), C), n = bundle.length, h = hint(), count = n + (n === 1 ? " piece" : " pieces");
      sum.innerHTML = '<div class="bx-sum-in"><h2 class="h4">Your nursery' + (n ? ' <span class="muted">· ' + count + "</span>" : "") + "</h2>" +
        (n ? '<ul class="bx-lines" role="list">' + bundle.map(function (x, i) { var p = P[x.h], f = p.finishes[x.f]; return '<li><span class="bx-li-im' + (f.room ? " room" : "") + '"><img src="' + esc(f.img) + '" alt=""></span><span class="bx-li-tx"><b>' + esc(p.full) + "</b><small>" + esc(f.name) + '</small></span><span class="bx-li-p">' + money(f.price) + '</span><button type="button" class="bx-x" data-bx="' + i + '" aria-label="Remove ' + esc(p.full) + '">×</button></li>'; }).join("") + "</ul>" : '<p class="small muted bx-empty">Your pieces will show up here.</p>') +
        (h ? '<button type="button" class="bx-hint" data-hint>Add the ' + esc(h.m.p.full) + (h.m.p.finishes[h.m.f].name ? " in " + esc(low(h.m.p.finishes[h.m.f])) : "") + " and <b>save " + money(h.save) + "</b></button>" : "") +
        (q.save ? '<div class="sum-row"><span>Separately</span><span class="price">' + money(q.sub) + "</span></div>" + q.sets.map(function (s) { return '<div class="sum-row bx-save"><span>' + esc(s.title) + "</span><span>−" + money(s.save) + "</span></div>"; }).join("") : "") +
        '<div class="sum-row total"><span>Total</span><span class="price">' + money(q.total) + "</span></div>" +
        '<button type="button" class="btn btn-primary block lg" data-go' + (n ? "" : " disabled") + ">Add all to bag</button>" +
        '<p class="small muted" style="text-align:center">Free shipping · 14-day returns</p></div>';
      bar.innerHTML = "<span><b>" + money(q.total) + "</b>" + (q.save ? ' <s class="muted">' + money(q.sub) + "</s>" : "") + '<br><small class="muted">' + count + (q.save ? " · save " + money(q.save) : "") + '</small></span><button type="button" class="btn btn-primary" data-go>Add all to bag</button>';
      bar.classList.toggle("on", n > 0); bar.setAttribute("aria-hidden", n ? "false" : "true"); bar.inert = !n;
      $$(".bx-item", root).forEach(function (li) {
        var on = find(li.dataset.id, pos[li.dataset.id]) > -1;
        li.classList.toggle("in", on); $(".bx-add-l", li).textContent = on ? "Added ✓" : "Add"; $(".bx-add", li).setAttribute("aria-pressed", on);
      });
    }
    function finish(li, f) {
      var h = li.dataset.id, v = P[h].finishes[f]; pos[h] = f;
      $(".bx-im img", li).src = v.img; $(".bx-im", li).classList.toggle("room", v.room); if ($(".bx-fin", li)) $(".bx-fin", li).textContent = v.name; $(".bx-add-p", li).textContent = money(v.price);
      $$(".bx-sw", li).forEach(function (b) { b.setAttribute("aria-pressed", +b.dataset.bf === f); });
      var s = $(".bx-sel", li); if (s) s.value = f;
    }
    root.addEventListener("click", function (e) {
      var t = e.target.closest("button"); if (!t) return;
      var li = t.closest(".bx-item"), h = li && li.dataset.id;
      if (t.dataset.bf) { finish(li, +t.dataset.bf); draw(); }
      else if ("badd" in t.dataset) { var i = find(h, pos[h]); if (i > -1) bundle.splice(i, 1); else bundle.push({ h: h, f: pos[h] }); draw(); }
      else if (t.dataset.bx) { bundle.splice(+t.dataset.bx, 1); draw(); }
      else if ("hint" in t.dataset) { var x = hint(); if (x) { bundle.push({ h: x.m.h, f: x.m.f }); finish($('.bx-item[data-id="' + x.m.h + '"]', root), x.m.f); draw(); } }
      else if ("go" in t.dataset && bundle.length) { t.disabled = true; D.add(D.quote(items(), C).add).then(function (ok) { if (ok) bundle = []; draw(); }); }
    });
    root.addEventListener("change", function (e) { if (e.target.matches(".bx-sel")) { finish(e.target.closest(".bx-item"), +e.target.value); draw(); } });
    $$(".bx-item", root).forEach(function (li) { var h = li.dataset.id, b = bundle.filter(function (x) { return x.h === h; })[0]; pos[h] = +li.dataset.f; if (b) pos[h] = b.f; finish(li, pos[h]); });
    draw();
  });

  /* ---------- comparison ---------- */
  D.section("#cmpPage", function (root) { $("#cmpDiff", root).addEventListener("change", function () { $("#cmp", root).classList.toggle("diff", this.checked); }); });

  /* ---------- quiz ---------- */
  var S = "soho-baby-crib-3-in-1-convertible", L = "lala-3-in-1-convertible-crib", B = "bliss-4-in-1-convertible-crib", SP = "spirit-8-in-1-convertible-crib", J = "jolly-3-in-1-convertible-crib";
  function w() { var o = {}; for (var i = 0; i < arguments.length; i += 2) o[arguments[i]] = arguments[i + 1]; return o; }
  var WHY = {};
  WHY[S] = ["Mid-century lines that suit a lived-in apartment", "Three lives: crib, toddler bed, daybed", "Six finishes, from walnut to washed beech"];
  WHY[L] = ["Narrow slats and nothing extra", "The most accessible crib in the range", "Four finishes, walnut to almond milk"];
  WHY[B] = ["Rounded, low and gentle", "Four lives, ending as a floor bed 6.3 inches off the ground", "Walnut, natural or white + natural"];
  WHY[SP] = ["Starts as a cradle on wheels, right beside your bed", "Eight configurations, every piece in the box", "Rolls from room to room"];
  WHY[J] = ["Sculptural curves that make the room", "Three lives: crib, toddler bed, daybed", "White + natural, the one finish it needs"];
  var Q = [
    ["Where will the crib live?", "Be honest about the square footage.", [["A corner of our bedroom", "At least for the first months.", w(SP, 3, L, 2)], ["A nursery of its own", "A door, a window, a whole room.", w(B, 2, S, 2, J, 1)], ["An open loft", "Light everywhere, very few walls.", w(J, 2, S, 2)], ["We move a lot", "It has to roll with us.", w(SP, 3)]]],
    ["Which one feels like you?", "Go with your gut.", [["Warm mid-century", "Walnut and splayed legs.", w(S, 4)], ["Clean and quiet", "Narrow slats, nothing extra.", w(L, 4)], ["Soft and rounded", "Gentle corners, sits low.", w(B, 4)], ["Sculptural", "Curves you’ll want to touch.", w(J, 4)], ["Clever and compact", "Starts as a cradle on wheels.", w(SP, 4)]]],
    ["How long should it last?", "Every dadada crib converts. Some go further.", [["Through the toddler years", "Crib, toddler bed, daybed.", w(S, 1, L, 1, J, 1)], ["Until they’re five", "A floor bed at the end sounds nice.", w(B, 3, SP, 2)], ["Every stage we can get", "Cradle to floor bed, eight ways.", w(SP, 4)]]],
    ["And the budget for the crib?", "No wrong answers here.", [["Under $500", "", w(L, 3, S, 1)], ["$500 to $700", "", w(S, 2, B, 2, J, 2)], ["$700 and up", "", w(SP, 3)], ["It’s the one piece we splurge on", "", w(SP, 2, J, 2, B, 1)]]]
  ];
  D.section("#quiz", function (root) {
    var data = JSON.parse($("#qzData", root).textContent), P = data.products, C = data.combos, M = data.mates, cribs = Object.keys(M).filter(function (h) { return P[h]; });
    var i = 0, picks = [], body = $("#qzBody", root), moved = false;
    function focus() { if (moved) $("#qzH", body).focus({ preventScroll: true }); window.scrollTo(0, 0); }
    function step() {
      $("#qzBar", root).style.width = i / Q.length * 100 + "%";
      if (i >= Q.length) return result();
      var q = Q[i]; $("#qzStep", root).textContent = "Question " + (i + 1) + " of " + Q.length;
      body.innerHTML = '<h1 class="disp d2" tabindex="-1" id="qzH">' + esc(q[0]) + '</h1><p class="lede qz-lede">' + esc(q[1]) + '</p><div class="qz-opts">' + q[2].map(function (o, k) { return '<button type="button" class="qz-opt" data-o="' + k + '" aria-pressed="' + (picks[i] === k) + '"><b>' + esc(o[0]) + "</b>" + (o[1] ? "<span>" + esc(o[1]) + "</span>" : "") + "</button>"; }).join("") + "</div>" + (i ? '<button type="button" class="link qz-back" data-back>← Back</button>' : "");
      if (moved) focus();
    }
    function ok(h) { return P[h].finishes.filter(function (f) { return f.ok; }); }
    // the crib, the dresser that goes with it, and the finishes: a dadada set when there is one, a close match when not
    function match(c, d) {
      var best = null;
      C.forEach(function (x) {
        if (x.parts[0][0] !== c || x.parts[1][0] !== d) return;
        var a = ok(c).filter(function (f) { return f.k === x.parts[0][1]; })[0], b = ok(d).filter(function (f) { return f.k === x.parts[1][1]; })[0];
        if (a && b && a.price + b.price > x.price && (!best || a.price + b.price - x.price > best.s)) best = { a: a, b: b, s: a.price + b.price - x.price };
      });
      if (best) return best;
      var a = ok(c)[0], tone = /walnut/.test(a.k) ? /walnut/ : /natural|beech/.test(a.k) ? /natural/ : /./;
      return { a: a, b: ok(d).filter(function (f) { return tone.test(f.k); })[0] || ok(d)[0] };
    }
    function result() {
      var score = {}; picks.forEach(function (k, qi) { var x = Q[qi][2][k][2]; Object.keys(x).forEach(function (c) { score[c] = (score[c] || 0) + x[c]; }); });
      var r = cribs.slice().sort(function (a, b) { return (score[b] || 0) - (score[a] || 0); }), top = P[r[0]], next = P[r[1]], dr = P[M[r[0]]];
      var m = dr ? match(r[0], M[r[0]]) : { a: ok(r[0])[0] }, its = [{ h: r[0], k: m.a.k, id: m.a.id, price: m.a.price }]; if (dr) its.push({ h: M[r[0]], k: m.b.k, id: m.b.id, price: m.b.price });
      var q = D.quote(its, C);
      function pick(p, f, role, k) { return '<div class="qz-pick"><span class="qz-pick-im' + (f.room ? " room" : "") + '"><img src="' + esc(f.img) + '" alt=""></span><span class="qz-pick-tx"><small>' + role + "</small><b>" + esc(p.full) + '</b><span class="small">' + (f.name ? esc(f.name) + " · " : "") + money(f.price) + ' · <a href="' + esc(p.url) + "?variant=" + f.id + '">Details</a></span></span><button type="button" class="btn btn-light sm" data-q="' + k + '" aria-label="Add the ' + esc(p.full) + '">Add</button></div>'; }
      $("#qzStep", root).textContent = "Your match";
      body.innerHTML = '<div class="qz-result"><div class="qz-duo"><div class="im' + (m.a.room ? " room" : "") + '"><img src="' + esc(m.a.img) + '" alt="' + esc(top.full) + '"></div>' + (dr ? '<div class="im' + (m.b.room ? " room" : "") + '"><img src="' + esc(m.b.img) + '" alt="' + esc(dr.full) + '"></div>' : "") + '</div><div class="stack" style="--s:20px"><span class="label">Your best fit</span><h1 class="disp d1" tabindex="-1" id="qzH">The <b>' + esc(top.full.replace(/ crib$/i, "")) + '.</b></h1><ul class="qz-why">' + WHY[r[0]].map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" +
        '<div class="qz-picks">' + pick(top, m.a, "Your crib", 0) + (dr ? pick(dr, m.b, "The dresser that goes with it", 1) : "") + "</div>" +
        '<div class="qz-btns"><button type="button" class="btn btn-lime lg" data-q="all">' + (dr ? "Add both" : "Add to bag") + " · " + money(q.total) + (q.save ? "<s>" + money(q.sub) + "</s>" : "") + '</button><button type="button" class="btn btn-light lg" data-again>Start over</button></div>' +
        (q.save ? '<p class="small qz-lede">Together they are the ' + esc(q.sets[0].title) + ", " + money(q.save) + " less than one by one.</p>" : "") +
        (next ? '<p>Close second: <a class="link" href="' + esc(next.url) + '" style="color:#fff">' + esc(next.full) + "</a></p>" : "") + "</div></div>";
      body.onclick = null; root.adds = { all: q.add, 0: [{ id: its[0].id, quantity: 1 }], 1: its[1] ? [{ id: its[1].id, quantity: 1 }] : [] };
      focus();
    }
    root.addEventListener("click", function (e) {
      var t = e.target.closest("button"); if (!t) return; moved = true;
      if (t.dataset.o) { if (root.wait) return; root.wait = 1; picks[i] = +t.dataset.o; $$(".qz-opt", body).forEach(function (b) { b.setAttribute("aria-pressed", b === t); }); setTimeout(function () { root.wait = 0; i++; step(); }, 220); }
      else if ("back" in t.dataset) { i--; step(); }
      else if ("again" in t.dataset) { i = 0; picks = []; step(); }
      else if (t.dataset.q) D.add(root.adds[t.dataset.q]);
    });
    step();
  });
});
