/* emoji.js : 画面に出る絵文字を、サイトのアイコン（icons.js と同じ線の絵）に置き換える（いちばん最後に読む） - 日程の各行は左にアイコンがあるので、名前の後ろの絵文字は外す - それ以外（表紙・メニュー・予約の一覧・メモの画面・ボタンの ✕ ↑ など）は、同じ意味のアイコンにする - 後から書き換わる部分（メモ・通知のボタンなど）も、書き換わるたびに置き換える 文中の矢印（→ ⇔）と © は文字のまま残す。 */ (function () {
  if (!window.svgIcon || !window.SVN) return;
  /* icons that the site did not have yet (16x16, same line style as icons.js) */ var ADD = {
    users:
      '<circle cx="6" cy="5.25" r="2.25"/><path d="M1.75 13.25 C1.75 10.75 3.5 9.25 6 9.25 C8.5 9.25 10.25 10.75 10.25 13.25"/><path d="M10.25 3.1 A2.25 2.25 0 0 1 10.25 7.4"/><path d="M11.75 9.5 C13.25 10 14.25 11.25 14.25 13.25"/>',
    trash:
      '<path d="M2.5 4.25 H13.5"/><path d="M6.25 4.25 V2.75 C6.25 2.336 6.586 2 7 2 H9 C9.414 2 9.75 2.336 9.75 2.75 V4.25"/><path d="M3.75 4.25 L4.4 12.6 C4.48 13.4 5.13 14 5.94 14 H10.06 C10.87 14 11.52 13.4 11.6 12.6 L12.25 4.25"/><line x1="6.75" y1="7" x2="6.75" y2="11.25"/><line x1="9.25" y1="7" x2="9.25" y2="11.25"/>',
    inbox:
      '<path d="M8 2 V8.75"/><path d="M5.5 6.5 L8 9 L10.5 6.5"/><path d="M2 9.5 H5.25 L6.25 11 H9.75 L10.75 9.5 H14"/><path d="M2 9.5 V12 C2 13.105 2.895 14 4 14 H12 C13.105 14 14 13.105 14 12 V9.5"/>',
    bell: '<path d="M4 11.25 V7 A4 4 0 0 1 12 7 V11.25"/><path d="M2.75 11.25 H13.25"/><path d="M6.5 13.4 A1.6 1.6 0 0 0 9.5 13.4"/><line x1="8" y1="1.75" x2="8" y2="3"/>',
    "arrow-up": '<path d="M8 13.5 V2.75"/><path d="M3.75 7 L8 2.75 L12.25 7"/>',
    "arrow-down": '<path d="M8 2.5 V13.25"/><path d="M3.75 9 L8 13.25 L12.25 9"/>',
    x: '<path d="M3.75 3.75 L12.25 12.25"/><path d="M12.25 3.75 L3.75 12.25"/>',
    check: '<path d="M2.75 8.5 L6.25 12 L13.25 4.25"/>',
    sparkle:
      '<path d="M8 1.75 C8.4 5.2 10.8 7.6 14.25 8 C10.8 8.4 8.4 10.8 8 14.25 C7.6 10.8 5.2 8.4 1.75 8 C5.2 7.6 7.6 5.2 8 1.75 Z"/>',
    luggage:
      '<rect x="3.25" y="4.75" width="9.5" height="8.5" rx="1.75"/><path d="M6 4.75 V3 C6 2.586 6.336 2.25 6.75 2.25 H9.25 C9.664 2.25 10 2.586 10 3 V4.75"/><line x1="6" y1="7.25" x2="6" y2="10.75"/><line x1="10" y1="7.25" x2="10" y2="10.75"/><line x1="5" y1="13.25" x2="5" y2="14.25"/><line x1="11" y1="13.25" x2="11" y2="14.25"/>',
    clipboard:
      '<rect x="3" y="3" width="10" height="11" rx="1.75"/><rect x="5.75" y="1.75" width="4.5" height="2.5" rx="0.75"/><line x1="5.5" y1="7.25" x2="10.5" y2="7.25"/><line x1="5.5" y1="10" x2="9" y2="10"/>',
    note: '<path d="M12.5 8.5 V12 C12.5 13.105 11.605 14 10.5 14 H4 C2.895 14 2 13.105 2 12 V5.5 C2 4.395 2.895 3.5 4 3.5 H7.5"/><path d="M11.4 1.9 L14.1 4.6 L8.5 10.2 L5.5 10.5 L5.8 7.5 Z"/>',
    "check-square":
      '<rect x="2.25" y="2.25" width="11.5" height="11.5" rx="2.5"/><path d="M5 8.25 L7.1 10.25 L11 5.75"/>',
    sun: '<circle cx="8" cy="8" r="2.75"/><line x1="8" y1="1.5" x2="8" y2="2.75"/><line x1="8" y1="13.25" x2="8" y2="14.5"/><line x1="1.5" y1="8" x2="2.75" y2="8"/><line x1="13.25" y1="8" x2="14.5" y2="8"/><line x1="3.4" y1="3.4" x2="4.3" y2="4.3"/><line x1="11.7" y1="11.7" x2="12.6" y2="12.6"/><line x1="3.4" y1="12.6" x2="4.3" y2="11.7"/><line x1="11.7" y1="4.3" x2="12.6" y2="3.4"/>',
  };
  Object.keys(ADD).forEach(function (k) {
    if (!SVN[k]) SVN[k] = ADD[k];
  });
  /* emoji -> icon. The ones for marine sports and snorkeling follow the icons the schedule already uses */ var MAP =
    {
      "🗓": "calendar-days",
      "📅": "calendar-days",
      "👫": "users",
      "🚗": "car",
      "💴": "wallet",
      "✈": "plane",
      "🏨": "bed-double",
      "🏯": "castle",
      "🦁": "palette",
      "🌊": "jetski",
      "🐠": "snorkel",
      "🐋": "fish",
      "🍜": "utensils",
      "🍻": "beer",
      "🍖": "grill",
      "🌅": "sunset",
      "🏝": "bridge",
      "🛍": "shopping-bag",
      "♨": "waves",
      "✨": "sparkle",
      "✦": "sparkle",
      "☂": "umbrella",
      "☀": "sun",
      "🗑": "trash",
      "📥": "inbox",
      "🔔": "bell",
      "🧳": "luggage",
      "📋": "clipboard",
      "📝": "note",
      "☑": "check-square",
      "▦": "house",
      "✕": "x",
      "↑": "arrow-up",
      "↓": "arrow-down",
      "✓": "check",
    };
  var BOLD = { x: 1.6, "arrow-up": 1.6, "arrow-down": 1.5, check: 1.7 };
  /* small UI marks read better a little thicker */ var RE =
    /(\p{Extended_Pictographic}|[✦✕↑↓✓▦])️?/gu;
  var KEEP = /[→⇔©]/;
  var st = document.createElement("style");
  st.textContent =
    ".ei{display:inline-block;width:1.08em;height:1.08em;vertical-align:-.17em;flex:none}.ei svg{display:block;width:100%;height:100%}" +
    ".dic .ei{width:19px;height:19px;vertical-align:0}" +
    "#bell .ei{width:21px;height:21px;vertical-align:0}#bell.set .ei{width:17px;height:17px}#bell b .ei{width:11px;height:11px;margin-left:2px;vertical-align:-1px}" +
    "#send .ei,#shx .ei{width:17px;height:17px;vertical-align:0}" +
    ".pill .ei,.row.move .ei{margin-right:4px}.chd .ei{margin-right:6px}.meta .ei{margin-right:5px;width:14px;height:14px;vertical-align:-2px}" +
    /* the twinkle on the notice bell was a ✦ character */ "#bell.set::after{content:'';width:9px;height:9px;background:currentColor;-webkit-mask:var(--spk) center/contain no-repeat;mask:var(--spk) center/contain no-repeat}" +
    ":root{--spk:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M8 0C8.5 5 11 7.5 16 8C11 8.5 8.5 11 8 16C7.5 11 5 8.5 0 8C5 7.5 7.5 5 8 0Z'/%3E%3C/svg%3E\")}";
  document.head.appendChild(st);
  var icon = function (ch) {
    var n = MAP[ch.replace(/️/g, "")];
    if (!n) return null;
    var s = document.createElement("span");
    s.className = "ei";
    s.setAttribute("aria-hidden", "true");
    s.innerHTML = svgIcon(n, BOLD[n]);
    return s;
  };
  /* rows in the schedule already show an icon on the left: just drop the emoji there */ var inRow =
    function (el) {
      var r = el.closest && el.closest(".row");
      return !!(r && r.querySelector(":scope > .ic"));
    };
  var fixText = function (t) {
    var v = t.nodeValue;
    RE.lastIndex = 0;
    if (!RE.test(v)) return;
    var p = t.parentNode;
    if (!p || p.nodeType !== 1 || p.closest("script,style,textarea,option,title")) return;
    if (inRow(p)) {
      var nv = v
        .replace(RE, function (c) {
          return MAP[c.replace(/️/g, "")] ? "" : c;
        })
        .replace(/\s{2,}/g, " ")
        .replace(/\s+$/, "");
      if (nv !== v) t.nodeValue = nv;
      return;
    }
    var f = document.createDocumentFragment(),
      last = 0;
    RE.lastIndex = 0;
    var m;
    while ((m = RE.exec(v))) {
      var ic = icon(m[0]);
      if (!ic) continue;
      var before = v.slice(last, m.index);
      if (before) f.appendChild(document.createTextNode(before));
      f.appendChild(ic);
      last = m.index + m[0].length;
      /* drop the space right after the icon (the icon has its own margin) */ if (
        v.charAt(last) === " " &&
        p.closest(".pill,.meta,.row.move,.chd")
      )
        last++;
    }
    if (!last) return;
    if (last < v.length) f.appendChild(document.createTextNode(v.slice(last)));
    p.replaceChild(f, t);
  };
  var fixTree = function (root) {
    if (root.nodeType === 3) return fixText(root);
    if (root.nodeType !== 1 || root.closest("script,style")) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT),
      list = [],
      n;
    while ((n = w.nextNode())) list.push(n);
    list.forEach(fixText);
  };
  fixTree(document.body);
  new MutationObserver(function (ms) {
    ms.forEach(function (m) {
      if (m.type === "characterData") fixText(m.target);
      else [].forEach.call(m.addedNodes, fixTree);
    });
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
  window.__emoji = {
    map: MAP,
    keep: KEEP,
    left: function () {
      var o = [];
      var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT),
        n;
      while ((n = w.nextNode())) {
        var p = n.parentElement;
        if (!p || p.closest("script,style")) continue;
        RE.lastIndex = 0;
        var m = n.nodeValue.match(RE);
        if (m) o.push(m.join("") + " | " + n.nodeValue.trim().slice(0, 24));
      }
      return o;
    },
  };
})();
