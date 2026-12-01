/* film.js : メモの「旅の写真」から、フィルム映画風の演出を見る（emoji.js の後に読む） */ /* three.js（3Dタブと同じ 0.170.0）で描く。SDカード（指で回せる）→「取り込む」→ 数字・ブロック・光の筋に崩れて下へ流れ込む → ネガがせり上がり写真が焼き付く → 横スワイプでネガを送れる */ (function () {
  "use strict";
  var THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js";
  var RM = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  var LEN = 21,
    T0 = 1.6,
    MAXP = 16;
  var FONT =
    '-apple-system,BlinkMacSystemFont,"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP",sans-serif';
  var MONO = "ui-monospace,Menlo,Consolas,monospace";
  var ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14M17 5v14M3 9.5h4M3 14.5h4M17 9.5h4M17 14.5h4"/></svg>';
  var CSS =
    ".flm .fmv{display:none;align-items:center;justify-content:center;gap:10px;width:100%;margin-top:12px;padding:14px;border:0;border-radius:16px;background:linear-gradient(135deg,#3a1706,#c0581c);color:#fff;font:inherit;font-size:15px;font-weight:600;cursor:pointer;box-shadow:0 6px 20px rgba(192,88,28,.35)}" +
    ".flm.go .fmv{display:flex}.flm .fmv svg{width:24px;height:24px}.flm .fmv:active{transform:scale(.97)}" +
    "#fmo{position:fixed;inset:0;z-index:900;background:#000;touch-action:none;-webkit-user-select:none;user-select:none}" +
    "#fmo canvas{position:absolute;left:0;top:0;width:100%;height:100%;touch-action:none}" +
    "#fmo .fmx{position:absolute;top:calc(10px + env(safe-area-inset-top,0px));right:12px;width:40px;height:40px;padding:0;border:0;border-radius:50%;background:rgba(255,255,255,.14);color:#fff;font:400 24px/40px " +
    FONT +
    ";cursor:pointer;z-index:2}" +
    "#fmo .fme{position:absolute;left:0;right:0;bottom:calc(112px + env(safe-area-inset-bottom,0px));display:flex;justify-content:center;gap:10px;opacity:0;pointer-events:none;transition:opacity .5s;z-index:2}" +
    "#fmo .fme.on{opacity:1;pointer-events:auto}" +
    "#fmo .fme button{height:42px;padding:0 20px;border:0;border-radius:21px;background:rgba(255,255,255,.16);color:#fff;font:600 15px " +
    FONT +
    ";cursor:pointer}" +
    "#fmo .fmn{position:absolute;left:16px;right:16px;top:45%;text-align:center;color:rgba(255,255,255,.75);font:13px " +
    FONT +
    ";z-index:2}" +
    "#fmo .fsb{position:absolute;left:0;bottom:0;height:env(safe-area-inset-bottom,0px);width:1px;visibility:hidden}";

  /* ===== 小道具 ===== */ function cl(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  function sm(v) {
    v = cl(v);
    return v * v * (3 - 2 * v);
  }
  function bell(t, c, w) {
    var d = (t - c) / w;
    return Math.exp(-d * d);
  }
  function back(v) {
    v = cl(v);
    var s = 1.4;
    v -= 1;
    return v * v * ((s + 1) * v + s) + 1;
  }
  function canvas(w, h) {
    var c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  }
  function rr(g, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }
  function norm(v) {
    var l = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) || 1;
    return [v[0] / l, v[1] / l, v[2] / l];
  }
  function cross(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  }
  function cover(im, w, h) {
    var c = canvas(w, h),
      g = c.getContext("2d"),
      iw = im.naturalWidth || im.width,
      ih = im.naturalHeight || im.height;
    var k = Math.max(w / iw, h / ih),
      sw = w / k,
      sh = h / k;
    g.drawImage(im, (iw - sw) / 2, (ih - sh) / 2, sw, sh, 0, 0, w, h);
    return c;
  }
  function load(u) {
    return new Promise(function (ok) {
      var im = new Image();
      im.onload = function () {
        ok(im);
      };
      im.onerror = function () {
        ok(null);
      };
      im.src = u;
    });
  }
  function speckle(g, w, h, n, a) {
    for (var i = 0; i < n; i++) {
      g.fillStyle =
        Math.random() < 0.5 ? "rgba(255,255,255," + a + ")" : "rgba(0,0,0," + a * 1.6 + ")";
      g.fillRect(Math.random() * w, Math.random() * h, 1.2, 1.2);
    }
  }

  function scratches(g, x, y, w, h, n, a) {
    g.lineWidth = 0.6;
    for (var i = 0; i < n; i++) {
      var sx = x + Math.random() * w,
        sy = y + Math.random() * h,
        l = 6 + Math.random() * 40,
        an = Math.random() * 6.28;
      g.strokeStyle = "rgba(255,255,255," + a * (0.4 + Math.random() * 0.6) + ")";
      g.beginPath();
      g.moveTo(sx, sy);
      g.quadraticCurveTo(
        sx + Math.cos(an) * l * 0.5 + 3,
        sy + Math.sin(an) * l * 0.5,
        sx + Math.cos(an) * l,
        sy + Math.sin(an) * l,
      );
      g.stroke();
    }
  }
  /* ===== SDカードの絵（オリジナルの意匠。実在の商品名やロゴは使わない）。480×640 の座標で描く ===== */ function sdPath(
    g,
    w,
    h,
    c,
    r,
  ) {
    g.beginPath();
    g.moveTo(r, 0);
    g.lineTo(w - c, 0);
    g.lineTo(w, c);
    g.lineTo(w, h - r);
    g.arcTo(w, h, w - r, h, r);
    g.lineTo(r, h);
    g.arcTo(0, h, 0, h - r, r);
    g.lineTo(0, r);
    g.arcTo(0, 0, r, 0, r);
    g.closePath();
  }
  /* ラベルは本体より一回り小さい角丸のシール（角が欠けているのは本体だけ） */ var LX = 28,
    LY = 60,
    LW = 424,
    LH = 500;
  function labelPath(g) {
    rr(g, LX, LY, LW, LH, 14);
  }
  /* 裏から見た座標（左右反転済み）での端子の位置 */ var PADS = (function () {
    var a = [],
      i;
    for (i = 0; i < 8; i++) {
      a.push([120 + i * 41, 0, 30, 118]);
    }
    a[0] = [120, 26, 30, 92];
    a.push([82, 34, 24, 84]);
    return a;
  })();
  function dust(g, x, y, w, h, n, a) {
    for (var i = 0; i < n; i++) {
      var s = 0.6 + Math.random() * 1.3;
      g.fillStyle = "rgba(255,255,255," + a * (0.4 + Math.random() * 0.6) + ")";
      g.beginPath();
      g.arc(x + Math.random() * w, y + Math.random() * h, s, 0, 6.28);
      g.fill();
    }
  }

  function sdFront(n) {
    var c = canvas(960, 1280),
      g = c.getContext("2d");
    g.setTransform(2, 0, 0, 2, 0, 0);
    g.fillStyle = "#38383c";
    g.fillRect(0, 0, 480, 640);
    speckle(g, 480, 640, 7000, 0.03);
    /* 下の縁の成形の溝2本 */ [588, 606].forEach(function (yy) {
      g.fillStyle = "rgba(0,0,0,.55)";
      g.fillRect(18, yy, 444, 2.2);
      g.fillStyle = "rgba(255,255,255,.08)";
      g.fillRect(18, yy + 2.2, 444, 1.4);
    });
    /* LOCKの溝とスイッチ */ g.fillStyle = "#0a0a0c";
    g.fillRect(0, 150, 8, 120);
    g.fillStyle = "#e2e2e4";
    rr(g, 1, 158, 6.5, 36, 1.5);
    g.fill();
    g.fillStyle = "rgba(0,0,0,.35)";
    g.fillRect(1, 186, 6.5, 2);
    /* ラベルが収まる浅いくぼみ */ rr(g, LX - 4, LY - 4, LW + 8, LH + 8, 17);
    g.strokeStyle = "rgba(0,0,0,.55)";
    g.lineWidth = 2;
    g.stroke();
    rr(g, LX - 2.6, LY - 2.6, LW + 5.2, LH + 5.2, 16);
    g.strokeStyle = "rgba(255,255,255,.05)";
    g.lineWidth = 1;
    g.stroke();
    dust(g, 0, 0, 480, 640, 40, 0.18);
    /* ラベル本体 */ g.save();
    labelPath(g);
    g.shadowColor = "rgba(0,0,0,.9)";
    g.shadowBlur = 3;
    g.shadowOffsetY = 1;
    g.fillStyle = "#0b0b0c";
    g.fill();
    g.restore();
    g.save();
    labelPath(g);
    g.clip();
    g.translate(LX, LY);
    var lb = g.createLinearGradient(0, 0, LW, LH);
    lb.addColorStop(0, "rgba(255,255,255,.02)");
    lb.addColorStop(1, "rgba(0,0,0,.1)");
    g.fillStyle = lb;
    g.fillRect(0, 0, LW, LH);
    speckle(g, LW, LH, 3500, 0.022);
    /* 右端の黄色い帯（上に枚数の枠） */ var yb = g.createLinearGradient(330, 0, LW, 0);
    yb.addColorStop(0, "#e9c43d");
    yb.addColorStop(1, "#dcb12a");
    g.fillStyle = yb;
    g.fillRect(332, 0, LW - 332, LH);
    g.fillStyle = "#121214";
    g.fillRect(332, 84, LW - 332, 3);
    g.fillStyle = "#1a1405";
    g.font = "700 34px " + FONT;
    g.fillText(String(n), 346, 42);
    g.font = "700 10px " + FONT;
    g.fillText("ON CARD", 347, 66);
    g.save();
    g.translate(402, 484);
    g.rotate(-Math.PI / 2);
    g.font = "900 54px " + FONT;
    g.fillText("OKINAWA", 0, 0);
    g.restore();
    /* 白と黄色の印刷 */ g.fillStyle = "#ececec";
    g.font = "800 64px " + FONT;
    g.fillText(String(n), 22, 76);
    var nw = g.measureText(String(n)).width;
    g.font = "700 28px " + FONT;
    g.fillText("NEW", 32 + nw, 76);
    g.fillStyle = "#e6bf38";
    g.font = "italic 800 17px " + FONT;
    g.fillText("NEW PHOTOS", 22, 132);
    g.strokeStyle = "#e6bf38";
    g.lineWidth = 2;
    rr(g, 140, 114, 48, 25, 5);
    g.stroke();
    g.font = "800 14px " + FONT;
    g.fillText("RAW", 149, 132);
    g.save();
    g.translate(13, 160);
    g.rotate(Math.PI / 2);
    g.fillStyle = "#d8d8da";
    g.font = "800 10px " + FONT;
    g.fillText("LOCK", 0, 0);
    g.restore();
    g.fillStyle = "#d8d8da";
    g.beginPath();
    g.moveTo(5, 194);
    g.lineTo(13, 194);
    g.lineTo(9, 200);
    g.closePath();
    g.fill();
    g.fillRect(5, 204, 8, 8);
    g.fillStyle = "#ededed";
    g.font = "700 50px " + FONT;
    g.fillText("Trip Card", 22, 300);
    g.font = "700 17px " + FONT;
    g.fillStyle = "#dcdcde";
    g.fillText("TRAVEL MEMORY CARD", 24, 334);
    g.fillStyle = "#e6e6e6";
    g.font = "800 26px " + FONT;
    g.fillText("64GB", 22, 430);
    g.strokeStyle = "#e6e6e6";
    g.lineWidth = 2;
    rr(g, 102, 409, 44, 27, 5);
    g.stroke();
    g.font = "800 15px " + FONT;
    g.fillText("V30", 109, 428);
    g.fillStyle = "#9c9ca4";
    g.font = "700 13px " + FONT;
    g.fillText("UHS-I", 156, 428);
    g.font = "600 11px " + MONO;
    g.fillText("TRAVEL-0414 2028.04", 22, 462);
    /* 使い込んだ跡：白いほこりと擦り傷、縁の擦れ */ dust(g, 0, 0, LW, LH, 70, 0.32);
    scratches(g, 0, 0, LW, LH, 34, 0.12);
    g.restore();
    labelPath(g);
    g.strokeStyle = "rgba(255,255,255,.1)";
    g.lineWidth = 1;
    g.stroke();
    return c;
  }
  function sdBack(n) {
    var c = canvas(960, 1280),
      g = c.getContext("2d"),
      i;
    g.setTransform(2, 0, 0, 2, 0, 0);
    g.fillStyle = "#242428";
    g.fillRect(0, 0, 480, 640);
    speckle(g, 480, 640, 6000, 0.03);
    for (i = 0; i < PADS.length; i++) {
      var p = PADS[i];
      g.fillStyle = "#070708";
      g.fillRect(p[0] - 5, 0, p[2] + 10, p[1] + p[3] + 6);
    }
    for (i = 0; i < PADS.length; i++) {
      var q = PADS[i],
        gd = g.createLinearGradient(q[0], 0, q[0] + q[2], q[3]);
      gd.addColorStop(0, "#e9c870");
      gd.addColorStop(0.4, "#c9a04a");
      gd.addColorStop(1, "#dcb763");
      g.fillStyle = gd;
      g.fillRect(q[0], q[1] + 6, q[2], q[3] - 6);
      g.save();
      g.beginPath();
      g.rect(q[0], q[1] + 6, q[2], q[3] - 6);
      g.clip();
      scratches(g, q[0], q[1] + 6, q[2], q[3] - 6, 4, 0.2);
      g.restore();
    }
    g.strokeStyle = "rgba(0,0,0,.5)";
    g.lineWidth = 2;
    rr(g, 18, 150, 444, 470, 12);
    g.stroke();
    g.strokeStyle = "rgba(255,255,255,.05)";
    g.lineWidth = 1;
    rr(g, 19.5, 151.5, 441, 467, 11);
    g.stroke();
    g.fillStyle = "rgba(150,150,158,.8)";
    g.font = "500 22px " + MONO;
    g.fillText("2 0 2 8 0 4 1 4 0 6 2 4", 70, 430);
    g.font = "500 17px " + MONO;
    g.fillText("0 4 1 4 0 2 0 2 8 0", 100, 466);
    g.save();
    g.translate(420, 330);
    g.rotate(-Math.PI / 2);
    g.fillText("8 4 0 0 0 4 1 4", 0, 0);
    g.restore();
    g.fillStyle = "#0b0b0d";
    g.fillRect(471, 150, 9, 112);
    g.fillStyle = "#d9d9dc";
    rr(g, 472, 160, 6.5, 34, 1.5);
    g.fill();
    scratches(g, 20, 160, 440, 460, 20, 0.07);
    return c;
  }
  /* 凸凹の法線マップ（樹脂の部分だけ。ラベルと端子は平ら） */ function sdNormal(isBack) {
    var w = 480,
      h = 640,
      m = canvas(w, h),
      mg = m.getContext("2d"),
      i,
      x,
      y;
    mg.fillStyle = "#fff";
    if (!isBack) {
      labelPath(mg);
      mg.fill();
    } else {
      PADS.forEach(function (p) {
        mg.fillRect(p[0] - 5, 0, p[2] + 10, p[1] + p[3] + 6);
      });
    }
    var mk = mg.getImageData(0, 0, w, h).data;
    function grid(gw, gh) {
      var a = new Float32Array((gw + 2) * (gh + 2));
      for (var k = 0; k < a.length; k++) {
        a[k] = Math.random();
      }
      return { a: a, w: gw + 2 };
    }
    function samp(G, sx, sy) {
      var x0 = sx | 0,
        y0 = sy | 0,
        fx = sx - x0,
        fy = sy - y0,
        k = y0 * G.w + x0;
      var a = G.a[k] + (G.a[k + 1] - G.a[k]) * fx,
        b = G.a[k + G.w] + (G.a[k + G.w + 1] - G.a[k + G.w]) * fx;
      return a + (b - a) * fy;
    }
    var A = grid(Math.ceil(w / 2.4), Math.ceil(h / 2.4)),
      B = grid(Math.ceil(w / 1.2), Math.ceil(h / 1.2)),
      hm = new Float32Array(w * h);
    for (y = 0; y < h; y++) {
      for (x = 0; x < w; x++) {
        i = y * w + x;
        hm[i] =
          mk[i * 4 + 3] > 10
            ? 0.5
            : samp(A, x / 2.4, y / 2.4) * 0.6 + samp(B, x / 1.2, y / 1.2) * 0.4;
      }
    }
    var out = canvas(w, h),
      og = out.getContext("2d"),
      im = og.createImageData(w, h),
      d = im.data,
      s = 2.2;
    for (y = 0; y < h; y++) {
      for (x = 0; x < w; x++) {
        i = y * w + x;
        var dx = (hm[x > 0 ? i - 1 : i] - hm[x < w - 1 ? i + 1 : i]) * s,
          dy = (hm[y < h - 1 ? i + w : i] - hm[y > 0 ? i - w : i]) * s;
        var l = Math.sqrt(dx * dx + dy * dy + 1);
        d[i * 4] = ((dx / l) * 0.5 + 0.5) * 255;
        d[i * 4 + 1] = ((dy / l) * 0.5 + 0.5) * 255;
        d[i * 4 + 2] = ((1 / l) * 0.5 + 0.5) * 255;
        d[i * 4 + 3] = 255;
      }
    }
    og.putImageData(im, 0, 0);
    return out;
  }
  /* 粗さ（緑）と金属（青）の地図 */ function sdORM(isBack) {
    var c = canvas(240, 320),
      g = c.getContext("2d");
    g.setTransform(0.5, 0, 0, 0.5, 0, 0);
    g.fillStyle = "rgb(255,190,0)";
    g.fillRect(0, 0, 480, 640);
    if (!isBack) {
      labelPath(g);
      g.fillStyle = "rgb(255,165,0)";
      g.fill();
    } else {
      g.fillStyle = "rgb(255,80,150)";
      PADS.forEach(function (p) {
        g.fillRect(p[0], p[1] + 6, p[2], p[3] - 6);
      });
    }
    return c;
  }
  function glyphAtlas() {
    var c = canvas(256, 256),
      g = c.getContext("2d"),
      s = "0123456789ABCDEF",
      i;
    g.fillStyle = "#fff";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = "700 50px " + MONO;
    for (i = 0; i < 16; i++) {
      g.fillText(s.charAt(i), (i % 4) * 64 + 32, Math.floor(i / 4) * 64 + 34);
    }
    return c;
  }
  /* ===== ネガ1コマ分（35mm判の比率：幅38・高さ35、コマ36×24）。1.5倍の解像度 ===== */ var U = 11,
    TW = 38 * U,
    TH = 35 * U,
    FX = U,
    FY = 5.5 * U,
    FW = 36 * U,
    FH = 24 * U,
    TS = 1.5;
  function tri2(g, x, y, s) {
    g.beginPath();
    g.moveTo(x, y - s);
    g.lineTo(x + s * 1.4, y);
    g.lineTo(x, y + s);
    g.closePath();
    g.fill();
  }
  function tile(src, no) {
    var c = canvas(TW * TS, TH * TS),
      g = c.getContext("2d"),
      i;
    g.setTransform(TS, 0, 0, TS, 0, 0);
    var bg = g.createLinearGradient(0, 0, 0, TH);
    bg.addColorStop(0, "#f09a45");
    bg.addColorStop(0.16, "#e6792b");
    bg.addColorStop(0.5, "#dc6a1e");
    bg.addColorStop(0.84, "#e6792b");
    bg.addColorStop(1, "#f09a45");
    g.fillStyle = bg;
    g.fillRect(0, 0, TW, TH);
    speckle(g, TW, TH, 1600, 0.04);
    g.fillStyle = "rgba(78,22,3,.9)";
    function dx(x0, y0) {
      var pat = [
          [3, 4],
          [3, 7],
          [6, 4],
          [3, 7],
          [9, 4],
          [3, 7],
          [3, 4],
          [6, 7],
          [3, 4],
        ],
        k,
        xx = x0;
      for (k = 0; k < pat.length; k++) {
        g.fillRect(xx, y0 + 7 - pat[k][1], pat[k][0], pat[k][1]);
        xx += pat[k][0] + 1.5;
      }
    }
    dx(60, 3);
    dx(290, 3);
    g.font = "700 10px " + MONO;
    g.fillText(String(no), 30, 11);
    tri2(g, 214, 7, 3.5);
    g.fillText(no + "A", 222, 11);
    g.fillText(String(no + 1), 392, 11);
    g.font = "800 10px " + FONT;
    g.fillText("O K I N A W A 4 0 0", 112, TH - 3);
    g.font = "700 10px " + MONO;
    tri2(g, 40, TH - 7, 3.5);
    g.fillText(no + "A", 48, TH - 3);
    dx(300, TH - 11);
    g.globalCompositeOperation = "destination-out";
    for (i = 0; i < 8; i++) {
      var hx = i * 4.75 * U + 1.4 * U;
      rr(g, hx, 13, 1.98 * U, 2.8 * U, 3.5);
      g.fill();
      rr(g, hx, TH - 13 - 2.8 * U, 1.98 * U, 2.8 * U, 3.5);
      g.fill();
    }
    g.globalCompositeOperation = "source-over";
    g.save();
    rr(g, FX, FY, FW, FH, 8);
    g.clip();
    g.drawImage(src, FX, FY, FW, FH);
    var px = Math.round(FX * TS),
      py = Math.round(FY * TS),
      pw = Math.round(FW * TS),
      ph = Math.round(FH * TS);
    var im = g.getImageData(px, py, pw, ph),
      d = im.data,
      L;
    for (i = 0; i < d.length; i += 4) {
      L = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255;
      L = 0.05 + L * 0.9;
      d[i] = Math.min(255, (50 + 198 * Math.pow(L, 0.8)) * 0.9 + d[i] * 0.1);
      d[i + 1] = Math.min(255, (13 + 124 * Math.pow(L, 1.3)) * 0.9 + d[i + 1] * 0.1);
      d[i + 2] = Math.min(255, (4 + 52 * Math.pow(L, 2.1)) * 0.9 + d[i + 2] * 0.1);
    }
    g.putImageData(im, px, py);
    speckle(g, FW + FX, FH + FY, 2200, 0.05);
    g.fillStyle = "rgba(255,240,220,.45)";
    for (i = 0; i < 6; i++) {
      g.fillRect(
        FX + Math.random() * FW,
        FY + Math.random() * FH,
        1 + Math.random() * 1.5,
        1 + Math.random() * 1.5,
      );
    }
    g.fillStyle = "rgba(255,230,200,.1)";
    for (i = 0; i < 2; i++) {
      g.fillRect(FX + Math.random() * FW, FY, 0.7, FH);
    }
    var vg = g.createRadialGradient(
      FX + FW / 2,
      FY + FH / 2,
      FH * 0.35,
      FX + FW / 2,
      FY + FH / 2,
      FW * 0.62,
    );
    vg.addColorStop(0, "rgba(50,12,0,0)");
    vg.addColorStop(1, "rgba(50,12,0,.5)");
    g.fillStyle = vg;
    g.fillRect(FX, FY, FW, FH);
    g.restore();
    rr(g, FX, FY, FW, FH, 8);
    g.strokeStyle = "rgba(90,26,4,.75)";
    g.lineWidth = 1.2;
    g.stroke();
    return c;
  }
  /* ===== シェーダー ===== */ var VQ =
    "varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}";
  var F_BRIGHT =
    "uniform sampler2D t;uniform float th;varying vec2 vUv;void main(){vec3 c=texture2D(t,vUv).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(th,th+0.7,l),1.);}";
  var F_DOWN =
    "uniform sampler2D t;uniform vec2 px;varying vec2 vUv;void main(){vec3 c=texture2D(t,vUv).rgb*4.;c+=texture2D(t,vUv+vec2(-px.x,-px.y)).rgb;c+=texture2D(t,vUv+vec2(px.x,-px.y)).rgb;c+=texture2D(t,vUv+vec2(-px.x,px.y)).rgb;c+=texture2D(t,vUv+vec2(px.x,px.y)).rgb;gl_FragColor=vec4(c/8.,1.);}";
  var F_COMP = [
    "uniform sampler2D tS,tB1,tB2,tB3;uniform vec2 uRes;uniform float uCA,uT,uGrain,uBloom,uBurst,uAmb,uShaft;uniform vec4 uGlow,uRay;uniform vec2 uBP;varying vec2 vUv;",
    "vec3 aces(vec3 x){return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.,1.);}",
    "float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}",
    "void main(){vec2 uv=vUv;vec2 d=uv-0.5;float ca=uCA*(0.35+dot(d,d)*2.5);",
    "vec3 c=vec3(texture2D(tS,uv+d*ca).r,texture2D(tS,uv).g,texture2D(tS,uv-d*ca).b);",
    "vec3 b=texture2D(tB1,uv).rgb*0.6+texture2D(tB2,uv).rgb*0.8+texture2D(tB3,uv).rgb*1.1;",
    "b.r=b.r*0.7+(texture2D(tB2,uv+d*ca*2.).r+texture2D(tB3,uv+d*ca*3.).r)*0.4;b.b=b.b*0.7+(texture2D(tB2,uv-d*ca*2.).b+texture2D(tB3,uv-d*ca*3.).b)*0.4;",
    "c+=b*uBloom;vec2 asp=vec2(uRes.x/uRes.y,1.);",
    "if(uGlow.z>0.){vec2 g=(uv-uGlow.xy)*asp;float r=length(g);c+=vec3(1.,.95,.88)*uGlow.z*(exp(-r*r/(uGlow.w*uGlow.w))*1.4+exp(-abs(g.y)*110.)*exp(-abs(g.x)*2.2)*0.9);",
    "float a=atan(g.x,g.y);float ry=pow(0.5+0.5*sin(a*41.+sin(a*9.+uT*.5)*2.),16.)*smoothstep(0.9,0.,abs(a))*smoothstep(0.,.03,g.y)*exp(-r*4.);c+=vec3(1.,.9,.8)*ry*uGlow.z*0.3;}",
    "if(uRay.z>0.){vec2 g=(uv-uRay.xy)*asp;float r=length(g);float a=atan(g.x,g.y);float ry=pow(0.5+0.5*sin(a*15.+sin(a*4.+uT*.3)*2.5),5.)*smoothstep(1.35,0.,abs(a))*smoothstep(0.,.04,g.y)*exp(-r*1.5);",
    "c+=vec3(1.,.6,.32)*ry*uRay.z*0.55+vec3(1.,.55,.28)*exp(-r*r*9.)*uRay.z*0.35;}",
    "if(uBurst>0.){vec2 g=(uv-uBP)*asp;float r=length(g);c+=vec3(1.,.97,.93)*uBurst*(exp(-r*r*90.)*2.6+exp(-r*r*18.)*0.35)+vec3(.38,.28,.9)*uBurst*exp(-r*r*5.)*0.22;}",
    "if(uShaft>0.){float s=0.;for(int i=0;i<6;i++){float fi=float(i);float cx=0.12+fi*0.155+0.02*sin(uT*0.6+fi*2.1);float w=0.035+0.02*fract(fi*0.37);float dd=(uv.x-cx)/w;s+=exp(-dd*dd)*(0.5+0.5*fract(fi*0.71));}",
    "s*=smoothstep(1.05,0.,uv.y);vec3 tn=mix(vec3(.35,.8,.85),vec3(.75,.5,1.),uv.x);c+=tn*s*uShaft*0.32;}",
    "if(uAmb>0.){c+=(vec3(.08,.32,.36)*exp(-length((uv-vec2(.05,-.05))*asp)*2.3)+vec3(.3,.16,.38)*exp(-length((uv-vec2(.95,-.05))*asp)*2.3))*uAmb;}",
    "c=aces(c);float vg=smoothstep(1.1,.32,length(d*vec2(1.,.92)));c*=mix(.42,1.,vg);",
    "c=pow(max(c,0.),vec3(1./2.2));c+=(hs(uv*uRes+fract(uT)*91.)-0.5)*uGrain;gl_FragColor=vec4(c,1.);}",
  ].join("\n");

  var P_COMMON = [
    "uniform float uT,uTT,uZ,uPx,uDist;uniform mat4 uCard;uniform vec3 uTarget;uniform vec2 uSz;attribute vec2 aUV;attribute vec4 aSeed;",
    "float rel(){return aUV.y*2.32+0.06+aSeed.x*0.1;}",
    "vec3 home(){return (uCard*vec4((aUV.x-0.5)*uSz.x,(aUV.y-0.5)*uSz.y,uZ,1.)).xyz;}",
    "vec3 ppos(float dt,vec3 h){float D=2.3+aSeed.y*1.8;float u=clamp(dt/D,0.,1.);float e=u*u*(3.-2.*u);float q=1.-e;",
    "vec3 c=vec3(h.x+(aSeed.z-0.5)*uSz.x*1.3,h.y+(uTarget.y-h.y)*0.62,h.z*0.4);vec3 p=q*q*h+2.*q*e*c+e*e*uTarget;",
    "p.x+=(sin(dt*2.2+aSeed.w*6.28)*1.1*(0.4+aSeed.x)+sin(p.y*0.16-uTT*3.1)*1.)*q*e*4.;return p;}",
  ].join("\n");
  var V_PTS =
    P_COMMON +
    "\nvarying float vA,vK,vG;void main(){float dt=uT-rel();vec3 h=home();vec3 p=h;float s=0.;vA=0.;vK=0.;vG=0.;" +
    "if(dt>0.){if(aSeed.w<0.05&&dt<0.55){vK=1.;s=7.;p=h+vec3(0.,-dt*dt*4.,0.);vA=0.95-dt*0.8;vG=floor(fract(aSeed.z*7.+uTT*9.)*16.);}" +
    "else if(aSeed.w<0.17&&dt<0.9){s=mix(2.8,0.9,dt/0.9);p=h+vec3((aSeed.z-0.5)*0.3,-dt*dt*8.-dt*1.2,0.);vA=0.7;}}" +
    "vec4 mv=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=s*uPx*(uDist/-mv.z);if(s<=0.)gl_Position=vec4(2.,2.,2.,1.);}";
  var F_PTS =
    "uniform sampler2D uGl;varying float vA,vK,vG;void main(){vec2 pc=gl_PointCoord;float a;if(vK>0.5){vec2 ce=vec2(mod(vG,4.),floor(vG/4.));vec2 g=(ce+pc)/4.;a=texture2D(uGl,vec2(g.x,1.-g.y)).r;}else{vec2 q=abs(pc-0.5);a=step(max(q.x,q.y),0.44);}gl_FragColor=vec4(vec3(1.)*a*vA,a*vA);}";
  var V_LN =
    P_COMMON +
    "\nuniform sampler2D uMap;attribute float aEnd;varying float vA;varying vec3 vC;void main(){float dt=uT-rel();vec3 h=home();vec3 p=h;vA=0.;" +
    "float st=aSeed.w<0.16?0.5:0.03;if(dt>st){float t2=dt-st;float D=2.3+aSeed.y*1.8;float td=aEnd>0.5?max(t2-0.3,0.):t2;p=ppos(td,h+vec3(0.,-st*2.,0.));float u=t2/D;vA=(u<1.?1.:0.)*(aEnd>0.5?0.:1.)*(1.-u*0.55);}" +
    "vec3 tc=texture2D(uMap,aUV).rgb;vC=(0.4+tc*1.9)*mix(vec3(1.),0.5+0.5*cos(6.2831*(aSeed.z+vec3(0.,0.33,0.67))),0.25);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}";
  var F_LN = "varying float vA;varying vec3 vC;void main(){gl_FragColor=vec4(vC*vA*0.32,vA);}";
  var V_FILM =
    "varying vec2 vUv;varying vec3 vN,vV;void main(){vUv=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vV=-mv.xyz;gl_Position=projectionMatrix*mv;}";
  var F_FILM =
    "uniform sampler2D map;uniform float uDev,uLeak,uBias,uDim;uniform vec4 uWin;varying vec2 vUv;varying vec3 vN,vV;void main(){vec4 t=texture2D(map,vUv,uBias);if(t.a<0.5)discard;vec3 c=t.rgb;" +
    "float w=step(uWin.x,vUv.x)*step(vUv.x,uWin.z)*step(uWin.y,vUv.y)*step(vUv.y,uWin.w);c*=0.62;c=mix(c,vec3(0.3,0.09,0.025),w*(1.-uDev));" +
    "if(uLeak>0.&&uLeak<1.){vec2 lp=vec2(mix(uWin.x,uWin.z,uLeak),mix(uWin.y,uWin.w,0.56));vec2 lq=vUv-lp;lq=vec2(lq.x*0.8+lq.y*0.6,-lq.x*0.6+lq.y*0.8);float ld=length(lq*vec2(1.7,0.75));c+=vec3(1.,.93,.86)*exp(-ld*ld*90.)*sin(uLeak*3.1416)*1.7;}" +
    "vec3 n=normalize(vN);vec3 v=normalize(vV);vec3 L=normalize(vec3(-0.3,0.75,0.6));float sp=pow(abs(dot(n,normalize(L+v))),46.);c+=vec3(1.,.9,.8)*sp*0.3;c*=uDim;gl_FragColor=vec4(c,1.);}";
  var V_BOK =
    "attribute float aS;attribute vec3 aC;uniform float uPx,uA;varying vec3 vC;void main(){vC=aC*uA;vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=aS*uPx;}";
  var F_BOK =
    "varying vec3 vC;void main(){float r=length(gl_PointCoord-0.5);float a=smoothstep(0.5,0.45,r);vec3 c=vC*(0.7+0.5*smoothstep(0.3,0.46,r))+vec3(0.12,0.2,0.45)*length(vC)*smoothstep(0.43,0.48,r)*smoothstep(0.5,0.47,r)*2.;gl_FragColor=vec4(c*a,a);}";
  var V_BG =
    "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}";
  var F_BG =
    "uniform float uA;varying vec2 vUv;void main(){vec3 c=mix(vec3(.004,.005,.012),vec3(.012,.017,.04),smoothstep(0.,1.,vUv.y));gl_FragColor=vec4(c*uA,1.);}";
  var F_GLOW =
    "uniform float uA;varying vec2 vUv;void main(){float r=length((vUv-0.5)*vec2(1.,1.6));gl_FragColor=vec4(vec3(1.,.55,.25)*exp(-r*r*16.)*uA,1.);}";
  /* ネガの後ろから差す光（ネガで隠れるよう、3D空間の板に描く） */ var F_RAYS =
    "uniform float uA,uT;uniform vec2 uO;varying vec2 vUv;void main(){vec2 g=(vUv-uO)*vec2(1.58,1.);float r=length(g);float a=atan(g.x,g.y);" +
    "float ry=pow(0.5+0.5*sin(a*17.+sin(a*4.+uT*.3)*2.5),9.)*smoothstep(1.1,0.,abs(a))*smoothstep(0.,.02,g.y)*exp(-r*3.4);" +
    "vec3 c=vec3(1.,.55,.28)*ry*0.16+vec3(1.,.5,.24)*exp(-r*r*40.)*0.2;gl_FragColor=vec4(c*uA,1.);}";
  /* ===== 再生 ===== */ function play(urls, total) {
    var html = document.documentElement,
      ov = document.createElement("div");
    ov.id = "fmo";
    ov.innerHTML =
      '<canvas class="fgl"></canvas><canvas class="fui"></canvas><button type="button" class="fmx" aria-label="閉じる">×</button>' +
      '<div class="fme"><button type="button" class="fmr">もう一度</button><button type="button" class="fmc">閉じる</button></div>' +
      '<div class="fmn"></div><div class="fsb"></div>';
    document.body.appendChild(ov);
    var oldOv = html.style.overflow;
    html.style.overflow = "hidden";
    var cgl = ov.querySelector(".fgl"),
      cui = ov.querySelector(".fui"),
      ui = cui.getContext("2d"),
      note = ov.querySelector(".fmn"),
      ends = ov.querySelector(".fme");
    var alive = true,
      raf = 0,
      cleanup = [];
    function close() {
      alive = false;
      cancelAnimationFrame(raf);
      cleanup.forEach(function (f) {
        try {
          f();
        } catch (e) {}
      });
      html.style.overflow = oldOv;
      ov.remove();
    }
    ov.querySelector(".fmx").onclick = close;
    ov.querySelector(".fmc").onclick = close;
    note.textContent = "読み込んでいます…";
    Promise.all([import(THREE_URL), Promise.all(urls.map(load))]).then(
      function (res) {
        if (!alive) {
          return;
        }
        var ims = res[1].filter(Boolean);
        if (!ims.length) {
          note.textContent = "写真を読み込めませんでした";
          return;
        }
        try {
          run(res[0], ims);
        } catch (e) {
          note.textContent = "この端末では表示できませんでした";
          if (window.console) {
            console.error(e);
          }
        }
      },
      function () {
        note.textContent = "読み込めませんでした（通信を確かめてください）";
      },
    );
    function run(THREE, ims) {
      var N = total,
        NF = ims.length,
        k;
      var renderer = new THREE.WebGLRenderer({
        canvas: cgl,
        antialias: false,
        powerPreference: "high-performance",
      });
      cleanup.push(function () {
        renderer.dispose();
        renderer.forceContextLoss();
      });
      var dpr = Math.min(2, window.devicePixelRatio || 1),
        W = 0,
        H = 0,
        SB = 0,
        DIST = 190,
        VH = 1;
      renderer.setPixelRatio(dpr);
      renderer.setClearColor(0x000000, 1);
      var aniso = renderer.capabilities.getMaxAnisotropy();
      /* 明るさの幅を保てる描き先が使えるか（使えない端末は通常の描き先にする） */ var HDR =
        renderer.capabilities.isWebGL2 &&
        (renderer.extensions.has("EXT_color_buffer_float") ||
          renderer.extensions.has("EXT_color_buffer_half_float"));
      var scene = new THREE.Scene(),
        cam = new THREE.PerspectiveCamera(30, 1, 1, 2000);
      var rtS = null,
        rtB = [],
        post = new THREE.Scene(),
        pcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
        quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
      quad.frustumCulled = false;
      post.add(quad);
      var mBright = new THREE.ShaderMaterial({
        vertexShader: VQ,
        fragmentShader: F_BRIGHT,
        uniforms: { t: { value: null }, th: { value: 1 } },
        depthTest: false,
        depthWrite: false,
      });
      var mDown = new THREE.ShaderMaterial({
        vertexShader: VQ,
        fragmentShader: F_DOWN,
        uniforms: { t: { value: null }, px: { value: new THREE.Vector2() } },
        depthTest: false,
        depthWrite: false,
      });
      var mComp = new THREE.ShaderMaterial({
        vertexShader: VQ,
        fragmentShader: F_COMP,
        depthTest: false,
        depthWrite: false,
        uniforms: {
          tS: { value: null },
          tB1: { value: null },
          tB2: { value: null },
          tB3: { value: null },
          uRes: { value: new THREE.Vector2() },
          uCA: { value: 0 },
          uT: { value: 0 },
          uGrain: { value: 0.03 },
          uBloom: { value: 0 },
          uBurst: { value: 0 },
          uAmb: { value: 0 },
          uShaft: { value: 0 },
          uGlow: { value: new THREE.Vector4() },
          uRay: { value: new THREE.Vector4() },
          uBP: { value: new THREE.Vector2(0.5, 0.3) },
        },
      });
      function size() {
        W = innerWidth;
        H = innerHeight;
        SB = ov.querySelector(".fsb").offsetHeight || 0;
        renderer.setSize(W, H, false);
        cui.width = Math.round(W * dpr);
        cui.height = Math.round(H * dpr);
        cam.aspect = W / H;
        DIST = Math.max(
          48 / (2 * Math.tan(Math.PI / 12) * cam.aspect),
          72 / (2 * Math.tan(Math.PI / 12)),
        );
        cam.position.set(0, 0, DIST);
        cam.updateProjectionMatrix();
        VH = 2 * DIST * Math.tan(Math.PI / 12);
        var pw = Math.round(W * dpr),
          ph = Math.round(H * dpr);
        if (rtS) {
          rtS.dispose();
          rtB.forEach(function (r) {
            r.dispose();
          });
        }
        var opt = { type: HDR ? THREE.HalfFloatType : THREE.UnsignedByteType, depthBuffer: true };
        rtS = new THREE.WebGLRenderTarget(pw, ph, Object.assign({ samples: 4 }, opt));
        rtB = [
          new THREE.WebGLRenderTarget(pw >> 1, ph >> 1, opt),
          new THREE.WebGLRenderTarget(pw >> 2, ph >> 2, opt),
          new THREE.WebGLRenderTarget(pw >> 3, ph >> 3, opt),
          new THREE.WebGLRenderTarget(pw >> 4, ph >> 4, opt),
        ];
        mComp.uniforms.uRes.value.set(pw, ph);
      }
      size();
      addEventListener("resize", size);
      cleanup.push(function () {
        removeEventListener("resize", size);
        if (rtS) {
          rtS.dispose();
          rtB.forEach(function (r) {
            r.dispose();
          });
        }
      });
      function wyOf(sy) {
        return (0.5 - sy / H) * VH;
      }
      /* 照明：映り込み用の柔らかい照明箱を作って環境にする */ var envS = new THREE.Scene();
      envS.add(
        new THREE.Mesh(
          new THREE.SphereGeometry(50, 16, 8),
          new THREE.MeshBasicMaterial({ color: 0x050506, side: THREE.BackSide }),
        ),
      );
      function box(w, h, x, y, z, c) {
        var m = new THREE.Mesh(
          new THREE.PlaneGeometry(w, h),
          new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }),
        );
        m.position.set(x, y, z);
        m.lookAt(0, 0, 0);
        envS.add(m);
      }
      box(34, 14, 0, 30, 20, new THREE.Color(7, 7, 7));
      box(26, 16, -6, 14, 40, new THREE.Color(0.9, 0.9, 0.95));
      box(7, 34, -34, 4, 14, new THREE.Color(3.2, 3.2, 3.4));
      box(6, 28, 32, -6, 10, new THREE.Color(1.6, 1.35, 1.1));
      box(44, 8, 0, -24, 28, new THREE.Color(0.6, 0.6, 0.66));
      var pmrem = new THREE.PMREMGenerator(renderer),
        envTex = pmrem.fromScene(envS, 0.02).texture;
      scene.environment = envTex;
      cleanup.push(function () {
        envTex.dispose();
        pmrem.dispose();
      });
      var key = new THREE.DirectionalLight(0xffffff, 2.2);
      key.position.set(-60, 90, 140);
      scene.add(key);
      var rim = new THREE.DirectionalLight(0xdfe6ff, 2.4);
      rim.position.set(30, 120, -90);
      scene.add(rim);
      scene.add(new THREE.AmbientLight(0xffffff, 0.12));
      /* ===== SDカード ===== */ var CWm = 24,
        CHm = 32,
        THm = 2.1,
        BV = 0.3,
        CCm = (CWm * 104) / 480,
        RD = 1.1;
      function sdShape(w, h, c, r) {
        var s = new THREE.Shape(),
          x0 = -w / 2,
          y0 = -h / 2;
        s.moveTo(x0 + r, y0);
        s.lineTo(-x0 - r, y0);
        s.quadraticCurveTo(-x0, y0, -x0, y0 + r);
        s.lineTo(-x0, -y0 - c);
        s.lineTo(-x0 - c, -y0);
        s.lineTo(x0 + r, -y0);
        s.quadraticCurveTo(x0, -y0, x0, -y0 - r);
        s.lineTo(x0, y0 + r);
        s.quadraticCurveTo(x0, y0, x0 + r, y0);
        return s;
      }
      var depth = THm - 2 * BV;
      var bodyG = new THREE.ExtrudeGeometry(sdShape(CWm - 2 * BV, CHm - 2 * BV, CCm - BV, RD), {
        depth: depth,
        bevelEnabled: true,
        bevelThickness: BV,
        bevelSize: BV,
        bevelSegments: 4,
        curveSegments: 6,
      });
      bodyG.translate(0, 0, -depth / 2);
      function capG(isBack) {
        var gg = new THREE.ShapeGeometry(sdShape(CWm - 2 * BV, CHm - 2 * BV, CCm - BV, RD), 6),
          p = gg.attributes.position,
          uvA = gg.attributes.uv,
          j;
        var w2 = CWm / 2,
          h2 = CHm / 2;
        for (j = 0; j < p.count; j++) {
          var x = p.getX(j),
            y = p.getY(j);
          uvA.setXY(j, isBack ? (w2 - x) / CWm : (x + w2) / CWm, (y + h2) / CHm);
          p.setZ(j, isBack ? -(THm / 2 + 0.005) : THm / 2 + 0.005);
        }
        if (isBack) {
          var ix = gg.index.array,
            t;
          for (j = 0; j < ix.length; j += 3) {
            t = ix[j];
            ix[j] = ix[j + 2];
            ix[j + 2] = t;
          }
          var nm = gg.attributes.normal;
          for (j = 0; j < nm.count; j++) {
            nm.setXYZ(j, 0, 0, -1);
          }
        }
        return gg;
      }
      function ctex(c, srgb) {
        var t = new THREE.CanvasTexture(c);
        if (srgb) {
          t.colorSpace = THREE.SRGBColorSpace;
        }
        t.anisotropy = aniso;
        cleanup.push(function () {
          t.dispose();
        });
        return t;
      }
      var CUT = { value: 0 };
      function dissolvable(m) {
        m.onBeforeCompile = function (sh) {
          sh.uniforms.uCut = CUT;
          sh.vertexShader = sh.vertexShader
            .replace("#include <common>", "#include <common>\nvarying vec3 vLoc;")
            .replace("#include <begin_vertex>", "#include <begin_vertex>\nvLoc=position;");
          sh.fragmentShader = sh.fragmentShader
            .replace(
              "#include <common>",
              "#include <common>\nvarying vec3 vLoc;uniform float uCut;float hsd(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}",
            )
            .replace(
              "#include <clipping_planes_fragment>",
              "#include <clipping_planes_fragment>\nfloat yN=(vLoc.y+16.)/32.;float thr=uCut*1.12-0.04+hsd(floor(vLoc.xy*2.2))*0.03;if(uCut>0.&&yN<thr)discard;",
            )
            .replace(
              "#include <emissivemap_fragment>",
              "#include <emissivemap_fragment>\nif(uCut>0.){float ed=1.-smoothstep(0.,0.018,yN-thr);totalEmissiveRadiance+=vec3(1.,.97,.92)*ed*2.2;}",
            );
        };
        return m;
      }
      var ormF = ctex(sdORM(false)),
        ormB = ctex(sdORM(true));
      var matF = dissolvable(
        new THREE.MeshPhysicalMaterial({
          map: ctex(sdFront(N), true),
          normalMap: ctex(sdNormal(false)),
          normalScale: new THREE.Vector2(0.9, 0.9),
          roughnessMap: ormF,
          metalnessMap: ormF,
          roughness: 1,
          metalness: 1,
          specularIntensity: 0.5,
          envMapIntensity: 0.8,
        }),
      );
      var matB = dissolvable(
        new THREE.MeshPhysicalMaterial({
          map: ctex(sdBack(N), true),
          normalMap: ctex(sdNormal(true)),
          normalScale: new THREE.Vector2(0.9, 0.9),
          roughnessMap: ormB,
          metalnessMap: ormB,
          roughness: 1,
          metalness: 1,
          envMapIntensity: 1.2,
        }),
      );
      var matS = dissolvable(
        new THREE.MeshPhysicalMaterial({
          color: 0x232327,
          roughness: 0.42,
          metalness: 0,
          envMapIntensity: 1.3,
        }),
      );
      var card = new THREE.Group();
      card.add(new THREE.Mesh(bodyG, matS));
      card.add(new THREE.Mesh(capG(false), matF));
      card.add(new THREE.Mesh(capG(true), matB));
      card.rotation.order = "YXZ";
      scene.add(card);
      /* ===== 崩れる粒（点：数字とブロック／線：光の筋） ===== */ var GX = 110,
        GY = 146,
        NP = GX * GY,
        aUV = new Float32Array(NP * 2),
        aSeed = new Float32Array(NP * 4),
        x,
        y;
      for (y = 0; y < GY; y++) {
        for (x = 0; x < GX; x++) {
          k = y * GX + x;
          aUV[k * 2] = (x + Math.random()) / GX;
          aUV[k * 2 + 1] = (y + Math.random()) / GY;
          aSeed[k * 4] = Math.random();
          aSeed[k * 4 + 1] = Math.random();
          aSeed[k * 4 + 2] = Math.random();
          aSeed[k * 4 + 3] = Math.random();
        }
      }
      var PU = {
        uT: { value: -1 },
        uTT: { value: 0 },
        uZ: { value: THm / 2 },
        uPx: { value: dpr },
        uDist: { value: 190 },
        uCard: { value: new THREE.Matrix4() },
        uTarget: { value: new THREE.Vector3() },
        uSz: { value: new THREE.Vector2(CWm, CHm) },
        uGl: { value: ctex(glyphAtlas()) },
        uMap: { value: matF.map },
      };
      var pg = new THREE.BufferGeometry();
      pg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(NP * 3), 3));
      pg.setAttribute("aUV", new THREE.BufferAttribute(aUV, 2));
      pg.setAttribute("aSeed", new THREE.BufferAttribute(aSeed, 4));
      var pts = new THREE.Points(
        pg,
        new THREE.ShaderMaterial({
          vertexShader: V_PTS,
          fragmentShader: F_PTS,
          uniforms: PU,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      pts.frustumCulled = false;
      scene.add(pts);
      var lUV = new Float32Array(NP * 4),
        lSeed = new Float32Array(NP * 8),
        lEnd = new Float32Array(NP * 2),
        e2,
        v;
      for (k = 0; k < NP; k++) {
        for (e2 = 0; e2 < 2; e2++) {
          v = k * 2 + e2;
          lUV[v * 2] = aUV[k * 2];
          lUV[v * 2 + 1] = aUV[k * 2 + 1];
          lSeed[v * 4] = aSeed[k * 4];
          lSeed[v * 4 + 1] = aSeed[k * 4 + 1];
          lSeed[v * 4 + 2] = aSeed[k * 4 + 2];
          lSeed[v * 4 + 3] = aSeed[k * 4 + 3];
          lEnd[v] = e2;
        }
      }
      var lgeo = new THREE.BufferGeometry();
      lgeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(NP * 6), 3));
      lgeo.setAttribute("aUV", new THREE.BufferAttribute(lUV, 2));
      lgeo.setAttribute("aSeed", new THREE.BufferAttribute(lSeed, 4));
      lgeo.setAttribute("aEnd", new THREE.BufferAttribute(lEnd, 1));
      var lines = new THREE.LineSegments(
        lgeo,
        new THREE.ShaderMaterial({
          vertexShader: V_LN,
          fragmentShader: F_LN,
          uniforms: PU,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      lines.frustumCulled = false;
      scene.add(lines);
      /* ===== ネガ ===== */ var tiles = ims.map(function (im, j) {
        return ctex(tile(cover(im, FW * TS, FH * TS), j + 1), true);
      });
      var WIN = new THREE.Vector4(FX / TW, 1 - (FY + FH) / TH, (FX + FW) / TW, 1 - FY / TH);
      var bgM = new THREE.ShaderMaterial({
        vertexShader: V_BG,
        fragmentShader: F_BG,
        uniforms: { uA: { value: 0 } },
        depthWrite: false,
      });
      var bgP = new THREE.Mesh(new THREE.PlaneGeometry(2400, 1600), bgM);
      bgP.position.z = -600;
      scene.add(bgP);
      var glM = new THREE.ShaderMaterial({
        vertexShader: V_BG,
        fragmentShader: F_GLOW,
        uniforms: { uA: { value: 0 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      var glP = new THREE.Mesh(new THREE.PlaneGeometry(260, 160), glM);
      glP.position.set(0, 4, -40);
      scene.add(glP);
      var ryM = new THREE.ShaderMaterial({
        vertexShader: V_BG,
        fragmentShader: F_RAYS,
        uniforms: {
          uA: { value: 0 },
          uT: { value: 0 },
          uO: { value: new THREE.Vector2(0.5, 0.5 + 16 / 190) },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      var ryP = new THREE.Mesh(new THREE.PlaneGeometry(300, 190), ryM);
      ryP.position.set(0, 0, -26);
      scene.add(ryP);
      var PIT = 38,
        FHm = 35;
      function mkStrip(cfg) {
        cfg.meshes = [];
        for (var j = 0; j < cfg.pool; j++) {
          var gm = new THREE.PlaneGeometry(1, 1, 12, 1),
            mm = new THREE.ShaderMaterial({
              vertexShader: V_FILM,
              fragmentShader: F_FILM,
              side: THREE.DoubleSide,
              uniforms: {
                map: { value: tiles[0] },
                uDev: { value: 1 },
                uLeak: { value: 0 },
                uBias: { value: cfg.bias },
                uDim: { value: cfg.dim },
                uWin: { value: WIN },
              },
            });
          var me = new THREE.Mesh(gm, mm);
          me.frustumCulled = false;
          me.visible = false;
          scene.add(me);
          cfg.meshes.push(me);
        }
        return cfg;
      }
      var SM = mkStrip({ pool: 7, bias: 0, dim: 1, main: true });
      var SBk = mkStrip({ pool: 9, bias: 2.8, dim: 0.5 });
      var SF = mkStrip({ pool: 6, bias: 5, dim: 0.35 });
      function spt(S, s, w, t) {
        var Uv = norm(cross([0, 0, 1], S.D)),
          N2 = cross(S.D, Uv);
        var bend = S.A * Math.sin(S.k * s + t * 0.35),
          tw = S.tw * Math.sin(S.k * 0.7 * s + 1.3),
          c = Math.cos(tw),
          sn = Math.sin(tw);
        var Ux = [Uv[0] * c + N2[0] * sn, Uv[1] * c + N2[1] * sn, Uv[2] * c + N2[2] * sn];
        return [
          S.P[0] + S.D[0] * s + N2[0] * bend + Ux[0] * w,
          S.P[1] + S.D[1] * s + N2[1] * bend + Ux[1] * w,
          S.P[2] + S.D[2] * s + N2[2] * bend + Ux[2] * w,
        ];
      }
      function layStrip(cfg, S, t, show) {
        var i0 = Math.floor((S.off - 170) / PIT),
          j = 0,
          m;
        for (m = 0; m < cfg.meshes.length; m++) {
          cfg.meshes[m].visible = false;
        }
        if (!show) {
          return;
        }
        for (var fi = i0; j < cfg.meshes.length; fi++, j++) {
          var me = cfg.meshes[j],
            s0 = fi * PIT - S.off - PIT / 2,
            idx = ((fi % NF) + NF) % NF,
            pa = me.geometry.attributes.position,
            na = me.geometry.attributes.normal,
            col;
          for (col = 0; col <= 12; col++) {
            var s = s0 + (PIT * col) / 12,
              top = spt(S, s, FHm / 2, t),
              bot = spt(S, s, -FHm / 2, t),
              a1 = spt(S, s - 0.6, 0, t),
              a2 = spt(S, s + 0.6, 0, t);
            var tn = [a2[0] - a1[0], a2[1] - a1[1], a2[2] - a1[2]],
              up = [top[0] - bot[0], top[1] - bot[1], top[2] - bot[2]],
              nn = norm(cross(tn, up));
            pa.setXYZ(col, top[0], top[1], top[2]);
            pa.setXYZ(13 + col, bot[0], bot[1], bot[2]);
            na.setXYZ(col, nn[0], nn[1], nn[2]);
            na.setXYZ(13 + col, nn[0], nn[1], nn[2]);
          }
          pa.needsUpdate = true;
          na.needsUpdate = true;
          var u = me.material.uniforms;
          u.map.value = tiles[idx];
          u.uDim.value = cfg.dim * S.al;
          if (cfg.main) {
            var dv = sm((t - (9.4 + idx * (7.4 / NF))) / 0.9);
            u.uDev.value = dv;
            u.uLeak.value = dv > 0.02 && dv < 0.98 ? dv : 0;
          } else {
            u.uDev.value = 1;
            u.uLeak.value = 0;
          }
          me.visible = S.al > 0.01;
        }
      }
      /* ぼけた光の粒 */ var NB = 9,
        bp = new Float32Array(NB * 3),
        bsz = new Float32Array(NB),
        bc = new Float32Array(NB * 3),
        BCOL = [
          [1, 0.93, 0.85],
          [0.7, 0.8, 1],
          [1, 0.6, 0.5],
          [1, 0.85, 0.7],
        ];
      for (k = 0; k < NB; k++) {
        bp[k * 3] = (Math.random() - 0.5) * 90;
        bp[k * 3 + 1] = (Math.random() - 0.5) * 150;
        bp[k * 3 + 2] = -60 + Math.random() * 120;
        bsz[k] = 26 + Math.random() * 50;
        var cc = BCOL[k % 4],
          ba = 0.025 + Math.random() * 0.05;
        bc[k * 3] = cc[0] * ba;
        bc[k * 3 + 1] = cc[1] * ba;
        bc[k * 3 + 2] = cc[2] * ba;
      }
      var bgeo = new THREE.BufferGeometry();
      bgeo.setAttribute("position", new THREE.BufferAttribute(bp, 3));
      bgeo.setAttribute("aS", new THREE.BufferAttribute(bsz, 1));
      bgeo.setAttribute("aC", new THREE.BufferAttribute(bc, 3));
      var bokM = new THREE.ShaderMaterial({
        vertexShader: V_BOK,
        fragmentShader: F_BOK,
        uniforms: { uPx: { value: dpr }, uA: { value: 0 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      var bok = new THREE.Points(bgeo, bokM);
      bok.frustumCulled = false;
      scene.add(bok);
      /* ===== 状態と操作 ===== */ var phase = "ask",
        tAsk = performance.now(),
        tTap = 0,
        aTap = 0,
        tNow = 0,
        last = 0,
        btn = {},
        tapPose = null;
      var rotY = 0,
        rotX = 0,
        vY = 0,
        vX = 0,
        uOff = 0,
        uV = 0,
        drag = null,
        gyY = 0,
        gyX = 0,
        gy0 = null;
      function tiltH(e) {
        if (e.gamma == null || RM) {
          return;
        }
        if (!gy0) {
          gy0 = [e.gamma, e.beta];
        }
        gyY += (Math.max(-30, Math.min(30, e.gamma - gy0[0])) * 0.012 - gyY) * 0.2;
        gyX += (Math.max(-30, Math.min(30, e.beta - gy0[1])) * 0.01 - gyX) * 0.2;
      }
      if (
        window.DeviceOrientationEvent &&
        typeof DeviceOrientationEvent.requestPermission !== "function"
      ) {
        addEventListener("deviceorientation", tiltH);
        cleanup.push(function () {
          removeEventListener("deviceorientation", tiltH);
        });
      }
      function begin() {
        ends.classList.remove("on");
        phase = "ask";
        tAsk = performance.now();
        rotY = 0;
        rotX = 0;
        vY = 0;
        vX = 0;
        uOff = 0;
        uV = 0;
        last = 0;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(loop);
      }
      function tapAt(px, py) {
        if (phase !== "ask") {
          return;
        }
        function hit(b) {
          return b && px >= b[0] && px <= b[0] + b[2] && py >= b[1] - 6 && py <= b[1] + b[3] + 6;
        }
        if (hit(btn.no)) {
          close();
          return;
        }
        if (!hit(btn.yes)) {
          return;
        }
        var a = (performance.now() - tAsk) / 1000;
        if (a < 0.9) {
          return;
        }
        tapPose = basePose(a);
        phase = "play";
        tTap = performance.now();
        aTap = a;
        if (RM) {
          tTap -= (LEN - T0) * 1000;
        }
      }
      cui.addEventListener("pointerdown", function (e) {
        var r = cui.getBoundingClientRect();
        drag = {
          id: e.pointerId,
          x0: e.clientX,
          y0: e.clientY,
          x: e.clientX,
          y: e.clientY,
          t: performance.now(),
          moved: false,
          ox: r.left,
          oy: r.top,
        };
        try {
          cui.setPointerCapture(e.pointerId);
        } catch (er) {}
      });
      cui.addEventListener("pointermove", function (e) {
        if (!drag || e.pointerId !== drag.id) {
          return;
        }
        var dx = e.clientX - drag.x,
          dy = e.clientY - drag.y,
          now = performance.now(),
          dt = Math.max(8, now - drag.t) / 1000;
        if (!drag.moved && Math.abs(e.clientX - drag.x0) + Math.abs(e.clientY - drag.y0) > 6) {
          drag.moved = true;
        }
        drag.x = e.clientX;
        drag.y = e.clientY;
        drag.t = now;
        if (!drag.moved) {
          return;
        }
        if (phase === "ask") {
          rotY += dx * 0.011;
          rotX = Math.max(-1.3, Math.min(1.3, rotX + dy * 0.011));
          vY = vY * 0.4 + ((dx * 0.011) / dt) * 0.6;
          vX = vX * 0.4 + ((dy * 0.011) / dt) * 0.6;
        } else if (tNow > 9) {
          uOff -= (dx * VH) / H;
          uV = uV * 0.4 - ((dx * VH) / H / dt) * 0.6;
        }
      });
      function up(e) {
        if (!drag || e.pointerId !== drag.id) {
          return;
        }
        var d = drag;
        drag = null;
        if (!d.moved) {
          tapAt(e.clientX - d.ox, e.clientY - d.oy);
          return;
        }
        if (performance.now() - d.t > 120) {
          vY = 0;
          vX = 0;
          uV = 0;
        }
      }
      cui.addEventListener("pointerup", up);
      cui.addEventListener("pointercancel", up);
      ov.querySelector(".fmr").onclick = begin;
      function basePose(a) {
        var e = back(a / 0.9),
          w = RM ? 0 : 1;
        return {
          y: wyOf(H * 0.4) + (1 - e) * VH * 0.9,
          ry: -0.36 + rotY + gyY + 0.06 * Math.sin(a * 0.9) * w,
          rx: -0.1 + rotX + gyX + 0.04 * Math.sin(a * 1.2) * w - (1 - e) * 0.6,
          rz: 0.04 + 0.015 * Math.sin(a * 0.7) * w,
        };
      }
      function pose(t, a) {
        if (phase === "ask" || !tapPose) {
          return basePose(a);
        }
        var k2 = sm((t - T0) / 0.6),
          tp = tapPose,
          dy = -0.36 - tp.ry;
        dy -= Math.round(dy / (Math.PI * 2)) * Math.PI * 2;
        var dx = -0.1 - tp.rx;
        dx -= Math.round(dx / (Math.PI * 2)) * Math.PI * 2;
        var p = {
          y: tp.y,
          ry: tp.ry + dy * k2,
          rx: tp.rx + dx * k2,
          rz: tp.rz + (0.04 - tp.rz) * k2,
        };
        var d = sm((t - 2.2) / 3.2);
        p.y += d * 15;
        p.ry -= d * 0.22;
        p.rx -= d * 0.42;
        return p;
      }
      function screenOf(v3) {
        var p = v3.clone().project(cam);
        return [p.x * 0.5 + 0.5, p.y * 0.5 + 0.5];
      }
      function targetAt(sy) {
        var p = new THREE.Vector3(0, 1 - (2 * sy) / H, 0.5).unproject(cam),
          dir = p.sub(cam.position).normalize(),
          dd = -cam.position.z / dir.z;
        return cam.position.clone().add(dir.multiplyScalar(dd));
      }
      function strips(t) {
        /* ネガの登場：暗転のあと左下から斜めにカメラの近くへ入り、傾きを直しながら持ち上がって水平になる */ var lt =
            t - 8.0,
          x0 = cl((t - 8.3) / 1.7),
          enter = 1 - Math.pow(1 - x0, 3),
          endA = 1 - sm((t - 18.2) / 1),
          q = 1 - enter;
        var mainOff =
          4.2 * Math.min(lt, 9.6) +
          (lt > 9.6 ? (4.2 * (1 - Math.exp(-(lt - 9.6) * 1.3))) / 1.3 : 0);
        var ma = 0.8 * q,
          zf = 22 * (1 - sm((t - 17.5) / 2.5)) - 12;
        return [
          {
            P: [-6, 46, -120],
            D: norm([1, -0.25, -0.3]),
            A: 14,
            k: 6.28 / 110,
            tw: 0.25,
            off: 2.8 * lt + uOff * 0.5,
            al: endA * sm((t - 9.4) / 1.2),
          },
          {
            P: [-30 * q, -2 - 58 * q, zf + 70 * q],
            D: norm([Math.cos(ma), Math.sin(ma), 0.06 * enter - 0.25 * q]),
            A: 1.6 + 6 * q,
            k: 6.28 / 150,
            tw: 0.03 + 0.2 * q,
            off: mainOff + uOff - 26 * q,
            al: 1,
          },
          {
            P: [10, -50, 58],
            D: norm([1, 0.45, 0.2]),
            A: 8,
            k: 6.28 / 120,
            tw: 0.2,
            off: -3.6 * lt + uOff * 1.4,
            al: endA * sm((t - 10.2) / 1.2),
          },
        ];
      }
      function loop(now) {
        if (!alive) {
          return;
        }
        var dt = last ? Math.min(0.05, (now - last) / 1000) : 0,
          a;
        last = now;
        if (!drag) {
          rotY += vY * dt;
          rotX = Math.max(-1.3, Math.min(1.3, rotX + vX * dt));
          vY *= Math.exp(-dt * 2.2);
          vX *= Math.exp(-dt * 2.2);
          uOff += uV * dt;
          uV *= Math.exp(-dt * 3);
        }
        if (phase === "ask") {
          a = (now - tAsk) / 1000;
          tNow = Math.min(a, T0);
        } else {
          a = aTap;
          tNow = T0 + (now - tTap) / 1000;
          if (tNow >= LEN && phase !== "end") {
            phase = "end";
            ends.classList.add("on");
          }
        }
        draw(tNow, a);
        raf = requestAnimationFrame(loop);
      }
      function pass(mat, src, dst) {
        quad.material = mat;
        mat.uniforms.t.value = src.texture;
        renderer.setRenderTarget(dst);
        renderer.render(post, pcam);
      }
      function draw(t, a) {
        var P = pose(t, a),
          cut = cl((t - 2.3) / 2.6),
          fade = 1 - sm((t - 7.3) / 1.0);
        card.position.set(0, P.y, 0);
        card.rotation.set(P.rx, P.ry, P.rz);
        card.visible = cut < 1 && t < 9.5;
        CUT.value = cut > 0 ? cut : 0;
        card.updateMatrixWorld(true);
        var pillY = H - 58 - SB,
          fa = sm((t - 8.24) / 0.12),
          S = strips(t);
        /* カメラ（フィルムの場面では少し回り込む） */ var cx =
            (gyY * 30 + Math.sin(t * 0.21) * 6) * fa,
          cy = (gyX * 30 + Math.sin(t * 0.17) * 4) * fa;
        cam.position.set(cx, cy, DIST);
        cam.lookAt(0, 0, 0);
        cam.updateMatrixWorld();
        PU.uT.value = phase === "ask" ? -1 : t - 2.3;
        PU.uTT.value = t;
        PU.uCard.value.copy(card.matrixWorld);
        PU.uTarget.value.copy(targetAt(pillY));
        PU.uDist.value = DIST;
        pts.visible = lines.visible = t > 2.3 && fade > 0;
        bgM.uniforms.uA.value = fa;
        glM.uniforms.uA.value = fa * 0.25 * sm((t - 9.0) / 1.2);
        ryM.uniforms.uA.value = fa * sm((t - 9.1) / 1.2) * 0.9;
        ryM.uniforms.uT.value = t;
        bokM.uniforms.uA.value = sm((t - 8.45) / 0.35);
        bok.position.x = -uOff * 0.15;
        layStrip(SBk, S[0], t, fa > 0.01);
        layStrip(SM, S[1], t, fa > 0.01);
        layStrip(SF, S[2], t, fa > 0.01);
        renderer.setRenderTarget(rtS);
        renderer.clear();
        renderer.render(scene, cam);
        mBright.uniforms.th.value =
          t < 2.3 ? 1.6 : t < 8.6 ? 0.9 - 0.3 * sm((t - 4.5) / 1.5) : 0.95;
        pass(mBright, rtS, rtB[0]);
        for (k = 1; k < 4; k++) {
          mDown.uniforms.px.value.set(1 / rtB[k - 1].width, 1 / rtB[k - 1].height);
          pass(mDown, rtB[k - 1], rtB[k]);
        }
        var u = mComp.uniforms,
          gl = 0;
        u.tS.value = rtS.texture;
        u.tB1.value = rtB[1].texture;
        u.tB2.value = rtB[2].texture;
        u.tB3.value = rtB[3].texture;
        u.uT.value = t + (phase === "ask" ? a : 0);
        u.uBloom.value = t < 2.3 ? 0.5 : t < 8.6 ? 0.75 : 0.5;
        u.uCA.value =
          0.003 +
          0.016 * bell(t, 3.8, 1.0) +
          0.01 * sm((t - 3) / 1) * fade +
          0.028 * bell(t, 8.5, 0.35);
        u.uGrain.value = t > 8.2 ? 0.035 : 0.012;
        u.uAmb.value = sm((t - 3) / 2) * fade * 0.45;
        if (t > 2.4 && fade > 0) {
          gl = cl((t - 3.2) / 3) * fade;
        }
        u.uGlow.value.set(0.5, 1 - pillY / H, gl * 0.55, 0.04 + 0.06 * gl);
        u.uRay.value.set(0.5, 0.5, 0, 0);
        /* 筋が流れきったあとに残る下からの光の柱（暗転で消える） */ u.uShaft.value =
          sm((t - 6.3) / 1.0) * (1 - sm((t - 8.1) / 0.18));
        /* ネガの先端の白い光と紫の霞 */ var tip = spt(S[1], 24, 0, t),
          ts = screenOf(new THREE.Vector3(tip[0], tip[1], tip[2]));
        u.uBurst.value = sm((t - 8.26) / 0.08) * (1 - sm((t - 8.45) / 0.7)) * 0.9;
        u.uBP.value.set(cl(ts[0]), cl(ts[1]));
        quad.material = mComp;
        renderer.setRenderTarget(null);
        renderer.render(post, pcam);
        drawUI(t, a);
      }
      /* ===== 文字とボタン（2Dの重ね） ===== */ function drawUI(t, a) {
        ui.setTransform(dpr, 0, 0, dpr, 0, 0);
        ui.clearRect(0, 0, W, H);
        var K = Math.min(W / 375, H / 700);
        if (t < 2.6) {
          var al = sm((a - 0.5) / 0.5) * (1 - sm((t - 2.0) / 0.4));
          if (phase !== "ask" && t > 2.5) {
            btn = {};
          } else if (al > 0.01) {
            var cx = W / 2,
              y0 = H * 0.4 + ((CHm / VH) * H) / 2 + 34 * K;
            ui.globalAlpha = al;
            ui.textAlign = "center";
            ui.textBaseline = "middle";
            ui.font = "600 " + Math.round(12 * K) + "px " + FONT;
            var cw = ui.measureText("SDカードを検出").width + 34 * K;
            rr(ui, cx - cw / 2, y0, cw, 26 * K, 13 * K);
            ui.fillStyle = "rgba(255,255,255,.12)";
            ui.fill();
            ui.fillStyle = "rgba(255,255,255,.85)";
            rr(ui, cx - cw / 2 + 10 * K, y0 + 8 * K, 8 * K, 10 * K, 1.5 * K);
            ui.fill();
            ui.fillText("SDカードを検出", cx + 7 * K, y0 + 13.5 * K);
            ui.fillStyle = "#fff";
            ui.font = "700 " + Math.round(21 * K) + "px " + FONT;
            ui.fillText(N + "枚の写真を取り込みますか？", cx, y0 + 56 * K);
            var bw = 108 * K,
              bh = 40 * K,
              by = y0 + 84 * K,
              pr = phase === "ask" ? 0 : bell(t, 1.75, 0.12);
            btn.no = [cx - bw - 6 * K, by, bw, bh];
            btn.yes = [cx + 6 * K, by, bw, bh];
            rr(ui, btn.no[0], by, bw, bh, bh / 2);
            ui.fillStyle = "rgba(255,255,255,.14)";
            ui.fill();
            ui.fillStyle = "rgba(255,255,255,.88)";
            ui.font = "600 " + Math.round(15 * K) + "px " + FONT;
            ui.fillText("あとで", btn.no[0] + bw / 2, by + bh / 2);
            ui.save();
            ui.translate(btn.yes[0] + bw / 2, by + bh / 2);
            ui.scale(1 - pr * 0.08, 1 - pr * 0.08);
            rr(ui, -bw / 2, -bh / 2, bw, bh, bh / 2);
            ui.fillStyle = "#fff";
            ui.fill();
            ui.fillStyle = "#16120e";
            ui.fillText("取り込む", 0, 0);
            ui.restore();
            ui.globalAlpha = 1;
          }
        }
        var ta = sm((t - 18.6) / 0.8);
        if (ta > 0.01) {
          ui.globalAlpha = ta;
          ui.textAlign = "center";
          ui.textBaseline = "middle";
          ui.fillStyle = "#fff";
          ui.font = "700 " + Math.round(24 * K) + "px " + FONT;
          ui.fillText("焼き付け完了", W / 2, H * 0.17);
          ui.fillStyle = "rgba(255,220,180,.85)";
          ui.font = "500 " + Math.round(13 * K) + "px " + FONT;
          ui.fillText(N + "枚 · OKINAWA 2028", W / 2, H * 0.17 + 30 * K);
          var ha = sm((t - 18.8) / 1) * (1 - sm(Math.abs(uOff) / 25 - 0.5)) * 0.8;
          if (ha > 0.01) {
            ui.globalAlpha = ha;
            ui.fillStyle = "rgba(255,255,255,.75)";
            ui.font = "500 " + Math.round(12 * K) + "px " + FONT;
            ui.fillText(
              "‹ 左右にスワイプしてネガを送れます ›",
              W / 2,
              H * 0.5 + ((FHm / VH) * H) / 2 + 24 * K,
            );
          }
          ui.globalAlpha = 1;
        }
        if (phase !== "ask" && t >= 2.4) {
          var pa = sm((t - 2.4) / 0.5),
            kk,
            txt,
            done = t >= 18.4;
          if (t < 8.4) {
            kk = Math.round(N * cl((t - 2.7) / 5.4));
            txt = "取り込み中 " + kk + "/" + N;
          } else if (!done) {
            kk = Math.round(N * cl((t - 9.4) / 7.6));
            txt = "現像中 " + kk + "/" + N;
          } else {
            txt = "完了 " + N + "/" + N;
          }
          ui.font = "600 " + Math.round(13 * K) + "px " + FONT;
          var tw2 = ui.measureText(txt).width,
            pw = tw2 + 52 * K,
            ph = 34 * K,
            px = W / 2 - pw / 2,
            py = H - 58 - SB - ph / 2;
          ui.globalAlpha = pa;
          rr(ui, px, py, pw, ph, ph / 2);
          ui.fillStyle = "rgba(26,24,28,.78)";
          ui.fill();
          ui.strokeStyle = "rgba(255,255,255,.22)";
          ui.lineWidth = 1;
          ui.stroke();
          var sx = px + 20 * K,
            sy = py + ph / 2;
          ui.lineWidth = 2 * K;
          ui.lineCap = "round";
          if (done) {
            ui.strokeStyle = "#ffcf8a";
            ui.beginPath();
            ui.moveTo(sx - 5 * K, sy);
            ui.lineTo(sx - 1.5 * K, sy + 4 * K);
            ui.lineTo(sx + 5.5 * K, sy - 4 * K);
            ui.stroke();
          } else {
            ui.strokeStyle = "rgba(255,255,255,.25)";
            ui.beginPath();
            ui.arc(sx, sy, 6 * K, 0, Math.PI * 2);
            ui.stroke();
            ui.strokeStyle = "#fff";
            ui.beginPath();
            ui.arc(sx, sy, 6 * K, t * 5, t * 5 + 1.6);
            ui.stroke();
          }
          ui.fillStyle = "#fff";
          ui.textAlign = "left";
          ui.textBaseline = "middle";
          ui.fillText(txt, sx + 14 * K, sy + 0.5);
          ui.globalAlpha = 1;
        }
      }
      note.textContent = "";
      begin();
    }
  }
  /* ===== メモのカードにボタンを足す ===== */ function urlsOf(fl) {
    var out = [];
    [].forEach.call(fl.querySelectorAll(".ffr button"), function (b) {
      var m = /url\(["']?([^"')]+)["']?\)/.exec(b.style.backgroundImage || "");
      if (m) {
        out.push(m[1]);
      }
    });
    return out;
  }
  function pickSome(a) {
    if (a.length <= MAXP) {
      return a;
    }
    var o = [],
      i;
    for (i = 0; i < MAXP; i++) {
      o.push(a[Math.floor((i * a.length) / MAXP)]);
    }
    return o;
  }
  function init() {
    var fl = document.querySelector(".card.flm");
    if (!fl || fl.querySelector(".fmv")) {
      return !!fl;
    }
    if (!document.getElementById("fmcss")) {
      var st = document.createElement("style");
      st.id = "fmcss";
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    var b = document.createElement("button");
    b.type = "button";
    b.className = "fmv";
    b.innerHTML = ICON + "<span>フィルム映画にする</span>";
    b.onclick = function () {
      var all = urlsOf(fl);
      if (!all.length || document.getElementById("fmo")) {
        return;
      }
      play(pickSome(all), all.length);
    };
    var pr = fl.querySelector(".fpr");
    if (pr && pr.nextSibling) {
      fl.insertBefore(b, pr.nextSibling);
    } else {
      fl.appendChild(b);
    }
    return true;
  }
  if (!init()) {
    addEventListener("load", init);
  }
})();
