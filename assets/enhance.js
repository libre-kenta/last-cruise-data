/* 『豪華客船エデン号』公式サイト 共通演出スクリプト
   埃の粒子／灯りの輪／星屑の瞬き／波／スクロールで灯る／ページ遷移フェード。
   すべて装飾のみ。本文・リンク先には一切干渉しない。 */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ページ最下部に波の区切りを添える（装飾のみ） */
  var waves = document.createElement("div");
  waves.className = "lc-waves";
  waves.setAttribute("aria-hidden", "true");
  document.body.appendChild(waves);

  /* download.html：最初のダウンロード枠を主役として灯す */
  var mainDl = document.querySelector(".dl");
  if (mainDl) mainDl.classList.add("dl-main");

  if (reduceMotion) return; /* 動きを控える設定では、ここまで（静かな装飾のみ） */

  document.documentElement.classList.add("lc-on");

  /* ---------- スクロールで穏やかに灯る ---------- */
  var targets = document.querySelectorAll(
    "h2, .card, .dl, .portrait, table.profile, table.spec, .spoiler, .mini-sprites figure, .screen-note"
  );
  if ("IntersectionObserver" in window && targets.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("rv-in");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -4% 0px" });
    targets.forEach(function (el) {
      el.classList.add("rv");
      io.observe(el);
    });
    /* 万一オブザーバが届かなかった要素も、数秒後には必ず灯す */
    window.setTimeout(function () {
      targets.forEach(function (el) { el.classList.add("rv-in"); });
    }, 3200);
  }

  /* ---------- タイトルまわりの星屑（シャンデリアの粒） ---------- */
  var h1 = document.querySelector("h1");
  if (h1) {
    var sparks = document.createElement("div");
    sparks.className = "lc-sparks";
    sparks.setAttribute("aria-hidden", "true");
    document.body.appendChild(sparks);
    var placeSparks = function () {
      sparks.innerHTML = "";
      var r = h1.getBoundingClientRect();
      var top = r.top + window.scrollY;
      var left = r.left + window.scrollX;
      for (var i = 0; i < 14; i++) {
        var s = document.createElement("span");
        s.className = "lc-spark";
        var x = left - 30 + Math.random() * (r.width + 60);
        var y = top - 26 + Math.random() * (r.height + 56);
        s.style.left = x + "px";
        s.style.top = Math.max(4, y) + "px";
        s.style.setProperty("--d", (3.2 + Math.random() * 3.4).toFixed(2) + "s");
        s.style.setProperty("--dl", (Math.random() * 4).toFixed(2) + "s");
        var sz = 2.5 + Math.random() * 2.5;
        s.style.width = sz + "px";
        s.style.height = sz + "px";
        sparks.appendChild(s);
      }
    };
    placeSparks();
    var rsT;
    window.addEventListener("resize", function () {
      window.clearTimeout(rsT);
      rsT = window.setTimeout(placeSparks, 250);
    });
  }

  /* ---------- ポインタに追随する灯りの輪 ---------- */
  if (finePointer) {
    var halo = document.createElement("div");
    halo.className = "lc-halo";
    halo.setAttribute("aria-hidden", "true");
    document.body.appendChild(halo);
    var tx = window.innerWidth / 2, ty = 180, hx = tx, hy = ty, shown = false;
    document.addEventListener("pointermove", function (e) {
      tx = e.clientX; ty = e.clientY;
      if (!shown) { shown = true; halo.style.opacity = "1"; hx = tx; hy = ty; }
    }, { passive: true });
    document.addEventListener("pointerleave", function () {
      shown = false; halo.style.opacity = "0";
    });
    (function haloLoop() {
      hx += (tx - hx) * 0.07;
      hy += (ty - hy) * 0.07;
      halo.style.transform = "translate(" + hx + "px," + hy + "px)";
      window.requestAnimationFrame(haloLoop);
    })();
  }

  /* ---------- 漂う埃（canvas、控えめな個数） ---------- */
  var canvas = document.createElement("canvas");
  canvas.id = "lc-dust";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);
  var ctx = canvas.getContext("2d");
  var W = 0, H = 0, motes = [];
  var isSmall = window.matchMedia("(max-width: 640px)").matches;
  function dustResize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
    var n = Math.min(isSmall ? 22 : 58, Math.floor(W * H / 26000));
    motes = [];
    for (var i = 0; i < n; i++) {
      motes.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 0.6 + Math.random() * 1.3,
        vx: (Math.random() - 0.5) * 0.14,
        vy: -(0.03 + Math.random() * 0.11),
        ph: Math.random() * Math.PI * 2,
        sp: 0.004 + Math.random() * 0.01
      });
    }
  }
  dustResize();
  var dustRsT;
  window.addEventListener("resize", function () {
    window.clearTimeout(dustRsT);
    dustRsT = window.setTimeout(dustResize, 250);
  });
  (function dustLoop() {
    window.requestAnimationFrame(dustLoop);
    if (document.hidden || !ctx) return;
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < motes.length; i++) {
      var m = motes[i];
      m.ph += m.sp;
      m.x += m.vx + Math.sin(m.ph) * 0.05;
      m.y += m.vy;
      if (m.y < -4) { m.y = H + 4; m.x = Math.random() * W; }
      if (m.x < -4) m.x = W + 4;
      if (m.x > W + 4) m.x = -4;
      var a = 0.10 + 0.13 * (0.5 + 0.5 * Math.sin(m.ph * 1.7));
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(242, 214, 150," + a.toFixed(3) + ")";
      ctx.fill();
    }
  })();

  /* ---------- ページ遷移の短い暗転 ---------- */
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest("a") : null;
    if (!a || a.target || a.hasAttribute("download")) return;
    var href = a.getAttribute("href");
    if (!href || href.charAt(0) === "#" || /^(https?:)?\/\//i.test(href) || /^(mailto|tel):/i.test(href)) return;
    e.preventDefault();
    document.documentElement.classList.add("lc-leave");
    window.setTimeout(function () { window.location.href = a.href; }, 230);
  });
  window.addEventListener("pageshow", function (ev) {
    if (ev.persisted) document.documentElement.classList.remove("lc-leave");
  });
})();
