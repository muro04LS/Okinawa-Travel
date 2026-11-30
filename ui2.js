/* ui2.js : 予算・予約・宿の見せ方と、＋ボタンのショートカット（ui.js の後に読む） 1. 予算カード（日ごとの棒グラフ・内訳チップ）と、概要の予約の要約カード 2. ＋ボタンのショートカット（メモ・次の行き先・予約・持ち物） 3. 宿の候補を絵本のようにめくる 4. 「☂」の見出しに雨の波紋 5. 予約済みにすると光の粒が件数へ飛ぶ 6. 写真の取り込み（フィルム風・この端末に保存） */ (function () {
  if (!window.pg || !window.days || !window.go || !window.bud) return;
  var RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) {
    return (r || document).querySelector(s);
  };
  var onShow = function (P, f) {
    if (!P) return;
    var was = P.classList.contains("on");
    new MutationObserver(function () {
      var on = P.classList.contains("on");
      if (on && !was) f();
      was = on;
    }).observe(P, { attributes: true, attributeFilter: ["class"] });
  };
  var store = function (k) {
    try {
      return JSON.parse(localStorage.getItem(k)) || {};
    } catch (e) {
      return {};
    }
  };
  var css = document.createElement("style");
  css.textContent = [
    /* 1 budget */ ".bdc{padding:16px}.bdc .bh{display:flex;align-items:baseline;justify-content:space-between;gap:8px}.bdc .bh b{flex:none;font-size:15px;white-space:nowrap}.bdc .bh .v{font-size:22px;font-weight:700;color:var(--label)}.bdc .bh small{display:block;font-size:12px;color:var(--label2);text-align:right}",
    ".bdc .chs{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0 4px}.bdc .chs span{display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:600}",
    ".bdc .bars{position:relative;display:flex;align-items:flex-end;gap:14px;height:150px;margin-top:14px;padding:0 4px;border-bottom:1px solid rgba(107,79,176,.15)}",
    ".bdc .bbr{flex:1;display:flex;flex-direction:column-reverse;height:100%;cursor:pointer;-webkit-tap-highlight-color:transparent}.bdc .bbr i{display:block;width:100%;border-radius:4px;margin-top:2px;transform-origin:bottom;transition:transform .7s cubic-bezier(.34,1.3,.64,1),opacity .3s}",
    ".bdc.wait .bbr i{transform:scaleY(0)}.bdc .bbr.dim i{opacity:.35}",
    ".bdc .bl{display:flex;gap:14px;padding:6px 4px 0}.bdc .bl span{flex:1;text-align:center;font-size:12px;color:var(--label2)}.bdc .btp{min-height:18px;margin-top:8px;font-size:13px;color:var(--label)}",
    ".bks{display:flex;align-items:center;gap:12px;padding:14px 16px;cursor:pointer}.bks .bdots{display:flex;gap:5px}.bks .bdots i{width:10px;height:10px;border-radius:50%;background:rgba(107,79,176,.15)}.bks .bdots i.c{background:#f0c24a}.bks .bdots i.d{background:#34c759}.bks b{font-size:15px}.bks small{display:block;font-size:12px;color:var(--label2)}",
    /* 2 quick menu */ "#qm{position:fixed;z-index:660;right:16px;display:flex;flex-direction:column;align-items:flex-end;gap:10px;pointer-events:none}#qm button{display:flex;align-items:center;gap:10px;height:46px;padding:0 18px 0 8px;border:0;border-radius:23px;background:rgba(255,255,255,.95);box-shadow:0 8px 24px rgba(40,30,90,.22);font:inherit;font-size:15px;font-weight:600;color:var(--label);cursor:pointer;opacity:0;transform:translateY(16px) scale(.8);transition:opacity .2s,transform .35s cubic-bezier(.34,1.4,.64,1)}",
    "#qm button .ic{width:32px;height:32px;border-radius:50%}#qm button .ic svg{width:16px;height:16px}#qm.on{pointer-events:auto}#qm.on button{opacity:1;transform:none}",
    "#qmS{position:fixed;inset:0;z-index:655;background:rgba(30,20,60,.18);opacity:0;pointer-events:none;transition:opacity .25s}#qmS.on{opacity:1;pointer-events:auto}#fab.qx{transform:rotate(45deg)!important;transition:transform .35s cubic-bezier(.34,1.4,.64,1)}",

    /* 3 villa book */ ".vbk{position:relative;margin:0 0 16px;perspective:1200px}.vbk .pgv{position:relative;min-height:150px;padding:18px 54px 16px;border-radius:18px;background:var(--surface);box-shadow:0 8px 24px rgba(107,79,176,.15);transform-style:preserve-3d;backface-visibility:hidden}",
    ".vbk .pgv h4{margin:0 0 8px;font-size:16px}.vbk .pgv .vtg{display:flex;flex-wrap:wrap;gap:6px}.vbk .pgv .vtg span{padding:3px 9px;border-radius:999px;background:rgba(107,79,176,.08);font-size:12px;color:var(--label)}.vbk .pgv .vno{position:absolute;right:16px;top:14px;font-size:12px;color:var(--label2)}",
    ".vbk .varw{position:absolute;top:50%;z-index:3;width:36px;height:36px;margin-top:-18px;border:0;border-radius:50%;background:rgba(107,79,176,.1);color:var(--tint);font-size:18px;cursor:pointer;display:grid;place-items:center;padding:0;line-height:1}.vbk .varw.l{left:10px}.vbk .varw.r{right:10px}",
    "@keyframes vOut{to{transform:rotateY(-100deg);opacity:.2}}@keyframes vIn{from{transform:rotateY(100deg);opacity:.2}}@keyframes vOutR{to{transform:rotateY(100deg);opacity:.2}}@keyframes vInR{from{transform:rotateY(-100deg);opacity:.2}}",
    ".vbk .pgv.out{animation:vOut .38s ease-in both;transform-origin:left center}.vbk .pgv.in{animation:vIn .42s cubic-bezier(.2,.8,.3,1.1) both;transform-origin:right center}.vbk .pgv.outR{animation:vOutR .38s ease-in both;transform-origin:right center}.vbk .pgv.inR{animation:vInR .42s cubic-bezier(.2,.8,.3,1.1) both;transform-origin:left center}",
    /* 4 ripples */ ".card.alt .chd{position:relative;overflow:hidden}.card.alt .chd canvas.rp{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0}.card.alt .chd>*:not(canvas){position:relative;z-index:1}",

    /* 5 sparkles */ ".bkn{display:inline-flex;align-items:center;margin-left:10px;padding:2px 10px;border-radius:999px;background:#dff3e5;color:#2e7d45;font-size:13px;font-weight:700;vertical-align:middle;transition:transform .3s cubic-bezier(.34,1.6,.64,1)}.bkn.bump{transform:scale(1.25)}",
    ".spk{position:fixed;left:0;top:0;z-index:700;width:7px;height:7px;border-radius:50%;pointer-events:none;box-shadow:0 0 8px currentColor}",
    /* 6 photos */ ".flm{padding:16px}.flm .fnote{margin:0 0 12px;font-size:12px;color:var(--label2)}",
    ".flm .fcam{display:flex;align-items:center;gap:14px;width:100%;padding:16px;border:0;border-radius:18px}",
    ".flm .fcam{background:linear-gradient(135deg,#2a2346,#463a78);color:#fff;font:inherit;font-size:15px;font-weight:600;cursor:pointer}",
    ".flm .fcam svg{width:30px;height:30px}.flm.go .fcam{display:none}",
    ".flm .fstrip{display:none;position:relative;overflow-x:auto;padding:14px 10px;border-radius:12px}",
    ".flm .fstrip{background:#17142a;box-shadow:0 0 24px rgba(160,120,255,.35)}.flm.go .fstrip{display:block}",
    '.flm .fstrip::before,.flm .fstrip::after{content:"";position:absolute;left:0;right:0;height:6px}',
    ".flm .fstrip::before,.flm .fstrip::after{background:repeating-linear-gradient(90deg,transparent 0 6px,rgba(255,255,255,.55) 6px 12px)}",
    ".flm .fstrip::before{top:4px}.flm .fstrip::after{bottom:4px}",
    ".flm .ffr{display:flex;gap:8px;width:max-content}",
    ".flm .ffr button{width:86px;height:64px;padding:0;border:0;border-radius:4px;background:#2c2650 center/cover;cursor:pointer}",
    ".flm .ffr button{opacity:1;transition:opacity .4s,transform .5s cubic-bezier(.34,1.3,.64,1)}",
    ".flm .ffr button.new{opacity:0;transform:translateX(30px)}",
    ".flm .fpr{display:none;align-items:center;gap:10px;margin-top:10px;font-size:13px;color:var(--label2)}.flm.go .fpr{display:flex}",
    ".flm .fpr i{flex:1;height:4px;border-radius:2px;background:rgba(107,79,176,.15);overflow:hidden}",
    ".flm .fpr i b{display:block;height:100%;width:100%;background:linear-gradient(90deg,#a98bff,#ff8fd8);transition:width .3s}",
    ".flm .fadd{flex:none;height:32px;padding:0 14px;border:0;border-radius:16px;background:#463a78;color:#fff;font:inherit;font-size:13px;font-weight:600;cursor:pointer}",
    ".fvw{position:fixed;inset:0;z-index:690;display:grid;place-items:center;padding:16px;background:rgba(10,8,25,.85)}",
    ".fvw img{max-width:100%;max-height:72vh;border-radius:10px}.fvw .fvb{display:flex;gap:12px;margin-top:14px;justify-content:center}",
    ".fvw .fvb button{height:40px;padding:0 20px;border:0;border-radius:20px;font:inherit;font-size:15px;font-weight:600;cursor:pointer}",
    ".fvw .fvd{background:#ff453a;color:#fff}.fvw .fvc{background:#fff;color:#1c1830}",
  ].join("\n");
  document.head.appendChild(css);
  function icon(n, c) {
    return (
      '<span class="ic" style="background:' +
      c +
      '">' +
      (window.svgIcon ? svgIcon(n) : "") +
      "</span>"
    );
  }
  /* ===== 1. budget card + booking summary ===== */ var CAT = [
    ["交通", /航空券|レンタカー/, "#0a84ff", "#e3f0ff"],
    ["宿", /ヴィラ|ホテル/, "#5e5ce6", "#ecebff"],
    ["体験", /遊び放題|シュノーケル|シーサー|入場料/, "#30b0c7", "#e0f5f8"],
    ["食事・その他", /./, "#ff9f0a", "#fff1dc"],
  ];
  /* which day each cost belongs to (share of the item) */ var DAYW = [
    [/航空券/, [0.5, 0, 0, 0.5]],
    [/ヴィラ/, [0.5, 0.5, 0, 0]],
    [/ホテル/, [0, 0, 1, 0]],
    [/遊び放題/, [1, 0, 0, 0]],
    [/シュノーケル/, [0, 0, 1, 0]],
    [/シーサー/, [0, 0, 0, 1]],
    [/入場料/, [0, 0.7, 0, 0.3]],
    [/お土産/, [0, 0, 0, 1]],
    [/./, [0.25, 0.25, 0.25, 0.25]],
  ];
  var catOf = function (n) {
    for (var i = 0; i < CAT.length; i++) if (CAT[i][1].test(n)) return i;
  };
  var wOf = function (n) {
    for (var i = 0; i < DAYW.length; i++) if (DAYW[i][0].test(n)) return DAYW[i][1];
  };
  var P5 = pg[5];
  if (P5) {
    var cs = [0, 0, 0, 0],
      dc = [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ],
      tot = 0,
      lo = 0,
      hi = 0;
    bud.forEach(function (b) {
      var m = (b[1] + b[2]) / 2,
        c = catOf(b[0]),
        w = wOf(b[0]);
      cs[c] += m;
      tot += m;
      lo += b[1];
      hi += b[2];
      w.forEach(function (x, d) {
        dc[d][c] += m * x;
      });
    });
    var dayT = dc.map(function (a) {
        return a.reduce(function (s, x) {
          return s + x;
        }, 0);
      }),
      mx = Math.max.apply(null, dayT.concat([1]));
    var over = tot - 30,
      card = document.createElement("div");
    card.className = "card bdc wait";
    var h =
      '<div class="bh"><b>予算</b><div><span class="v">約' +
      tot.toFixed(1) +
      "万円</span><small>30万円に対して " +
      (over > 0 ? over.toFixed(1) + "万円オーバー" : "残り" + (-over).toFixed(1) + "万円") +
      "（低め〜高めの真ん中）</small></div></div>";
    h +=
      '<div class="chs">' +
      CAT.map(function (c, i) {
        return (
          '<span style="background:' +
          c[3] +
          ";color:" +
          c[2] +
          '">' +
          c[0] +
          " " +
          cs[i].toFixed(1) +
          "万</span>"
        );
      }).join("") +
      "</div>";
    h +=
      '<div class="bars">' +
      dayT
        .map(function (t, d) {
          return (
            '<div class="bbr" data-d="' +
            d +
            '">' +
            dc[d]
              .map(function (v, c) {
                return v > 0
                  ? '<i style="height:' +
                      ((v / mx) * 100).toFixed(1) +
                      "%;background:" +
                      CAT[c][2] +
                      ";transition-delay:" +
                      (d * 70 + c * 40) +
                      'ms"></i>'
                  : "";
              })
              .join("") +
            "</div>"
          );
        })
        .join("") +
      "</div>";
    h +=
      '<div class="bl">' +
      dayT
        .map(function (t, d) {
          return "<span>Day " + (d + 1) + "</span>";
        })
        .join("") +
      '</div><div class="btp">棒をタップすると、その日の内訳が出ます</div>';
    card.innerHTML = h;
    P5.insertBefore(card, P5.firstChild);
    var tip = $(".btp", card);
    card.querySelectorAll(".bbr").forEach(function (b) {
      b.onclick = function () {
        var d = +b.dataset.d;
        card.querySelectorAll(".bbr").forEach(function (x) {
          x.classList.toggle("dim", x != b);
        });
        tip.textContent =
          "Day " +
          (d + 1) +
          "：約" +
          dayT[d].toFixed(1) +
          "万円（" +
          CAT.map(function (c, i) {
            return dc[d][i] > 0.05 ? c[0] + dc[d][i].toFixed(1) : "";
          })
            .filter(Boolean)
            .join("・") +
          "）";
      };
    });
    var grow = function () {
      card.classList.add("wait");
      card.offsetWidth;
      requestAnimationFrame(function () {
        card.classList.remove("wait");
      });
    };
    onShow(P5, grow);
    if (P5.classList.contains("on")) grow();
  }
  var bkCount = function () {
    var b = store("bk"),
      d = 0,
      c = 0;
    bk.forEach(function (x, i) {
      if (b[i] == 2) d++;
      else if (b[i] == 1) c++;
    });
    return { d: d, c: c, n: bk.length };
  };
  var P0 = pg[0],
    bks = null;
  function drawBks() {
    if (!bks) return;
    var k = bkCount();
    bks.innerHTML =
      '<div class="bdots">' +
      bk
        .map(function (x, i) {
          return "<i" + (i < k.d ? ' class="d"' : i < k.d + k.c ? ' class="c"' : "") + "></i>";
        })
        .join("") +
      "</div><div><b>予約 " +
      k.d +
      "/" +
      k.n +
      " 済み</b><small>検討中 " +
      k.c +
      "・未予約 " +
      (k.n - k.d - k.c) +
      " タップで予約の欄へ</small></div>";
  }
  if (P0) {
    var grid = $(".grid", P0);
    bks = document.createElement("div");
    bks.className = "card bks";
    bks.onclick = function () {
      go(3, 1);
    };
    if (grid) grid.parentNode.insertBefore(bks, grid.nextSibling);
    else P0.appendChild(bks);
    drawBks();
    onShow(P0, drawBks);
  }
  /* ===== 2. + button shortcuts ===== */ var fab = document.getElementById("fab");
  if (fab) {
    var qm = document.createElement("div");
    qm.id = "qm";
    var qs = document.createElement("div");
    qs.id = "qmS";
    var ACT = [
      [
        "メモを追加",
        "list-checks",
        "#7350e6",
        function () {
          pass = true;
          fab.click();
        },
      ],
      [
        "次の行き先へナビ",
        "car",
        "#34c759",
        function () {
          /* during the trip: the stop after the one marked いま; otherwise the first stop of the day on screen (Day 1 from other tabs) */ var now =
              document.querySelector(".page .row.now"),
            a = null,
            day = window.sec == 1 ? window.sub : 0;
          if (now) {
            day = pg.indexOf(now.closest(".page")) - 1;
            for (var r = now.nextElementSibling; r && !a; r = r.nextElementSibling)
              a = r.querySelector("a.gm");
          }
          if (!a) a = pg[1 + day].querySelector(".card:not(.alt) a.gm");
          if (a) {
            if (window.sec != 1 || window.sub != day) go(1, day);
            setTimeout(function () {
              a.click();
            }, 350);
          }
        },
      ],
      [
        "予約状況",
        "bed-double",
        "#5e5ce6",
        function () {
          go(3, 1);
        },
      ],
      [
        "持ち物",
        "shopping-bag",
        "#ff9f0a",
        function () {
          go(3, 0);
        },
      ],
    ];
    qm.innerHTML = ACT.map(function (a, i) {
      return (
        '<button type="button" data-i="' +
        i +
        '" style="transition-delay:' +
        (ACT.length - 1 - i) * 40 +
        'ms">' +
        icon(a[1], a[2]) +
        a[0] +
        "</button>"
      );
    }).join("");
    document.body.appendChild(qs);
    document.body.appendChild(qm);
    var pass = false,
      open = false;
    var place = function () {
      var r = fab.getBoundingClientRect();
      qm.style.bottom = innerHeight - r.top + 12 + "px";
      qm.style.right = innerWidth - r.right + "px";
    };
    var setOpen = function (o) {
      open = o;
      if (o) place();
      qm.classList.toggle("on", o);
      qs.classList.toggle("on", o);
      fab.classList.toggle("qx", o);
      fab.setAttribute("aria-expanded", o);
    };
    fab.addEventListener(
      "click",
      function (e) {
        if (pass) {
          pass = false;
          return;
        }
        e.preventDefault();
        e.stopImmediatePropagation();
        setOpen(!open);
      },
      true,
    );
    qs.addEventListener("click", function () {
      setOpen(false);
    });
    qm.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      setOpen(false);
      ACT[+b.dataset.i][3]();
    });
    addEventListener("keydown", function (e) {
      if (e.key == "Escape" && open) setOpen(false);
    });
    fab.setAttribute("aria-haspopup", "menu");
    fab.setAttribute("aria-label", "ショートカットを開く");
  }

  /* ===== 3. villa candidates as a pop-up book ===== */ if (P0) {
    var vh = [].filter.call(P0.querySelectorAll(".dh"), function (x) {
        return /宿の候補/.test(x.textContent);
      })[0],
      vlist = vh && vh.nextElementSibling;
    if (vlist) {
      var vs = [].map.call(vlist.querySelectorAll(".row"), function (r) {
        var a = r.querySelector(".name a");
        return {
          n: r.querySelector(".name").textContent,
          s: (r.querySelector(".sub") || {}).textContent || "",
          b: (r.querySelector(".badge") || {}).textContent || "",
          u: a ? a.href : "",
        };
      });
      var bk4 = document.createElement("div");
      bk4.className = "vbk";
      bk4.innerHTML =
        '<button type="button" class="varw l" aria-label="前の宿">‹</button><div class="pgv"></div><button type="button" class="varw r" aria-label="次の宿">›</button>';
      vlist.parentNode.insertBefore(bk4, vlist);
      var cur = 0,
        page = $(".pgv", bk4),
        busy = false;
      var fill = function (el, i) {
        var v = vs[i];
        el.innerHTML =
          '<span class="vno">' +
          (i + 1) +
          " / " +
          vs.length +
          "</span><h4>" +
          (v.u
            ? '<a href="' +
              v.u +
              '" target="_blank" rel="noopener" style="color:var(--acc)">' +
              v.n +
              "</a>"
            : v.n) +
          "</h4>" +
          (v.b
            ? '<span class="badge ' +
              (v.b == "第1候補" ? "b-ok" : "b-warn") +
              '" style="display:inline-block;margin-bottom:8px">' +
              v.b +
              "</span>"
            : "") +
          '<div class="vtg">' +
          v.s
            .split("・")
            .map(function (x) {
              return "<span>" + x + "</span>";
            })
            .join("") +
          "</div>";
      };
      fill(page, 0);
      var turn = function (dir) {
        if (busy) return;
        var nx = (cur + dir + vs.length) % vs.length;
        if (RM) {
          cur = nx;
          fill(page, cur);
          return;
        }
        busy = true;
        page.className = "pgv " + (dir > 0 ? "out" : "outR");
        setTimeout(function () {
          cur = nx;
          fill(page, cur);
          page.className = "pgv " + (dir > 0 ? "in" : "inR");
          setTimeout(function () {
            page.className = "pgv";
            busy = false;
          }, 430);
        }, 380);
      };
      $(".varw.l", bk4).onclick = function () {
        turn(-1);
      };
      $(".varw.r", bk4).onclick = function () {
        turn(1);
      };
      var sx = null;
      page.addEventListener("pointerdown", function (e) {
        sx = e.clientX;
      });
      page.addEventListener("pointerup", function (e) {
        if (sx != null && Math.abs(e.clientX - sx) > 40) turn(e.clientX < sx ? 1 : -1);
        sx = null;
      });
    }
  }
  /* ===== 4. rain ripples on the ☂ headers ===== */ if (!RM && "IntersectionObserver" in window) {
    var heads = [].filter.call(document.querySelectorAll(".card.alt .chd"), function (h) {
        return /☂/.test(h.textContent);
      }),
      live = new Set();
    heads.forEach(function (hd) {
      var cv = document.createElement("canvas");
      cv.className = "rp";
      hd.insertBefore(cv, hd.firstChild);
      hd._rp = { cv: cv, drops: [], next: 0 };
    });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) live.add(e.target);
        else live.delete(e.target);
      });
    });
    heads.forEach(function (h) {
      io.observe(h);
    });
    (function loop(now) {
      live.forEach(function (hd) {
        var s = hd._rp,
          cv = s.cv,
          w = hd.clientWidth,
          h = hd.clientHeight,
          dpr = Math.min(2, devicePixelRatio || 1);
        if (!w || !h) return;
        if (cv.width != w * dpr) {
          cv.width = w * dpr;
          cv.height = h * dpr;
        }
        if (now > s.next) {
          s.drops.push({ x: Math.random() * w, y: Math.random() * h, t: now });
          s.next = now + 350 + Math.random() * 500;
        }
        var g = cv.getContext("2d");
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        g.clearRect(0, 0, w, h);
        s.drops = s.drops.filter(function (d) {
          var a = (now - d.t) / 1600;
          if (a > 1) return false;
          for (var k = 0; k < 2; k++) {
            var r = 4 + a * 34 - k * 9;
            if (r <= 0) continue;
            g.beginPath();
            g.ellipse(d.x, d.y, r, r * 0.45, 0, 0, Math.PI * 2);
            g.strokeStyle =
              "rgba(10,111," + 184 + "," + (((1 - a) * 0.5) / (k + 1)).toFixed(3) + ")";
            g.lineWidth = 1.2;
            g.stroke();
          }

          return true;
        });
      });
      requestAnimationFrame(loop);
    })(performance.now());
  }
  /* ===== 5. sparkles fly to the booked count ===== */ var P7 = pg[7];
  if (P7) {
    var dh7 = $(".dh", P7),
      pill = document.createElement("span");
    pill.className = "bkn";
    var drawPill = function () {
      var k = bkCount();
      pill.textContent = "予約済み " + k.d + "/" + k.n;
    };
    if (dh7) dh7.appendChild(pill);
    drawPill();
    var fly = function (from, done) {
      var a = from.getBoundingClientRect(),
        b = pill.getBoundingClientRect(),
        x0 = a.left + a.width / 2,
        y0 = a.top + a.height / 2,
        x1 = b.left + b.width / 2,
        y1 = b.top + b.height / 2;
      var cx = (x0 + x1) / 2 + (Math.random() - 0.5) * 80,
        cy = Math.min(y0, y1) - 80,
        N = RM ? 0 : 18,
        landed = 0;
      if (!N) {
        done();
        return;
      }
      for (var i = 0; i < N; i++)
        (function (i) {
          var s = document.createElement("i");
          s.className = "spk";
          var hue = 260 + i * 9;
          s.style.background = s.style.color = "hsl(" + hue + ",95%,70%)";
          document.body.appendChild(s);
          var t0 = performance.now() + i * 22,
            dur = 650 + Math.random() * 200,
            jx = (Math.random() - 0.5) * 30,
            jy = (Math.random() - 0.5) * 30;
          (function st(now) {
            var u = Math.min(1, Math.max(0, (now - t0) / dur)),
              e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2,
              m = 1 - e;
            var x = m * m * x0 + 2 * m * e * (cx + jx) + e * e * x1,
              y = m * m * y0 + 2 * m * e * (cy + jy) + e * e * y1;
            s.style.transform =
              "translate(" + (x - 3.5) + "px," + (y - 3.5) + "px) scale(" + (1 - u * 0.6) + ")";
            s.style.opacity = u < 0.9 ? 1 : (1 - u) * 10;
            if (u < 1) requestAnimationFrame(st);
            else {
              s.remove();
              if (++landed == N) done();
            }
          })(performance.now());
        })(i);
    };
    P7.querySelectorAll(".stb").forEach(function (b) {
      var old = b.getAttribute("data-s");
      new MutationObserver(function () {
        var s = b.getAttribute("data-s");
        if (s == old) return;
        var was = old;
        old = s;
        if (s == "2" && was != "2")
          fly(b, function () {
            drawPill();
            drawBks();
            pill.classList.remove("bump");
            pill.offsetWidth;
            pill.classList.add("bump");
            setTimeout(function () {
              pill.classList.remove("bump");
            }, 320);
          });
        else {
          drawPill();
          drawBks();
        }
      }).observe(b, { attributes: true, attributeFilter: ["data-s"] });
    });
    onShow(P7, drawPill);
  }
  /* ===== 6. photos: film-style import, saved on this device only (IndexedDB) ===== */ var P8 =
    pg[8];
  if (P8) {
    var CAM =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
    var fl = document.createElement("div");
    fl.className = "card flm";
    fl.innerHTML =
      '<div class="dh" style="margin-top:0">旅の写真</div>' +
      '<p class="fnote">この端末の中にだけ保存します（相手のスマホには入りません）。写真をタップすると大きく見たり消したりできます。</p>' +
      '<button type="button" class="fcam">' +
      CAM +
      "<span>写真を取り込む</span></button>" +
      '<input type="file" accept="image/*" multiple hidden>' +
      '<div class="fstrip"><div class="ffr"></div></div>' +
      '<div class="fpr"><span class="fst"></span><i><b></b></i><button type="button" class="fadd">＋ 追加</button></div>';
    P8.appendChild(fl);
    var inp = $("input", fl),
      fr = $(".ffr", fl),
      bar = $(".fpr b", fl),
      stt = $(".fst", fl),
      urls = {},
      count = 0,
      db = null;
    var openDb = function () {
      return new Promise(function (ok, ng) {
        if (!window.indexedDB) {
          ng();
          return;
        }
        var r = indexedDB.open("okinawa-photos", 1);
        r.onupgradeneeded = function () {
          r.result.createObjectStore("p", { keyPath: "id", autoIncrement: true });
        };
        r.onsuccess = function () {
          ok(r.result);
        };
        r.onerror = function () {
          ng(r.error);
        };
      });
    };
    var store2 = function (mode) {
      return db.transaction("p", mode).objectStore("p");
    };
    var readAll = function () {
      return new Promise(function (ok) {
        var out = [],
          c = store2("readonly").openCursor();
        c.onsuccess = function () {
          var cur = c.result;
          if (cur) {
            out.push(cur.value);
            cur.continue();
          } else ok(out);
        };
        c.onerror = function () {
          ok(out);
        };
      });
    };
    var save = function (rec) {
      return new Promise(function (ok, ng) {
        var r = store2("readwrite").add(rec);
        r.onsuccess = function () {
          rec.id = r.result;
          ok(rec);
        };
        r.onerror = function () {
          ng(r.error);
        };
      });
    };
    var remove = function (id) {
      return new Promise(function (ok) {
        var r = store2("readwrite").delete(id);
        r.onsuccess = r.onerror = function () {
          ok();
        };
      });
    };
    /* shrink big photos to 1600px on the long side so they fit in the device storage */ var shrink =
      function (file) {
        return new Promise(function (ok) {
          var u = URL.createObjectURL(file),
            im = new Image();
          im.onload = function () {
            var k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)),
              c = document.createElement("canvas");
            c.width = Math.round(im.naturalWidth * k);
            c.height = Math.round(im.naturalHeight * k);
            c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
            URL.revokeObjectURL(u);
            c.toBlob(
              function (b) {
                ok(b || file);
              },
              "image/jpeg",
              0.85,
            );
          };
          im.onerror = function () {
            URL.revokeObjectURL(u);
            ok(file);
          };
          im.src = u;
        });
      };
    var showCount = function () {
      fl.classList.toggle("go", count > 0);
      stt.textContent = count + "枚（この端末に保存）";
    };
    var addFrame = function (rec, anim) {
      var u = (urls[rec.id] = URL.createObjectURL(rec.blob)),
        f = document.createElement("button");
      f.type = "button";
      f.dataset.id = rec.id;
      f.setAttribute("aria-label", "写真を大きく見る");
      f.style.backgroundImage = "url(" + u + ")";
      if (anim && !RM) f.className = "new";
      fr.appendChild(f);
      if (anim && !RM) {
        f.offsetWidth;
        f.className = "";
        f.scrollIntoView({ block: "nearest", inline: "end", behavior: "smooth" });
      }
    };
    var importAll = function (files) {
      if (!files.length) return;
      if (!db) {
        stt.textContent = "この端末では保存できません";
        return;
      }
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
      fl.classList.add("go");
      var n = files.length,
        k = 0;
      var next = function () {
        if (k >= n) {
          stt.textContent = n + "枚を取り込みました（全部で" + count + "枚）";
          bar.style.width = "100%";
          return;
        }
        shrink(files[k])
          .then(function (b) {
            return save({ blob: b, t: Date.now() });
          })
          .then(
            function (rec) {
              k++;
              count++;
              addFrame(rec, true);
              bar.style.width = (k / n) * 100 + "%";
              stt.textContent = "取り込み中 " + k + "/" + n;
              setTimeout(next, RM ? 0 : 220);
            },
            function () {
              stt.textContent = "保存できませんでした（容量がいっぱいの可能性があります）";
            },
          );
      };
      bar.style.width = "0";
      next();
    };
    var pick = function () {
      inp.click();
    };
    $(".fcam", fl).onclick = pick;
    $(".fadd", fl).onclick = pick;
    inp.onchange = function () {
      var fs = [].slice.call(inp.files);
      inp.value = "";
      importAll(fs);
    };
    /* tap a frame: view it large, or delete it */ fr.addEventListener("click", function (e) {
      var f = e.target.closest("button");
      if (!f) return;
      var id = +f.dataset.id,
        v = document.createElement("div");
      v.className = "fvw";
      v.innerHTML =
        '<div><img alt=""><div class="fvb"><button type="button" class="fvd">消す</button><button type="button" class="fvc">閉じる</button></div></div>';
      $("img", v).src = urls[id];
      document.body.appendChild(v);
      v.addEventListener("click", function (ev) {
        if (ev.target == v || ev.target.closest(".fvc")) {
          v.remove();
          return;
        }
        if (
          ev.target.closest(".fvd") &&
          confirm("この写真をこの端末から消しますか？元に戻せません。")
        ) {
          remove(id).then(function () {
            URL.revokeObjectURL(urls[id]);
            delete urls[id];
            f.remove();
            count--;
            showCount();
            v.remove();
          });
        }
      });
    });
    openDb()
      .then(function (d) {
        db = d;
        return readAll();
      })
      .then(
        function (recs) {
          recs.forEach(function (r) {
            addFrame(r, false);
          });
          count = recs.length;
          showCount();
        },
        function () {
          $(".fnote", fl).textContent = "この端末のブラウザでは写真を保存できません。";
        },
      );
    window.__filmTest = function (n, w, h) {
      /* test hook: fake photos */ w = w || 400;
      h = h || 300;
      var a = [];
      for (var i = 0; i < n; i++) {
        var c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        var g = c.getContext("2d");
        g.fillStyle = "hsl(" + (180 + i * 25) + ",60%,60%)";
        g.fillRect(0, 0, w, h);
        a.push(c);
      }
      Promise.all(
        a.map(function (c) {
          return new Promise(function (ok) {
            c.toBlob(ok, "image/png");
          });
        }),
      ).then(importAll);
    };
  }
})();
