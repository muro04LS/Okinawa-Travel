/* ui.js : サイトの動き（index.html の最後で読む） 1. 日程のDay見出しのテキストスクランブル 2. 3Dマップの読み込み中を、粗いモザイクから細かくなる写真で見せる（ImageReveal） 3. 各日の「☂ 中止・雨のとき」を開閉できるようにする（Accordion） 4. 概要の上に、行き先が流れる帯（Marquee）。タップでその日の予定へ */ (function () {
  if (!window.pg || !window.days || !window.go) return;
  var RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var css = document.createElement("style");
  css.textContent =
    ".scg{color:var(--label2);opacity:.75}" +
    /* accordion */ ".card.alt .chd{display:flex;align-items:center;gap:8px;cursor:pointer;-webkit-tap-highlight-color:transparent}" +
    ".card.alt .chd b{flex:1}" +
    ".card.alt .chd .acv{flex:none;width:22px;height:22px;display:grid;place-items:center;border-radius:50%;background:rgba(10,111,184,.1);color:#0a6fb8;transition:transform .35s cubic-bezier(.34,1.3,.64,1)}" +
    ".card.alt.open .chd .acv{transform:rotate(180deg)}" +
    ".card.alt .accb{overflow:hidden;transition:height .38s cubic-bezier(.3,.7,.3,1)}" +
    ".card.alt .accb>*{transition:opacity .3s,transform .38s cubic-bezier(.3,.7,.3,1)}" +
    ".card.alt:not(.open) .accb>*{opacity:0;transform:translateY(-6px)}" +
    /* image reveal */ ".m3rv{position:absolute;inset:0;z-index:5;pointer-events:none;transition:opacity .3s}" +
    ".m3rv canvas{position:absolute;inset:0;width:100%;height:100%}" +
    ".m3rv .lb{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);padding:6px 14px;border-radius:999px;background:rgba(255,255,255,.75);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);color:var(--label2);font-size:13px;white-space:nowrap}" +
    /* marquee */ ".mq{position:relative;margin:4px -16px 6px;overflow:hidden;touch-action:pan-y;-webkit-mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)}" +
    ".mq .mqt{display:flex;gap:8px;width:max-content;padding:6px 0;will-change:transform}" +
    ".mq .mqc{display:inline-flex;align-items:center;gap:7px;height:36px;padding:0 12px 0 4px;border-radius:999px;background:rgba(255,255,255,.7);box-shadow:0 2px 10px rgba(107,79,176,.12),inset 0 1px 0 #fff;font-size:13px;font-weight:600;color:var(--label);white-space:nowrap;cursor:pointer;user-select:none;-webkit-user-select:none}" +
    ".mq .mqc .ic{width:28px;height:28px;border-radius:50%}" +
    ".mq .mqc .ic svg{width:15px;height:15px}" +
    ".mq .mqc small{font-size:10px;font-weight:700;color:var(--label2);letter-spacing:.04em}" +
    ".mq.rm{overflow-x:auto}" +
    "@keyframes mqhit{0%,100%{box-shadow:none}30%{box-shadow:inset 0 0 0 2px var(--tint)}}" +
    ".row.mqhit{animation:mqhit 1.4s ease 2}";
  document.head.appendChild(css);
  /* ---------- 1. text scramble ---------- */ var KANA =
    "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン";
  var ASCII = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  function kindPool(c, extra) {
    if (/[A-Za-z0-9]/.test(c)) return ASCII;
    if (/[぀-ヿ一-鿿]/.test(c)) return KANA + extra;
    return null; /* spaces, signs, emoji: stay as they are */
  }
  function scramble(el, dur) {
    if (!el || el.dataset.scr || RM) return;
    var fin = el.textContent,
      chars = Array.from(fin),
      n = chars.length;
    if (!n) return;
    var extra = chars
      .filter(function (c) {
        return /[一-鿿]/.test(c);
      })
      .join("");
    el.dataset.scr = "1";
    el.setAttribute("aria-label", fin);
    el.textContent = "";
    var sp = chars.map(function (c) {
      var s = document.createElement("span");
      s.textContent = c;
      s.setAttribute("aria-hidden", "true");
      el.appendChild(s);
      return s;
    });
    sp.forEach(function (s) {
      var w = s.getBoundingClientRect().width;
      s.style.display = "inline-block";
      s.style.width = w + "px";
      s.style.textAlign = "center";
    });
    dur = dur || 750;
    var land = chars.map(function (c, i) {
      return dur * 0.75 * (i / n) + Math.random() * dur * 0.25;
    });
    var t0 = performance.now(),
      last = 0;
    (function step(now) {
      var t = now - t0,
        done = true,
        tick = now - last > 45;
      if (tick) last = now;
      for (var i = 0; i < n; i++) {
        var pool = kindPool(chars[i], extra);
        if (!pool || t >= land[i]) {
          if (sp[i].className) {
            sp[i].textContent = chars[i];
            sp[i].className = "";
          }
          continue;
        }
        done = false;
        if (tick) {
          sp[i].textContent = pool.charAt((Math.random() * pool.length) | 0);

          sp[i].className = "scg";
        }
      }
      if (!done) return requestAnimationFrame(step);
      el.textContent = fin;
      el.removeAttribute("aria-label");
      delete el.dataset.scr;
    })(t0);
  }
  window.scrambleText = scramble;
  /* replay the day title each time a day page comes into view */ for (
    var d = 0;
    d < days.length;
    d++
  )
    (function (P) {
      if (!P) return;
      var was = P.classList.contains("on");
      new MutationObserver(function () {
        var on = P.classList.contains("on");
        if (on && !was) {
          var b = P.querySelector(".card:not(.alt) .chd b");
          if (b)
            setTimeout(function () {
              scramble(b);
            }, 60);
        }
        was = on;
      }).observe(P, { attributes: true, attributeFilter: ["class"] });
    })(pg[1 + d]);
  /* ---------- 3. accordion for the rainy-day cards ---------- */ var CHEV =
    '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>';
  document.querySelectorAll(".card.alt").forEach(function (c, k) {
    var hd = c.querySelector(".chd");
    if (!hd || c.querySelector(".accb")) return;
    var body = document.createElement("div");
    body.className = "accb";
    body.id = "accb" + k;
    while (hd.nextSibling) body.appendChild(hd.nextSibling);
    c.appendChild(body);
    hd.insertAdjacentHTML("beforeend", '<span class="acv">' + CHEV + "</span>");
    hd.setAttribute("role", "button");
    hd.setAttribute("tabindex", "0");
    hd.setAttribute("aria-expanded", "false");
    hd.setAttribute("aria-controls", body.id);
    body.style.height = "0px";
    function set(open) {
      var h = body.scrollHeight;
      c.classList.toggle("open", open);
      hd.setAttribute("aria-expanded", open);
      if (RM) {
        body.style.height = open ? "auto" : "0px";
        return;
      }
      if (open) {
        body.style.height = h + "px";
        var f = function (e) {
          if (e.target == body) {
            body.style.height = "auto";
            body.removeEventListener("transitionend", f);
          }
        };
        body.addEventListener("transitionend", f);
      } else {
        body.style.height = h + "px";
        body.offsetHeight;
        body.style.height = "0px";
      }
    }
    hd.addEventListener("click", function (e) {
      e.stopPropagation();
      set(!c.classList.contains("open"));
    });
    hd.addEventListener("keydown", function (e) {
      if (e.key == "Enter" || e.key == " ") {
        e.preventDefault();
        set(!c.classList.contains("open"));
      }
    });
  });
  /* ---------- 2. image reveal while the 3D map loads ---------- */ var box =
    document.getElementById("m3");
  if (box) {
    var P3 = box.closest(".page"),
      rv = null;
    var merc = function (lat) {
      var r = (lat * Math.PI) / 180;
      return Math.log(Math.tan(r) + 1 / Math.cos(r));
    };
    function tiles(cb) {
      var z = 10,
        n = 1 << z,
        tx = function (lon) {
          return Math.floor(((lon + 180) / 360) * n);
        },
        ty = function (lat) {
          return Math.floor(((1 - merc(lat) / Math.PI) / 2) * n);
        };
      var x0 = tx(127.62),
        x1 = tx(128.36),
        y0 = ty(26.9),
        y1 = ty(26.06),
        C = document.createElement("canvas");
      C.width = (x1 - x0 + 1) * 256;
      C.height = (y1 - y0 + 1) * 256;
      var g = C.getContext("2d"),
        left = 0,
        ok = 0;
      for (var x = x0; x <= x1; x++)
        for (var y = y0; y <= y1; y++)
          (function (x, y) {
            left++;
            var im = new Image();
            im.onload = function () {
              g.drawImage(im, (x - x0) * 256, (y - y0) * 256);
              ok++;
              if (!--left) cb(ok ? C : null);
            };
            im.onerror = function () {
              if (!--left) cb(ok ? C : null);
            };
            im.src =
              "https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/" +
              z +
              "/" +
              x +
              "/" +
              y +
              ".jpg";
          })(x, y);
    }
    function start() {
      var msg = box.querySelector(".m3msg");
      if (rv || RM || !msg || !/読み込み中/.test(msg.textContent)) return;
      rv = document.createElement("div");
      rv.className = "m3rv";
      var t1 = performance.now();
      var D = document.createElement("canvas"),
        S = document.createElement("canvas"),
        lb = document.createElement("div");
      lb.className = "lb";
      lb.textContent = "3Dマップを読み込み中…";
      rv.appendChild(D);
      rv.appendChild(lb);
      var src = null,
        t0 = 0,
        doneAt = 0,
        fine = false,
        raf = 0;
      tiles(function (C) {
        if (!C || !rv) return;
        if (!msg.isConnected) {
          if (performance.now() - t1 > 1500) {
            rv = null;
            return;
          }
          src = C;
          box.appendChild(rv);
          t0 = performance.now() - 1;
          doneAt = 1;
          raf = requestAnimationFrame(draw);
          return;
        }
        /* the 3D map got ready before the photo: no reveal */ src = C;
        msg.style.visibility = "hidden";
        box.appendChild(rv);
        t0 = performance.now();
        raf = requestAnimationFrame(draw);
      });
      function blockSize(t) {
        /* after loading: always step down coarse to fine (the map is usually cached and ready at once) */ if (
          doneAt
        ) {
          var k = Math.max(0, (t - doneAt) / 110);
          return [32, 16, 8, 4, 2, 1][Math.min(5, k | 0)];
        }
        return t < 500 ? 64 : t < 1300 ? 32 : 16;
      }
      function draw(now) {
        if (!rv) return;
        try {
          frame(now);
        } catch (e) {
          stop();
        } /* never leave the overlay over the map */
      }
      function frame(now) {
        var r = box.getBoundingClientRect(),
          dpr = Math.min(2, window.devicePixelRatio || 1),
          W = Math.round(r.width * dpr),
          H = Math.round(r.height * dpr);
        if (!W || !H) {
          raf = requestAnimationFrame(draw);
          return;
        }
        /* the tab is hidden: wait */ if (D.width != W || D.height != H) {
          D.width = W;
          D.height = H;
        }
        var t = now - t0,
          b = Math.max(1, Math.round(blockSize(t) * dpr)),
          sw = Math.ceil(W / b),
          sh = Math.ceil(H / b);
        S.width = sw;
        S.height = sh;
        /* cover-fit the photo */ var s = Math.max(W / src.width, H / src.height),
          cw = W / s,
          ch = H / s,
          cx = (src.width - cw) / 2,
          cy = (src.height - ch) / 2;
        var sg = S.getContext("2d");
        sg.imageSmoothingEnabled = true;

        sg.drawImage(src, cx, cy, cw, ch, 0, 0, sw, sh);
        var g = D.getContext("2d");
        g.imageSmoothingEnabled = false;
        g.clearRect(0, 0, W, H);
        g.drawImage(S, 0, 0, W, H);
        if (!doneAt) {
          /* thinking: a light band sweeps and a few blocks flicker */ var p = (t / 1400) % 1,
            x = (p * 1.6 - 0.3) * W,
            gr = g.createLinearGradient(x - W * 0.25, 0, x + W * 0.25, H * 0.3);
          gr.addColorStop(0, "rgba(255,255,255,0)");
          gr.addColorStop(0.5, "rgba(255,255,255,.28)");
          gr.addColorStop(1, "rgba(255,255,255,0)");
          g.fillStyle = gr;
          g.fillRect(0, 0, W, H);
          g.fillStyle = "rgba(255,255,255,.18)";
          for (var i = 0; i < 14; i++)
            g.fillRect(((Math.random() * sw) | 0) * b, ((Math.random() * sh) | 0) * b, b, b);
        }
        if (doneAt && t - doneAt > 6 * 110 && !fine) {
          fine = true;
          rv.style.opacity = "0";
          setTimeout(stop, 340);
        }
        raf = requestAnimationFrame(draw);
      }
      function stop() {
        if (raf) cancelAnimationFrame(raf);
        if (rv && rv.parentNode) rv.parentNode.removeChild(rv);
        rv = null;
      }
      /* the site clears the box when three.js is ready (or shows an error message) */ new MutationObserver(
        function () {
          if (!rv) return;
          if (!rv.parentNode && src) {
            var err = box.querySelector(".m3msg");
            if (err) {
              stop();
              return;
            }
            box.appendChild(rv);
            doneAt = performance.now() - t0;
          }
        },
      ).observe(box, { childList: true });
    }
    if (P3)
      new MutationObserver(function () {
        if (P3.classList.contains("on")) start();
      }).observe(P3, { attributes: true, attributeFilter: ["class"] });
  }

  /* ---------- 4. marquee of the places on the overview ---------- */ var P0 = pg[0];
  if (P0) {
    var SKIP = /空港|チェック|ランチ|そば|返却|ホテル|食材/,
      items = [];
    days.forEach(function (dy, di) {
      var rows = pg[1 + di] ? pg[1 + di].querySelectorAll(".card:not(.alt) .row:not(.move)") : [];
      rows.forEach(function (row) {
        var nm = row.querySelector(".name");
        if (!nm) return;
        var full = nm.childNodes[0] ? nm.childNodes[0].textContent.trim() : nm.textContent.trim();
        if (SKIP.test(full)) return;
        var short = full
          .replace(/[\u{1F300}-\u{1FAFF}☀-➿]️?/gu, "")
          .replace(/（.*?）/g, "")
          .trim();
        var icn = row.querySelector(".ic");
        items.push({ d: di, full: full, t: short, ic: icn ? icn.outerHTML : "" });
      });
    });
    if (items.length) {
      var mq = document.createElement("div");
      mq.className = "mq" + (RM ? " rm" : "");
      mq.setAttribute("aria-label", "旅の行き先");
      var chip = function (it, i) {
        return (
          '<span class="mqc" data-i="' +
          i +
          '" role="button" tabindex="0">' +
          it.ic +
          it.t +
          "<small>DAY " +
          (it.d + 1) +
          "</small></span>"
        );
      };
      var one = items.map(chip).join("");
      mq.innerHTML = '<div class="mqt">' + one + (RM ? "" : one) + "</div>";
      P0.insertBefore(mq, P0.firstChild);
      var tr = mq.firstChild,
        off = 0,
        half = 0,
        vel = 0,
        hold = false,
        drag = null,
        lastT = 0,
        SPEED = 28;
      /* px per second */ function jump(i) {
        var it = items[i];
        go(1, it.d);
        setTimeout(function () {
          var rows = pg[1 + it.d].querySelectorAll(".row"),
            hit = null;
          rows.forEach(function (r) {
            var nm = r.querySelector(".name");
            if (!hit && nm && nm.textContent.indexOf(it.full) == 0) hit = r;
          });
          if (hit) {
            hit.scrollIntoView({ block: "center", behavior: RM ? "auto" : "smooth" });
            hit.classList.remove("mqhit");
            hit.offsetWidth;
            hit.classList.add("mqhit");
          }
        }, 420);
      }

      mq.addEventListener("keydown", function (e) {
        var c = e.target.closest(".mqc");
        if (c && (e.key == "Enter" || e.key == " ")) {
          e.preventDefault();
          jump(+c.dataset.i);
        }
      });
      if (RM) {
        mq.addEventListener("click", function (e) {
          var c = e.target.closest(".mqc");
          if (c) jump(+c.dataset.i);
        });
      } else {
        mq.addEventListener("pointerdown", function (e) {
          hold = true;
          drag = {
            x: e.clientX,
            y: e.clientY,
            o: off,
            t: performance.now(),
            moved: false,
            id: e.pointerId,
            lx: e.clientX,
            lt: performance.now(),
          };
          vel = 0;
        });
        mq.addEventListener("pointermove", function (e) {
          if (!drag || e.pointerId != drag.id) return;
          var dx = e.clientX - drag.x,
            dy = e.clientY - drag.y;
          if (!drag.moved && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) {
            drag.moved = true;
            try {
              mq.setPointerCapture(e.pointerId);
            } catch (er) {}
          }
          if (drag.moved) {
            var now = performance.now();
            vel = ((e.clientX - drag.lx) / Math.max(1, now - drag.lt)) * 1000;
            drag.lx = e.clientX;
            drag.lt = now;
            off = drag.o + dx;
          }
        });
        var up = function (e) {
          if (!drag) return;

          if (!drag.moved && e.type == "pointerup") {
            var c = e.target.closest(".mqc");
            if (c) jump(+c.dataset.i);
            vel = 0;
          }
          drag = null;
          hold = false;
        };
        mq.addEventListener("pointerup", up);
        mq.addEventListener("pointercancel", up);
        /* hover pauses only with a real mouse: iPhone sends mouseenter on tap and no mouseleave */ mq.addEventListener(
          "pointerenter",
          function (e) {
            if (e.pointerType == "mouse") hold = true;
          },
        );
        mq.addEventListener("pointerleave", function (e) {
          if (e.pointerType == "mouse" && !drag) hold = false;
        });
        (function loop(now) {
          var dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 0;
          lastT = now;
          if (!half) half = tr.scrollWidth / 2;
          if (P0.classList.contains("on") && half) {
            if (!drag) {
              if (Math.abs(vel) > 5) {
                off += vel * dt;
                vel *= Math.pow(0.04, dt);
              } else if (!hold) off -= SPEED * dt;
            }
            if (off <= -half) off += half;
            if (off > 0) off -= half;
            tr.style.transform = "translate3d(" + off.toFixed(1) + "px,0,0)";
          }
          requestAnimationFrame(loop);
        })(performance.now());
        addEventListener("resize", function () {
          half = 0;
        });
      }
    }
  }
})();
