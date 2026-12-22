/* ============================================================
 * 灰港档案 · 界面图标与视觉零件
 * 全量手写线性 SVG 图标（stroke 风格，随 currentColor 变色），
 * 不使用任何表情符号 / 图标字体 / 外部资源。
 * 同时提供「按语义取图标」的映射函数，供流程、探索、存档调用。
 * ============================================================ */
window.GH = window.GH || {};
(function () {
  "use strict";

  /* ---------- 图标字典 ----------
   * 统一 24×24 视图框，fill=none stroke=currentColor，
   * 需要实心点的地方单独写 fill="currentColor" stroke="none"。
   */
  var P = {
    /* 档案与载体 */
    archive: '<path d="M3.2 7.2a2 2 0 0 1 2-2h3.6l1.8 2h7.6a2 2 0 0 1 2 2v7.6a2 2 0 0 1-2 2H5.2a2 2 0 0 1-2-2z"/><path d="M3.6 10.6h16.8"/>',
    page: '<path d="M6.6 3.2h6.6l4.2 4.2v13.4H6.6z"/><path d="M13.2 3.2v4.2h4.2"/><path d="M9.4 12.4h5.6M9.4 16.2h3.6"/>',
    box: '<path d="M12 3.2l8 4.4v9.2L12 21l-8-4.4V7.6z"/><path d="M12 12.2l8-4.4M12 12.2v8.8M12 12.2L4 7.8"/>',
    stroke: '<path d="M4.6 18.6c3-1.2 5.2-4.4 7.2-8s3.8-7.4 7.2-9.2"/><path d="M7.4 15.4l1.2 1.2M11.2 9.6l1.4 1.4"/>',
    speech: '<path d="M4.2 5.4h15.6v8.6H10l-4.4 4.4v-4.4H4.2z"/><path d="M8.2 9.6h7.4M8.2 12.2h4.4"/>',
    map: '<path d="M4.2 6.2l5.2-2.2 6 2.2 4.8-2v12.4l-4.8 2-6-2.2-5.2 2.2z"/><path d="M9.4 4v12.4M15.4 6.2V18.6"/>',
    seal: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.6l1.9 3.8 4.3.5-3.2 3 .8 4.3L12 17.8 7.2 19.2l.8-4.3-3.2-3 4.3-.5z"/>',
    star: '<path d="M12 3.6l2.7 6 6.5.5-5.1 4.4 1.6 6.3L12 17.4 6.3 20.8l1.6-6.3-5.1-4.4 6.5-.5z"/>',
    check: '<circle cx="12" cy="12" r="8.4"/><path d="M7.9 12.3l2.9 2.9 5.5-6"/>',
    trophy: '<path d="M8.2 4.4h7.6v4.6a3.8 3.8 0 0 1-7.6 0z"/><path d="M8.2 5.6H5.4v2.2a3.6 3.6 0 0 0 3.6 3.6M15.8 5.6h2.8v2.2a3.6 3.6 0 0 1-3.6 3.6"/><path d="M12 12.6v4.4"/><path d="M8.8 20.4h6.4"/>',
    clock: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.4V12l3.4 2.2"/>',
    hourglass: '<path d="M6.8 3.6h10.4M6.8 20.4h10.4"/><path d="M8 3.6c-.6 4.6 8 4.6 8 9s-8.6 4.4-8 9"/>',
    lock: '<rect x="6" y="10.6" width="12" height="9.4" rx="2.2"/><path d="M9.2 10.6V8.2a2.8 2.8 0 0 1 5.6 0v2.4"/><path d="M12 15.2v1.8"/><circle cx="12" cy="14.6" r="1" fill="currentColor" stroke="none"/>',
    gear: '<circle cx="12" cy="12" r="3.1"/><path d="M12 2.6v2.5M12 18.9v2.5M21.4 12h-2.5M5.1 12H2.6M18.8 5.2l-1.8 1.8M7 17l-1.8 1.8M18.8 18.8l-1.8-1.8M7 7L5.2 5.2"/>',
    close: '<path d="M6.2 6.2l11.6 11.6M17.8 6.2L6.2 17.8"/>',
    back: '<path d="M15.2 5.2L8.2 12l7 6.8"/>',
    right: '<path d="M8.8 5.2l7 6.8-7 6.8"/>',
    down: '<path d="M12 3.4v10.6M7.4 9.2L12 13.8l4.6-4.6"/><path d="M4.2 19.4h15.6"/>',
    up: '<path d="M12 20.6V10M7.4 14.8L12 10.2l4.6 4.6"/><path d="M4.2 4.6h15.6"/>',
    copy: '<rect x="9.2" y="9.2" width="11" height="11" rx="2.2"/><path d="M15.2 9.2V6.6a2.4 2.4 0 0 0-2.4-2.4H6.6A2.4 2.4 0 0 0 4.2 6.6v6A2.4 2.4 0 0 0 6.6 15h2.6"/>',
    refresh: '<path d="M20.2 12a8.2 8.2 0 1 1-2.6-6"/><path d="M20.4 3.8v4.2h-4.2"/>',
    info: '<circle cx="12" cy="12" r="8.4"/><path d="M12 11.2v5.6"/><circle cx="12" cy="8.2" r="1" fill="currentColor" stroke="none"/>',
    rotate: '<path d="M20.2 12a8.2 8.2 0 1 1-2.4-5.8"/><path d="M20.4 3.6v4.4h-4.4"/>',
    list: '<path d="M8.4 6.2h11.4M8.4 12h11.4M8.4 17.8h11.4"/><path d="M4.4 6.2h.02M4.4 12h.02M4.4 17.8h.02"/>',
    bars: '<path d="M4 20V10M8 20V4M12 20v-8M16 20V7M20 20v-12"/>',

    /* 世界 / 章节 */
    anchor: '<circle cx="12" cy="5.4" r="2.4"/><path d="M12 7.8v12.4"/><path d="M6.6 12.2h10.8"/><path d="M8.2 16.4c-2 1.4-2.2 3.8 3.8 3.8s5.8-2.4 3.8-3.8"/>',
    mask: '<ellipse cx="12" cy="12" rx="7.6" ry="5.6"/><path d="M8.4 11.2h3.2M12.4 11.2h3.2"/><path d="M9.6 14.6c1.4 1 3.4 1 5 0"/>',
    bell: '<path d="M6.6 17.2h10.8l-1.6-4.2V10.6a5.4 5.4 0 1 0-7.6 0v2.4z"/><path d="M10.2 20.4a2.3 2.3 0 0 0 3.6 0"/>',
    cross: '<path d="M12 3.2v17.6"/><path d="M5.8 9.4h12.4"/><path d="M4.4 6.8h15.2M4.4 17.2h15.2"/>',
    fog: '<path d="M2.6 9.6h12.4a2.8 2.8 0 1 0-2.8-2.8"/><path d="M2.6 14.2h14.4a2.8 2.8 0 1 1-2.8 2.8"/><path d="M2.6 18.8h8.4"/>',
    wave: '<path d="M2.8 12.4h3.2l1.9-5.4 3.2 13.6 1.9-8.2 1.8 4.6h3.6"/>',
    moon: '<path d="M19.2 14.6A7.6 7.6 0 1 1 9.4 4.8a6.1 6.1 0 0 0 9.8 9.8z"/>',
    cloud: '<path d="M6.6 18.2h8.6a3.2 3.2 0 0 0 .8-6.3A4.6 4.6 0 0 0 6.9 9.6 3.3 3.3 0 0 0 6.6 18.2z"/>',

    /* 行动与战斗 */
    compass: '<circle cx="12" cy="12" r="8.4"/><path d="M15.4 8.6l-2.1 5.1-5.1 2.1 2.1-5.1z"/>',
    target: '<circle cx="12" cy="12" r="5.6"/><circle cx="12" cy="12" r="1.6"/><path d="M12 2.4v3.2M12 18.4v3.2M2.4 12h3.2M18.4 12h3.2"/>',
    key: '<circle cx="8.2" cy="12" r="4"/><path d="M11.4 12h8.6"/><path d="M16.4 12v3.2M19 12v4.4"/>',
    crosshair: '<circle cx="12" cy="12" r="6.8"/><path d="M12 2.4v4.4M12 17.2v4.4M2.4 12h4.4M17.2 12h4.4"/>',
    branch: '<path d="M12 3.6v9.2"/><circle cx="12" cy="15.4" r="2.1"/><path d="M8.2 7.8l3.8-4.2 3.8 4.2"/>',
    skull: '<path d="M7.6 10.4a4.6 4.6 0 1 1 8.8 0v3.6l1.5 2.6H6.1l1.5-2.6z"/><circle cx="10" cy="12" r="1.1" fill="currentColor" stroke="none"/><circle cx="14" cy="12" r="1.1" fill="currentColor" stroke="none"/><path d="M10.4 16.6h3.2M12 16.6v2.2"/>',
    zap: '<path d="M13.4 3.2L5.6 13.8h4.8l-1.2 7 8-10.6h-4.8z"/>',
    motion: '<path d="M2.8 8.4h11M2.8 12h16M2.8 15.6h7.4"/>',
    spark: '<path d="M12 3.4l2.4 6.6L21 12l-6.6 2.4L12 20.6l-2.4-6.6L3 12l6.6-2z"/>',
    orbit: '<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="9.4" ry="4.2"/>',
    bullet: '<path d="M12 3.4l3.6 3.6M12 3.4V9.4"/><rect x="8.8" y="9.2" width="6.4" height="11.2" rx="1.6"/>',
    shield: '<path d="M12 3.2l7 2.6v6.2c0 4.6-3 8.2-7 9.6-4-1.4-7-5-7-9.6V5.8z"/><path d="M9.2 12l2.3 2.3 4.6-4.8"/>',
    burr: '<path d="M12 3.2l3 6.2 6.2 1-4.6 4.2 1 6.2-5.6-3.1-5.6 3.1 1-6.2-4.6-4.2 6.2-1z"/>',
    flag: '<path d="M6.2 3.2v17.6"/><path d="M6.2 4.6h11.4l-2.6 3.6 2.6 3.6H6.2"/>',
    coin: '<circle cx="12" cy="12" r="8.4"/><rect x="9.4" y="9.4" width="5.2" height="5.2" rx="1.2" transform="rotate(45 12 12)"/>',
    hand: '<path d="M8.4 11.2V6.4a1.4 1.4 0 0 1 2.8 0v4.8"/><path d="M11.2 11.2V5.6a1.4 1.4 0 0 1 2.8 0V11.2"/><path d="M14 11.2V6.8a1.4 1.4 0 0 1 2.8 0v5.2"/><path d="M8.4 11.2v4.2c0 3.2 2 5.4 5.2 5.4s4-1.6 5.2-4.4v-3.6"/>',
    magnifier: '<circle cx="10.4" cy="10.4" r="6.2"/><path d="M14.8 14.8l6 6"/>',
    eye: '<path d="M2.6 12S6.2 5.8 12 5.8 21.4 12 21.4 12 17.8 18.2 12 18.2 2.6 12 2.6 12z"/><circle cx="12" cy="12" r="2.9" fill="currentColor" stroke="none"/>',

    /* 线索载体 */
    newspaper: '<path d="M4.2 6.4a2 2 0 0 1 2-2h11.6a2 2 0 0 1 2 2v11.2a2 2 0 0 1-2 2H7.2a3 3 0 0 1-3-3z"/><path d="M7.2 19.6v-2.8M7.2 10.4h9.6M7.2 13.8h9.6M7.2 17.2h5.4"/>',
    letter: '<path d="M4.2 6.4h15.6v11.2H4.2z"/><path d="M4.2 7l7.8 5.8L19.8 7"/>',
    ledger: '<path d="M6.4 4.4h11.2v15.2H6.4z"/><path d="M9.2 8.2h5.4M9.2 11.6h5.4M9.2 15h3.6"/>',
    telegram: '<path d="M20.4 3.6L3.6 11l5.4 2 1.6 5.6 2.6-4.6 5.8 4.8z"/><path d="M3.6 11l9 3.8"/>',
    photo: '<rect x="4.2" y="5.4" width="15.6" height="13.2" rx="2"/><circle cx="9.2" cy="10.4" r="1.7"/><path d="M4.2 15.4l4.8-4.2 4.4 3.8 3-2.6 3.4 3.2"/>',
    diary: '<path d="M6.4 4.4h12v15.2H6.4a2.2 2.2 0 0 1-2.2-2.2V6.6a2.2 2.2 0 0 1 2.2-2.2z"/><path d="M10.2 8.6h5M10.2 12h5M10.2 15.4h3.4"/>',
    scroll: '<path d="M6.6 4.4h10.8v13.4c0 1.2-1 2.2-2.2 2.2H8.8a2.2 2.2 0 0 1-2.2-2.2z"/><path d="M6.6 6.6H5.2a2 2 0 0 0-2 2v.8a2 2 0 0 0 2 2h1.4M17.4 6.6h1.4a2 2 0 0 1 2 2v.8a2 2 0 0 1-2 2h-1.4"/>',
    torn: '<path d="M6.8 3.6h7.4l3 3v13.8H6.8z"/><path d="M14.2 3.6v3h3"/><path d="M8.6 9.4l2.4 1.4 2.6-2.2M8.6 13.2l2 1.2 2.2-1.6M8.6 16.8l1.8.8"/>',
    seal2: '<circle cx="12" cy="12" r="8.4"/><path d="M12 6.8v5.2l3.6 2.2"/>',
    print: '<path d="M7 8.4h10v9.6H7z"/><path d="M7 11.4H4.8a1.6 1.6 0 0 1-1.6-1.6V7a1.6 1.6 0 0 1 1.6-1.6h2.2M17 11.4h2.2a1.6 1.6 0 0 0 1.6-1.6V7a1.6 1.6 0 0 0-1.6-1.6H17"/><path d="M10.4 15.4h3.2M10.4 17.8h3.2"/>',
    stamp3: '<path d="M5.6 19.4a7.4 7.4 0 1 1 12.8 0"/><circle cx="12" cy="9.6" r="2.6"/><path d="M9 13.4h6M8.2 16.2h7.6"/>',
    box2: '<path d="M12 3.4l7.6 4v9.2L12 20.6l-7.6-4v-9.2z"/><path d="M12 12.2l7.6-4M12 12.2v8.4M12 12.2L4.4 8.2"/>',
    key2: '<circle cx="8.4" cy="12" r="3.6"/><path d="M11.2 12h8.8"/><path d="M16.6 12v3M19 12v4.4"/>',
    scale: '<path d="M12 4.2v15.6M7.6 19.8h8.8"/><path d="M4.2 8.4l4-3.4 3.8 3.4-3.8 3.4zM12 8.4l4-3.4 3.8 3.4-3.8 3.4z"/>',
    spy: '<path d="M4.2 12S7.8 6.8 12 6.8 19.8 12 19.8 12 16.2 17.2 12 17.2 4.2 12 4.2 12z"/><circle cx="12" cy="12" r="2.6"/><path d="M9.6 19.4c1.5-1 3.3-1 4.8 0"/>',
    dig: '<path d="M4.6 19.4h14.8M5.8 19.4V9.6L12 4.6l6.2 5v9.8"/><path d="M9 10.6l3-2.4 3 2.4M12 8.2v8.2"/><path d="M8.8 13.6h.02M15.2 13.6h.02"/>',
    feather: '<path d="M19.2 4.8c-4.8-1.4-8.4 1.4-10.4 4.4L4.8 19.2l9.4-3.4c3-2 3.8-5.6 5-11z"/><path d="M4.8 19.2l4.6-4.6M12.8 8.8l2.6 2.2"/>'
  };

  /* ---------- 取图标 ---------- */
  var FB = "page"; // 兜底图标

  function svg(name, cls) {
    var body = P[name] ? P[name] : P[FB];
    return '<svg class="glyph' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" fill="none" ' +
      'stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" ' +
      'aria-hidden="true" focusable="false">' + body + "</svg>";
  }

  /* 允许数据里写 "bell" 这类关键字，也容忍旧的 emoji/空值（一律走语义映射） */
  function pick(name, fallback) {
    if (name && P[name]) return name;
    return fallback || FB;
  }

  /* ---------- 语义映射 ---------- */
  var U = {
    P: P,

    svg: svg,
    glyph: function (name, fallback) { return svg(pick(name, fallback)); },

    /* 章节主题：五章各一件标志物 */
    chapter: function (n) {
      return ["anchor", "mask", "bell", "cross", "fog"][(n - 1) % 5];
    },

    /* 小节类型 */
    act: function (type) {
      return { explore: "compass", puzzle: "key", battle: "crosshair", choice: "branch", boss: "skull" }[type] || "page";
    },
    actName: function (type) {
      return { explore: "现场勘查", puzzle: "线索推理", battle: "冲突", choice: "抉择", boss: "章末大敌" }[type] || type;
    },

    /* 证物类别 */
    evidence: function (kind) {
      return { 物证: "box", 文件: "page", 痕迹: "stroke", 证言: "speech" }[kind] || "page";
    },

    /* 线索载体（纯文字版搜集方式） */
    clue: function (kind) {
      return {
        newspaper: "newspaper", archive: "box", note: "torn", torn: "scroll",
        letter: "letter", ledger: "ledger", telegram: "telegram", photo: "photo",
        diary: "diary", testimony: "speech", item: "box", record: "seal2",
        poster: "print", deed: "seal2", receipt: "scale"
      }[kind] || "page";
    },
    clueName: function (kind) {
      return {
        newspaper: "报纸", archive: "档案", note: "不知名字条", torn: "被撕了一半的纸",
        letter: "书信", ledger: "账册", telegram: "电报", photo: "照片",
        diary: "日记", testimony: "口供", item: "随身物", record: "告解记录",
        poster: "通告", deed: "文书", receipt: "单据"
      }[kind] || "文件";
    },

    /* 六卷角色 */
    role: function (role) {
      return {
        sheriff: "shield", detective: "magnifier", neighbor: "page",
        mystery: "spy", friend_a: "feather", friend_b: "feather"
      }[role] || "speech";
    },
    roleName: function (role) {
      return {
        sheriff: "警长", detective: "侦探", neighbor: "邻居",
        mystery: "神秘人", friend_a: "好友", friend_b: "好友"
      }[role] || role;
    },
    /* 残响证物：无类别时按编号轮转，保证同屏不雷同 */
    echo: function (id) {
      var n = 0, s = String(id || "");
      for (var i = 0; i < s.length; i++) n += s.charCodeAt(i);
      return ["wave", "moon", "star", "compass", "cloud", "anchor", "key", "burr"][n % 8];
    },

    /* 词缀 */
    affix: function (id) {
      return {
        swarm: "wave", armored: "shield", frenzy: "zap", cursed: "lock",
        blessing: "check", haven: "shield", ambush: "flag", fog: "cloud",
        thorns: "burr", golden: "coin"
      }[id] || "spark";
    },

    /* 成就：按关键字归类，未识别用封蜡章 */
    achieve: function (id) {
      var s = String(id || "");
      if (/speed/.test(s)) return "hourglass";
      if (/echo|fog/.test(s)) return "wave";
      if (/deduce|puzzle/.test(s)) return "key";
      if (/flawless|nohit|grade|allgrade/.test(s)) return "check";
      if (/combo/.test(s)) return "spark";
      if (/elite|boss/.test(s)) return "skull";
      if (/dash/.test(s)) return "motion";
      if (/revolver/.test(s)) return "bullet";
      if (/ending|allending/.test(s)) return "trophy";
      if (/triple/.test(s)) return "branch";
      if (/night/.test(s)) return "moon";
      if (/first|ch[2-5]/.test(s)) return "map";
      return "seal";
    },

    /* 升级卡类型 */
    upgrade: function (kind) {
      return { 武器: "bullet", 进化: "spark", 即时: "zap", 被动: "orbit" }[kind] || "star";
    },

    /* 谜题符号：轮转的抽象符号集 */
    symbol: function (i) {
      return ["star", "moon", "wave", "key", "cross", "cloud", "spark", "burr", "compass", "anchor"][i % 10];
    },

    /* 操作按钮 */
    action: function (id) {
      return {
        "btn-fire": "zap", "btn-dash": "motion", "btn-skill1": "spark",
        "btn-skill2": "orbit", "btn-interact": "magnifier"
      }[id] || "star";
    },
    actionName: function (id) {
      return {
        "btn-fire": "射击", "btn-dash": "闪避", "btn-skill1": "技能",
        "btn-skill2": "技能", "btn-interact": "调查"
      }[id] || "";
    },

    /* 菜单按钮 */
    menu: function (id) {
      return {
        "btn-start": "archive", "btn-continue": "right", "btn-casebook": "page",
        "btn-achieve": "seal", "btn-howto": "info", "btn-settings": "gear"
      }[id] || "star";
    },

    /* ---------- 视觉零件 ---------- */
    /* 评级邮戳：双圈 + 旋转，比纯字母更有档案感 */
    stamp: function (text, cls) {
      return '<div class="stamp ' + (cls || "") + '"><span class="stamp-ring"></span>' +
        '<span class="stamp-text">' + text + "</span></div>";
    },

    /* 条码装饰条：由种子决定，同一条目每次一致 */
    bars: function (seed, cls) {
      var s = String(seed || "x"), out = "", n = 14;
      for (var i = 0; i < n; i++) {
        var w = 2 + ((s.charCodeAt(i % s.length) + i * 7) % 4);
        out += '<i style="width:' + w + 'px"></i>';
      }
      return '<div class="bars ' + (cls || "") + '">' + out + "</div>";
    },

    /* 档案编号条：等宽字 + 分隔线 */
    casebar: function (left, right, cls) {
      return '<div class="casebar ' + (cls || "") + '"><span>' + left + "</span><span>" + (right || "") + "</span></div>";
    },

    /* 给带 data-glyph 的元素注入图标（初始化时调用一次） */
    mount: function (root) {
      var r = root || document;
      var nodes = r.querySelectorAll("[data-glyph]");
      for (var i = 0; i < nodes.length; i++) {
        var el = nodes[i];
        if (el.getAttribute("data-glyph-done")) continue;
        var name = el.getAttribute("data-glyph");
        var fb = el.getAttribute("data-glyph-fb");
        el.insertAdjacentHTML("afterbegin", U.glyph(name, fb));
        el.setAttribute("data-glyph-done", "1");
      }
      // 没有图标的按钮去掉左侧图标位，避免留空
      var btns = r.querySelectorAll(".btn");
      for (var j = 0; j < btns.length; j++) {
        if (!btns[j].querySelector("svg.glyph") && !btns[j].classList.contains("no-icon")) btns[j].classList.add("no-icon");
      }
    }
  };

  GH.UI = U;
})();
