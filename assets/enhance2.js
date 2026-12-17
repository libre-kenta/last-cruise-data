/* 『豪華客船エデン号』公式サイト 演出スクリプト第2弾
   ヒーロー視差と波紋／再訪の印／章の灯りレール／絞り込みと吹き出し／
   立ち絵の差分／進捗の線と戻る灯り。すべて装飾と操作の補助のみ。
   本文・リンク先・事実には一切干渉しない。 */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  var me = document.querySelector('script[src$="enhance2.js"]');
  var assetBase = me ? me.getAttribute("src").replace(/enhance2\.js$/, "") : "assets/";
  var heroBase = assetBase + "hero/";
  var imgBase = assetBase.replace(/assets\/$/, "images/"); /* ルート直下の images/ */
  if (assetBase.indexOf("../") === 0) imgBase = "../images/";

  /* ---------- 再訪の印（localStorage、装飾のみ） ---------- */
  var visits = 0;
  try {
    visits = parseInt(window.localStorage.getItem("lc-visits") || "0", 10) || 0;
    window.localStorage.setItem("lc-visits", String(visits + 1));
  } catch (e) { /* 保存できない環境では静かに素通り */ }
  if (visits >= 1) document.documentElement.classList.add("lc-return");
  if (visits >= 3) document.documentElement.classList.add("lc-return2");

  /* ---------- スクロール進捗の金の線 ---------- */
  var prog = document.createElement("div");
  prog.className = "lc-progress";
  prog.setAttribute("aria-hidden", "true");
  prog.innerHTML = "<i></i>";
  document.body.appendChild(prog);
  var progBar = prog.firstChild;

  /* ---------- トップへ戻る灯り ---------- */
  var topBtn = document.createElement("button");
  topBtn.type = "button";
  topBtn.className = "lc-top";
  topBtn.setAttribute("aria-label", "トップへ戻る");
  topBtn.textContent = "▲";
  document.body.appendChild(topBtn);
  topBtn.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });

  var ticking = false;
  function onScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var y = window.scrollY || 0;
    progBar.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + "%";
    topBtn.classList.toggle("lc-top-on", y > 420);
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* ---------- 画像の遅延読み込みとフェードイン ---------- */
  var imgs = document.querySelectorAll("img");
  imgs.forEach(function (img, idx) {
    if (idx > 0 && !img.hasAttribute("loading")) img.setAttribute("loading", "lazy");
    img.setAttribute("decoding", "async");
    if (reduceMotion) return;
    img.classList.add("lc-img");
    var done = function () { img.classList.add("lc-img-in"); };
    if (img.complete && img.naturalWidth > 0) done();
    else {
      img.addEventListener("load", done);
      img.addEventListener("error", done);
      window.setTimeout(done, 4000); /* 保険：必ず現れる */
    }
  });

  if (reduceMotion) return; /* 以降の動く演出は、動きを控える設定では入れない */

  /* ============================================================
     トップページ：ヒーロー（レイヤー視差／波紋／星屑）
     ============================================================ */
  var kv = document.querySelector('img[src$="images/key-visual.jpg"]');
  if (kv) {
    var hero = document.createElement("div");
    hero.className = "lc-hero";
    hero.setAttribute("aria-hidden", "true");
    hero.innerHTML =
      '<img class="lc-layer lc-layer-bg" src="' + heroBase + 'hero-bg.webp" alt="">' +
      '<img class="lc-layer lc-layer-fx2" src="' + heroBase + 'hero-sway.webp" alt="">' +
      '<img class="lc-layer lc-layer-chars" src="' + heroBase + 'hero-chars.webp" alt="">' +
      '<img class="lc-layer lc-layer-fx" src="' + heroBase + 'hero-shimmer.webp" alt="">' +
      '<div class="lc-hero-glow"></div>';
    /* 星屑 */
    var sparkN = 16 + (visits >= 1 ? 8 : 0);
    for (var si = 0; si < sparkN; si++) {
      var sp = document.createElement("img");
      sp.className = "lc-hero-spark" + (si >= 16 ? " extra" : "");
      sp.src = heroBase + "hero-sparkle.png";
      var sz = 8 + Math.random() * 16;
      sp.style.width = sz + "px";
      sp.style.height = sz + "px";
      sp.style.left = (Math.random() * 96) + "%";
      sp.style.top = (Math.random() * 70) + "%";
      sp.style.setProperty("--d", (3 + Math.random() * 3.5).toFixed(2) + "s");
      sp.style.setProperty("--dl", (Math.random() * 4).toFixed(2) + "s");
      hero.appendChild(sp);
    }
    var kvWrap = kv.closest("div") || kv;
    kvWrap.parentNode.insertBefore(hero, kvWrap);

    var bgL = hero.querySelector(".lc-layer-bg");
    var chL = hero.querySelector(".lc-layer-chars");
    var fxL = hero.querySelector(".lc-layer-fx");
    var hx = 0, hy = 0, tx2 = 0, ty2 = 0, heroVisible = true;
    if (finePointer) {
      hero.addEventListener("pointermove", function (e) {
        var r = hero.getBoundingClientRect();
        tx2 = ((e.clientX - r.left) / r.width - 0.5) * 2;
        ty2 = ((e.clientY - r.top) / r.height - 0.5) * 2;
      });
      hero.addEventListener("pointerleave", function () { tx2 = 0; ty2 = 0; });
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (en) { heroVisible = en[0].isIntersecting; }).observe(hero);
      }
      (function heroLoop() {
        window.requestAnimationFrame(heroLoop);
        if (!heroVisible) return;
        hx += (tx2 - hx) * 0.05;
        hy += (ty2 - hy) * 0.05;
        bgL.style.transform = "scale(1.06) translate(" + (-hx * 7) + "px," + (-hy * 5) + "px)";
        chL.style.transform = "scale(1.03) translate(" + (hx * 11) + "px," + (hy * 6) + "px)";
        fxL.style.transform = "scale(1.05) translate(" + (hx * 16) + "px," + (hy * 8) + "px)";
      })();
    }
    /* タップ／クリックで灯りの波紋 */
    hero.addEventListener("pointerdown", function (e) {
      var r = hero.getBoundingClientRect();
      var rip = document.createElement("span");
      rip.className = "lc-ripple";
      rip.style.left = (e.clientX - r.left) + "px";
      rip.style.top = (e.clientY - r.top) + "px";
      hero.appendChild(rip);
      window.setTimeout(function () { rip.remove(); }, 1250);
    });

    /* ---------- あらすじ：章の灯りレール ---------- */
    var heads = document.querySelectorAll("h2");
    if (heads.length >= 3) {
      var rail = document.createElement("div");
      rail.className = "lc-rail";
      rail.setAttribute("aria-hidden", "true");
      var dots = [];
      heads.forEach(function (h) {
        var b = document.createElement("button");
        b.type = "button";
        b.addEventListener("click", function () {
          h.scrollIntoView({ behavior: "smooth", block: "start" });
        });
        rail.appendChild(b);
        dots.push({ h: h, b: b });
      });
      document.body.appendChild(rail);
      var rio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          dots.forEach(function (d) {
            if (d.h === en.target) d.b.classList.toggle("lc-on", en.isIntersecting);
          });
        });
      }, { rootMargin: "-30% 0px -55% 0px" });
      dots.forEach(function (d) { rio.observe(d.h); });
    }

    /* 絵本のページに開く気配 */
    document.querySelectorAll('img[src*="book"]').forEach(function (img) {
      img.classList.add("lc-book");
    });
  }

  /* ============================================================
     登場人物一覧：絞り込み／吹き出し／カードの傾き
     ============================================================ */
  var grids = document.querySelectorAll(".grid");
  if (grids.length && document.querySelector(".card")) {
    /* h2 とその直後の .grid を組として扱う */
    var groups = [];
    document.querySelectorAll("h2").forEach(function (h) {
      var g = h.nextElementSibling;
      while (g && !g.classList.contains("grid")) g = g.nextElementSibling;
      if (g) groups.push({ h: h, grid: g, label: h.textContent.trim() });
    });
    if (groups.length >= 2) {
      var bar = document.createElement("div");
      bar.className = "lc-filter";
      var allBtn = document.createElement("button");
      allBtn.type = "button";
      allBtn.textContent = "すべて";
      allBtn.className = "lc-sel";
      bar.appendChild(allBtn);
      var btns = [allBtn];
      groups.forEach(function (grp) {
        var b = document.createElement("button");
        b.type = "button";
        b.textContent = grp.label;
        b.addEventListener("click", function () {
          btns.forEach(function (x) { x.classList.remove("lc-sel"); });
          b.classList.add("lc-sel");
          groups.forEach(function (g2) {
            var show = (g2 === grp);
            g2.h.classList.toggle("lc-filtered-out", !show);
            g2.grid.classList.toggle("lc-filtered-out", !show);
          });
        });
        bar.appendChild(b);
        btns.push(b);
      });
      allBtn.addEventListener("click", function () {
        btns.forEach(function (x) { x.classList.remove("lc-sel"); });
        allBtn.classList.add("lc-sel");
        groups.forEach(function (g2) {
          g2.h.classList.remove("lc-filtered-out");
          g2.grid.classList.remove("lc-filtered-out");
        });
      });
      groups[0].h.parentNode.insertBefore(bar, groups[0].h);
    }

    /* カードの吹き出し（既存の紹介文をそのまま映す） */
    var bubble = document.createElement("div");
    bubble.className = "lc-bubble";
    bubble.setAttribute("aria-hidden", "true");
    document.body.appendChild(bubble);
    document.querySelectorAll(".card a").forEach(function (a) {
      var role = a.querySelector(".role");
      if (!role) return;
      var show = function () {
        var r = a.getBoundingClientRect();
        bubble.textContent = role.textContent;
        bubble.style.left = (r.left + r.width / 2) + "px";
        bubble.style.top = r.top + "px";
        bubble.classList.add("lc-bubble-on");
      };
      var hide = function () { bubble.classList.remove("lc-bubble-on"); };
      a.addEventListener("pointerenter", show);
      a.addEventListener("pointerleave", hide);
      a.addEventListener("focus", show);
      a.addEventListener("blur", hide);
    });

    /* カードの穏やかな傾き */
    if (finePointer) {
      document.querySelectorAll(".card a").forEach(function (a) {
        a.addEventListener("pointermove", function (e) {
          var r = a.getBoundingClientRect();
          var px = (e.clientX - r.left) / r.width - 0.5;
          var py = (e.clientY - r.top) / r.height - 0.5;
          a.style.transform = "perspective(600px) rotateY(" + (px * 7) + "deg) rotateX(" + (-py * 5) + "deg)";
        });
        a.addEventListener("pointerleave", function () { a.style.transform = ""; });
      });
    }
  }

  /* ============================================================
     人物個別ページ：立ち絵の傾き／差分／ミニキャラ
     ============================================================ */
  var portraitImg = document.querySelector(".portrait img");
  if (portraitImg && finePointer) {
    var pw = portraitImg.closest(".portrait");
    if (pw) {
      pw.addEventListener("pointermove", function (e) {
        var r = portraitImg.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        portraitImg.style.transform = "perspective(900px) rotateY(" + (px * 5) + "deg) rotateX(" + (-py * 4) + "deg)";
      });
      pw.addEventListener("pointerleave", function () { portraitImg.style.transform = ""; });
    }
  }

  /* 白蝋・TESLA：最初の立ち絵にホバーで動画へ */
  function hoverSwap(img, gifName) {
    if (!img) return;
    var still = img.getAttribute("src");
    var gif = still.replace(/[^/]+$/, gifName);
    var pre = new Image();
    pre.src = gif;
    var on = function () { img.setAttribute("src", gif); };
    var off = function () { img.setAttribute("src", still); };
    img.addEventListener("pointerenter", on);
    img.addEventListener("pointerleave", off);
    img.addEventListener("focus", on);
    img.addEventListener("blur", off);
  }
  if (/hakuro\.html$/.test(window.location.pathname)) hoverSwap(portraitImg, "hakuro_chase.gif");
  if (/tesla\.html$/.test(window.location.pathname)) hoverSwap(portraitImg, "tesla_motion.gif");

  /* 澪：表情の差分ドット（ゲーム内バストアップ流用） */
  if (/mio\.html$/.test(window.location.pathname) && portraitImg) {
    var variants = [
      portraitImg.getAttribute("src"),
      heroBase + "mio-normal.webp",
      heroBase + "mio-kanashimi.webp",
      heroBase + "mio-nemui.webp",
      heroBase + "mio-jitome.webp"
    ];
    variants.slice(1).forEach(function (v) { var p = new Image(); p.src = v; });
    var expr = document.createElement("div");
    expr.className = "lc-expr";
    var exprBtns = [];
    variants.forEach(function (v, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", "立ち絵 " + (i + 1));
      if (i === 0) b.className = "lc-sel";
      b.addEventListener("click", function () {
        exprBtns.forEach(function (x) { x.classList.remove("lc-sel"); });
        b.classList.add("lc-sel");
        portraitImg.style.opacity = "0";
        window.setTimeout(function () {
          portraitImg.setAttribute("src", v);
          portraitImg.style.opacity = "1";
        }, 180);
      });
      expr.appendChild(b);
      exprBtns.push(b);
    });
    var pwrap = portraitImg.closest(".portrait");
    if (pwrap && pwrap.parentNode) pwrap.parentNode.insertBefore(expr, pwrap.nextSibling);
  }

  /* ミニキャラ：触れると小さく弾む */
  document.querySelectorAll(".mini-sprites figure").forEach(function (fig) {
    fig.addEventListener("pointerenter", function () { fig.classList.add("lc-bob"); });
    fig.addEventListener("pointerleave", function () { fig.classList.remove("lc-bob"); });
    fig.addEventListener("click", function () { fig.classList.toggle("lc-bob"); });
  });

  /* ============================================================
     ダウンロード：主ボタンに小さなベルの音（クリック起点のみ）
     ============================================================ */
  var mainDlLink = document.querySelector(".dl-main > a");
  if (mainDlLink) {
    mainDlLink.addEventListener("click", function () {
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        var ac = new AC();
        var t = ac.currentTime;
        [[1568, 0], [2093, 0.14]].forEach(function (note) {
          var o = ac.createOscillator();
          var g = ac.createGain();
          o.type = "sine";
          o.frequency.value = note[0];
          g.gain.setValueAtTime(0.0001, t + note[1]);
          g.gain.exponentialRampToValueAtTime(0.045, t + note[1] + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, t + note[1] + 0.9);
          o.connect(g); g.connect(ac.destination);
          o.start(t + note[1]); o.stop(t + note[1] + 1);
        });
        window.setTimeout(function () { ac.close(); }, 1600);
      } catch (e) { /* 音が出なくても遷移は妨げない */ }
    });
  }

  /* ============================================================
     痕跡（詳細は伏せる）
     ============================================================ */
  var voidfx = document.createElement("div");
  voidfx.className = "lc-voidfx";
  voidfx.setAttribute("aria-hidden", "true");
  var voidImg = document.createElement("img");
  voidImg.src = imgBase + "shadow.png";
  voidImg.alt = "";
  voidfx.appendChild(voidImg);
  document.body.appendChild(voidfx);
  var voidBusy = false;
  function triggerVoid() {
    if (voidBusy) return;
    voidBusy = true;
    voidfx.classList.add("lc-void-on");
    window.setTimeout(function () {
      voidfx.classList.remove("lc-void-on");
      window.setTimeout(function () { voidBusy = false; }, 800);
    }, 2100);
  }
  var zeroBuf = "";
  document.addEventListener("keydown", function (e) {
    if (e.key !== "0") { zeroBuf = ""; return; }
    zeroBuf += "0";
    if (zeroBuf.length >= 3) { zeroBuf = ""; triggerVoid(); }
  });
  /* 「？」のカード→観測者ページの立ち絵、と続けて3回（遷移をまたいで数える） */
  function countTap() {
    var n = 0;
    try {
      n = (parseInt(window.sessionStorage.getItem("lc-obs") || "0", 10) || 0) + 1;
      if (n >= 3) { window.sessionStorage.removeItem("lc-obs"); triggerVoid(); return; }
      window.sessionStorage.setItem("lc-obs", String(n));
    } catch (e) { /* 数えられない環境では何も起きない */ }
  }
  document.querySelectorAll('.card a[href$="observer.html"]').forEach(function (a) {
    a.addEventListener("click", countTap);
  });
  if (/observer\.html$/.test(window.location.pathname) && portraitImg) {
    portraitImg.addEventListener("click", countTap);
  }
})();
