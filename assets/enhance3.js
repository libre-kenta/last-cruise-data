/* 『豪華客船エデン号』演出スクリプト第3弾
   霧・雨・稲光・舷窓の灯り・灯の円・波紋・カード3D・ミニキャラ散歩・
   ページ遷移の幕・隠し時計。すべて装飾と操作補助のみ。
   本文・リンク先・事実には一切干渉しない。 */
(function () {
  "use strict";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var me = document.querySelector('script[src$="enhance3.js"]');
  var assetBase = me ? me.getAttribute("src").replace(/enhance3\.js$/, "") : "assets/";
  var imgBase = assetBase.replace(/assets\/$/, "images/");
  if (assetBase.indexOf("../") === 0) imgBase = "../images/";
  var mobile = Math.min(window.innerWidth, window.innerHeight) < 760;

  /* ---------- アンビエント層（霧・海面の灯り・舷窓） ---------- */
  var amb = document.createElement("div");
  amb.className = "lc3-ambient"; amb.setAttribute("aria-hidden", "true");
  amb.innerHTML = '<div class="lc3-fog lc3-fog-a"></div><div class="lc3-fog lc3-fog-b"></div>' +
    '<div class="lc3-sea"></div><div class="lc3-flash"></div>' +
    '<div class="lc3-ports lc3-ports-l"></div><div class="lc3-ports lc3-ports-r"></div>';
  document.body.appendChild(amb);
  var flash = amb.querySelector(".lc3-flash");
  var ports = [];
  amb.querySelectorAll(".lc3-ports").forEach(function (col) {
    for (var i = 0; i < 9; i++) {
      var p = document.createElement("span"); p.className = "lc3-port";
      if (Math.random() < .55) p.classList.add("lit");
      col.appendChild(p); ports.push(p);
    }
  });

  /* 見出しの後光と航跡ライン */
  var h1 = document.querySelector("h1");
  if (h1) { var g = document.createElement("span"); g.className = "lc3-h1-glow"; g.setAttribute("aria-hidden", "true"); h1.appendChild(g); }
  document.querySelectorAll("h2").forEach(function (h) {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "lc3-wake"); svg.setAttribute("viewBox", "0 0 600 10");
    svg.setAttribute("preserveAspectRatio", "none"); svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = '<path d="M0 5 Q 75 0 150 5 T 300 5 T 450 5 T 600 5"/>';
    h.appendChild(svg);
  });

  if (reduceMotion) return; /* 以降は動きの演出のみ */

  /* ---------- 雨（軽量Canvas、画面外・非表示時は停止） ---------- */
  var rain = document.createElement("canvas");
  rain.className = "lc3-rain"; rain.setAttribute("aria-hidden", "true");
  amb.appendChild(rain);
  var ctx = rain.getContext("2d"), drops = [], rainOn = true;
  function sizeRain() {
    rain.width = window.innerWidth; rain.height = window.innerHeight;
    var n = mobile ? 42 : 90; drops = [];
    for (var i = 0; i < n; i++) drops.push({
      x: Math.random() * rain.width, y: Math.random() * rain.height,
      l: 9 + Math.random() * 14, v: 7 + Math.random() * 7, o: .08 + Math.random() * .22
    });
  }
  sizeRain();
  var resizeT; window.addEventListener("resize", function () { clearTimeout(resizeT); resizeT = setTimeout(sizeRain, 250); });
  document.addEventListener("visibilitychange", function () { rainOn = !document.hidden; });
  (function rainLoop() {
    requestAnimationFrame(rainLoop);
    if (!rainOn) return;
    ctx.clearRect(0, 0, rain.width, rain.height);
    ctx.lineWidth = 1; ctx.lineCap = "round";
    for (var i = 0; i < drops.length; i++) {
      var d = drops[i];
      ctx.strokeStyle = "rgba(190,210,240," + d.o + ")";
      ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - d.l * .18, d.y + d.l); ctx.stroke();
      d.y += d.v; d.x -= d.v * .18;
      if (d.y > rain.height) { d.y = -20; d.x = Math.random() * (rain.width + 60); }
    }
  })();

  /* ---------- 稲光（まれに・弱く）＋舷窓の明滅 ---------- */
  (function lightning() {
    setTimeout(function () {
      if (!document.hidden) { flash.classList.remove("lc3-flash-go"); void flash.offsetWidth; flash.classList.add("lc3-flash-go"); }
      lightning();
    }, 14000 + Math.random() * 26000);
  })();
  setInterval(function () {
    if (document.hidden || !ports.length) return;
    ports[Math.floor(Math.random() * ports.length)].classList.toggle("lit");
  }, 2600);

  /* ---------- スクロール深度で霧が濃くなる ---------- */
  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var r = max > 0 ? window.scrollY / max : 0;
      document.documentElement.style.setProperty("--lc3-fog", (.22 + r * .18).toFixed(3));
      ticking = false;
    });
  }, { passive: true });

  /* ---------- 灯の円＋タップ波紋・火花 ---------- */
  var lamp = document.createElement("div");
  lamp.className = "lc3-lamp"; lamp.setAttribute("aria-hidden", "true");
  document.body.appendChild(lamp);
  var lx = innerWidth / 2, ly = innerHeight / 3, tx = lx, ty = ly, lampSeen = false;
  window.addEventListener("pointermove", function (e) {
    tx = e.clientX; ty = e.clientY;
    if (!lampSeen) { lampSeen = true; lx = tx; ly = ty; lamp.classList.add("lc3-lamp-on"); }
  }, { passive: true });
  (function lampLoop() {
    requestAnimationFrame(lampLoop);
    lx += (tx - lx) * .09; ly += (ty - ly) * .09;
    lamp.style.transform = "translate(" + lx + "px," + ly + "px)";
  })();
  window.addEventListener("pointerdown", function (e) {
    var ring = document.createElement("span");
    ring.className = "lc3-ring"; ring.style.left = e.clientX + "px"; ring.style.top = e.clientY + "px";
    document.body.appendChild(ring); setTimeout(function () { ring.remove(); }, 950);
    for (var i = 0; i < (mobile ? 5 : 9); i++) {
      var s = document.createElement("span"); s.className = "lc3-spark";
      var a = Math.random() * Math.PI * 2, d = 26 + Math.random() * 46;
      s.style.left = e.clientX + "px"; s.style.top = e.clientY + "px";
      s.style.setProperty("--dx", Math.cos(a) * d + "px");
      s.style.setProperty("--dy", (Math.sin(a) * d - 18) + "px");
      document.body.appendChild(s); setTimeout(function (el) { el.remove(); }, 850, s);
    }
  }, { passive: true });

  /* ---------- カード3Dチルト＋後光追従 ---------- */
  document.querySelectorAll(".card").forEach(function (card) {
    card.addEventListener("pointermove", function (e) {
      if (card.dataset.lc4Freeze === "1") return;
      var r = card.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      card.style.setProperty("--mx", (px * 100) + "%");
      card.style.setProperty("--my", (py * 100) + "%");
      if (finePointer) card.style.transform =
        "perspective(720px) rotateX(" + ((.5 - py) * 7).toFixed(2) + "deg) rotateY(" + ((px - .5) * 9).toFixed(2) + "deg) translateY(-3px)";
    });
    card.addEventListener("pointerleave", function () { card.style.transform = ""; card.classList.remove("lc3-touch"); });
    card.addEventListener("pointerdown", function () { card.classList.add("lc3-touch"); });
  });

  /* ---------- 立ち絵を影が横切る ---------- */
  document.querySelectorAll(".portrait").forEach(function (p) {
    var img = document.createElement("img");
    img.className = "lc3-shadow-drift"; img.src = imgBase + "shadow.png"; img.alt = "";
    img.setAttribute("aria-hidden", "true"); img.loading = "lazy";
    p.appendChild(img);
  });

  /* ---------- ミニキャラが船内を散歩 ---------- */
  var walkers = ["saku", "mio", "mayu", "haruka", "shoko", "soichi", "gen", "kyoichi"];
  function spawnWalker() {
    if (!document.hidden) {
      var w = document.createElement("div");
      w.className = "lc3-walker"; w.setAttribute("aria-hidden", "true");
      var name = walkers[Math.floor(Math.random() * walkers.length)];
      w.style.backgroundImage = "url(" + imgBase + "mini_" + name + "_poses.png)";
      var dur = 16 + Math.random() * 12;
      w.style.animationDuration = dur + "s, .8s";
      document.body.appendChild(w);
      setTimeout(function () { w.remove(); }, dur * 1000 + 400);
    }
    setTimeout(spawnWalker, 9000 + Math.random() * 14000);
  }
  setTimeout(spawnWalker, 3500);

  /* ---------- ページ遷移：灯りの幕 ---------- */
  var curtain = document.createElement("div");
  curtain.className = "lc3-curtain"; curtain.setAttribute("aria-hidden", "true");
  document.body.appendChild(curtain);
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a[href]") : null;
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === "_blank") return;
    var url;
    try { url = new URL(a.href, location.href); } catch (err) { return; }
    if (url.origin !== location.origin || url.pathname === location.pathname) return;
    e.preventDefault();
    curtain.classList.add("lc3-curtain-on");
    setTimeout(function () { location.href = url.href; }, 400);
  });
  window.addEventListener("pageshow", function () { curtain.classList.remove("lc3-curtain-on"); });

  /* ---------- 隠し要素：タイトル5回タップで4:19 ---------- */
  var clock = document.createElement("div");
  clock.className = "lc3-clock"; clock.setAttribute("aria-hidden", "true");
  clock.innerHTML = '<div class="lc3-clock-face"><span class="lc3-hand lc3-hand-h"></span>' +
    '<span class="lc3-hand lc3-hand-m"></span><span class="lc3-clock-pin"></span>' +
    '<span class="lc3-clock-num">4:19</span></div>';
  document.body.appendChild(clock);
  var taps = 0, tapT;
  if (h1) h1.addEventListener("click", function () {
    taps++; clearTimeout(tapT); tapT = setTimeout(function () { taps = 0; }, 1600);
    if (taps >= 5) {
      taps = 0;
      clock.classList.add("lc3-clock-on");
      flash.classList.remove("lc3-flash-go"); void flash.offsetWidth; flash.classList.add("lc3-flash-go");
      setTimeout(function () { clock.classList.remove("lc3-clock-on"); }, 3200);
    }
  });
})();
