/* trailer.js : 概要タブの頭に、予告編のような大きな文字の区間を足す（mm.js の後に読む） - スクロールに合わせて「2028年4月」「ふたりで」「沖縄へ」…と画面いっぱいの文字が横から流れ込み、流れ去る - 地名のところでは写真がカットで切り替わる（hero フォルダの写真）。後ろでばねのような輪が伸び縮みする - 最後にタイトルを出し、そのまま今の概要（プランの要点）に続く。「スキップ」で概要まで飛べる 動きを減らす設定の端末では、文字を動かさずに切り替えだけにする。 */
(function () {
  if (!window.pg || !pg[0]) return;
  var RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var P = pg[0];
  /* words: [text, photo in the hero folder (or none), side it comes from] */ var W = [
    ["2028年4月", null, 1],
    ["ふたりで", null, -1],
    ["沖縄へ", null, 1],
    ["古宇利島", "day2", -1],
    ["美ら海", "day2-a", 1],
    ["瀬底", "day3-a", -1],
    ["首里城", "day4", 1],
    ["3泊4日", null, -1],
    ["", "day1", 0],
  ];
  var SEG = 1.1;
  /* screens of scrolling per word */ var st = document.createElement("style");
  st.textContent =
    ".tr{position:relative;margin:0 0 18px}.tr.out{margin:0}body:not(.s0) .tr.out{display:none}" +
    '.tr-st{position:sticky;top:0;height:100vh;height:100svh;width:100vw;margin-left:calc(50% - 50vw);overflow:hidden;background:#07060d;color:#fff;font-family:"Hiragino Mincho ProN","Yu Mincho",YuMincho,"Noto Serif JP",serif}' +
    ".tr-ph{position:absolute;inset:0;background-size:cover;background-position:center;opacity:0;will-change:transform,opacity}" +
    ".tr-ph::after{content:'';position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,.35),rgba(0,0,0,.15) 40%,rgba(0,0,0,.5))}" +
    ".tr-ring{position:absolute;left:50%;top:50%;width:150vw;height:150vh;transform:translate(-50%,-50%) rotate(-10deg);pointer-events:none;opacity:.18}" +
    ".tr-ring ellipse{fill:none;stroke:#fff;stroke-width:.5}" +
    ".tr-w{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);white-space:nowrap;text-align:center;font-size:clamp(54px,19vw,120px);line-height:1;letter-spacing:.04em;text-shadow:0 2px 20px rgba(0,0,0,.35)}" +
    ".tr-w span{display:inline-block;will-change:transform,opacity}" +
    ".tr-t{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center;opacity:0}" +
    ".tr-t b{line-height:1.3}" +
    ".tr-t small{display:block;font-size:12px;letter-spacing:.5em;opacity:.85;margin-bottom:16px}.tr-t b{display:block;font-weight:400;font-size:clamp(34px,11vw,56px);letter-spacing:.16em}.tr-t i{display:block;font-style:normal;font-size:16px;letter-spacing:.5em;margin-top:14px}" +
    ".tr-meta{position:absolute;left:18px;right:18px;top:calc(62px + env(safe-area-inset-top,0px));display:flex;justify-content:space-between;font-size:10px;letter-spacing:.4em;color:rgba(255,255,255,.7)}" +
    ".tr-n{position:absolute;left:18px;bottom:calc(112px + env(safe-area-inset-bottom,0px));font-size:11px;letter-spacing:.3em;color:rgba(255,255,255,.75)}" +
    ".tr-hint{position:absolute;left:0;right:0;bottom:calc(108px + env(safe-area-inset-bottom,0px));text-align:center;font-size:11px;letter-spacing:.3em;transition:opacity .4s}" +
    ".tr-hint i{display:block;margin:6px auto 0;width:1px;height:22px;background:linear-gradient(#fff,transparent)}" +
    ".tr-skip{position:absolute;right:16px;top:calc(92px + env(safe-area-inset-top,0px));height:32px;padding:0 14px;border:1px solid rgba(255,255,255,.5);border-radius:16px;background:rgba(0,0,0,.25);color:#fff;font:inherit;font-size:12px;letter-spacing:.1em;cursor:pointer}";
  document.head.appendChild(st);
  var box = document.createElement("div");
  box.className = "tr";
  box.style.height = ((W.length * SEG + 1) * 100).toFixed(0) + "vh";
  var rings = "";
  for (var k = 0; k < 18; k++) rings += '<ellipse cx="50" cy="' + k * 6 + '" rx="22" ry="3.2"/>';
  box.innerHTML =
    '<div class="tr-st">' +
    W.map(function (w) {
      return w[1]
        ? '<div class="tr-ph" style="background-image:url(hero/' + w[1] + '.jpg)"></div>'
        : "";
    }).join("") +
    '<svg class="tr-ring" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet"><g>' +
    rings +
    "</g></svg>" +
    '<div class="tr-w"></div><div class="tr-t"><small>COMING SOON</small><b>A TRIP TO<br>OKINAWA</b><i>2028 SPRING</i></div>' +
    '<div class="tr-meta"><span>2028</span><span>04</span><span>OKINAWA</span></div><div class="tr-n"></div>' +
    '<div class="tr-hint">スクロール<i></i></div><button type="button" class="tr-skip">スキップ ↓</button></div>';
  /* before the cover of the overview (#cv, outside the page) so the trailer comes first; shown only on the overview */ var CV =
    document.getElementById("cv");
  if (CV) {
    CV.parentNode.insertBefore(box, CV);
    box.classList.add("out");
  } else P.insertBefore(box, P.firstChild);
  var q = function (s) {
    return box.querySelector(s);
  };
  var WD = q(".tr-w"),
    TT = q(".tr-t"),
    RG = q(".tr-ring g"),
    NB = q(".tr-n"),
    HN = q(".tr-hint");
  var PH = {};
  var pi = 0;
  [].forEach.call(box.querySelectorAll(".tr-ph"), function (e) {
    while (!W[pi][1]) pi++;
    PH[pi++] = e;
  });
  q(".tr-skip").onclick = function () {
    scrollTo({
      top: box.getBoundingClientRect().bottom + scrollY - 60,
      behavior: RM ? "auto" : "smooth",
    });
  };
  var cur = -1,
    spans = [];
  var setWord = function (i) {
    cur = i;
    var t = W[i][0];
    WD.innerHTML = t
      .split("")
      .map(function (c) {
        return "<span>" + c + "</span>";
      })
      .join("");
    spans = [].slice.call(WD.children);
    NB.textContent =
      i < W.length - 1 ? ("0" + (i + 1)).slice(-2) + " / " + ("0" + (W.length - 1)).slice(-2) : "";
  };
  var ease = function (x) {
    x = Math.max(0, Math.min(1, x));
    return 1 - Math.pow(1 - x, 3);
  };
  var raf = 0;
  var kick = function () {
    if (!raf) raf = requestAnimationFrame(render);
  };
  function render() {
    raf = 0;
    if (!P.classList.contains("on")) return;
    var r = box.getBoundingClientRect(),
      H = innerHeight,
      n = W.length;
    if (r.bottom < 0 || r.top > H) return;
    var p = Math.max(0, Math.min(n - 0.0001, (-r.top / (r.height - H)) * n)),
      i = Math.floor(p),
      u = p - i;
    if (i !== cur) setWord(i);
    var side = W[i][2] || 1,
      m = spans.length;
    /* each letter comes in from the side, waits, and leaves to the other side (a little later than the one before) */ spans.forEach(
      function (s, k) {
        var d = (k / Math.max(1, m)) * 0.14,
          a = ease((u - d) / 0.32),
          b = ease((u - 0.66 - d) / 0.3);
        var x = RM ? 0 : (1 - a) * side * 60 - b * side * 60,
          o = RM ? 1 : Math.min(a, 1 - b);
        s.style.transform = "translate3d(" + x.toFixed(2) + "vw,0,0)";
        s.style.opacity = o.toFixed(3);
      },
    );
    /* photos: cut in for their word, slowly pulling back */ Object.keys(PH).forEach(function (k) {
      k = +k;
      var e = PH[k],
        on = k === i && (k === n - 1 || (u > 0.04 && u < 0.96));
      e.style.opacity = on ? 1 : 0;
      if (on && !RM) e.style.transform = "scale(" + (1.12 - 0.1 * u).toFixed(4) + ")";
    });
    /* the title at the end */ var tt = i === n - 1 ? ease(u / 0.45) : 0;
    TT.style.opacity = tt.toFixed(3);
    TT.style.transform = "translateY(calc(-50% + " + ((1 - tt) * 18).toFixed(1) + "px))";
    /* the spring: rings spread and turn with the scroll */ var g = p / n,
      gap = 4 + 6 * Math.sin(g * Math.PI);
    [].forEach.call(RG.children, function (e, k) {
      e.setAttribute("cy", (50 + (k - 8.5) * gap).toFixed(2));
    });
    RG.setAttribute("transform", "rotate(" + (g * 40).toFixed(2) + " 50 50)");
    RG.parentNode.style.opacity = PH[i] ? 0.08 : 0.18;
    HN.style.opacity = p < 0.12 ? 1 : 0;
  }
  addEventListener("scroll", kick, { passive: true });
  addEventListener("resize", kick);
  new MutationObserver(kick).observe(P, { attributes: true, attributeFilter: ["class"] });
  setWord(0);
  kick();
  window.__trailer = {
    box: box,
    words: W,
    state: function () {
      return {
        cur: cur,
        word: WD.textContent,
        title: +(+TT.style.opacity).toFixed(2),
        photo: Object.keys(PH)
          .filter(function (k) {
            return PH[k].style.opacity == "1";
          })
          .map(function (k) {
            return W[k][1];
          }),
      };
    },
  };
})();
