/* mm.js : 「旅」タブ（ui2.js の後に読む） - 下のタブの一番左（概要の左）に「旅」を足し、サイトを開いたときはこのタブから始める - サイトを開くたびにオープニングを流す（動きを減らす設定の端末では流さない） - 斜めに傾いた角丸の大きなカード（各日の写真）を、指やホイールで1枚ずつ送る。Day 4 の次は Day 1 に戻り、どこまでも続く ページのスクロールは使わず、画面に固定した舞台の上でカードを動かす（参考サイトと同じ作り。なめらかに追従して止まる） - 触らずにいると、4.5秒ごとに次の1枚へ自動で送る（触っている間・送った直後は待つ） - 左上と右下の丸い写真は、カードと一緒に中の写真が縦に流れて切り替わる - 上の「okinawa」は消えない。押せるのは丸い矢印ボタンだけ（その日の予定へ）。1枚送るたびに色が替わる - ＋ボタンはタブの上に移し、タブを横いっぱいに使う 写真は hero フォルダに置く（day1.jpg、day1-a.jpg、day1-b.jpg …）。 まだ置いていない写真は、国土地理院の航空写真で代わりに表示する。 */

(function () {
  if (!window.pg || !window.days || !window.go || !window.SEC || !window.page) return;
  var RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var D2R = Math.PI / 180;
  /* each day: title, aerial fallback for the card, lens spots (aerial fallback + glow color) */ var DAYS =
    [
      {
        t: "宜野湾と海中道路",
        lat: 26.27,
        lng: 127.735,
        z: 14,
        lens: [
          [26.3317, 127.9292, "#5fd0e4"],
          [26.2684, 127.7282, "#ffb347"],
        ],
      },
      {
        t: "古宇利島と水族館",
        lat: 26.695,
        lng: 128.02,
        z: 14,
        lens: [
          [26.6935, 128.0235, "#ffcf5a"],
          [26.6938, 127.8784, "#7fd8ff"],
        ],
      },
      {
        t: "瀬底のシュノーケル",
        lat: 26.65,
        lng: 127.868,
        z: 15,
        lens: [
          [26.6506, 127.8647, "#c49bff"],
          [26.644, 127.876, "#5fe0c0"],
        ],
      },
      {
        t: "首里城と国際通り",
        lat: 26.2178,
        lng: 127.71,
        z: 15,
        lens: [
          [26.2178, 127.7149, "#ff9b90"],
          [26.2152, 127.6898, "#ffd36e"],
        ],
      },
    ];
  var N = DAYS.length,
    NAME = "旅";
  var PHOTO = function (i, k) {
    return "hero/day" + (i + 1) + (k == null ? "" : "-" + "ab".charAt(k)) + ".jpg";
  };
  var merc = function (lat) {
    var r = lat * D2R;
    return Math.log(Math.tan(r) + 1 / Math.cos(r));
  };
  /* a canvas made from aerial photo tiles around a point (cols x rows tiles at zoom z) */ var tiles =
    function (lat, lng, z, cols, rows) {
      var n = 1 << z,
        fx = ((lng + 180) / 360) * n,
        fy = ((1 - merc(lat) / Math.PI) / 2) * n;
      var x0 = Math.floor(fx - cols / 2),
        y0 = Math.floor(fy - rows / 2);
      var C = document.createElement("canvas");
      C.width = cols * 256;
      C.height = rows * 256;
      var g = C.getContext("2d");
      g.fillStyle = "#cfe6f2";
      g.fillRect(0, 0, C.width, C.height);
      var url = function (zz, xx, yy) {
        return (
          "https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/" + zz + "/" + xx + "/" + yy + ".jpg"
        );
      };
      var jobs = [];
      for (var x = 0; x < cols; x++)
        for (var y = 0; y < rows; y++)
          (function (x, y) {
            jobs.push(
              new Promise(function (ok) {
                /* some sea tiles come back black: then use the tile one zoom out, enlarged */ var dark =
                  function () {
                    try {
                      var d = g.getImageData(x * 256, y * 256, 256, 256).data,
                        s = 0;
                      for (var i = 0; i < d.length; i += 64) s += d[i] + d[i + 1] + d[i + 2];
                      return s / (d.length / 64) / 3 < 18;
                    } catch (e) {
                      return false;
                    }
                  };
                var parent = function () {
                  var X = x0 + x,
                    Y = y0 + y,
                    pm = new Image();
                  pm.crossOrigin = "anonymous";
                  pm.onload = function () {
                    g.drawImage(
                      pm,
                      (X & 1) * 128,
                      (Y & 1) * 128,
                      128,
                      128,
                      x * 256,
                      y * 256,
                      256,
                      256,
                    );
                    if (dark()) {
                      g.fillStyle = "#1f6f9f";
                      g.fillRect(x * 256, y * 256, 256, 256);
                    }
                    ok();
                  };
                  pm.onerror = ok;
                  pm.src = url(z - 1, X >> 1, Y >> 1);
                };
                var im = new Image();
                im.crossOrigin = "anonymous";
                im.onload = function () {
                  g.drawImage(im, x * 256, y * 256);
                  if (dark()) parent();
                  else ok();
                };
                im.onerror = parent;
                im.src = url(z, x0 + x, y0 + y);
              }),
            );
          })(x, y);
      return Promise.all(jobs).then(function () {
        return { c: C, cx: (fx - x0) * 256, cy: (fy - y0) * 256, span: 120 };
      });
    };
  /* a photo from the hero folder, cover-fitted into a canvas; null when the file is not there */ var photo =
    function (src, w, h) {
      return new Promise(function (ok) {
        var im = new Image();
        im.onload = function () {
          var C = document.createElement("canvas");
          C.width = w;
          C.height = h;
          var s = Math.max(w / im.naturalWidth, h / im.naturalHeight),
            dw = im.naturalWidth * s,
            dh = im.naturalHeight * s;
          C.getContext("2d").drawImage(im, (w - dw) / 2, (h - dh) / 2, dw, dh);
          ok({ c: C, cx: w / 2, cy: h / 2, span: w * 0.36 });
        };
        im.onerror = function () {
          ok(null);
        };
        im.src = src;
      });
    };
  /* fisheye, drawn once: the middle is magnified, the rim is squeezed */ var fisheye = function (
    S,
    cv,
  ) {
    var g = cv.getContext("2d"),
      N2 = cv.width,
      R = N2 / 2,
      data;
    try {
      data = S.c.getContext("2d").getImageData(0, 0, S.c.width, S.c.height);
    } catch (e) {
      g.drawImage(S.c, S.cx - S.span, S.cy - S.span, S.span * 2, S.span * 2, 0, 0, N2, N2);
      return;
    }
    var sw = S.c.width,
      sh = S.c.height,
      src = data.data,
      out = g.createImageData(N2, N2),
      o = out.data;
    for (var y = 0; y < N2; y++)
      for (var x = 0; x < N2; x++) {
        var dx = (x - R) / R,
          dy = (y - R) / R,
          d = Math.sqrt(dx * dx + dy * dy);
        if (d > 1) continue;
        var k = 0.5 + 0.5 * d * d,
          sx = (S.cx + dx * k * S.span) | 0,
          sy = (S.cy + dy * k * S.span) | 0;
        if (sx < 0) sx = 0;
        if (sy < 0) sy = 0;
        if (sx >= sw) sx = sw - 1;
        if (sy >= sh) sy = sh - 1;
        var si = (sy * sw + sx) * 4,
          di = (y * N2 + x) * 4,
          sh2 = 1 - 0.25 * d * d;
        o[di] = src[si] * sh2;
        o[di + 1] = src[si + 1] * sh2;
        o[di + 2] = src[si + 2] * sh2;
        o[di + 3] = 255;
      }
    g.putImageData(out, 0, 0);
  };
  var css = document.createElement("style");
  css.textContent = [
    /* six tabs: make each tab a little narrower so they fit; the new tab is shown first */ "#tabs.t6{grid-template-columns:repeat(6,1fr)!important}#tabs.t6 .tab{min-width:0;padding-left:2px;padding-right:2px}#tabs .tab.mm-t{order:-1}",
    /* the + button goes above the tab bar, so the tab bar can use the whole width */ "#hd{right:12px!important}#dock{bottom:calc(86px + env(safe-area-inset-bottom,0px))!important}",
    ".page{padding-bottom:calc(180px + env(safe-area-inset-bottom,0px))!important}",
    /* while the tab is open, the page itself does not scroll: the stage moves the cards */ "html.mm-lock,html.mm-lock body{overflow:hidden!important;overscroll-behavior:none}body.mm-on #lt,body.mm-on #nav{display:none}",
    ".mm-fix{display:none}",
    "body.mm-on .mm-stage{display:block}",
    ".mm-stage{position:fixed;inset:0;z-index:50;overflow:hidden;touch-action:none;perspective:1100px;-webkit-user-select:none;user-select:none}",
    ".mm-card{position:absolute;left:13%;top:calc(50% + 28px);width:64%;max-width:300px;aspect-ratio:3/4;border-radius:26px;",
    "background:#cfe6f2 center/cover;box-shadow:0 30px 60px rgba(30,40,80,.22);will-change:transform,opacity;backface-visibility:hidden}",
    ".mm-card.air{filter:saturate(1.15) brightness(1.06)}",
    /* "okinawa" stays at the top, next to the menu button (its place is set from the button when the tab opens) */ ".mm-head{position:fixed;left:76px;right:18px;top:calc(14px + env(safe-area-inset-top,0px));height:48px;z-index:62;",
    "align-items:center;justify-content:space-between;pointer-events:none;text-shadow:0 0 14px rgba(255,255,255,.9)}body.mm-on .mm-head{display:flex}",
    '.mm-head b{font-family:"Helvetica Neue",Arial,sans-serif;font-weight:800;font-size:30px;letter-spacing:-.02em;color:#141220}',
    '.mm-head span{font-family:"Helvetica Neue",Arial,sans-serif;font-size:13px;font-weight:600;color:#141220;opacity:.75}',
    ".mm-cap{position:fixed;right:16px;top:calc(130px + env(safe-area-inset-top,0px));z-index:60;writing-mode:vertical-rl;",
    'font-family:"Zen Kaku Gothic New","Hiragino Sans",sans-serif;font-weight:700;font-size:19px;letter-spacing:.12em;color:#141220;',
    "transition:opacity .4s,transform .6s;pointer-events:none}body.mm-on .mm-cap{display:block}",
    '.mm-cap small{display:block;margin-left:6px;font-family:"Helvetica Neue",Arial,sans-serif;font-size:12px;letter-spacing:.2em;opacity:.6}',
    ".mm-cap.out{opacity:0;transform:translateY(16px)}",
    "body.mm-on .mm-go{display:grid}",
    ".mm-go{position:fixed;left:4%;top:50%;z-index:61;width:60px;height:60px;margin-top:-30px;",
    "border:0!important;border-radius:50%!important;background:var(--c,#12a4b4)!important;color:#fff!important;",
    "backdrop-filter:none!important;-webkit-backdrop-filter:none!important;font-size:26px;place-items:center;",
    "box-shadow:0 10px 24px rgba(20,18,32,.25);cursor:pointer;transition:transform .25s,background .5s}",
    ".mm-go:active{transform:scale(.92)}",
    /* round photos: the circle stays, the photos inside move up and down with the cards */ ".mm-lens{position:fixed;z-index:59;pointer-events:none}body.mm-on .mm-lens{display:block}",
    '.mm-lens::before{content:"";position:absolute;inset:-18%;z-index:-1;border-radius:50%;',
    "background:radial-gradient(circle,var(--g) 0%,transparent 65%);filter:blur(14px);opacity:.75;transition:background .6s}",
    ".mm-win{position:absolute;inset:0;border-radius:50%;overflow:hidden;background:#dfeef6;isolation:isolate;transform:translateZ(0)}",
    ".mm-win canvas{position:absolute;left:0;top:0;width:100%;height:100%;will-change:transform}",
    '.mm-win::after{content:"";position:absolute;inset:0;border-radius:50%;z-index:1;',
    "box-shadow:inset 0 -10px 24px rgba(0,0,0,.18),inset 0 10px 20px rgba(255,255,255,.55)}",
    ".mm-dots{position:fixed;left:20px;bottom:calc(120px + env(safe-area-inset-bottom,0px));z-index:60;flex-direction:column;gap:6px}",
    "body.mm-on .mm-dots{display:flex}",
    ".mm-dots i{width:6px;height:6px;border-radius:50%;background:#141220;opacity:.2;transition:opacity .3s,height .3s}",
    ".mm-dots i.on{opacity:.8;height:18px;border-radius:3px}",
  ].join("\n");
  document.head.appendChild(css);
  /* ---------- the new page and tab ---------- */ var P = page("");
  var PI = pg.indexOf(P),
    TAB = SEC.length;
  SEC.push([NAME, [PI], null]);
  /* the new tab is shown first (CSS order); in the page it stays last, so the site's tab numbers do not change */ var tb =
      document.getElementById("tabs"),
    btn = document.createElement("button");
  btn.className = "tab mm-t";
  btn.innerHTML = (window.svgIcon ? svgIcon("sunset") : "") + "<span>" + NAME + "</span>";
  btn.onclick = function () {
    go(TAB, 0);
  };
  tb.insertBefore(btn, tb.querySelector(".lens"));
  tb.classList.add("t6");
  var g0 = window.go;
  window.go = function (i, j) {
    g0(i, j);
    if (i == TAB) {
      var lt = document.getElementById("lt"),
        nv = document.getElementById("nav");
      if (lt) lt.textContent = NAME;
      if (nv) nv.textContent = NAME;
    }
  };
  var stage = document.createElement("div");
  stage.className = "mm-stage mm-fix";
  stage.innerHTML = DAYS.map(function (d, i) {
    return '<div class="mm-card" role="img" aria-label="Day ' + (i + 1) + " " + d.t + '"></div>';
  }).join("");
  document.body.appendChild(stage);
  var fix = document.createElement("div");
  fix.innerHTML =
    '<div class="mm-head mm-fix"><b>okinawa</b><span>2028.04 — 3泊4日</span></div><div class="mm-cap mm-fix"></div><div class="mm-dots mm-fix">' +
    DAYS.map(function () {
      return "<i></i>";
    }).join("") +
    "</div>";
  while (fix.firstChild) document.body.appendChild(fix.firstChild);
  var goBtn = document.createElement("button");
  goBtn.type = "button";
  goBtn.className = "mm-go mm-fix";
  goBtn.setAttribute("aria-label", "この日の予定を開く");
  goBtn.textContent = "→";
  document.body.appendChild(goBtn);
  var cap = document.querySelector(".mm-cap"),
    dots = [].slice.call(document.querySelectorAll(".mm-dots i")),
    head = document.querySelector(".mm-head");
  var cards = [].slice.call(stage.children);
  /* lens positions like the reference: one upper left, one lower right, overlapping the card */ var LPOS =
    [
      { l: "3%", t: "calc(150px + env(safe-area-inset-top,0px))", s: 120 },
      { r: "3%", b: "calc(160px + env(safe-area-inset-bottom,0px))", s: 150 },
    ];
  var lenses = LPOS.map(function (p) {
    var L = document.createElement("div");
    L.className = "mm-lens mm-fix";
    var s = L.style;
    s.width = s.height = p.s + "px";
    if (p.t) s.top = p.t;
    else s.bottom = p.b;
    if (p.l) s.left = p.l;
    else s.right = p.r;
    var W = document.createElement("div");
    W.className = "mm-win";
    L.appendChild(W);
    var cvs = DAYS.map(function () {
      var c = document.createElement("canvas");
      c.width = c.height = 240;
      W.appendChild(c);
      return c;
    });
    document.body.appendChild(L);
    return { el: L, cvs: cvs, size: p.s };
  });
  /* the photo first; the aerial photo only when the file is not in the hero folder */ DAYS.forEach(
    function (d, i) {
      d.lens.forEach(function (s, k) {
        photo(PHOTO(i, k), 720, 720)
          .then(function (p) {
            return p || tiles(s[0], s[1], 16, 3, 3);
          })
          .then(function (S) {
            fisheye(S, lenses[k].cvs[i]);
          });
      });
      photo(PHOTO(i), 900, 1200)
        .then(function (p) {
          if (p) return p;
          cards[i].classList.add("air");
          return tiles(d.lat, d.lng, d.z, 2, 3);
        })
        .then(function (t) {
          try {
            cards[i].style.backgroundImage = "url(" + t.c.toDataURL("image/jpeg", 0.85) + ")";
          } catch (e) {}
        });
    },
  );
  /* ---------- position: pos is the card at the middle (0 = Day 1, 1 = Day 2 ... it keeps counting up) ---------- */ var pos = 0,
    tgt = 0,
    drag = null,
    on = false,
    raf = 0;
  var COLORS = ["#12a4b4", "#7a5cff", "#ff6f91", "#f29d38", "#2f8cff"],
    step = 0,
    curIdx = null,
    curDay = -1;
  var mod = function (a) {
    return ((a % N) + N) % N;
  };
  /* where card i is, counted in cards from the middle; it wraps around so 4 cards are enough */ var rel =
    function (i) {
      var r = mod(i - pos);
      return r >= N / 2 ? r - N : r;
    };
  var setDay = function (i) {
    if (i == curDay) return;
    curDay = i;
    cap.classList.add("out");
    setTimeout(function () {
      if (curDay == i) {
        cap.innerHTML = DAYS[i].t + "<small>DAY 0" + (i + 1) + "</small>";
        cap.classList.remove("out");
      }
    }, 300);
    dots.forEach(function (d, k) {
      d.classList.toggle("on", k == i);
    });
    lenses.forEach(function (L, k) {
      L.el.style.setProperty("--g", DAYS[i].lens[k][2]);
    });
  };
  var render = function () {
    var vh = innerHeight,
      SP = Math.min(vh * 0.62, 560);
    cards.forEach(function (c, i) {
      var r = rel(i),
        d = (r * SP) / vh,
        a = Math.min(1, Math.abs(d));
      c.style.transform =
        "translate3d(0," +
        (r * SP - d * 50).toFixed(1) +
        "px,0) translateY(-50%) rotateY(-14deg) rotateZ(" +
        (-4 + d * 10).toFixed(2) +
        "deg) scale(" +
        (1 - a * 0.18).toFixed(3) +
        ")";
      c.style.opacity = (1 - a * 0.45).toFixed(2);
    });
    lenses.forEach(function (L) {
      L.cvs.forEach(function (c, i) {
        var r = rel(i);
        c.style.transform =
          "translate3d(0," + (Math.max(-2, Math.min(2, r)) * L.size).toFixed(1) + "px,0)";
      });
    });
    var idx = Math.round(pos);
    if (idx !== curIdx) {
      if (curIdx !== null) step++;
      curIdx = idx;
      goBtn.style.setProperty("--c", COLORS[step % COLORS.length]);
    }
    setDay(mod(idx));
  };
  /* follow the target smoothly (fast while the finger is on the screen) */ var loop = function () {
    raf = 0;
    if (!on) return;
    var k = RM ? 1 : drag ? 0.35 : 0.085,
      dlt = tgt - pos;
    pos = Math.abs(dlt) < 0.0005 ? tgt : pos + dlt * k;
    render();
    if (pos !== tgt || drag) raf = requestAnimationFrame(loop);
  };
  var kick = function () {
    if (on && !raf) raf = requestAnimationFrame(loop);
  };
  var moveTo = function (t) {
    tgt = t;
    kick();
    rest();
  };
  /* auto: when nobody touches for 4.5 s, go to the next card */ var WAIT = 4500,
    auto = 0;
  var opening = function () {
    var o = document.getElementById("oev");
    return !!(o && o.classList.contains("on"));
  };
  var next = function () {
    if (!on || drag || document.hidden || opening()) {
      rest();
      return;
    }
    moveTo(Math.round(tgt) + 1);
  };
  var rest = function () {
    clearTimeout(auto);
    if (on) auto = setTimeout(next, WAIT);
  };
  /* when the opening closes, wait the full time again before the first automatic move */ var oev =
    document.getElementById("oev");
  if (oev)
    new MutationObserver(function () {
      if (!opening()) rest();
    }).observe(oev, { attributes: true, attributeFilter: ["class"] });
  /* finger: the cards follow the finger; on release, one card forward or back (or back to where it was) */ var SPpx =
    function () {
      return Math.min(innerHeight * 0.62, 560);
    };
  stage.addEventListener(
    "touchstart",
    function (e) {
      var t = e.touches[0];
      drag = { y0: t.clientY, p0: pos, y: t.clientY, tm: e.timeStamp, v: 0 };
      tgt = pos;
      clearTimeout(auto);
      kick();
    },
    { passive: true },
  );
  stage.addEventListener(
    "touchmove",
    function (e) {
      if (!drag) return;
      e.preventDefault();
      var t = e.touches[0],
        dt = Math.max(1, e.timeStamp - drag.tm);
      drag.v = drag.v * 0.5 + ((t.clientY - drag.y) / dt) * 0.5;
      drag.y = t.clientY;
      drag.tm = e.timeStamp;
      tgt = drag.p0 - (t.clientY - drag.y0) / SPpx();
      kick();
    },
    { passive: false },
  );
  var end = function () {
    if (!drag) return;
    var d = drag;
    drag = null;
    var moved = (d.y - d.y0) / SPpx(),
      base = Math.round(d.p0);
    /* a long drag, or a quick flick of at least about 30px; a small slip of the finger does not count */ var far =
        Math.abs(moved) > 0.12,
      flick = Math.abs(d.v) > 0.5 && Math.abs(d.y - d.y0) > 30;
    var dir = far || flick ? (d.y < d.y0 ? 1 : -1) : 0;
    moveTo(base + dir);
  };
  stage.addEventListener("touchend", end, { passive: true });
  stage.addEventListener("touchcancel", end, { passive: true });
  /* wheel / trackpad: one card per gesture */ var wAcc = 0,
    wLock = 0,
    wIdle = 0;
  stage.addEventListener(
    "wheel",
    function (e) {
      e.preventDefault();
      clearTimeout(wIdle);
      wIdle = setTimeout(function () {
        wAcc = 0;
      }, 160);
      if (e.timeStamp < wLock) return;
      wAcc += e.deltaY;
      if (Math.abs(wAcc) < 30) return;
      moveTo(Math.round(tgt) + (wAcc > 0 ? 1 : -1));
      wAcc = 0;
      wLock = e.timeStamp + 450;
    },
    { passive: false },
  );
  addEventListener("keydown", function (e) {
    if (!on) return;
    if (e.key == "ArrowDown" || e.key == "PageDown") {
      e.preventDefault();
      moveTo(Math.round(tgt) + 1);
    } else if (e.key == "ArrowUp" || e.key == "PageUp") {
      e.preventDefault();
      moveTo(Math.round(tgt) - 1);
    }
  });
  goBtn.onclick = function () {
    go(1, curDay);
  };
  var setOn = function (v) {
    if (v == on) return;
    on = v;
    document.body.classList.toggle("mm-on", v);
    document.documentElement.classList.toggle("mm-lock", v);
    clearTimeout(auto);
    if (v) {
      var mb = document.getElementById("mnb"),
        r = mb && mb.getBoundingClientRect();
      if (r && r.width) {
        head.style.top = r.top + "px";
        head.style.height = r.height + "px";
        head.style.left = r.right + 14 + "px";
      }
      render();
      kick();
      rest();
    }
  };
  new MutationObserver(function () {
    setOn(P.classList.contains("on"));
  }).observe(P, { attributes: true, attributeFilter: ["class"] });
  addEventListener("resize", function () {
    if (on) render();
  });
  /* start on this tab (unless the trip mode already opened a day), and play the opening every time the site opens */ if (
    window.sec === 0
  )
    go(TAB, 0);
  try {
    if (!RM && window.playOp && !opening() && localStorage.getItem("op4")) playOp();
  } catch (e) {}
  window.__mm = {
    tab: TAB,
    page: P,
    state: function () {
      return { pos: pos, tgt: tgt, day: curDay };
    },
  };
})();
