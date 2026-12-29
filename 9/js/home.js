/* dadada V8 · home page */
(function () {
  "use strict";
  var V8 = window.V8, D = window.DD, P = V8.P, $ = V8.$, $$ = V8.$$, esc = V8.esc, money = V8.money, svg = V8.svg;

  var RATED = V8.all().filter(function (p) { return p.reviews; }), TOTAL_REVIEWS = RATED.reduce(function (a, p) { return a + p.reviews; }, 0); // every piece, the same count as the reviews page
  var BEST = ["soho", "austin5", "lala", "soho5"]; // picked by the client, in this order
  // best sellers: a photo of each finish on the plaster backdrop, the room for the hover, and the finish shown first
  var R = "media/r/", SHOTS = {
    soho: { f: 0, s: ["soho-natural", "soho-walnut", "soho-white-natural", "soho-white", "soho-almond-walnut", "soho-washed"], life: "soho-h" },
    austin5: { f: 0, s: ["austin5", "austin5", "austin5", "austin5"], life: "austin5-h" },
    lala: { f: 1, s: ["lala-natural", "lala-walnut", "lala-almond", "lala-white"], life: "lala-h" },
    soho5: { f: 0, s: ["soho5", "soho5", "soho5", "soho5", "soho5-black"], life: "soho5-h" }
  };
  function bestCard(id, i) { var x = SHOTS[id], w = function (n) { return R + "b-" + n + ".webp"; }; return V8.card(P[id], { d: i * .06, f: x.f, shots: x.s.map(w), life: w(x.life) }); }
  // on the home page a hover shows the piece in a real room instead of the word
  var LIFE = { soho: "media/mom-soho.webp", bliss: "media/mom-bliss.webp", soho5: "media/mom-dr-soho.webp", bliss6: "media/s-bliss6.webp" };
  var LOGOS = [["brand-1", "Babylist"], ["brand-2", "Target"], ["brand-3", "Amazon"], ["brand-4", "Wayfair"], ["brand-5", "Albee Baby"], ["brand-6", "Modern Nursery"], ["brand-7", "Macklem's"]];
  // [photo, crop, words over the photo on hover, badge icon, title, text, line positions of the two hover words, 1 = has a cutout]
  // the first word is the only one shown on touch screens, so it has to work alone
  var CERTS = [
    ["c-air", "38% 0%", "Breathe easy", "assets/cert-gg.png", "GREENGUARD Gold", "Tested for more than 10,000 chemicals and VOCs, for low emissions in the nursery.", "--t:13%;--bt:70%", 1],
    ["c-beech", "50% 50%", "Strong bones", "assets/cert-tree.png", "European beech", "Kiln-dried solid beech, all the way through. No MDF, particleboard or plastic fillers.", "--t:20%;--bt:72%", 1],
    ["c-safe", "50% 20%", "Safe finish", "assets/cert-leaf.png", "Non-toxic", "Water-based finishes, free of lead, phthalates and formaldehyde.", "--t:62%;--bt:80%", 0],
    ["c-tested", "60% 50%", "Sleep sound", "assets/cert-astm.png", "CPSC and ASTM", "Meets U.S. mandatory crib standards, and exceeds CPSC, ASTM and Health Canada.", "--t:14%;--bt:52%", 0],
    ["c-anchor", "50% 50%", "Steady footing", "media/n/anchor.svg", "Anti-tip kit", "In the box with every dresser we make, to anchor it to the wall.", "--t:17%;--bt:36%", 0]
  ];
  // the V4 "happy homes" reel: films, photos and written reviews side by side
  // [kind, media or stars, caption or quote, product id, by]
  var ROOMS = [
    ["v", "ugc-bliss", "Her nursery reveal", "bliss"],
    ["q", 5, "Assembly was quick and straightforward, and the crib feels incredibly sturdy and well-made.", "soho", "Holly K."],
    ["p", "ugc-soho-photo", "Almond milk + walnut", "soho"],
    ["q", 5, "This is my second nursery using dadada Baby… The Jolly crib is even more beautiful in person.", "jolly", "Leah V. D."],
    ["v", "ugc-soho-build", "Build day, dog supervising", "soho"],
    ["q", 5, "I have this crib in walnut and absolutely love it! … I recommend to friends and will be repurchasing for next baby!", "bliss", "Jade L."],
    ["p", "ugc-bliss6-photo", "Changing station, sorted", "bliss6"],
    ["q", 5, "Even more beautiful in person than it looks online… the assembly instructions were clear and easy to follow.", "lalabig", "Chelsea"],
    ["v", "ugc-jolly", "A jungle nursery", "jolly"],
    ["q", 5, "I love that the crib grows with her as she gets older. The quality is great and it was super easy to put together.", "soho", "Megan"],
    ["v", "ugc-soho-nursery", "Leopard walls, calm crib", "soho"],
    ["q", 5, "We LOVE LOVE LOVE our LaLa crib. Absolutely beautiful, such high quality.", "lala", "Pamela L."],
    ["v", "ugc-lala", "Unboxed and built together", "lala"],
    ["q", 5, "We live in a small apartment, and I love how we managed to fit such a cute setup into our bedroom.", "spirit", "Aziza B."]
  ];
  // per-card size and line positions of the hover words, from the original V8 (--fs in px at a 314px card)
  // the fan: film, review, film, review, film; the arrows move two steps so a film stays in the middle
  var SEQ = (function () { var v = ROOMS.filter(function (r) { return r[0] === "v"; }), q = ROOMS.filter(function (r) { return r[0] === "q"; }), out = []; v.forEach(function (x, i) { out.push(x, q[i % q.length]); }); return out; })();
  // photos for the three stories on the home page; the stories themselves keep their own
  var JPICS = {
    convertible: { hero: "media/r/blog1.webp", pos: "50% 50%", alt: "A walnut Soho crib with a bare fitted sheet, against a wall of painted stars" },
    sohocolors: { hero: "media/r/blog2.webp", pos: "50% 50%", alt: "A mother-to-be holding a record in a music room, a white and natural Soho crib behind her" },
    safety101: { hero: "media/r/blog3.webp", pos: "50% 50%", alt: "A mother-to-be on the floor unpacking a toy rabbit beside a natural Soho crib, a dog asleep next to her" }
  };
  var STAGES = [["stage4-1", "A mother with cropped copper hair and a striped rugby shirt leans into a natural Soho crib, laughing, her hand on her newborn", "Newborn", "The mattress platform lowers as they learn to stand.", "Crib · included"], ["stage4-2", "The same crib as a toddler bed with a half rail; her curls are chin length now and she makes a funny face as her copper haired toddler reaches for a toy car", "Toddler", "One side comes off so they can climb in on their own.", "Conversion kit · $120"], ["stage4-3", "The same crib as a day bed; her copper curls are long now and her son, with the same copper hair and freckles, leans into her giggling at a picture book", "Day bed", "No rails at all. A seat for reading together.", "Same kit · nothing extra"]];

  var CATS = [["cribs", "Cribs", "room-soho-brownstone.webp", "crib"], ["dressers", "Dressers", "s-soho5.webp", "dresser"], ["kids", "Toddler &amp; kids", "stl-kids.webp", "kids"], ["sets", "Nursery sets", "mom-dr-soho.webp", null]];

  V8.pages.home = function () {
    var soho = P.soho, soho5 = P.soho5, setSub = soho.finishes[0].price + soho5.finishes[0].price, setTot = setSub * .85;
    var faq = D.faqs[0].items.concat(D.faqs[1] ? D.faqs[1].items.slice(0, 1) : []);
    var html =
      // hero
      '<section data-mod="hero" class="hero" aria-label="Introduction">' +
        '<div class="hero-media"><img src="media/n/hero8-poster.webp" alt="" fetchpriority="high"><video id="heroVid" muted loop playsinline preload="none" poster="media/n/hero8-poster.webp" aria-label="A dadada film: expectant mothers, partners and friends at home with their cribs and dressers"><source data-src="media/n/hero8-m.webm" data-src-wide="media/n/hero9.webm" type="video/webm"><source data-src="media/n/hero8-m.mp4" data-src-wide="media/n/hero9.mp4" type="video/mp4"></video></div>' +
        '<div class="wrap hero-in">' +
          '<h1 class="disp d1"><span class="ln">Bring your <b>personality.</b></span><span class="ln">We’ll bring <b>the crib.</b></span></h1>' +
          '<div class="hero-foot"><div class="hero-cta"><p class="lede">Italian made cribs, made from solid beechwood. <br>Designed to look as good as the home around them.</p>' +
          '<a class="btn btn-lime lg" href="#/cribs">Shop cribs <span class="ar" aria-hidden="true">→</span></a></div><span class="rating">' + V8.stars(5) + (Math.floor(RATED.reduce(function (a, p) { return a + p.reviews * +p.rating; }, 0) / TOTAL_REVIEWS * 10) / 10).toFixed(1) + " · " + TOTAL_REVIEWS + ' reviews</span></div>' +
        "</div>" +
      "</section>" +
      // retailers
      '<section data-mod="logos" class="logos" aria-label="Also sold at"><div class="logos-row">' + [0, 1].map(function (k) { return LOGOS.map(function (l) { return '<img src="assets/' + l[0] + '.png" alt="' + (k ? "" : l[1]) + '"' + (k ? ' aria-hidden="true"' : "") + ' loading="lazy">'; }).join(""); }).join("") + "</div></section>" +
      // manifesto
      '<section data-mod="mani" class="sec mani-sec"><div class="wrap mani"><div><h2 id="mani">A room without a <em>crib</em> <br>is not a <em>nursery</em>, <br>and a nursery without <br><em>you</em> isn’t your child’s <br><span class="nowrap"><em>home</em>.</span></h2></div><div class="mani-img rv"><img src="media/r/mani.webp" alt="A mother-to-be lifting a linocut print of a swallow at her worktable, a natural crib, a white Soho dresser and a sleeping dog behind her" loading="lazy"></div></div></section>' +
      // best sellers
      '<section data-mod="best" class="sec" id="best" aria-labelledby="best-h"><div class="wrap">' +
        '<div class="sec-head"><h2 class="disp d2 c-orange" id="best-h" aria-live="polite">Shop <b>best sellers.</b></h2>' +
        '<div class="seg modes" role="tablist" aria-label="Browse by"><button type="button" role="tab" aria-selected="true" aria-controls="bestPanel" data-mode="best" data-h="Shop <b>best sellers.</b>">Shop bestsellers</button><button type="button" role="tab" aria-selected="false" aria-controls="catPanel" data-mode="cats" data-h="Shop by <b>category.</b>" tabindex="-1">Categories</button></div></div>' +
        '<div id="bestPanel" role="tabpanel"><div class="pgrid" id="bestGrid">' + BEST.map(bestCard).join("") + "</div></div>" +
        '<div id="catPanel" role="tabpanel" hidden><div class="pgrid">' + CATS.map(function (c) { return '<a class="ccard" href="#/' + c[0] + '"><span class="ccard-im"><img src="media/' + c[2] + '" alt="" loading="lazy"></span><span class="ccard-body"><b class="ccard-name">' + c[1] + '</b></span></a>'; }).join("") + "</div></div>" +
      "</div></section>" +
      // shop the look
      '<section data-mod="look" class="stl" id="stl" aria-roledescription="carousel" aria-labelledby="stl-h">' +
        '<div class="stl-head"><h2 class="sr" id="stl-h">Shop the look</h2><p>Pick a dot to see the piece</p></div>' +
        '<div class="stl-track" id="stlTrack">' + D.looks.map(function (l, i) {
          return '<div class="stl-room" role="group" aria-roledescription="slide" aria-label="' + (i + 1) + " of " + D.looks.length + ": " + esc(l.name) + '"' + (i ? ' aria-hidden="true"' : "") + '><picture>' + (l.imgM ? '<source media="(max-width: 720px)" srcset="' + l.imgM + '">' : "") + '<img src="' + l.img + '" alt="' + esc(l.alt) + '" loading="lazy"></picture><div class="hots' + (l.cls ? " " + l.cls : "") + '">' +
            l.items.map(function (it, j) { var p = P[it.id]; return p ? '<button type="button" class="hot" style="--x:' + it.x + "%;--y:" + it.y + "%;--mx:" + (it.mx || it.x) + "%;--my:" + (it.my || it.y) + '%" data-look="' + i + '" data-item="' + j + '" aria-label="' + esc(p.full) + '" aria-expanded="false"' + (i ? ' tabindex="-1"' : "") + "></button>" : ""; }).join("") + "</div></div>";
        }).join("") + "</div>" +
        '<div class="hot-card" id="hotCard" hidden></div>' +
        '<div class="stl-ui"><span class="stl-cap" aria-live="polite"><span class="n" id="stlNum">01 / 0' + D.looks.length + '</span><span id="stlName">' + esc(D.looks[0].name) + '</span></span><div class="stl-arrows"><button type="button" class="round" id="stlPrev" aria-label="Previous room">' + svg.left + '</button><button type="button" class="round" id="stlNext" aria-label="Next room">' + svg.right + "</button></div></div>" +
      "</section>" +
      // certifications
      '<section data-mod="safe" class="sec" id="safe" aria-labelledby="safe-h"><div class="wrap">' +
        '<div class="sec-head"><div><h2 class="disp d2 c-orange" id="safe-h">Made safe,<br><b>made to last.</b></h2></div><div class="stack" style="--s:14px;max-width:44ch"><p class="lede">Every dadada crib is built by hand from solid beech, then tested by the people whose job is to be picky.</p><a class="link" href="#/safety">See our safety standards <span aria-hidden="true">→</span></a></div></div>' +
        '<ul class="certs-row" role="list">' + CERTS.map(function (c, i) { var w = c[2].split(" "), st = ' style="object-position:' + c[1] + '" loading="lazy">'; return '<li class="cert rv" style="--d:' + i * .07 + 's;' + c[6] + '"><div class="cert-arch"><img class="cert-pic" src="media/' + (c[0] === "c-anchor" ? "n/" : "r/") + c[0] + '.webp" alt=""' + st + '<span class="cert-big" aria-hidden="true"><span class="w1">' + w[0] + '</span>' + (c[7] ? '<img class="cert-cut" src="media/r/' + c[0] + '-cut.webp" alt=""' + st : "") + '<span class="w2">' + w[1] + '</span></span></div><span class="cert-mark"><img src="' + c[3] + '" alt=""></span><h3>' + c[4] + '</h3><p>' + c[5] + "</p></li>"; }).join("") + "</ul>" +
        '<p class="scroll-hint">Swipe for more ' + svg.right.replace("<svg", '<svg width="16" height="16"') + "</p>" +
      "</div></section>" +
      // nursery set offer
      '<section data-mod="set" class="sec" aria-labelledby="set-h"><div class="wrap">' +
        '<div class="pair rv" id="pair">' +
          '<div class="pair-top"><h2 class="disp d2 c-orange" id="set-h">The matching pair.<br><b>15% off both.</b></h2></div>' +
          '<div class="mm-duo">' + [["Crib", "c", "crib"], ["Dr", "d", "dresser"]].map(function (s) {
            return '<div class="mm-col" role="group" aria-label="Pick a ' + s[2] + '" data-k="' + s[1] + '">' +
              '<div class="mm-st"><button type="button" class="mm-ar" data-go="-1" aria-label="Previous ' + s[2] + '">' + svg.left + '</button><a class="mm-it" id="mm' + s[0] + '" tabindex="-1" aria-hidden="true"></a><button type="button" class="mm-ar" data-go="1" aria-label="Next ' + s[2] + '">' + svg.right + "</button></div>" +
              '<p class="mm-nm" aria-live="polite"><a id="mm' + s[0] + 'N"></a> <span id="mm' + s[0] + 'P"></span></p>' +
              '<div class="swatches" role="group" aria-label="' + s[2] + ' finish" data-s="' + s[1] + '"></div>' + (s[1] === "d" ? '<p class="mm-note" id="mmNote"></p>' : "") + "</div>";
          }).join("") + "</div>" +
          '<div class="mm-buy"><p class="pair-price"><b id="pairNow"></b><s id="pairWas"></s></p><button type="button" class="btn btn-primary" id="addSet">Add the set</button></div>' +
        "</div>" +
      "</div></section>" +
      // 10,000 homes
      '<section data-mod="homes" class="sec homes bg-paper" id="homes" aria-labelledby="homes-h"><div class="wrap homes-head"><h2 class="disp d2 c-orange" id="homes-h">+<span id="homesN">10,000</span> homes<br><b>made room for Dadada.</b></h2><a class="award" href="' + V8.url(P.soho) + '"><img src="assets/cert-babylist.png" alt=""><span><b>Best Modern Crib, 2023</b>The Soho crib, named by Babylist</span></a></div>' +
        '<div class="fan" id="fan" role="region" aria-roledescription="carousel" aria-label="Films and reviews from dadada homes">' + SEQ.map(function (r, i) {
          var p = P[r[3]];
          if (r[0] === "q") return '<figure class="fc q' + (i % 4 === 1 ? " lime" : "") + '" data-i="' + i + '">' + V8.stars(r[1]) + "<blockquote>“" + esc(r[2]) + '”</blockquote><figcaption><b>' + esc(r[4]) + '</b><a href="' + V8.url(p) + '" tabindex="-1">' + esc(p.full) + "</a></figcaption></figure>";
          return '<figure class="fc v" data-i="' + i + '"><video muted loop playsinline preload="none" poster="media/' + r[1] + '.webp" aria-label="' + esc(r[2]) + '"><source data-src="media/v/' + r[1] + '.webm" type="video/webm"><source data-src="media/v/' + r[1] + '.mp4" type="video/mp4"></video></figure>';
        }).join("") + "</div>" +
        '<div class="fan-nav"><button type="button" class="icon-btn" id="fanPrev" aria-label="Previous">' + svg.left + '</button><button type="button" class="icon-btn" id="fanNext" aria-label="Next">' + svg.right + "</button></div>" +
        '<div class="fan-bar" aria-hidden="true"><i id="fanBar"></i></div>' +
      "</section>" +
      // toddler stages
      '<section data-mod="toddler" class="sec" id="toddler" aria-labelledby="tod-h"><div class="wrap tod">' +
        '<div class="tod-imgs rv" id="todImgs">' + STAGES.map(function (s, i) { return '<img class="' + (i ? "" : "on") + '" src="media/n/' + s[0] + '.webp" alt="' + s[1] + '" loading="lazy">'; }).join("") + "</div>" +
        '<div><h2 class="disp d2 c-orange" id="tod-h">Bought once.<br><b class="nowrap">Slept in for years.</b></h2><p class="lede mt-m">A dadada crib changes as your child does. Add the $120 conversion kit and it becomes a toddler bed, then a day bed: the same solid wood from the first night to the first big-kid bed.</p>' +
        '<div class="stages" role="tablist" aria-label="Crib stages">' + STAGES.map(function (s, i) { return '<button type="button" class="stage" role="tab" aria-selected="' + !i + '" data-stage="' + i + '"><b>' + s[2] + "</b><em>" + s[4] + "</em><span>" + s[3] + "</span></button>"; }).join("") + "</div>" +
        '<p class="tod-now" id="todNow" aria-live="off"></p>' +
        '<div class="row mt-m" style="--s:18px"><a class="btn btn-primary" href="#/cribs">Shop convertible cribs</a></div></div>' +
      "</div></section>" +
      // journal
      '<section data-mod="journal" class="sec info" aria-labelledby="jr-h"><div class="wrap"><div class="sec-head"><h2 class="disp d2 c-orange" id="jr-h">Read up. <b>Rest easy.</b></h2><a class="link" href="#/journal">All stories</a></div><div class="jgrid scroll">' +
        D.journal.slice(0, 3).map(function (j, i) { return V8.jcard(Object.assign({}, j, JPICS[j.id]), i); }).join("") + "</div></div>" +
      // faq, in the same white section as the journal
      '<div class="wrap faqblock"><div class="stack" style="--s:10px"><h3 class="fq-h" id="fq-h">Good questions,<br><b class="nowrap">honest answers.</b></h3><p class="muted">Mattresses, conversions, delivery:<br>what parents ask us before they buy.</p></div>' +
        '<div class="acc">' + faq.map(function (x) { return "<details><summary>" + esc(x.q) + '</summary><div class="acc-body">' + esc(x.a) + "</div></details>"; }).join("") + "</div></div></section>" +
      // social-style film feed: two rows, a Load more button adds two more
      '<section data-mod="feed" class="sec feed-sec" aria-labelledby="feed-h"><div class="wrap"><div class="sec-head"><h2 class="disp d2 c-orange" id="feed-h">Scroll <b>their nurseries.</b></h2><a class="link" href="https://instagram.com/dadadababyusa" target="_blank" rel="noopener">@dadadababyusa</a></div>' +
        '<div class="feed" id="feed"></div><div class="feed-end" id="feedEnd"><button class="btn btn-secondary" type="button" id="feedMore">Load more</button><span class="sr" id="feedMsg" aria-live="polite"></span></div></div></section>' +
      // quiz band
      '<section data-mod="quiz" class="bg-orange quizband" aria-labelledby="qz-h">' +
        '<h2 class="disp d2" id="qz-h">Not sure <b>which crib?</b></h2><p>Four quick questions about your space and style.</p><a class="btn btn-lime lg" href="#/quiz">Take the 60-second quiz</a></section>';
    return { home: true, html: html, after: homeAfter };
  };

  V8.jcard = function (j, i) { return '<article class="jcard rv" style="--d:' + (i || 0) * .07 + 's"><div class="im"><img src="' + j.hero + '" alt="' + esc(j.alt) + '" style="object-position:' + (j.pos || "50% 50%") + '" loading="lazy"></div><div class="meta"><span class="chip line">' + esc(j.cat) + "</span><span>" + j.read + ' min read</span></div><h3><a href="#/journal/' + j.id + '">' + esc(j.title) + "</a></h3></article>"; };

  function loadVideo(v) { if (v.dataset.loaded) return; var wide = matchMedia("(min-width: 721px)").matches; $$("source", v).forEach(function (s) { s.src = wide && s.dataset.srcWide ? s.dataset.srcWide : s.dataset.src; }); v.load(); v.dataset.loaded = 1; }
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // module order: the client's flow by default; ?order=best,mani,homes,... in the address tries another
  var ORDER = ["hero", "logos", "best", "mani", "homes", "look", "safe", "set", "toddler", "journal", "feed", "quiz"];
  function reorder(root) {
    var q = (location.search.match(/[?&]order=([^&#]+)/) || [])[1], want = q ? decodeURIComponent(q).split(",") : ORDER;
    if (want.indexOf("hero") < 0) want.unshift("hero");
    var mods = {}; $$("[data-mod]", root).forEach(function (m) { if (m.parentNode === root) mods[m.dataset.mod] = m; });
    want.forEach(function (k) { if (mods[k]) { root.appendChild(mods[k]); delete mods[k]; } });
    Object.keys(mods).forEach(function (k) { mods[k].hidden = true; root.appendChild(mods[k]); }); // left out of a custom order: hidden
  }
  V8.homeOrder = ORDER;

  function homeAfter(root) {
    reorder(root);
    // hero film: load after first paint, show once it plays
    var vid = $("#heroVid", root);
    if (!reduce && !(navigator.connection && navigator.connection.saveData)) {
      var startHero = function () { loadVideo(vid); vid.play().catch(function () {}); };
      var idle = function () { if ("requestIdleCallback" in window) requestIdleCallback(startHero, { timeout: 1500 }); else setTimeout(startHero, 600); };
      if (document.readyState === "complete") idle(); else addEventListener("load", idle, { once: true }); // the film waits until the page itself has loaded
    }
    vid.addEventListener("playing", function () { vid.classList.add("on"); });

    // hover photos on the best sellers come after the page has loaded
    var wakeLife = function () { setTimeout(function () { $$("img.life[data-src]", root).forEach(function (i) { i.src = i.dataset.src; i.removeAttribute("data-src"); }); }, 300); };
    if (document.readyState === "complete") wakeLife(); else addEventListener("load", wakeLife, { once: true });

    // manifesto: words light up as it scrolls through
    var mh = $("#mani", root);
    (function split(node) { [].slice.call(node.childNodes).forEach(function (n) { if (n.nodeType === 3) { var frag = document.createDocumentFragment(); n.textContent.split(/(\s+)/).forEach(function (part) { if (!part) return; if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(part)); else { var sp = document.createElement("span"); sp.className = "wd"; sp.textContent = part; frag.appendChild(sp); } }); n.parentNode.replaceChild(frag, n); } else if (n.nodeType === 1 && n.tagName !== "svg") split(n); }); })(mh);
    var words = $$(".wd", mh);
    function lightWords() { var r = mh.getBoundingClientRect(), vh = innerHeight; var prog = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.25))); var lit = Math.ceil(prog * words.length); words.forEach(function (w, i) { w.classList.toggle("lit", i < lit); }); mh.classList.toggle("done", lit >= words.length); }
    addEventListener("scroll", lightWords, { passive: true }); lightWords();
    V8.onLeave(function () { removeEventListener("scroll", lightWords); });

    // the section switches between best sellers and categories
    var modes = $$(".modes [role=tab]", root);
    function mode(b) {
      modes.forEach(function (t) { var on = t === b; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; $("#" + t.getAttribute("aria-controls"), root).hidden = !on; });
      $("#best-h", root).innerHTML = b.dataset.h;
      V8.reveal($("#" + b.getAttribute("aria-controls"), root));
    }
    modes.forEach(function (b, i) { b.addEventListener("click", function () { mode(b); }); b.addEventListener("keydown", function (e) { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); var n = modes[1 - i]; n.focus(); mode(n); } }); });

    // shop the look carousel + hotspots
    var track = $("#stlTrack", root), rooms = $$(".stl-room", track), cur = 0, timer, hc = $("#hotCard", root), stl = $("#stl", root), openHot = null;
    function go(n) {
      cur = (n + rooms.length) % rooms.length; track.style.transform = "translateX(" + -100 * cur + "%)";
      rooms.forEach(function (r, k) { var on = k === cur; r.toggleAttribute("aria-hidden", !on); $$(".hot", r).forEach(function (h) { h.tabIndex = on ? 0 : -1; }); });
      $("#stlNum", root).textContent = "0" + (cur + 1) + " / 0" + rooms.length; $("#stlName", root).textContent = D.looks[cur].name; closeHot();
    }
    function auto() { clearInterval(timer); if (!reduce) timer = setInterval(function () { if (!openHot) go(cur + 1); }, 7000); }
    $("#stlPrev", root).addEventListener("click", function () { go(cur - 1); auto(); });
    $("#stlNext", root).addEventListener("click", function () { go(cur + 1); auto(); });
    var sx = null; track.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true }); track.addEventListener("touchend", function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) { go(cur + (dx < 0 ? 1 : -1)); auto(); } sx = null; });
    function closeHot() { if (openHot) openHot.setAttribute("aria-expanded", "false"); openHot = null; hc.hidden = true; }
    track.addEventListener("click", function (e) {
      var h = e.target.closest(".hot"); if (!h) return; e.stopPropagation();
      if (openHot === h) return closeHot(); closeHot(); openHot = h; h.setAttribute("aria-expanded", "true");
      var it = D.looks[+h.dataset.look].items[+h.dataset.item], p = P[it.id], f = 0;
      if (it.finish) p.finishes.forEach(function (x, i) { if (x.k === it.finish) f = i; });
      hc.innerHTML = '<span class="im"><img src="' + p.finishes[f].img + '" alt=""></span><span><b>' + esc(p.full) + "</b><span>" + esc(p.finishes[f].name) + " · " + money(p.finishes[f].price) + '</span><span class="row"><button type="button" class="btn btn-primary sm" data-add="' + p.id + '" data-f="' + f + '">Add to bag</button><a class="link small" href="' + V8.url(p) + '">Details</a></span></span>' + V8.wishBtn(p, "hot-wish");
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
    V8.onLeave(function () { clearInterval(timer); document.removeEventListener("click", docClose); document.removeEventListener("keydown", escHot); });

    // set offer
    // mix and match: one whole piece per column. The dresser follows the crib (D.sets) until someone picks a dresser,
    // and its finish follows the crib's finish until someone picks a finish.
    var SLOTS = [["Crib", "c", D.order.cribs], ["Dr", "d", D.order.dressers]];
    var pick = { c: D.order.cribs.indexOf("soho"), d: 0 }, fin = { c: 0, d: 0 }, own = { d: false, f: false };
    function mate() { return D.order.dressers.indexOf(D.sets[D.order.cribs[pick.c]]); }
    function mateFinish() {
      var n = P[D.order.cribs[pick.c]].finishes[fin.c].name, fs = P[D.order.dressers[pick.d]].finishes;
      var want = /almond/i.test(n) ? "Almond Milk + Walnut" : /walnut/i.test(n) ? "White + Walnut" : n === "White" ? "White" : "White + Natural";
      return Math.max(0, fs.findIndex(function (f) { return f.name === want; }));
    }
    function follow() { if (!own.d && pick.d !== mate()) { pick.d = mate(); own.f = false; } if (!own.f) fin.d = mateFinish(); }
    function shot(k, id, f) { return "media/n/" + (k === "c" && f ? "p-" + id + "-" + P[id].finishes[f].k : id) + ".webp?v=2"; }
    // each slot is a track: photos sit side by side on it and a soft spring moves the track, so a press in the
    // middle of a move just carries on. A new finish, or a dresser that follows the crib, fades in place instead.
    var lib = {}, tracks = {};
    function photo(src) {
      var i = lib[src];
      if (!i) {
        i = lib[src] = new Image(); i.alt = ""; i.src = src;
        if (/\/p-/.test(src)) i.className = "shot";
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
        el.href = nm.href = V8.url(x); nm.textContent = x.full;
        $("#mm" + s[0] + "P", root).textContent = money(f.price);
        if (k === "d") $("#mmNote", root).textContent = fin.d ? "Photo shows " + x.finishes[0].name : "";
        if (sw.dataset.id !== id) {
          if (sw.dataset.id && !reduce && sw.animate) [nm.parentNode, sw].forEach(function (t) { t.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, easing: "ease-out" }); });
          sw.dataset.id = id; sw.innerHTML = x.finishes.map(function (o, i) { return '<button type="button" class="sw" data-n="' + i + '" aria-label="' + esc(o.name) + '" title="' + esc(o.name) + '" style="background:' + o.sw + '"></button>'; }).join(""); }
        $$("button", sw).forEach(function (b, i) { b.setAttribute("aria-pressed", i === fin[k]); });
        show(el, src, k === moved ? dir : 0);
      });
      $("#pairWas", root).textContent = money(sub); $("#pairNow", root).textContent = money(sub * .85, true);
    }
    function swap(k, by) {
      var a = k === "c" ? D.order.cribs : D.order.dressers, n = a.length;
      pick[k] = (pick[k] + by + n) % n;
      if (k === "c") fin.c = 0; else { own.d = pick.d !== mate(); own.f = false; }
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
      D.order.cribs.forEach(function (id) { P[id].finishes.forEach(function (f, i) { photo(shot("c", id, i)); }); });
    }, { rootMargin: "900px 0px" });
    pio.observe($(".mm-duo", root));
    V8.onLeave(function () { pio.disconnect(); });
    $("#addSet", root).addEventListener("click", function () { V8.add(D.order.cribs[pick.c], fin.c, 1, { silent: true }); V8.add(D.order.dressers[pick.d], fin.d, 1); });

    // homes: fan opens and films play only while on screen
    var fan = $("#fan", root), cards = $$(".fc", fan), N = cards.length, center = 4, inView = false, bar = $("#fanBar", root), row = matchMedia("(max-width: 720px)");
    function rowLayout() {
      var mid = fan.scrollLeft + fan.clientWidth / 2, best = 1e9;
      cards.forEach(function (c, i) { var x = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (x < best) { best = x; center = i; } });
      cards.forEach(function (c, i) {
        c.removeAttribute("aria-hidden"); c.classList.toggle("now", i === center);
        var v = $("video", c); if (!v) return;
        if (inView && !reduce && Math.abs(i - center) <= 1) loadVideo(v);
        if (inView && !reduce && i === center) { var pp = v.play(); if (pp && pp.catch) pp.catch(function () {}); } else v.pause();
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
        if (v) { if (inView && Math.abs(d) <= 2 && !reduce) { loadVideo(v); var pp = v.play(); if (pp && pp.catch) pp.catch(function () {}); } else v.pause(); }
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
    function countUp() { var el = $("#homesN", root); if (!el || el.dataset.done || reduce) return; el.dataset.done = 1; var t0 = performance.now(); (function st(t) { var k = Math.min(1, (t - t0) / 1500), e = 1 - Math.pow(1 - k, 4); el.textContent = Math.round(10000 * e).toLocaleString("en-US"); if (k < 1) requestAnimationFrame(st); })(t0); }
    V8.onLeave(function () { fio.disconnect(); row.removeEventListener("change", onRow); });

    // film feed: each film loads near the screen and plays while mostly visible; two rows at a time
    var FEED = ROOMS.filter(function (r) { return r[0] === "v"; }).map(function (r) { return [r[1], r[2], r[3]]; })
      .concat([["v-soho", "The Soho, up close", "soho"], ["v-lala", "LaLa in natural", "lala"], ["v-spirit", "Spirit, crib to bed", "spirit"], ["v-jolly", "Jolly's curves", "jolly"]]);
    var feed = $("#feed", root), fEnd = $("#feedEnd", root), shown = 0, MAXF = 24;
    var fplay = new IntersectionObserver(function (es) { es.forEach(function (e) { var v = $("video", e.target); if (e.isIntersecting && e.intersectionRatio > .55 && !reduce) { loadVideo(v); var pp = v.play(); if (pp && pp.catch) pp.catch(function () {}); } else v.pause(); }); }, { threshold: [0, .55, .9] });
    function more(n) {
      var html = "";
      for (var k = 0; k < n && shown < MAXF; k++, shown++) {
        var f = FEED[shown % FEED.length], pr = P[f[2]];
        html += '<figure class="ft"><video muted loop playsinline preload="none" poster="media/' + f[0] + '.webp" aria-label="' + esc(f[1]) + '"><source data-src="media/v/' + f[0] + '.webm" type="video/webm"><source data-src="media/v/' + f[0] + '.mp4" type="video/mp4"></video><figcaption><span>' + esc(f[1]) + '</span><a href="' + V8.url(pr) + '">Shop ' + esc(pr.name) + ' <span aria-hidden="true">→</span></a></figcaption></figure>';
      }
      feed.insertAdjacentHTML("beforeend", html);
      $$(".ft:not([data-o])", feed).forEach(function (t) { t.dataset.o = 1; fplay.observe(t); });
      $("#feedMsg", root).textContent = shown + " films";
      if (shown >= MAXF) fEnd.innerHTML = '<a class="btn btn-primary" href="https://instagram.com/dadadababyusa" target="_blank" rel="noopener">See more on Instagram</a>';
    }
    function rows() { return matchMedia("(max-width: 899px)").matches ? 4 : 8; }
    $("#feedMore", root).addEventListener("click", function () { more(rows()); });
    // nothing loads until the visitor nears the feed
    var fstart = new IntersectionObserver(function (es) { if (!es[0].isIntersecting) return; fstart.disconnect(); more(rows()); }, { rootMargin: "800px 0px" });
    fstart.observe(feed.parentNode);
    V8.onLeave(function () { fplay.disconnect(); fstart.disconnect(); });

    // toddler stages: click, hover, swipe on the photo (touch) or auto-advance
    var stages = $$(".stage", root), imgs = $$("#todImgs img", root), now = $("#todNow", root), si = 0, sti, picked = false;
    function setStage(n) {
      si = n; stages.forEach(function (s, k) { s.setAttribute("aria-selected", k === n); }); imgs.forEach(function (im, k) { im.classList.toggle("on", k === n); });
      now.innerHTML = "<b>" + STAGES[n][4] + "</b><span>" + STAGES[n][3] + "</span>";
    }
    function autoStage() { clearInterval(sti); if (!reduce && !picked) sti = setInterval(function () { setStage((si + 1) % 3); }, 5000); }
    // on a touch screen a choice is final: the photo no longer changes by itself
    function pickStage(k) { if (!matchMedia("(hover:hover)").matches) picked = true; setStage(k); autoStage(); }
    stages.forEach(function (s, k) { s.addEventListener("click", function () { pickStage(k); }); s.addEventListener("mouseenter", function () { if (matchMedia("(hover:hover)").matches) pickStage(k); }); });
    var tp = null, todBox = $("#todImgs", root);
    todBox.addEventListener("touchstart", function (e) { tp = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
    todBox.addEventListener("touchend", function (e) {
      if (!tp) return; var t = e.changedTouches[0], dx = t.clientX - tp[0], dy = t.clientY - tp[1]; tp = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) pickStage(Math.max(0, Math.min(2, si + (dx < 0 ? 1 : -1))));
    });
    var tio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { imgs.forEach(function (im) { im.loading = "eager"; }); autoStage(); } else clearInterval(sti); }); }); tio.observe($("#toddler", root));
    setStage(0);
    V8.onLeave(function () { clearInterval(sti); tio.disconnect(); });
  }

  V8.route("", V8.pages.home);
})();
