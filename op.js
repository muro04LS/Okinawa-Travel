/* op.js : オープニング（衛星ズーム×ボール）とエンディング（海の中から夕暮れへ）。写真は国土地理院（シームレス空中写真・Landsat8・GEBCO） */ (function () {
  var raf = 0;
  (function () {
    var l = document.createElement("link");
    l.rel = "stylesheet";
    l.href =
      "https://fonts.googleapis.com/css2?family=Inter+Tight:wght@200;500;800&family=IBM+Plex+Mono:wght@400;500&family=Zen+Kaku+Gothic+New:wght@500;700;900&display=swap&text=%E6%B2%96%E7%B8%84%E4%B8%89%E6%B3%8A%E5%9B%9B%E6%97%A5%E3%81%AE%E6%97%85%E3%81%B5%E3%81%9F%E3%82%8A%E4%B8%80%E4%BA%8C%E7%9B%AE%E5%8F%A4%E5%AE%87%E5%88%A9%E5%B3%B6%E5%86%99%E7%9C%9F%E5%9B%BD%E5%9C%9F%E5%9C%B0%E7%90%86%E9%99%A2%E3%82%B7%E3%83%BC%E3%83%A0%E3%83%AC%E3%82%B9%E7%A9%BA%E4%B8%AD%E3%83%BB%EF%BC%88%EF%BC%89%EF%BC%9A%E9%81%8A%E3%81%B6%E6%B5%B7%E3%81%A7%E3%81%B3%E3%81%8A%E3%81%99%E4%BC%9A%E3%81%86%E3%82%AF%E3%82%B8%E3%83%A9%E3%81%AB%E3%81%84%E3%82%82%E3%81%90%E3%82%8B%E6%BD%9C%E5%B7%A1%E9%A6%96%E9%87%8C%E5%9F%8E%E3%81%A8%E3%82%B5%E6%9D%B1%E3%83%8A%E5%A4%AA%E5%B9%B3%E6%B4%8B%E6%9C%AC%E9%82%A3%E8%A6%87%E9%83%A8%E5%8D%8A%E7%BE%8E%E3%82%89%E6%B0%B4%E6%97%8F%E9%A4%A8%E4%BB%8A%E5%B8%B0%E4%BB%81%E8%B7%A1%E5%AE%BF%E7%90%89%E7%90%83%E8%AB%B8%E6%B8%AF%E5%AE%9C%E9%87%8E%E6%B9%BE%E7%80%AC%E5%BA%95%E5%90%8D%E5%B1%8B%E3%81%8B%E3%80%81%E5%8D%97%E3%81%B8%E5%86%AC%E3%81%AF%E3%81%93%E3%82%93%E3%81%AA%E9%9D%92%E3%80%82%2Ckm0123456789%20%21%22%23%24%25%26%27%28%29%2A%2B-.%2F%3A%3B%3C%3D%3E%3F%40ABCDEFGHIJKLMNOPQRSTUVWXYZ%5B%5C%5D%5E_%60abcdefghijlnopqrstuvwxyz%7B%7C%7D~%E2%80%94%E2%80%93%E2%86%92%E2%87%84%E2%80%B2%E2%80%B3%C2%B0%C2%B7%C3%97%E3%80%9C%E3%81%98%E3%82%8C%E3%82%A3%E3%82%A8%E3%82%AA%E3%82%AD%E3%82%B0%E3%82%BA%E3%83%83%E3%83%87%E3%83%8B%E3%83%97%E3%83%9C%E3%83%AB%E3%83%B3%E5%A4%95%E6%98%9F%E6%9A%AE%E6%9C%88%E9%96%89";
    document.head.appendChild(l);
  })();
  /* ---------- shared by E/F ---------- */ var BOLD =
    '-apple-system,BlinkMacSystemFont,"Segoe UI","Hiragino Sans","Noto Sans JP",sans-serif';
  var DAYS = [
    ["01", "遊ぶ", "海で遊びたおす", "#5fd0e4"],
    ["02", "会う", "島と海に会いに", "#e3c272"],
    ["03", "潜る", "海にもぐる", "#d39cff"],
    ["04", "巡る", "首里城とシーサー", "#ff9b90"],
  ];
  /* focus between Kouri island and the bridge, and the island centre (normalised web-mercator, from the z14 photo) */ var FX =
      (14017 + 316 / 256) / 16384,
    FY = (6928 + 548 / 256) / 16384,
    IX = (14017 + 318 / 256) / 16384,
    IY = (6928 + 525 / 256) / 16384;
  function lvl(z) {
    for (var i = 0; i < ZL.length; i++) if (ZL[i].z === z) return ZL[i];
  }
  function loadAll(list) {
    var all = Promise.all(
      list.map(function (im) {
        return im.complete && im.naturalWidth
          ? 0
          : new Promise(function (r) {
              im.onload = im.onerror = r;
            });
      }),
    );
    return Promise.race([
      all,
      new Promise(function (r) {
        setTimeout(r, 4000);
      }),
    ]);
  }

  function noiseURL() {
    var c = document.createElement("canvas");
    c.width = c.height = 160;
    var g = c.getContext("2d"),
      d = g.createImageData(160, 160);
    for (var k = 0; k < d.data.length; k += 4) {
      var v = Math.random() * 255;
      d.data[k] = d.data[k + 1] = d.data[k + 2] = v;
      d.data[k + 3] = 255;
    }
    g.putImageData(d, 0, 0);
    return c.toDataURL();
  }
  function cl1(x) {
    return x < 0 ? 0 : x > 1 ? 1 : x;
  }
  function sm(x) {
    x = cl1(x);
    return x * x * (3 - 2 * x);
  }
  function eio(p) {
    p = cl1(p);
    return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  }
  function eox(p) {
    p = cl1(p);
    return p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
  }
  function dms(v, a, b) {
    var s = Math.abs(v),
      d = Math.floor(s),
      m = Math.floor((s - d) * 60),
      c = ((s - d) * 60 - m) * 60;
    return (
      d +
      "°" +
      (m < 10 ? "0" : "") +
      m +
      "′" +
      (c < 10 ? "0" : "") +
      c.toFixed(1) +
      "″" +
      (v < 0 ? b : a)
    );
  }
  var ZL = [
    { z: 5, ox: 26, oy: 11 },
    { z: 6, ox: 53, oy: 25 },
    { z: 8, ox: 218, oy: 106 },
    { z: 10, ox: 875, oy: 431 },
    { z: 12, ox: 3503, oy: 1730 },
    { z: 13, ox: 7008, oy: 3463 },
    { z: 14, ox: 14017, oy: 6928 },
  ];

  /* each photo level is a 3x5 block of GSI tiles drawn into one canvas as the tiles arrive; .done resolves when all 15 are in */ var TILE =
      "https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/",
    LVC = {};
  function tileLevel(o) {
    if (LVC[o.z]) return LVC[o.z];
    var c = document.createElement("canvas");
    c.width = 768;
    c.height = 1280;
    var g = c.getContext("2d"),
      n = 0;
    c.done = new Promise(function (res) {
      for (var j = 0; j < 5; j++)
        for (var i = 0; i < 3; i++)
          (function (i, j) {
            var im = new Image();
            im.crossOrigin = "anonymous";
            im.onload = function () {
              g.drawImage(im, i * 256, j * 256);
              if (++n === 15) res();
            };
            im.onerror = function () {
              if (++n === 15) res();
            };
            im.src = TILE + o.z + "/" + (o.ox + i) + "/" + (o.oy + j) + ".jpg";
          })(i, j);
    });
    LVC[o.z] = c;
    return c;
  }
  /* fonts for 案2 are embedded above as subsets (only the glyphs used), so they also work offline */ function fontsReady() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.race([
      Promise.all(
        [
          '800 40px "Inter Tight"',
          '200 40px "Inter Tight"',
          '500 12px "Inter Tight"',
          '900 40px "Zen Kaku Gothic New"',
          '700 12px "Zen Kaku Gothic New"',
          '400 10px "IBM Plex Mono"',
          '500 10px "IBM Plex Mono"',
        ].map(function (f) {
          return document.fonts.load(f, "沖縄OKINAWA01").catch(function () {});
        }),
      ),
      new Promise(function (r) {
        setTimeout(r, 2500);
      }),
    ]);
  } /* place names pinned to the map: lat, lon, label, Japanese, zoom range in which they show */

  /* the upper zoom limit keeps each label on screen: a place D km from the centre leaves the screen above about log2(150*140/D) */ var GL =
    [
      [29.2, 125.4, "EAST CHINA SEA", "東シナ海", 5, 6.4],
      [24.6, 131.2, "PACIFIC OCEAN", "太平洋", 5, 6.1],
      [27.35, 128.55, "RYUKYU ISLANDS", "琉球諸島", 6.1, 7.8],
      [26.47, 127.86, "OKINAWA ISLAND", "沖縄本島", 7.6, 10.1],
      [26.212, 127.679, "NAHA — DAY 04", "那覇", 8.0, 9.3],
      [26.6938, 127.8784, "CHURAUMI AQUARIUM", "美ら海水族館", 9.4, 10.6],
      [26.66, 127.93, "MOTOBU PENINSULA", "本部半島", 9.6, 11.0],
      [26.688, 127.9271, "NAKIJIN CASTLE", "今帰仁城跡", 10.0, 11.2],
      [26.6694, 128.0151, "OUR VILLA", "宿", 12.4, 13.6],
    ];
  var DEC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/+=<>";
  /* "decoding" text: settled characters from the left, random characters for the rest */ function scr(
    s,
    p,
  ) {
    if (p <= 0) return "";
    if (p >= 1) return s;
    var r = Math.floor(p * s.length),
      o = s.slice(0, r);
    for (var i = r; i < s.length; i++)
      o += s[i] === " " ? " " : DEC[(Math.random() * DEC.length) | 0];
    return o;
  }
  /* ---------- 案3 G: bouncing ball (after MotionVideo "Motion designer showreel") ---------- */ var BM =
      "a",
    BALL = "#ff5a36",
    INK = "#1d2340",
    PEN = "#2f6bff";
  function buildG() {
    return (
      '<div class="op G g' +
      BM +
      '"><canvas></canvas>' +
      (BM === "b"
        ? '<div class="cred">写真：国土地理院（シームレス空中写真・Landsat8・GEBCO）</div>'
        : "") +
      "</div>"
    );
  }
  function mercG(la, lo) {
    var r = (la * Math.PI) / 180;
    return [(lo + 180) / 360, (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2];
  }
  /* path through nodes [time, x, y(bottom of ball), arc height (-1 = free fall), squash strength (0 = not a contact)] */ function bp(
    N,
  ) {
    return function (t) {
      if (t <= N[0][0]) return { x: N[0][1], y: N[0][2], g: N[0][2], pre: 1 };
      for (var i = 1; i < N.length; i++) {
        var a = N[i - 1],
          b = N[i];
        if (t <= b[0]) {
          var u = (t - a[0]) / (b[0] - a[0]),
            x = a[1] + (b[1] - a[1]) * u,
            g = a[2] + (b[2] - a[2]) * u,
            y = b[3] < 0 ? a[2] + (b[2] - a[2]) * u * u : g - b[3] * 4 * u * (1 - u);
          if (b[3] < 0) g = b[2];
          return { x: x, y: y, g: g, seg: i, u: u };
        }
      }
      var L = N[N.length - 1];
      return { x: L[1], y: L[2], g: L[2], end: 1 };
    };
  }

  function sqz(N, t) {
    var s = 0;
    for (var i = 1; i < N.length; i++) {
      var n = N[i];
      if (!n[4]) continue;
      var d = (t - n[0]) / 0.07;
      if (d > -1 && d < 1.7) s = Math.max(s, (d < 0 ? 1 + d : 1 - d / 1.7) * n[4]);
    }
    return s;
  }
  function spring(u) {
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    return 1 - Math.exp(-6 * u) * Math.cos(11 * u);
  }
  function bounceOut(u) {
    u = cl1(u);
    var n = 7.5625,
      d = 2.75;
    if (u < 1 / d) return n * u * u;
    if (u < 2 / d) return n * (u -= 1.5 / d) * u + 0.75;
    if (u < 2.5 / d) return n * (u -= 2.25 / d) * u + 0.9375;
    return n * (u -= 2.625 / d) * u + 0.984375;
  }
  /* ball with squash on contact, stretch along the motion, and a trail of outline "ghosts" */ function ball(
    g,
    P,
    t,
    r,
    col,
    N,
    o,
  ) {
    o = o || {};
    var p = P(t),
      q = P(t - 0.016),
      s = sqz(N, t),
      vx = p.x - q.x,
      vy = p.y - q.y,
      sp = Math.hypot(vx, vy) / 0.016;
    if (o.ghost && !p.end && !p.pre) {
      for (var k = 5; k >= 1; k--) {
        var b = P(t - k * 0.032);
        if (b.pre) continue;
        g.globalAlpha = (o.ga || 0.4) * (1 - k / 6);
        g.strokeStyle = o.ghost;
        g.lineWidth = 1.2;
        g.beginPath();
        g.arc(b.x, b.y - r, r, 0, 7);
        g.stroke();
      }
      g.globalAlpha = 1;
    }
    g.save();
    var sy = 1 - 0.42 * s,
      sx = 1 + 0.5 * s;
    g.translate(p.x, p.y - r * sy);
    if (s < 0.05 && sp > r * 8 && !p.end) {
      var a = Math.atan2(vy, vx),
        st = Math.min(0.3, sp / (r * 90));
      g.rotate(a);
      g.scale(1 + st, 1 - st * 0.55);
      g.rotate(-a);
    } else g.scale(sx, sy);
    var gr = g.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
    gr.addColorStop(0, o.hi || "#ffb59c");
    gr.addColorStop(0.55, col);
    gr.addColorStop(1, o.lo || "#d8401f");
    g.fillStyle = gr;
    g.beginPath();
    g.arc(0, 0, r, 0, 7);
    g.fill();
    g.restore();
    return p;
  }
  function shadowG(g, x, y, r, h, a, c) {
    var k = 1 / (1 + Math.max(0, h) / (r * 6));
    g.fillStyle = "rgba(" + (c || "10,20,40") + "," + (a * k).toFixed(3) + ")";
    g.beginPath();
    g.ellipse(x, y, r * (0.2 + 1.1 * k), r * 0.28 * k + 1, 0, 0, 7);
    g.fill();
  }
  function note(g, s, x, y, size, col, rot, a) {
    if (a <= 0) return;
    g.save();
    g.globalAlpha = Math.min(1, a);
    g.translate(x, y);
    g.rotate(rot);
    g.font = size.toFixed(1) + 'px "851 Tegaki Zatsu",sans-serif';
    g.fillStyle = col;
    g.textAlign = "center";
    g.fillText(s, 0, 0);
    g.restore();
    g.globalAlpha = 1;
  }
  function rrect(g, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }
  var ZF = '"Zen Kaku Gothic New","Hiragino Sans",sans-serif';

  /* 案3 reel: a ball drives the scene changes (after MotionVideo "Claude motion reel") */ function sceneReel(
    W,
    H,
  ) {
    var DK = "#111214",
      CO = "#ff5a36",
      CR = "#f1ede4",
      BL = "#2a46ff",
      IK = "#0d0e10",
      MONO = '"IBM Plex Mono",' + ZF,
      END = 8.6;
    var GY = H * 0.56,
      x0 = W * 0.14,
      x1 = W * 0.86,
      r = W * 0.045,
      fw = Math.min(W * 0.34, H * 0.19),
      cxW = W / 2,
      cyW = H * 0.47;
    var N = [
        [0.15, W / 2, -r * 3, 0, 0],
        [0.58, W / 2, GY, -1, 1],
        [0.86, W / 2, GY, H * 0.1, 0.8],
        [1.02, W / 2, GY, H * 0.035, 0.5],
        [1.1, W / 2, GY, H * 0.01, 0.25],
      ],
      P = bp(N);
    /* the final full stop: the ball lands after 縄 */ var mc = document
      .createElement("canvas")
      .getContext("2d");
    mc.font = "900 " + (fw * 1.1).toFixed(1) + "px " + ZF;
    var tw = mc.measureText("沖縄").width,
      fy = H * 0.5,
      fx = W / 2 - tw / 2 - r * 0.8,
      px = fx + tw + r * 1.25;
    var N2 = [
        [6.85, px, -r * 3, 0, 0],
        [7.22, px, fy, -1, 1],
        [7.44, px, fy, H * 0.05, 0.6],
        [7.56, px, fy, H * 0.015, 0.3],
      ],
      P2 = bp(N2);
    /* particle targets: pixels of OKINAWA */ var pts = [];
    (function () {
      var c = document.createElement("canvas"),
        w = Math.max(1, Math.round(W)),
        h = Math.max(1, Math.round(H));
      c.width = w;
      c.height = h;
      var g = c.getContext("2d");
      g.font = '800 100px "Inter Tight",sans-serif';
      var fs = (100 * (W - 36)) / g.measureText("OKINAWA").width;
      g.font = "800 " + fs.toFixed(1) + 'px "Inter Tight",sans-serif';
      g.fillStyle = "#fff";
      g.textAlign = "center";
      g.fillText("OKINAWA", W / 2, cyW + fs * 0.36);
      var d = g.getImageData(0, 0, w, h).data,
        st = Math.max(2, Math.round(W / 140));
      for (var y = 0; y < h; y += st)
        for (var x = 0; x < w; x += st) if (d[(y * w + x) * 4 + 3] > 128) pts.push([x, y]);
    })();
    for (var i = pts.length - 1; i > 0; i--) {
      var j = (Math.random() * (i + 1)) | 0,
        tmp = pts[i];
      pts[i] = pts[j];
      pts[j] = tmp;
    }
    pts = pts.slice(0, 900);
    var GC = 7,
      GR = 13,
      grid = [];
    for (var gy = 0; gy < GR; gy++)
      for (var gx = 0; gx < GC; gx++) grid.push([(W * (gx + 0.5)) / GC, (H * (gy + 0.5)) / GR]);
    var parts = pts.map(function (p, i) {
      var s = grid[i % grid.length];
      return {
        tx: p[0],
        ty: p[1],
        sx: s[0] + (Math.random() - 0.5) * 14,
        sy: s[1] + (Math.random() - 0.5) * 14,
        d: Math.random() * 0.35,
        ph: Math.random() * 6,
        c: p[0] / W,
      };
    });
    var bub = [];
    for (i = 0; i < 26; i++)
      bub.push([Math.random(), Math.random(), 2 + Math.random() * 5, 0.3 + Math.random() * 0.6]);
    var WORDS = [
      ["遊ぶ", "ASOBU"],
      ["会う", "AU"],
      ["潜る", "MOGURU"],
      ["巡る", "MEGURU"],
    ];
    function scene(t) {
      return t < 1.5 ? 0 : t < 2.5 ? 1 : t < 3.4 ? 2 : t < 4.25 ? 3 : t < 5.0 ? 4 : t < 6.5 ? 5 : 6;
    }
    function hud(g, t, col) {
      var m = 16,
        L = 14;
      g.strokeStyle = col;
      g.globalAlpha = 0.75;
      g.lineWidth = 1.2;
      [
        [m, m, 1, 1],
        [W - m, m, -1, 1],
        [m, H - m, 1, -1],
        [W - m, H - m, -1, -1],
      ].forEach(function (c) {
        g.beginPath();
        g.moveTo(c[0], c[1] + c[3] * L);
        g.lineTo(c[0], c[1]);
        g.lineTo(c[0] + c[2] * L, c[1]);
        g.stroke();
      });
      g.fillStyle = col;
      g.font = "500 8px " + MONO;
      g.textAlign = "left";
      g.fillText("OKINAWA TRIP", m + 6, m + 16);
      g.globalAlpha = 0.5;
      g.fillText("2028 SPRING", m + 6, m + 27);
      g.globalAlpha = 0.75;
      g.textAlign = "right";
      g.fillText(EXT ? EXT.lab : ("0" + (scene(t) + 1)).slice(-2) + " / 07", W - m - 6, m + 16);
      var TT = EXT ? EXT.tc : t,
        EE = EXT ? EXT.end : END,
        f = Math.floor(Math.min(TT, EE) * 24);
      g.textAlign = "left";
      g.fillText(
        "00:00:" + ("0" + Math.floor(f / 24)).slice(-2) + ":" + ("0" + (f % 24)).slice(-2),
        m + 6,
        H - m - 8,
      );
      g.globalAlpha = 0.3;
      g.fillRect(W - m - 70, H - m - 11, 64, 1.5);
      g.globalAlpha = 0.85;
      g.fillRect(W - m - 70, H - m - 11, 64 * cl1(TT / EE), 1.5);
      g.globalAlpha = 1;
      g.textAlign = "left";
    }
    function ghost(g, txt, y, sp, t, col) {
      g.save();
      g.font = "900 " + (fw * 0.6).toFixed(1) + "px " + ZF;
      g.strokeStyle = col;
      g.lineWidth = 1;
      var u = g.measureText(txt + " ").width,
        o = (((t * sp) % u) + u) % u;
      for (var x = -2 * u + o; x < W + u; x += u) g.strokeText(txt + " ", x, y);
      g.restore();
    }
    function cap(g, s, col, a, y) {
      if (a <= 0) return;
      g.globalAlpha = a;
      g.fillStyle = col;
      g.font = "500 9px " + MONO;
      g.textAlign = "center";
      g.fillText(s, W / 2, y || cyW + fw * 0.5 + 30);
      g.globalAlpha = 1;
    }
    function letters(g, s, col, f, fn) {
      g.font = "900 " + f.toFixed(1) + "px " + ZF;
      g.textAlign = "left";
      g.fillStyle = col;
      var ws = s.split("").map(function (c) {
          return g.measureText(c).width;
        }),
        tot = ws.reduce(function (a, b) {
          return a + b;
        }, 0),
        x = W / 2 - tot / 2;
      s.split("").forEach(function (c, i) {
        var o = fn(i);
        if (!o) return;
        g.save();
        g.globalAlpha = o.a == null ? 1 : o.a;
        g.translate(x + ws[i] / 2 + (o.x || 0), cyW + f * 0.36 + (o.y || 0));
        g.rotate(o.r || 0);
        g.scale(o.s == null ? 1 : o.s, o.s == null ? 1 : o.s);
        g.fillText(c, -ws[i] / 2, 0);
        g.restore();
        x += ws[i];
      });
    }
    var EXT = null;
    return function (g, t, ext) {
      EXT = ext || null;
      g.textBaseline = "alphabetic";
      /* 1: dark intro - the ball drops onto a day ruler */ if (t < 1.5) {
        g.fillStyle = DK;
        g.fillRect(0, 0, W, H);
        var lr = eox(t / 0.5);
        g.strokeStyle = "rgba(255,255,255,.55)";
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(W / 2 - (W / 2 - x0) * lr, GY);
        g.lineTo(W / 2 + (x1 - W / 2) * lr, GY);
        g.stroke();
        for (var k = 0; k < 4; k++) {
          var tx = x0 + ((x1 - x0) * (k + 0.5)) / 4,
            a = sm((t - 0.2 - k * 0.06) / 0.3);
          g.globalAlpha = a;
          g.beginPath();
          g.moveTo(tx, GY + 4);
          g.lineTo(tx, GY + 10);
          g.stroke();
          g.font = "500 8px " + MONO;
          g.fillStyle = "rgba(255,255,255,.6)";
          g.textAlign = "center";
          g.fillText("DAY 0" + (k + 1), tx, GY + 24);
        }
        g.globalAlpha = 1;
        cap(g, "OKINAWA · 3 NIGHTS 4 DAYS", "rgba(255,255,255,.55)", sm((t - 0.5) / 0.4), GY + 52);
        var p = P(t);
        if (!p.pre) shadowG(g, p.x, GY + 1, r, GY - p.y, 0.5, "0,0,0");
        ball(g, P, t, r, CO, N, { ghost: "rgba(255,255,255,.6)", ga: 0.35 });
        if (t > 1.2) {
          var e = Math.pow(cl1((t - 1.2) / 0.3), 3),
            R = r + Math.hypot(W, H) * e;
          g.fillStyle = CO;
          g.beginPath();
          g.arc(W / 2, GY - r, R, 0, 7);
          g.fill();
        }
        hud(g, t, "#ffffff");
        return;
      }
      /* 2: 遊ぶ on coral */ if (t < 2.5) {
        g.fillStyle = CO;
        g.fillRect(0, 0, W, H);
        var w = WORDS[0];
        ghost(g, w[0] + " " + w[1], H * 0.2, 40, t, "rgba(0,0,0,.18)");
        ghost(g, w[1] + " " + w[0], H * 0.8, -40, t, "rgba(0,0,0,.18)");
        letters(g, w[0], IK, fw, function (i) {
          var u = (t - 1.55 - i * 0.07) / 0.5;
          if (u <= 0) return null;
          return { s: spring(u), r: (1 - spring(u)) * 0.4 };
        });
        cap(g, "DAY 01 — 海で遊びたおす", "rgba(13,14,16,.75)", sm((t - 1.8) / 0.3));
        if (t > 2.3) {
          var v = sm((t - 2.3) / 0.22);
          g.fillStyle = CR;
          g.fillRect(0, H * (1 - v), W, H * v);
        }
        hud(g, t, IK);
        return;
      }
      /* 3: 会う on cream - letters drop and bounce */ if (t < 3.4) {
        g.fillStyle = CR;
        g.fillRect(0, 0, W, H);
        var w = WORDS[1];
        ghost(g, w[0] + " " + w[1], H * 0.2, -36, t, "rgba(13,14,16,.12)");
        ghost(g, w[1] + "" + w[0], H * 0.8, 36, t, "rgba(13,14,16,.12)");
        letters(g, w[0], BL, fw, function (i) {
          var u = (t - 2.55 - i * 0.09) / 0.6;
          if (u <= 0) return null;
          return { y: -(1 - bounceOut(u)) * H * 0.4 };
        });
        cap(g, "DAY 02 — 島と海に会いに", "rgba(13,14,16,.7)", sm((t - 2.85) / 0.3));
        if (t > 3.2) {
          for (var b = 0; b < 6; b++) {
            var v = sm((t - 3.2 - b * 0.025) / 0.18);
            g.fillStyle = BL;
            g.fillRect((W * b) / 6, 0, W / 6 + 1, H * v);
          }
        }
        hud(g, t, IK);
        return;
      }
      /* 4: 潜る on blue - letters sink into place, bubbles rise */ if (t < 4.25) {
        g.fillStyle = BL;
        g.fillRect(0, 0, W, H);
        var w = WORDS[2];
        bub.forEach(function (b) {
          var y = (((b[1] - (t - 3.4) * b[3]) % 1) + 1) % 1;
          g.strokeStyle = "rgba(255,255,255,.35)";
          g.lineWidth = 1;
          g.beginPath();
          g.arc(b[0] * W + Math.sin(t * 3 + b[2]) * 4, y * H, b[2], 0, 7);
          g.stroke();
        });
        ghost(g, w[0] + " " + w[1], H * 0.2, 30, t, "rgba(255,255,255,.18)");
        ghost(g, w[1] + " " + w[0], H * 0.8, -30, t, "rgba(255,255,255,.18)");
        letters(g, w[0], "#ffffff", fw, function (i) {
          var u = (t - 3.42 - i * 0.08) / 0.55;
          if (u <= 0) return null;
          var e = 1 - Math.pow(1 - cl1(u), 3);
          return { y: -(1 - e) * H * 0.18 + Math.sin(cl1(u) * Math.PI) * 8, a: sm(u * 2) };
        });
        cap(g, "DAY 03 — 海にもぐる", "rgba(255,255,255,.75)", sm((t - 3.7) / 0.3));
        if (t > 4.05) {
          var q = (t - 4.05) / 0.25;
          grid.forEach(function (d) {
            var dd = Math.hypot(d[0] - W / 2, d[1] - H / 2) / Math.hypot(W / 2, H / 2),
              v = sm(q * 1.6 - dd * 0.6);
            if (v > 0) {
              g.fillStyle = CO;
              g.beginPath();
              g.arc(d[0], d[1], v * Math.max(W / GC, H / GR) * 0.75, 0, 7);
              g.fill();
            }
          });
        }
        hud(g, t, "#ffffff");
        return;
      }
      /* 5: 巡る on black with a rippling dot grid - letters orbit into place */ if (t < 5.0) {
        g.fillStyle = IK;
        g.fillRect(0, 0, W, H);
        var w = WORDS[3];
        var shr = 1 - sm((t - 4.25) / 0.25);
        grid.forEach(function (d) {
          var dd = Math.hypot(d[0] - W / 2, d[1] - cyW),
            s = 2.2 + 1.8 * Math.sin(dd * 0.045 - t * 7);
          s = s + (Math.max(W / GC, H / GR) * 0.75 - s) * shr;
          g.fillStyle =
            "rgba(255,90,54," + (0.35 + 0.25 * Math.sin(dd * 0.045 - t * 7)).toFixed(3) + ")";
          g.beginPath();
          g.arc(d[0], d[1], Math.max(0.5, s), 0, 7);
          g.fill();
        });
        letters(g, w[0], "#ffffff", fw, function (i) {
          var u = (t - 4.27 - i * 0.08) / 0.55;
          if (u <= 0) return null;
          var e = 1 - Math.pow(1 - cl1(u), 3),
            an = (1 - e) * Math.PI * 1.4 + i * Math.PI,
            R = (1 - e) * fw * 1.1;
          return { x: Math.cos(an) * R, y: Math.sin(an) * R, r: (1 - e) * 1.2, a: sm(u * 2) };
        });
        cap(g, "DAY 04 — 首里城とシーサー", "rgba(255,255,255,.7)", sm((t - 4.55) / 0.3));
        hud(g, t, "#ffffff");
        return;
      }
      /* 6: the dots gather into OKINAWA, then scatter */ if (t < 6.5) {
        g.fillStyle = DK;
        g.fillRect(0, 0, W, H);
        var gl = g.createRadialGradient(W / 2, cyW, 0, W / 2, cyW, W * 0.7);
        gl.addColorStop(0, "rgba(255,90,54,.12)");
        gl.addColorStop(1, "rgba(255,90,54,0)");
        g.fillStyle = gl;
        g.fillRect(0, 0, W, H);
        var out = sm((t - 6.2) / 0.3);
        parts.forEach(function (p) {
          var u = 1 - Math.pow(1 - cl1((t - 5.0 - p.d) / 0.75), 3),
            x = p.sx + (p.tx - p.sx) * u,
            y = p.sy + (p.ty - p.sy) * u;
          if (out > 0) {
            x += (p.tx - W / 2) * out * 1.2;
            y += (p.ty - cyW) * out * 1.2;
          }
          var rr = Math.round(255 + (110 - 255) * p.c),
            gg = Math.round(90 + (125 - 90) * p.c),
            bb = Math.round(54 + (255 - 54) * p.c);
          g.fillStyle =
            "rgba(" +
            rr +
            "," +
            gg +
            "," +
            bb +
            "," +
            ((0.75 + 0.25 * Math.sin(t * 6 + p.ph)) * (1 - out)).toFixed(3) +
            ")";
          g.fillRect(x - 1.2, y - 1.2, 2.4, 2.4);
        });
        g.globalAlpha = sm((t - 5.6) / 0.3) * (1 - out);
        g.font = "500 8.5px " + MONO;
        g.fillStyle = "rgba(255,255,255,.6)";
        g.textAlign = "center";
        g.fillText("NGO → OKA · 2028.04", W / 2, cyW + W * 0.2);
        g.globalAlpha = 1;
        hud(g, t, "#ffffff");
        return;
      }
      /* 7: 沖縄 + the ball lands as the full stop */ g.fillStyle = DK;
      g.fillRect(0, 0, W, H);
      var f2 = fw * 1.1;
      g.font = "900 " + f2.toFixed(1) + "px " + ZF;
      g.textAlign = "left";
      g.fillStyle = "#fff";
      var xx = fx;
      "沖縄".split("").forEach(function (c, i) {
        var cw = g.measureText(c).width,
          u = (t - 6.55 - i * 0.08) / 0.55;
        if (u > 0) {
          var e = 1 - Math.pow(1 - cl1(u), 4);
          g.save();
          g.beginPath();
          g.rect(xx - 4, fy - f2 * 1.05, cw + 8, f2 * 1.25);
          g.clip();
          g.fillText(c, xx, fy + (1 - e) * f2 * 1.1);
          g.restore();
        }
        xx += cw;
      });
      if (t >= 6.85) {
        var p = P2(t);
        ball(g, P2, t, r, CO, N2, { ghost: "rgba(255,255,255,.6)", ga: 0.3 });
      }
      g.globalAlpha = sm((t - 7.5) / 0.4);
      g.font = "500 9px " + MONO;
      g.fillStyle = "rgba(255,255,255,.75)";
      g.textAlign = "center";
      g.fillText("3泊4日 — ふたりの旅 — 2028 SPRING", W / 2, fy + 30);
      g.globalAlpha = 1;
      DAYS.forEach(function (d, i) {
        var u = (t - 7.7 - i * 0.08) / 0.4;
        if (u <= 0) return;
        var x = W / 2 + (i - 1.5) * W * 0.17,
          y = fy + H * 0.12,
          s = spring(u);
        g.fillStyle = d[3];
        g.beginPath();
        g.arc(x, y, 6 * s, 0, 7);
        g.fill();
        g.globalAlpha = sm(u);
        g.fillStyle = "rgba(255,255,255,.7)";
        g.font = "700 11px " + ZF;
        g.textAlign = "center";
        g.fillText(WORDS[i][0], x, y + 22);
        g.globalAlpha = 1;
      });
      hud(g, t, "#ffffff");
    };
  }
  /* ---------- 案4 H: 案3 reel x 案2 satellite zoom ---------- */ function buildH() {
    return '<div class="op H"><canvas></canvas></div>';
  }
  function runH(el) {
    var cv = el.querySelector("canvas"),
      cx = cv.getContext("2d"),
      dpr = Math.min(2, window.devicePixelRatio || 1),
      r0 = el.getBoundingClientRect(),
      W = r0.width,
      H = r0.height;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    var buf = document.createElement("canvas");
    buf.width = cv.width;
    buf.height = cv.height;
    var bx = buf.getContext("2d");
    bx.imageSmoothingQuality = cx.imageSmoothingQuality = "high";
    var RM = matchMedia("(prefers-reduced-motion: reduce)").matches,
      t0;
    var L = ZL.slice().sort(function (a, b) {
        return a.z - b.z;
      }),
      imgs = L.map(tileLevel),
      gn = new Image();
    gn.src = noiseURL();
    var sl = document.createElement("canvas");
    sl.width = 4;
    sl.height = 3;
    var sg = sl.getContext("2d");
    sg.fillStyle = "rgba(0,0,0,.35)";
    sg.fillRect(0, 0, 4, 1);
    var SL = cx.createPattern(sl, "repeat");
    var DK = "#111214",
      CO = "#ff5a36",
      MONO = '"IBM Plex Mono",' + ZF,
      END = 9.7,
      lat = (Math.atan(Math.sinh(Math.PI * (1 - 2 * FY))) * 180) / Math.PI,
      cosl = Math.cos((lat * Math.PI) / 180);
    /* start wide, centred between Nagoya and Okinawa so the Japanese islands are in view, then drift to Kouri island while descending */ var Z0 = 4.8,
      Z1 = 13.75,
      T0 = 1.75,
      T1 = 4.4,
      lastZ = Z0,
      lastT = 0,
      reel = null,
      CF = [FX, FY],
      SF = (function (la, lo) {
        var q = (la * Math.PI) / 180;
        return [(lo + 180) / 360, (1 - Math.log(Math.tan(q) + 1 / Math.cos(q)) / Math.PI) / 2];
      })(31.2, 132.6);
    function zoomAt(t) {
      return t < T0
        ? Z0 + 0.12 * sm((t - 1.3) / 0.45)
        : t < T1
          ? Z0 + 0.12 + (Z1 - Z0 - 0.12) * eio((t - T0) / (T1 - T0))
          : Z1 + 0.15 * sm((t - T1) / 5);
    }
    function rotAt(t) {
      return -0.18 * (1 - sm((t - T0) / (T1 - T0 + 0.3)));
    }
    function drawLevel(i, Z, rot, a) {
      var o = L[i],
        im = imgs[i];
      if (!(im.naturalWidth || im.width) || a <= 0) return;
      var s = Math.pow(2, Z - o.z),
        n = Math.pow(2, o.z),
        px = (CF[0] * n - o.ox) * 256,
        py = (CF[1] * n - o.oy) * 256,
        R = Math.hypot(W, H) / 2 / s + 2;
      var sx = Math.max(0, px - R),
        sy = Math.max(0, py - R),
        ex = Math.min(768, px + R),
        ey = Math.min(1280, py + R);
      if (ex <= sx || ey <= sy) return;

      bx.save();
      bx.globalAlpha = a;
      bx.translate(W / 2, H / 2);
      bx.rotate(rot);
      bx.scale(s, s);
      bx.drawImage(im, sx, sy, ex - sx, ey - sy, sx - px, sy - py, ex - sx, ey - sy);
      bx.restore();
    }
    function photo(t, Z, rot, v) {
      var w = sm((Z - Z0) / (7.6 - Z0));
      CF[0] = SF[0] + (FX - SF[0]) * w;
      CF[1] = SF[1] + (FY - SF[1]) * w;
      bx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bx.fillStyle = "#05122a";
      bx.fillRect(0, 0, W, H);
      var c = 0;
      for (var i = 0; i < L.length; i++) if (L[i].z <= Z + 0.5) c = i;
      /* the widest Landsat levels are dark: lift them while they are on screen */ var br =
        1 + 0.45 * (1 - sm((Z - 5.4) / 1.2));
      bx.filter = br > 1.01 ? "brightness(" + br.toFixed(2) + ") saturate(1.2)" : "none";
      var a = c > 0 ? sm((Z - (L[c].z - 0.5)) / 0.45) : 1;
      if (c > 0) drawLevel(c - 1, Z, rot, 1);
      drawLevel(c, Z, rot, a);
      bx.filter = "none";
      cx.setTransform(1, 0, 0, 1, 0, 0);
      cx.drawImage(buf, 0, 0);
      var bl = Math.min(0.2, v * 0.011);
      if (bl > 0.012) {
        for (var k = 1; k <= 4; k++) {
          var s = 1 + (bl * k) / 4;
          cx.globalAlpha = 0.2;
          cx.drawImage(
            buf,
            (cv.width * (1 - s)) / 2,
            (cv.height * (1 - s)) / 2,
            cv.width * s,
            cv.height * s,
          );
        }
        cx.globalAlpha = 1;
      }
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var vg = cx.createRadialGradient(W / 2, H / 2, H * 0.22, W / 2, H / 2, H * 0.75);
      vg.addColorStop(0, "rgba(0,0,0,0)");
      vg.addColorStop(1, "rgba(0,4,14," + (0.3 + 0.32 * sm((Z - 5.6) / 1.4)).toFixed(3) + ")");
      cx.fillStyle = vg;
      cx.fillRect(0, 0, W, H);
      cx.fillStyle = SL;
      cx.globalAlpha = 0.5;
      cx.fillRect(0, 0, W, H);
      cx.globalAlpha = 1;
    }
    function merc(la, lo) {
      var r = (la * Math.PI) / 180;
      return [(lo + 180) / 360, (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2];
    }
    function proj(X, Y, Z, rot) {
      var k = 256 * Math.pow(2, Z),
        dx = (X - CF[0]) * k,
        dy = (Y - CF[1]) * k,
        c = Math.cos(rot),
        s = Math.sin(rot);
      return [W / 2 + dx * c - dy * s, H / 2 + dx * s + dy * c];
    }
    /* the flight: a dotted arc from Nagoya to Naha, shown while the whole of Japan is on screen */ var NGO =
        merc(35.17, 136.88),
      OKA = merc(26.2, 127.65);
    function route(t, Z, rot) {
      var a = sm((t - 1.8) / 0.25) * (1 - sm((Z - 5.9) / 0.35));
      if (a <= 0.01) return;
      var g = cx,
        p1 = proj(NGO[0], NGO[1], Z, rot),
        p2 = proj(OKA[0], OKA[1], Z, rot),
        mx = (p1[0] + p2[0]) / 2,
        my = (p1[1] + p2[1]) / 2,
        dx = p2[0] - p1[0],
        dy = p2[1] - p1[1],
        q = [mx - dy * 0.28, my + dx * 0.28],
        pr = sm((t - 1.85) / 0.4),
        n = 40;
      g.save();
      g.globalAlpha = a;
      g.setLineDash([3, 4]);
      g.strokeStyle = "rgba(255,255,255,.85)";
      g.lineWidth = 1.2;
      g.beginPath();
      for (var i = 0; i <= n * pr; i++) {
        var u = i / n,
          x = (1 - u) * (1 - u) * p1[0] + 2 * u * (1 - u) * q[0] + u * u * p2[0],
          y = (1 - u) * (1 - u) * p1[1] + 2 * u * (1 - u) * q[1] + u * u * p2[1];
        if (i) g.lineTo(x, y);
        else g.moveTo(x, y);
      }
      g.stroke();
      g.setLineDash([]);
      [
        [p1, "名古屋", "NGO", 1],
        [p2, "那覇", "OKA", pr > 0.98 ? 1 : 0],
      ].forEach(function (e) {
        if (!e[3]) return;
        g.fillStyle = "#fff";
        g.beginPath();
        g.arc(e[0][0], e[0][1], 3, 0, 7);
        g.fill();
        g.shadowColor = "rgba(0,6,20,.8)";
        g.shadowBlur = 8;
        g.textAlign = "left";
        g.font = "700 13px " + ZF;
        g.fillText(e[1], e[0][0] + 8, e[0][1] - 4);
        g.font = '500 8.5px "IBM Plex Mono",monospace';
        g.fillStyle = "rgba(255,255,255,.85)";
        g.fillText(e[2], e[0][0] + 8, e[0][1] + 9);
        g.shadowBlur = 0;
      });
      g.restore();
    }
    var labs = GL.map(function (g) {
      var m = merc(g[0], g[1]);
      return { x: m[0], y: m[1], en: g[2], jp: g[3], a: g[4], b: g[5], ts: -1 };
    });
    function labels(t, Z, rot) {
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      labs.forEach(function (l) {
        var a = Math.min(sm((Z - l.a) / 0.45), sm((l.b - Z) / 0.45));
        if (a <= 0.01) return;
        if (l.ts < 0) l.ts = t;
        var p = proj(l.x, l.y, Z, rot),
          x = p[0],
          y = p[1];
        if (x < -30 || x > W + 30 || y < -30 || y > H + 30) return;
        var dp = (t - l.ts) / 0.32,
          ph = (t * 1.3) % 1;
        cx.font = '500 8.5px "IBM Plex Mono",monospace';
        var w1 = cx.measureText(l.en).width;
        cx.font = "700 13px " + ZF;
        var w = Math.max(w1, cx.measureText(l.jp).width) + 6;
        var dir = x + 22 + w > W - 14 ? -1 : 1,
          lx = x + dir * 16,
          ly = y - 16;
        if (dir < 0 && lx - w < 10) lx = w + 10;
        cx.globalAlpha = a;
        cx.strokeStyle = "rgba(255,255,255,.8)";
        cx.lineWidth = 1;
        cx.beginPath();
        cx.moveTo(x + dir * 4, y - 4);
        cx.lineTo(lx, ly);
        cx.lineTo(lx + dir * w * sm(dp * 1.5), ly);
        cx.stroke();

        cx.fillStyle = CO;
        cx.beginPath();
        cx.arc(x, y, 2.6, 0, 7);
        cx.fill();
        cx.strokeStyle = "rgba(255,90,54," + (0.8 * (1 - ph)).toFixed(3) + ")";
        cx.beginPath();
        cx.arc(x, y, 3 + ph * 10, 0, 7);
        cx.stroke();
        cx.textAlign = dir > 0 ? "left" : "right";
        cx.shadowColor = "rgba(0,6,20,.8)";
        cx.shadowBlur = 8;
        cx.fillStyle = "#fff";
        cx.globalAlpha = a * sm(dp * 1.4 - 0.3);
        cx.font = "700 13px " + ZF;
        cx.fillText(l.jp, lx, ly - 5);
        cx.globalAlpha = a;
        cx.font = '500 8.5px "IBM Plex Mono",monospace';
        cx.fillStyle = "rgba(235,245,255,.92)";
        cx.fillText(scr(l.en, dp), lx, ly + 11);
        cx.shadowBlur = 0;
        cx.textAlign = "left";
        cx.globalAlpha = 1;
      });
    }
    function hud(g, t, col, lab) {
      var m = 16,
        Lc = 14;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.strokeStyle = col;
      g.globalAlpha = 0.75;
      g.lineWidth = 1.2;
      [
        [m, m, 1, 1],
        [W - m, m, -1, 1],
        [m, H - m, 1, -1],
        [W - m, H - m, -1, -1],
      ].forEach(function (c) {
        g.beginPath();
        g.moveTo(c[0], c[1] + c[3] * Lc);
        g.lineTo(c[0], c[1]);
        g.lineTo(c[0] + c[2] * Lc, c[1]);
        g.stroke();
      });
      g.fillStyle = col;
      g.font = "500 8px " + MONO;
      g.textAlign = "left";
      g.fillText("OKINAWA TRIP", m + 6, m + 16);
      g.globalAlpha = 0.5;
      g.fillText("2028 SPRING", m + 6, m + 27);
      g.globalAlpha = 0.75;
      g.textAlign = "right";
      g.fillText(lab, W - m - 6, m + 16);
      var f = Math.floor(Math.min(t, END) * 24);
      g.textAlign = "left";
      g.fillText(
        "00:00:" + ("0" + Math.floor(f / 24)).slice(-2) + ":" + ("0" + (f % 24)).slice(-2),
        m + 6,
        H - m - 8,
      );
      g.globalAlpha = 0.3;
      g.fillRect(W - m - 70, H - m - 11, 64, 1.5);
      g.globalAlpha = 0.85;
      g.fillRect(W - m - 70, H - m - 11, 64 * cl1(t / END), 1.5);
      g.globalAlpha = 1;
    }
    /* intro: the ball drops onto the day ruler */ var GY = H * 0.56,
      x0 = W * 0.14,
      x1 = W * 0.86,
      r = W * 0.045,
      N = [
        [0.15, W / 2, -r * 3, 0, 0],
        [0.58, W / 2, GY, -1, 1],
        [0.86, W / 2, GY, H * 0.1, 0.8],
        [1.02, W / 2, GY, H * 0.035, 0.5],
        [1.1, W / 2, GY, H * 0.01, 0.25],
      ],
      P = bp(N);
    function intro(t, fade) {
      var g = cx;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.fillStyle = DK;
      g.fillRect(0, 0, W, H);
      g.globalAlpha = 1 - (fade || 0);
      var lr = eox(t / 0.5);
      g.strokeStyle = "rgba(255,255,255,.55)";
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(W / 2 - (W / 2 - x0) * lr, GY);
      g.lineTo(W / 2 + (x1 - W / 2) * lr, GY);
      g.stroke();
      for (var k = 0; k < 4; k++) {
        var tx = x0 + ((x1 - x0) * (k + 0.5)) / 4;
        g.globalAlpha = sm((t - 0.2 - k * 0.06) / 0.3) * (1 - (fade || 0));
        g.beginPath();
        g.moveTo(tx, GY + 4);
        g.lineTo(tx, GY + 10);
        g.stroke();
        g.font = "500 8px " + MONO;
        g.fillStyle = "rgba(255,255,255,.6)";
        g.textAlign = "center";
        g.fillText("DAY 0" + (k + 1), tx, GY + 24);
      }
      g.globalAlpha = sm((t - 0.5) / 0.4) * (1 - (fade || 0));
      g.font = "500 9px " + MONO;
      g.fillStyle = "rgba(255,255,255,.55)";
      g.fillText("OKINAWA · 3 NIGHTS 4 DAYS", W / 2, GY + 52);
      g.globalAlpha = 1;
      if (t < 1.3) {
        var p = P(t);
        if (!p.pre) shadowG(g, p.x, GY + 1, r, GY - p.y, 0.5, "0,0,0");
        ball(g, P, t, r, CO, N, { ghost: "rgba(255,255,255,.6)", ga: 0.35 });
      }
    }
    /* final: 沖縄 over the dimmed island, the ball lands as the full stop */ var fw,
      f2,
      fy,
      fx,
      px,
      N2,
      P2;
    function setupFinal() {
      fw = Math.min(W * 0.34, H * 0.19);
      f2 = fw * 1.1;
      fy = H * 0.38;
      var m = document.createElement("canvas").getContext("2d");
      m.font = "900 " + f2.toFixed(1) + "px " + ZF;
      var tw = m.measureText("沖縄").width;
      fx = W / 2 - tw / 2 - r * 0.8;
      px = fx + tw + r * 1.25;
      N2 = [
        [8.3, px, -r * 3, 0, 0],
        [8.65, px, fy, -1, 1],
        [8.86, px, fy, H * 0.05, 0.6],
        [8.98, px, fy, H * 0.015, 0.3],
      ];
      P2 = bp(N2);
    }
    function islandXY(Z, rot) {
      var s14 = Math.pow(2, Z - 14),
        ix = (IX - FX) * 16384 * 256 * s14,
        iy = (IY - FY) * 16384 * 256 * s14,
        c = Math.cos(rot),
        s = Math.sin(rot);
      return [W / 2 + ix * c - iy * s, H / 2 + ix * s + iy * c];
    }
    function frame(now) {
      var t = RM ? END : (now - t0) / 1000,
        Z = zoomAt(t),
        rot = rotAt(t),
        dt = Math.max(0.001, t - lastT),
        v = Math.abs(Z - lastZ) / dt;
      lastZ = Z;
      lastT = t;
      var g = cx;
      if (t < 1.3) {
        intro(t);
        hud(g, t, "#ffffff", "01 / 04");
      } else if (t < 1.75) {
        /* the ball opens into a window onto the satellite view */ intro(t, sm((t - 1.3) / 0.4));
        var e = Math.pow(cl1((t - 1.3) / 0.45), 2.2),
          R = r + Math.hypot(W, H) * e;
        g.save();
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        g.beginPath();
        g.arc(W / 2, GY - r, R, 0, 7);
        g.clip();
        photo(t, Z, rot, 0);
        g.restore();
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        g.strokeStyle = CO;
        g.lineWidth = 3 * (1 - e) + 1;
        g.beginPath();
        g.arc(W / 2, GY - r, R, 0, 7);
        g.stroke();
        hud(g, t, "#ffffff", "02 / 04");
      } else if (t < 5.2) {
        photo(t, Z, rot, t < T1 ? v : 0);
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (t > 1.85 && t < T1 + 0.2) labels(t, Z, rot);
        route(t, Z, rot);
        /* altitude */ var aa = sm((t - 1.85) / 0.3) * (1 - sm((t - T1) / 0.25));
        if (aa > 0) {
          var km = ((W * 40075 * cosl) / (256 * Math.pow(2, Z))) * 1.15,
            num =
              km >= 10
                ? Math.round(km).toLocaleString("en-US")
                : Math.round(km * 1000).toLocaleString("en-US");
          g.globalAlpha = aa;
          g.shadowColor = "rgba(0,6,20,.6)";
          g.shadowBlur = 10;
          g.fillStyle = "rgba(255,255,255,.7)";
          g.font = "500 8px " + MONO;
          g.textAlign = "left";
          g.fillText("ALTITUDE", 26, H - 108);
          g.fillStyle = "#fff";
          g.font = '200 48px "Inter Tight",sans-serif';
          g.fillText(num, 24, H - 62);
          var nw = g.measureText(num).width;
          g.fillStyle = "#ff8a5c";
          g.font = "500 11px " + MONO;
          g.fillText(km >= 10 ? "KM" : "M", 30 + nw, H - 62);
          g.shadowBlur = 0;
          g.globalAlpha = 1;
        }
        /* lock: a ring snaps onto Kouri island, shrinks into the ball, and the ball floods the screen */ if (
          t >= T1
        ) {
          var q = islandXY(Z, rot),
            u1 = cl1((t - T1) / 0.3),
            rr;
          if (t < 4.85) {
            rr = 34 * (1 + 1.4 * (1 - eox(u1)));
            g.strokeStyle = CO;
            g.lineWidth = 1.6;
            g.shadowColor = "rgba(255,90,54,.6)";
            g.shadowBlur = 12;
            g.beginPath();
            g.arc(q[0], q[1], rr, 0, 7);
            g.stroke();
            g.shadowBlur = 0;
            [0, 1, 2, 3].forEach(function (k) {
              var a = (k * Math.PI) / 2;
              g.beginPath();
              g.moveTo(q[0] + Math.cos(a) * (rr + 3), q[1] + Math.sin(a) * (rr + 3));
              g.lineTo(q[0] + Math.cos(a) * (rr + 11), q[1] + Math.sin(a) * (rr + 11));
              g.stroke();
            });
            g.globalAlpha = sm((t - T1 - 0.15) / 0.15);
            g.fillStyle = "#fff";
            g.font = "500 8.5px " + MONO;
            g.textAlign = "left";
            g.fillText(scr("TARGET LOCKED", (t - T1 - 0.1) / 0.3), q[0] + rr + 14, q[1] - 6);
            g.font = "700 15px " + ZF;
            g.fillText("古宇利島", q[0] + rr + 14, q[1] + 12);
            g.globalAlpha = 1;
          } else if (t < 5.0) {
            var u2 = sm((t - 4.85) / 0.15);
            rr = 34 + (r - 34) * u2;
            g.fillStyle = "rgba(255,90,54," + u2.toFixed(3) + ")";
            g.strokeStyle = CO;
            g.lineWidth = 1.6;
            g.beginPath();
            g.arc(q[0], q[1], rr, 0, 7);
            g.fill();
            g.stroke();
          } else {
            var e2 = Math.pow(cl1((t - 5.0) / 0.2), 2.2),
              R2 = r + Math.hypot(W, H) * 1.2 * e2;
            g.fillStyle = CO;
            g.beginPath();
            g.arc(q[0], q[1], R2, 0, 7);
            g.fill();
          }
        }
        g.globalAlpha = 0.07;
        g.drawImage(gn, -Math.random() * 60, -Math.random() * 60, W + 80, H + 80);
        g.globalAlpha = 1;
        g.font = "7.5px " + MONO;
        g.fillStyle = "rgba(255,255,255,.55)";
        g.textAlign = "center";
        g.fillText("写真：国土地理院（シームレス空中写真・Landsat8・GEBCO）", W / 2, H - 6);
        hud(g, t, "#ffffff", "02 / 04");
      } else if (t < 8.0) {
        /* the four day words from 案3, played a little faster */ g.setTransform(
          dpr,
          0,
          0,
          dpr,
          0,
          0,
        );
        reel(g, 1.5 + (t - 5.2) * 1.25, { lab: "03 / 04", tc: t, end: END });
      } else {
        /* back to the island, dimmed, for the title */ photo(t, Z, rot, 0);
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        var dk = 0.62 + 0.38 * (1 - sm((t - 8.0) / 0.45));
        g.fillStyle = "rgba(10,12,16," + dk.toFixed(3) + ")";
        g.fillRect(0, 0, W, H);
        g.font = "900 " + f2.toFixed(1) + "px " + ZF;
        g.textAlign = "left";
        g.fillStyle = "#fff";
        var xx = fx;
        "沖縄".split("").forEach(function (c, i) {
          var cw = g.measureText(c).width,
            u = (t - 8.1 - i * 0.08) / 0.55;
          if (u > 0) {
            var e = 1 - Math.pow(1 - cl1(u), 4);
            g.save();
            g.beginPath();
            g.rect(xx - 4, fy - f2 * 1.05, cw + 8, f2 * 1.25);
            g.clip();
            g.fillText(c, xx, fy + (1 - e) * f2 * 1.1);
            g.restore();
          }
          xx += cw;
        });
        if (t >= 8.3) ball(g, P2, t, r, CO, N2, { ghost: "rgba(255,255,255,.6)", ga: 0.3 });
        g.globalAlpha = sm((t - 8.9) / 0.4);
        g.font = "500 9px " + MONO;
        g.fillStyle = "rgba(255,255,255,.8)";
        g.textAlign = "center";
        g.fillText("3泊4日 — ふたりの旅 — 2028 SPRING", W / 2, fy + 30);
        g.globalAlpha = 1;
        DAYS.forEach(function (d, i) {
          var u = (t - 9.05 - i * 0.08) / 0.4;
          if (u <= 0) return;
          var x = W / 2 + (i - 1.5) * W * 0.17,
            y = fy + H * 0.12,
            s = spring(u);
          g.fillStyle = d[3];
          g.beginPath();
          g.arc(x, y, 6 * s, 0, 7);
          g.fill();
          g.globalAlpha = sm(u);
          g.fillStyle = "rgba(255, 255, 255, .8)";
          g.font = "700 11px " + ZF;
          g.textAlign = "center";
          g.fillText(d[1], x, y + 22);
          g.globalAlpha = 1;
        });
        g.globalAlpha = 0.07;
        g.drawImage(gn, -Math.random() * 60, -Math.random() * 60, W + 80, H + 80);
        g.globalAlpha = 1;
        g.font = "7.5px " + MONO;
        g.fillStyle = "rgba(255, 255, 255, .55)";
        g.textAlign = "center";
        g.fillText("写真：国土地理院（シームレス空中写真・Landsat8・GEBCO）", W / 2, H - 6);
        hud(g, t, "#ffffff", "04 / 04");
      }
      if (t < END + 0.3) raf = requestAnimationFrame(frame);
    }
    cx.fillStyle = "#000";
    cx.fillRect(0, 0, cv.width, cv.height);
    Promise.all([
      loadAll([gn]),
      Promise.race([
        Promise.all([imgs[0].done, imgs[1].done]),
        new Promise(function (r) {
          setTimeout(r, 3000);
        }),
      ]),
      fontsReady(),
      Promise.race([
        document.fonts && document.fonts.load
          ? document.fonts
              .load('900 40px "Zen Kaku Gothic New"', "遊ぶ会う潜る巡る沖縄")
              .catch(function () {})
          : 0,
        new Promise(function (r) {
          setTimeout(r, 2500);
        }),
      ]),
    ]).then(function () {
      if (!el.isConnected) return;
      var k = L.length - 1;
      imgs[k].done.then(function () {
        var im = imgs[k];
        if (el.isConnected) {
          var c2 = document.createElement("canvas");
          c2.width = im.width;
          c2.height = im.height;
          var g2 = c2.getContext("2d");
          g2.drawImage(im, 0, 0);
          /* fade the photo out over a wide band before the no-photo (black) area, so the seam with the coarser level underneath is soft */ try {
            var w2 = c2.width,
              h2 = c2.height,
              dd = g2.getImageData(0, 0, w2, h2),
              p = dd.data,
              m1 = document.createElement("canvas");
            m1.width = w2;
            m1.height = h2;
            var mg1 = m1.getContext("2d"),
              md = mg1.createImageData(w2, h2);
            for (var n = 0; n < p.length; n += 4) {
              md.data[n + 3] = Math.max(p[n], p[n + 1], p[n + 2]) < 18 ? 0 : 255;
            }
            mg1.putImageData(md, 0, 0);
            var m2 = document.createElement("canvas");
            m2.width = w2;
            m2.height = h2;
            var mg2 = m2.getContext("2d");
            mg2.filter = "blur(28px)";
            mg2.drawImage(m1, 0, 0);
            mg2.filter = "none";
            var bd = mg2.getImageData(0, 0, w2, h2).data;
            for (n = 0; n < p.length; n += 4) {
              var a1 = md.data[n + 3] ? cl1((bd[n + 3] / 255 - 0.5) * 2.4) : 0;
              p[n + 3] = Math.round(a1 * 255);
            }
            g2.putImageData(dd, 0, 0);
            imgs[k] = c2;
          } catch (e) {}
        }
      });
      reel = sceneReel(W, H);
      setupFinal();
      t0 = performance.now();
      el.classList.add("run");
      raf = requestAnimationFrame(frame);
    });
  }
  function runD(el) {
    var cv = el.querySelector("canvas"),
      cx = cv.getContext("2d"),
      W,
      H,
      dpr = Math.min(2, window.devicePixelRatio || 1);

    var r0 = el.getBoundingClientRect();
    W = r0.width;
    H = r0.height;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var RM = matchMedia("(prefers-reduced-motion: reduce)").matches,
      t0 = performance.now();
    function C(w, h) {
      var c = document.createElement("canvas");
      c.width = Math.ceil(w * dpr);
      c.height = Math.ceil(h * dpr);
      var g = c.getContext("2d");
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      return [c, g];
    }
    function cl(x) {
      return x < 0 ? 0 : x > 1 ? 1 : x;
    }
    function ease(x) {
      x = cl(x);
      return x * x * (3 - 2 * x);
    }
    function rnd(a, b) {
      return a + Math.random() * (b - a);
    }
    /* blurred silhouette: draw the shape far off-canvas and keep only its blurred shadow */ function soft(
      w,
      h,
      blur,
      color,
      draw,
    ) {
      var p = blur * 2,
        a = C(w + p * 2, h + p * 2),
        g = a[1];
      g.shadowColor = color;
      g.shadowBlur = blur * dpr;
      g.shadowOffsetX = 10000 * dpr;
      g.translate(p - 10000, p);
      g.fillStyle = color;
      draw(g);
      return { c: a[0], w: w + p * 2, h: h + p * 2, p: p };
    }
    /* sprites */ var bok = C(64, 64);
    (function (g) {
      var r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      r.addColorStop(0, "rgba(255,255,255,.55)");
      r.addColorStop(0.55, "rgba(255,255,255,.18)");
      r.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = r;
      g.fillRect(0, 0, 64, 64);
    })(bok[1]);
    var puff = C(80, 80);
    (function (g) {
      var r = g.createRadialGradient(40, 40, 0, 40, 40, 40);
      r.addColorStop(0, "rgba(255,235,220,.9)");
      r.addColorStop(0.6, "rgba(255,215,200,.35)");
      r.addColorStop(1, "rgba(255,210,200,0)");
      g.fillStyle = r;
      g.fillRect(0, 0, 80, 80);
    })(puff[1]);
    function jellySprite(hue) {
      var a = C(90, 70),
        g = a[1],
        r = g.createRadialGradient(45, 40, 2, 45, 36, 40);
      if (hue) {
        r.addColorStop(0, "rgba(255,190,170,.75)");
        r.addColorStop(0.5, "rgba(255,150,140,.32)");
        r.addColorStop(1, "rgba(255,140,130,0)");
      } else {
        r.addColorStop(0, "rgba(200,250,255,.8)");
        r.addColorStop(0.5, "rgba(120,220,255,.32)");
        r.addColorStop(1, "rgba(110,210,255,0)");
      }
      g.shadowColor = hue ? "rgba(255,160,150,.6)" : "rgba(140,230,255,.6)";
      g.shadowBlur = 14 * dpr;
      g.fillStyle = r;
      g.beginPath();
      g.ellipse(45, 46, 32, 30, 0, Math.PI, 0);
      g.quadraticCurveTo(62, 52, 45, 50);
      g.quadraticCurveTo(28, 52, 13, 46);
      g.fill();
      return a[0];
    }

    var JS = [jellySprite(0), jellySprite(1)];
    var SL = W * 0.95,
      shark = soft(SL, SL * 0.32, 7, "rgba(18,46,66,.92)", function (g) {
        var L = SL,
          cy = L * 0.16;
        g.save();
        g.translate(L * 0.5, cy);
        g.beginPath();
        g.moveTo(-L * 0.5, 0);
        g.quadraticCurveTo(-L * 0.42, -L * 0.11, -L * 0.1, -L * 0.1);
        g.quadraticCurveTo(L * 0.25, -L * 0.08, L * 0.42, -L * 0.02);
        g.lineTo(L * 0.5, -L * 0.13);
        g.lineTo(L * 0.47, 0);
        g.lineTo(L * 0.5, L * 0.09);
        g.lineTo(L * 0.4, L * 0.03);
        g.quadraticCurveTo(L * 0.1, L * 0.1, -L * 0.25, L * 0.08);
        g.quadraticCurveTo(-L * 0.48, L * 0.06, -L * 0.5, 0);
        g.fill();
        g.beginPath();
        g.moveTo(-L * 0.02, -L * 0.09);
        g.lineTo(L * 0.06, -L * 0.16);
        g.lineTo(L * 0.12, -L * 0.08);
        g.fill();
        g.beginPath();
        g.moveTo(-L * 0.18, L * 0.06);
        g.lineTo(-L * 0.08, L * 0.15);
        g.lineTo(-L * 0.02, L * 0.07);
        g.fill();
        g.restore();
      });
    var spots = [];
    for (var i = 0; i < 46; i++) spots.push([rnd(-0.36, 0.36), rnd(-0.07, 0.05), rnd(0.8, 1.8)]);
    var HZ = H * 0.6,
      isl = soft(W, H * 0.14, 3, "#3a2e62", function (g) {
        var b = H * 0.14;
        g.beginPath();
        g.moveTo(0, b);
        g.lineTo(0, b * 0.72);
        g.bezierCurveTo(W * 0.1, b * 0.5, W * 0.18, b * 0.62, W * 0.26, b * 0.7);
        g.bezierCurveTo(W * 0.34, b * 0.76, W * 0.4, b * 0.8, W * 0.48, b * 0.86);
        g.lineTo(W * 0.52, b);
        g.closePath();
        g.fill();
        g.beginPath();
        g.moveTo(W * 0.58, b);
        g.bezierCurveTo(W * 0.66, b * 0.6, W * 0.72, b * 0.25, W * 0.78, b * 0.32);
        g.bezierCurveTo(W * 0.84, b * 0.18, W * 0.9, b * 0.45, W, b * 0.5);
        g.lineTo(W, b);
        g.closePath();
        g.fill();
      });
    var boat = soft(46, 26, 1.2, "#1a1636", function (g) {
      g.beginPath();
      g.moveTo(0, 17);
      g.lineTo(6, 23);
      g.lineTo(38, 23);
      g.lineTo(46, 15);
      g.closePath();
      g.fill();
      g.beginPath();
      g.arc(22, 5, 3.4, 0, 7);
      g.fill();
      g.fillRect(19.5, 8, 5, 10);
      g.beginPath();
      g.moveTo(24, 9);
      g.lineTo(40, 26);
      g.lineTo(38.5, 27);
      g.lineTo(23, 10);
      g.fill();
    });

    var grain = C(128, 128);
    (function (g) {
      var d = g.createImageData(128 * dpr, 128 * dpr);
      for (var k = 0; k < d.data.length; k += 4) {
        var v = Math.random() * 255;
        d.data[k] = d.data[k + 1] = d.data[k + 2] = v;
        d.data[k + 3] = 255;
      }
      g.putImageData(d, 0, 0);
    })(grain[1]);
    var GP = cx.createPattern(grain[0], "repeat");
    /* particles */ var jel = [];
    for (i = 0; i < 5; i++)
      jel.push({
        x: rnd(0.1, 0.9),
        y: rnd(0.3, 1.1),
        s: rnd(0.6, 1.25),
        p: rnd(1.7, 2.6),
        o: rnd(0, 6),
        h: i % 2,
        z: rnd(0.45, 1),
      });
    var bk = [];
    for (i = 0; i < 9; i++)
      bk.push({
        x: rnd(0, 1),
        y: rnd(0, 1),
        s: rnd(30, 95),
        v: rnd(0.006, 0.02),
        a: rnd(0.12, 0.3),
      });
    var dust = [];
    for (i = 0; i < 80; i++)
      dust.push({ x: rnd(0, 1), y: rnd(0, 1), r: rnd(0.4, 1.2), v: rnd(0.004, 0.014) });
    var bub = [];
    for (i = 0; i < 46; i++)
      bub.push({
        x: rnd(0.15, 0.85),
        y: rnd(0, 1.4),
        r: rnd(0.8, 3),
        v: rnd(0.06, 0.14),
        w: rnd(0, 6),
      });
    var clouds = [];
    for (i = 0; i < 26; i++)
      clouds.push({
        x: rnd(-0.1, 1.1),
        y: rnd(0.12, 0.5),
        s: rnd(50, 130),
        a: rnd(0.05, 0.16),
        v: rnd(2, 6),
        c: i % 3,
      });
    var CT = ["rgba(255,190,170,", "rgba(240,150,170,", "rgba(255,210,160,"];
    function pulse(t, per) {
      var f = (t % per) / per;
      return f < 0.22
        ? 1 - 0.3 * Math.sin(((f / 0.22) * Math.PI) / 2)
        : 0.7 + 0.3 * ease((f - 0.22) / 0.78);
    }
    function under(t, oy, lum) {
      var g = cx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(
        0,
        "rgb(" +
          Math.round(16 + lum * 90) +
          "," +
          Math.round(104 + lum * 100) +
          "," +
          Math.round(128 + lum * 90) +
          ")",
      );
      g.addColorStop(0.6, "#07384f");
      g.addColorStop(1, "#021420");
      cx.fillStyle = g;
      cx.fillRect(0, 0, W, H);
      cx.save();
      cx.globalCompositeOperation = "lighter";
      for (var r = 0; r < 6; r++) {
        var ax = W * (-0.05 + r * 0.2) + Math.sin(t * 0.35 + r * 1.7) * 18,
          wd = 26 + (r % 3) * 14,
          lg = cx.createLinearGradient(ax, 0, ax + wd * 2.4, 0);
        lg.addColorStop(0, "rgba(180,240,255,0)");
        lg.addColorStop(
          0.5,
          "rgba(180,240,255," + (0.07 + 0.04 * Math.sin(t * 1.1 + r) + lum * 0.08) + ")",
        );
        lg.addColorStop(1, "rgba(180,240,255,0)");
        cx.fillStyle = lg;
        cx.beginPath();
        cx.moveTo(ax, -20);
        cx.lineTo(ax + wd, -20);
        cx.lineTo(ax + wd * 2.6 + 60, H);
        cx.lineTo(ax + 40, H);
        cx.fill();
      }
      if (lum > 0.05) {
        for (var k = 0; k < 14; k++) {
          var yy = 8 + k * 5 + oy * 0.15;
          cx.strokeStyle = "rgba(230,255,255," + lum * 0.35 * (1 - k / 14) + ")";
          cx.lineWidth = 1.4;
          cx.beginPath();
          for (var x = 0; x <= W; x += 10) cx.lineTo(x, yy + Math.sin(x * 0.045 + t * 2.6 + k) * 3);
          cx.stroke();
        }
      }

      cx.restore();
      dust.forEach(function (d) {
        cx.fillStyle = "rgba(210,245,255,.32)";
        cx.beginPath();
        cx.arc(d.x * W, ((d.y + t * d.v) % 1) * H + oy * 0.6, d.r, 0, 7);
        cx.fill();
      });
      var sp = (t - 0.4) / 5.2;
      if (sp > 0 && sp < 1) {
        var sx = W * 1.3 - sp * W * 1.75,
          sy = H * 0.6 + oy * 0.85 + Math.sin(t * 0.8) * 6;
        cx.globalAlpha = 0.85;
        cx.drawImage(shark.c, sx - shark.w / 2, sy - shark.h / 2, shark.w, shark.h);
        cx.globalAlpha = 1;
        cx.fillStyle = "rgba(220,240,250,.32)";
        spots.forEach(function (s) {
          cx.beginPath();
          cx.arc(sx + s[0] * SL, sy + s[1] * SL, s[2], 0, 7);
          cx.fill();
        });
      }
      jel
        .sort(function (a, b) {
          return a.z - b.z;
        })
        .forEach(function (j) {
          var s = 56 * j.s * j.z,
            X = j.x * W + Math.sin(t * 0.5 + j.o) * 10,
            Y = j.y * H - ((t * 9 * j.s) % (H * 1.4)) + oy * (0.6 + j.z * 0.4),
            k = pulse(t + j.o, j.p);
          cx.globalAlpha = 0.35 + j.z * 0.6;
          cx.drawImage(
            JS[j.h],
            X - (s * k) / 2,
            Y - s * 0.4 * (1.25 - k * 0.35),
            s * k,
            s * 0.78 * (1.25 - k * 0.35),
          );
          cx.strokeStyle = j.h ? "rgba(255,180,165,.22)" : "rgba(170,235,255,.22)";
          cx.lineWidth = 0.9;
          for (var n = 0; n < 5; n++) {
            var bx = X - s * k * 0.3 + n * s * k * 0.15;
            cx.beginPath();
            cx.moveTo(bx, Y + s * 0.18);
            for (var q = 1; q <= 7; q++)
              cx.lineTo(
                bx + Math.sin(t * 2.3 - q * 0.6 + n) * q * 0.9,
                Y + s * 0.18 + q * s * 0.16,
              );
            cx.stroke();
          }
          cx.globalAlpha = 1;
        });
      cx.strokeStyle = "rgba(225,250,255,.55)";
      cx.lineWidth = 0.9;
      var fast = 1 + cl((t - 3) / 1.2) * 3;
      bub.forEach(function (b) {
        var y = (b.y - t * b.v * fast) % 1.4;
        if (y < 0) y += 1.4;
        cx.beginPath();
        cx.arc(b.x * W + Math.sin(t * 2 + b.w) * 4, y * H + oy * 0.3, b.r, 0, 7);
        cx.stroke();
      });
      bk.forEach(function (b) {
        var y = (((b.y - t * b.v) % 1) + 1) % 1;
        cx.globalAlpha = b.a;
        cx.drawImage(bok[0], b.x * W - b.s / 2, y * H - b.s / 2 + oy * 0.2, b.s, b.s);
      });
      cx.globalAlpha = 1;
    }
    function above(t) {
      var zt = cl((t - 4.4) / 4),
        z = 1.07 - 0.07 * ease(zt);
      cx.save();
      cx.translate(W / 2, HZ);
      cx.scale(z, z);
      cx.translate(-W / 2, -HZ);
      var sk = cx.createLinearGradient(0, 0, 0, HZ);
      sk.addColorStop(0, "#1a2252");
      sk.addColorStop(0.35, "#4a3474");
      sk.addColorStop(0.62, "#b9586a");
      sk.addColorStop(0.85, "#ef8f58");
      sk.addColorStop(1, "#ffcf8c");
      cx.fillStyle = sk;
      cx.fillRect(-20, -20, W + 40, HZ + 21);
      var sunY = HZ - H * 0.035 + ease((t - 4.6) / 4) * H * 0.02,
        sx = W * 0.64;
      cx.save();
      cx.globalCompositeOperation = "lighter";
      var bl = cx.createRadialGradient(sx, sunY, 0, sx, sunY, H * 0.5);
      bl.addColorStop(0, "rgba(255,220,160,.55)");
      bl.addColorStop(0.25, "rgba(255,170,120,.22)");
      bl.addColorStop(1, "rgba(255,140,110,0)");
      cx.fillStyle = bl;
      cx.fillRect(-20, -20, W + 40, H + 40);
      cx.restore();
      var core = cx.createRadialGradient(sx, sunY, 0, sx, sunY, 24);
      core.addColorStop(0, "rgba(255,250,232,1)");
      core.addColorStop(0.7, "rgba(255,232,180,.95)");
      core.addColorStop(1, "rgba(255,215,160,0)");
      cx.fillStyle = core;
      cx.beginPath();
      cx.arc(sx, sunY, 24, 0, 7);
      cx.fill();
      clouds.forEach(function (c) {
        var x = ((c.x * W + t * c.v) % (W * 1.3)) - W * 0.15;
        cx.globalAlpha = c.a;
        cx.drawImage(puff[0], x - c.s, c.y * HZ - c.s * 0.3, c.s * 2, c.s * 0.6);
      });
      cx.globalAlpha = 1;
      cx.save();
      cx.globalCompositeOperation = "source-atop";
      cx.restore();
      cx.globalAlpha = 0.92;
      cx.drawImage(isl.c, -isl.p, HZ - H * 0.14 + isl.p * 0.2, isl.w, isl.h);
      cx.globalAlpha = 1;
      var hz = cx.createLinearGradient(0, HZ - H * 0.08, 0, HZ);
      hz.addColorStop(0, "rgba(255,190,140,0)");
      hz.addColorStop(1, "rgba(255,190,140,.38)");
      cx.fillStyle = hz;
      cx.fillRect(-20, HZ - H * 0.08, W + 40, H * 0.08);

      cx.strokeStyle = "rgba(40,30,70,.75)";
      cx.lineWidth = 1.6;
      cx.beginPath();
      cx.moveTo(W * 0.04, HZ - 2);
      cx.quadraticCurveTo(W * 0.36, HZ - 13, W * 0.62, HZ - 3);
      cx.stroke();
      cx.lineWidth = 1;
      for (var p = 0; p < 16; p++) {
        var u = p / 15,
          bx = W * 0.04 + u * W * 0.58,
          by = HZ - 2 - Math.sin(u * Math.PI) * 8.4;
        cx.beginPath();
        cx.moveTo(bx, by);
        cx.lineTo(bx, HZ);
        cx.stroke();
        cx.fillStyle = "rgba(255,220,150," + (0.5 + 0.4 * Math.sin(t * 3 + p)) + ")";
        cx.beginPath();
        cx.arc(bx, by - 1.5, 0.9, 0, 7);
        cx.fill();
      }
      var sea = cx.createLinearGradient(0, HZ, 0, H);
      sea.addColorStop(0, "#c9766c");
      sea.addColorStop(0.18, "#6b4a78");
      sea.addColorStop(1, "#141c46");
      cx.fillStyle = sea;
      cx.fillRect(-20, HZ, W + 40, H - HZ + 20);
      cx.save();
      cx.globalCompositeOperation = "lighter";
      for (var k = 0; k < 60; k++) {
        var d = k / 60,
          yy = HZ + 3 + d * d * (H - HZ) * 0.95,
          spread = 8 + d * W * 0.32,
          xx = sx + Math.sin(k * 12.9 + t * 1.6) * spread,
          ww = 3 + d * 26;
        cx.fillStyle =
          "rgba(255,215,160," +
          ((0.25 + 0.35 * Math.sin(t * 5 + k * 7)) * (1 - d * 0.6)).toFixed(3) +
          ")";
        cx.fillRect(xx - ww / 2, yy, ww, 1 + d * 1.6);
      }
      cx.restore();
      cx.strokeStyle = "rgba(170,160,220,.12)";
      cx.lineWidth = 1;
      for (var r = 0; r < 16; r++) {
        var yr = HZ + 8 + r * r * 1.3;
        cx.beginPath();
        for (var x = -20; x <= W + 20; x += 12)
          cx.lineTo(x, yr + Math.sin(x * 0.05 + t * 1.5 + r) * (1 + r * 0.15));
        cx.stroke();
      }
      var bp = cl((t - 4.5) / 4.2),
        bxx = -60 + bp * (W * 0.8),
        byy = HZ + H * 0.1;
      cx.save();
      cx.translate(bxx, byy);
      cx.rotate(Math.sin(t * 3.4) * 0.05);
      cx.drawImage(boat.c, -boat.w / 2, -boat.h / 2, boat.w, boat.h);
      cx.restore();
      cx.save();
      cx.globalCompositeOperation = "lighter";
      for (var w2 = 1; w2 < 9; w2++) {
        cx.fillStyle = "rgba(255,210,170," + (0.22 - w2 * 0.022) + ")";
        cx.fillRect(bxx - 18 - w2 * 7, byy + 9 + w2 * 0.8, 10, 1);
      }
      cx.restore();

      cx.restore();
    }
    function frame(now) {
      var t = RM ? 8.6 : (now - t0) / 1000,
        lum = ease((t - 2.6) / 1.9),
        oy = ease((t - 3.2) / 1.3) * H * 0.9;
      if (t < 4.55) under(t, oy, lum);
      else above(t);
      var vg = cx.createRadialGradient(W / 2, H * 0.48, H * 0.25, W / 2, H * 0.5, H * 0.78);
      vg.addColorStop(0, "rgba(0,0,0,0)");
      vg.addColorStop(1, "rgba(0,8,20,.55)");
      cx.fillStyle = vg;
      cx.fillRect(0, 0, W, H);
      cx.save();
      cx.globalAlpha = 0.07;
      cx.translate(Math.random() * 128, Math.random() * 128);
      cx.fillStyle = GP;
      cx.fillRect(-128, -128, W + 256, H + 256);
      cx.restore();
      if (t < 10) raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
  }
  /* ---------- player: first visit, skip, menu buttons, ending on the last evening ---------- */ var TITLE =
    '<div class="oe-t"><span class="oe-eb">ふたりの旅 ・ 2028 SPRING</span><span class="oe-nm">沖縄 3泊4日</span><span class="oe-dt">4月</span></div>';
  function buildEnd() {
    var w = "OKINAWA"
      .split("")
      .map(function (c, i) {
        return '<i style="animation-delay:' + (0.5 + i * 0.11).toFixed(2) + 's">' + c + "</i>";
      })
      .join("");
    var dots =
      '<div class="oe-dots">' +
      ["#5fd0e4", "#e3c272", "#d39cff", "#ff9b90"]
        .map(function (c) {
          return '<b style="background:' + c + '"></b>';
        })
        .join("") +
      "</div>";
    return (
      '<div class="oe oe-d"><canvas></canvas><div class="oe-w">' +
      w +
      "</div>" +
      TITLE +
      '<div class="oe-seal">沖<br>縄</div>' +
      dots +
      '<div class="oe-fl"></div></div>'
    );
  }
  /* index.html has <div id="oev"></div> (the menu code checks it); create it if missing */ var RMQ =
      matchMedia("(prefers-reduced-motion: reduce)"),
    ROOT = document.getElementById("oev");
  if (!ROOT) {
    ROOT = document.createElement("div");
    ROOT.id = "oev";
    document.body.appendChild(ROOT);
  }
  ROOT.innerHTML =
    '<div class="oe-stage"></div><button type="button" class="oe-skip">スキップ</button>';
  var STAGE = ROOT.firstChild,
    SKIP = ROOT.lastChild,
    watch = 0,
    kind = "";
  function store(k) {
    try {
      localStorage.setItem(k, "1");
    } catch (e) {}
  }
  function seen(k) {
    try {
      return !!localStorage.getItem(k);
    } catch (e) {
      return true;
    }
  }
  function close() {
    cancelAnimationFrame(raf);
    clearInterval(watch);
    ROOT.classList.remove("on");
    if (kind === "op") store("op4");
    setTimeout(function () {
      if (!ROOT.classList.contains("on")) STAGE.innerHTML = "";
    }, 500);
  }
  function open(k) {
    cancelAnimationFrame(raf);
    clearInterval(watch);
    kind = k;
    ROOT.classList.add("on");
    SKIP.textContent = k === "op" ? "スキップ" : "閉じる";
    var len = (RMQ.matches ? 3.5 : k === "op" ? 9.9 : 9.2) * 1000,
      t0 = 0,
      el;
    if (k === "op") {
      STAGE.innerHTML = '<div class="oe oe-h"><canvas></canvas></div>';
      el = STAGE.firstChild;
      runH(el);
    } else {
      STAGE.innerHTML = buildEnd();
      el = STAGE.firstChild;
      runD(el);
      void el.offsetWidth;
      el.classList.add("oe-run", "run");
    }
    /* the opening starts only after its photos and fonts are loaded, so the clock starts when it really begins */ watch =
      setInterval(function () {
        if (!t0 && el.classList.contains("run")) t0 = Date.now();
        if (t0 && Date.now() - t0 > len) close();
      }, 200);
  }
  SKIP.onclick = close;

  window.playOp = function () {
    open("op");
  };
  window.playEnd = function () {
    open("end");
  };
  if (!RMQ.matches && !seen("op4")) open("op");
  /* ending: once, on the evening of the last day (Day 4), when TRIP_START is set */ (function () {
    var TS = window.TRIP_START;
    if (!TS || RMQ.matches) return;
    var s = new Date(TS + "T00:00:00"),
      L = new Date(s.getFullYear(), s.getMonth(), s.getDate() + 3),
      n = new Date(),
      k = "oe-end-" + TS;

    if (
      n.getFullYear() === L.getFullYear() &&
      n.getMonth() === L.getMonth() &&
      n.getDate() === L.getDate() &&
      n.getHours() >= 19 &&
      !seen(k)
    ) {
      store(k);
      if (!ROOT.classList.contains("on"))
        setTimeout(function () {
          open("end");
        }, 800);
    }
  })();
})();
