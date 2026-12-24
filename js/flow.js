/* ============================================================
 * 灰港档案 · 流程状态机（纯文字解密版）
 * menu → chapters(档案柜) → 案件 → 六卷阅读(收集线索) → 卷末小测
 * → 章末综合推理(凶手/动机/证据) → 章节评级 → 下一案 → 结局 → 海报
 * ============================================================ */
window.GH = window.GH || {};
(function () {
  "use strict";

  var F = {
    state: "menu",
    chapter: 1, vol: 0,          // 当前案件与卷（0-5）
    caseDef: null, volDef: null,
  };

  var S = {};

  /* ---------- 屏幕切换 ---------- */
  var SCREENS = ["scr-menu", "scr-chapters", "scr-act", "scr-scene", "scr-quiz", "scr-verdict", "scr-casebook", "scr-result", "scr-ending", "scr-poster", "scr-achieve", "scr-settings"];
  F.show = function (id) {
    SCREENS.forEach(function (s) {
      var el = document.getElementById(s);
      if (el) el.classList.toggle("hidden", s !== id);
    });
    F.state = id.replace("scr-", "");
  };

  /* ---------- 启动 ---------- */
  F.boot = function () {
    var d = GH.Save.get();
    if (d.settings.name) document.getElementById("menu-name").textContent = d.settings.name;
    else document.getElementById("menu-name").textContent = "未署名的档案员";
    var continueBtn = document.getElementById("btn-continue");
    if (continueBtn) continueBtn.style.display = d.finished || d.chapter > 1 || (d.caseStats["ch" + d.chapter] && d.caseStats["ch" + d.chapter].volDone && d.caseStats["ch" + d.chapter].volDone.length > 0) ? "" : "none";
    F.show("scr-menu");
    setTimeout(function () {
      var loading = document.getElementById("scr-loading");
      if (loading) loading.classList.add("hidden");
    }, 600);
    bindMenu();
  };

  /* 主菜单按钮绑定 */
  function bindMenu() {
    var b = document.getElementById("btn-start");
    if (b) b.onclick = function () { F.newRun(); };
    var c = document.getElementById("btn-continue");
    if (c) c.onclick = function () { F.continueRun(); };
    var cb = document.getElementById("btn-casebook");
    if (cb) cb.onclick = function () { F._casebookFrom = "menu"; F.openCasebook(); };
    var ac = document.getElementById("btn-achieve");
    if (ac) ac.onclick = function () { F.openAchieve(); };
    var ht = document.getElementById("btn-howto");
    if (ht) ht.onclick = function () { F.openSettings(); };
    var st = document.getElementById("btn-settings");
    if (st) st.onclick = function () { F.openSettings(); };
  }

  F.newRun = function () {
    GH.Save.newRun();
    F.chapter = 1; F.vol = 0;
    F.enterChapters();
  };

  F.continueRun = function () {
    var d = GH.Save.get();
    F.chapter = d.chapter || 1;
    F.vol = d.vol || 0;
    F.enterChapters();
  };

  /* ---------- 档案柜（案件封面列表） ---------- */
  F.enterChapters = function () {
    F.show("scr-chapters");
    var list = document.getElementById("chapter-list");
    list.innerHTML = "";
    var d = GH.Save.get();
    var maxCh = 5;
    GH.Data.CASES.forEach(function (cs, i) {
      var n = i + 1;
      var unlocked = n === 1 || n <= maxChapterUnlocked(d);
      var stats = d.caseStats["ch" + n];
      var card = document.createElement("div");
      card.className = "chapter-card dossier" + (unlocked ? "" : " locked");
      var glyph = GH.UI.glyph(GH.UI.chapter(n), "anchor");
      card.innerHTML =
        "<div class='cc-icon'>" + glyph + "</div>" +
        "<div class='cc-no'>CASE " + String(n).padStart(2, "0") + " / 05</div>" +
        "<div class='cc-name'>" + cs.name + "</div>" +
        "<div class='cc-brief'>" + cs.brief + "</div>" +
        "<div class='cc-grade'>" + (stats && stats.grade ? "结案评级 " + stats.grade : (unlocked ? "未结案" : "未解锁")) + "</div>";
      card.onclick = function () {
        if (!unlocked) { F.toast("先完成前面的案件", "lock"); return; }
        F.chapter = n;
        F.enterVolumes();
      };
      list.appendChild(card);
    });
    // 返回主菜单（档案柜从主菜单进入，返回即回主菜单）
    var back = document.createElement("button");
    back.className = "btn acts-back";
    back.innerHTML = GH.UI.glyph("archive") + "返回主菜单";
    back.onclick = function () { F.show("scr-menu"); };
    list.appendChild(back);
  };

  function maxChapterUnlocked(d) {
    var m = 1;
    for (var i = 1; i <= 4; i++) if (d.caseStats["ch" + i] && d.caseStats["ch" + i].grade) m = i + 1;
    return m;
  }

  /* ---------- 案件卷列表（六卷） ---------- */
  F.enterVolumes = function () {
    F.show("scr-chapters");
    var list = document.getElementById("chapter-list");
    list.innerHTML = "";
    var cs = GH.Data.CASES[F.chapter - 1];
    var head = document.createElement("div");
    head.className = "acts-head";
    head.innerHTML = "<div class='acts-chapter'>第 " + F.chapter + " 案 · " + cs.name +
      " <span class='acts-district'>" + districtName(cs.district) + "</span></div>" +
      GH.UI.bars("vol-list-ch" + F.chapter, "");
    list.appendChild(head);

    // 受害者档案卡
    var vc = document.createElement("div");
    vc.className = "cb-evidence dossier";
    vc.style.marginBottom = "12px";
    vc.innerHTML = "<div class='cb-icon'>" + GH.UI.glyph("seal") + "</div>" +
      "<b>" + cs.victim.name + "</b><p>" + cs.victim.title + "\n" + cs.victim.desc + "</p>";
    list.appendChild(vc);

    var d = GH.Save.get();
    var stats = d.caseStats["ch" + F.chapter] || { volDone: [] };
    cs.volumes.forEach(function (v, i) {
      var done = stats.volDone.indexOf(i) >= 0;
      var current = F.chapter === d.chapter && F.vol === i;
      var node = document.createElement("div");
      node.className = "act-node" + (done ? " done" : "") + (current ? " current" : "");
      node.innerHTML = "<span class='act-type'>" + GH.UI.glyph(GH.UI.role(v.role)) + GH.UI.roleName(v.role) + "</span><b>" +
        String(i + 1).padStart(2, "0") + " " + v.title + "</b>" +
        "<span class='act-brief'>" + v.brief + "</span>" +
        (done ? "<span class='act-grade'>已读</span>" : "");
      node.onclick = function () {
        if (i > 0 && stats.volDone.indexOf(i - 1) < 0 && !done) { F.toast("先读完前面的卷", "lock"); return; }
        F.vol = i;
        F.enterVol(v);
      };
      list.appendChild(node);
    });

    // 章末推理入口（六卷读完）
    var vdDone = stats.volDone.length >= cs.volumes.length;
    if (vdDone) {
      var vdNode = document.createElement("div");
      vdNode.className = "act-node" + (stats.vdDone ? " done" : " current");
      vdNode.innerHTML = "<span class='act-type'>" + GH.UI.glyph("key") + "综合推理</span><b>章末 · 指认真凶</b>" +
        "<span class='act-brief'>综合六卷线索，回答凶手、动机与关键证据三问。</span>" +
        (stats.vdDone ? "<span class='act-grade'>已破</span>" : "");
      vdNode.onclick = function () {
        F.show("scr-verdict");
        renderVerdict(cs);
      };
      list.appendChild(vdNode);
    }

    var back = document.createElement("button");
    back.className = "btn acts-back";
    back.innerHTML = GH.UI.glyph("back") + "返回档案柜";
    back.onclick = function () { F.enterChapters(); };
    list.appendChild(back);
  };

  function districtName(id) {
    var ds = GH.Data.WORLD.districts;
    for (var i = 0; i < ds.length; i++) if (ds[i].id === id) return ds[i].name;
    return "";
  }

  /* ---------- 卷阅读 ---------- */
  F.enterVol = function (v) {
    F.volDef = v;
    F.caseDef = GH.Data.CASES[F.chapter - 1];
    var d = GH.Save.get();
    d.chapter = F.chapter;
    d.vol = F.vol;
    GH.Save.save();

    F.show("scr-act");
    var tag = document.getElementById("read-tag");
    if (tag) tag.textContent = "FILE " + String(F.chapter).padStart(2, "0") + "-" + String(F.vol + 1).padStart(2, "0") + " · CASE " + F.caseDef.name;
    var title = document.getElementById("read-title");
    if (title) title.textContent = v.title;
    var role = document.getElementById("read-role");
    if (role) role.innerHTML = GH.UI.glyph(GH.UI.role(v.role)) + GH.UI.roleName(v.role) + " · " + v.who;

    var body = document.getElementById("read-body");
    body.innerHTML = "";

    var brief = document.createElement("div");
    brief.className = "read-brief";
    brief.textContent = v.brief;
    body.appendChild(brief);

    // 叙事
    (v.narrative || []).forEach(function (n) {
      var b = document.createElement("div");
      b.className = "narr-block" + (n.who ? "" : " narr-plain");
      if (n.who) {
        var w = document.createElement("div");
        w.className = "narr-who";
        w.innerHTML = GH.UI.glyph("speech") + n.who;
        b.appendChild(w);
      }
      var t = document.createElement("div");
      t.className = "narr-text";
      t.textContent = n.text;
      b.appendChild(t);
      body.appendChild(b);
    });

    // 卷尾：剧情铺垫完，进入现场搜索
    var endBox = document.createElement("div");
    endBox.className = "vol-end";
    endBox.innerHTML = "铺垫结束。点击「观察局面」进入现场——从大环境开始，逐层深入，寻找线索。";
    body.appendChild(endBox);

    // 底部按钮：返回 / 观察局面 / 档案簿
    var ab = document.getElementById("btn-act-back");
    if (ab) ab.onclick = function () { F.enterVolumes(); };
    var ob = document.getElementById("btn-observe");
    if (ob) {
      ob.style.display = "";
      ob.onclick = function () { F.enterScene(v); };
    }
    var cb = document.getElementById("btn-casebook-in");
    if (cb) cb.onclick = function () { F._casebookFrom = "vol"; F.openCasebook(); };
  };

  /* ---------- 现场搜索（观察局面）：黑底白字白框，白线下钻 ---------- */
  F.enterScene = function (v) {
    var sc = v.scene;
    if (!sc) { F.toast("本卷现场尚未布置，请先回卷宗", "lock"); return; }
    // 本次搜索的临时收集（返回不保存，完成总结才入档）
    F._sceneGot = [];
    F._sceneDigs = [];
    F.show("scr-scene");
    var tag = document.getElementById("scene-tag");
    if (tag) tag.textContent = "OBSERVE · FILE " + String(F.chapter).padStart(2, "0") + "-" + String(F.vol + 1).padStart(2, "0");
    var st = document.getElementById("scene-title");
    if (st) st.textContent = sc.title || (F.caseDef ? F.caseDef.name : "");
    var body = document.getElementById("scene-body");
    body.innerHTML = "";

    // 根节点：大环境
    renderSceneNode(body, sc.root, 0, sc);
    updateSceneCount(sc);

    var back = document.getElementById("btn-scene-back");
    if (back) back.onclick = function () { tryLeaveScene(); };
    var stay = document.getElementById("btn-confirm-stay");
    if (stay) stay.onclick = function () { document.getElementById("scene-confirm").classList.add("hidden"); };
    var leave = document.getElementById("btn-confirm-leave");
    if (leave) leave.onclick = function () { leaveScene(); };
  };

  /* 返回确认：本次搜索的线索不保存 */
  function tryLeaveScene() {
    var got = F._sceneGot ? F._sceneGot.length : 0;
    var digs = F._sceneDigs ? F._sceneDigs.length : 0;
    var total = got + digs;
    var box = document.getElementById("scene-confirm");
    if (!box) { leaveScene(); return; }
    var txt = document.getElementById("scene-confirm-text");
    if (txt) {
      txt.textContent = total > 0
        ? "返回将不保存本次搜索到的 " + total + " 件线索与挖掘。确定离开现场？"
        : "本次尚未找到任何线索。确定离开现场？";
    }
    box.classList.remove("hidden");
  }

  function leaveScene() {
    document.getElementById("scene-confirm").classList.add("hidden");
    F._sceneGot = [];
    F._sceneDigs = [];
    if (F.volDef) F.enterVol(F.volDef);
  }

  function renderSceneNode(container, node, depth, sc) {
    var wrap = document.createElement("div");
    wrap.className = depth === 0 ? "snode snode-root" : "schild";
    var box = document.createElement("div");
    box.className = "snode" + (node.clue ? " leaf" : "") + (node.clue && GH.Save.get().clues.indexOf(node.clue) >= 0 ? " found" : "");
    box.innerHTML =
      (node.kind ? "<span class='snode-kind'>" + node.kind + "</span>" : "") +
      "<span class='snode-name'>" + node.name + "</span>";
    if (node.clue) {
      var c = findClue(node.clue);
      if (c) {
        var digs = (c.dig || []).map(function (d, di) {
          var did = c.id + "-" + di;
          var dgot = GH.Save.hasDig(did);
          return "<div class='dig-row'" + (dgot ? " style='display:none'" : "") + ">" +
            "<span class='dig-label'>" + GH.UI.glyph("dig") + d.label + "</span>" +
            "<div class='dig-text" + (dgot ? " on" : "") + "'>" + d.text + "</div></div>";
        }).join("");
        box.insertAdjacentHTML("beforeend",
          "<div class='snode-clue'><b>" + c.title + "</b> · " + GH.UI.clueName(c.kind) + "<br>" + c.text +
          (digs ? "<div class='dig-box'>" + digs + "</div>" : "") + "</div>");
      }
    }
    if (depth === 0) container.appendChild(box);
    else wrap.appendChild(box);

    if (node.children && node.children.length) {
      box.classList.add("has-kids");
      var kids = document.createElement("div");
      kids.className = "schildren";
      kids.style.display = "none";
      node.children.forEach(function (kid) {
        renderSceneNode(kids, kid, depth + 1, sc);
      });
      if (depth === 0) container.appendChild(kids);
      else wrap.appendChild(kids);
      box.onclick = function () {
        var open = kids.style.display === "none";
        kids.style.display = open ? "flex" : "none";
        if (open && GH.Audio) GH.Audio.pickup();
      };
    } else if (node.clue) {
      // 叶子：找到线索（记入本次临时收集，返回不保存）
      box.onclick = function () {
        var isFound = GH.Save.get().clues.indexOf(node.clue) >= 0 || (F._sceneGot || []).indexOf(node.clue) >= 0;
        var openClue = box.classList.toggle("open");
        if (openClue) {
          if (!isFound) {
            F._sceneGot = F._sceneGot || [];
            F._sceneGot.push(node.clue);
            box.classList.add("found");
            var c = findClue(node.clue);
            if (c) {
              F.toast("找到线索 · " + c.title, "page");
              if (GH.Audio) GH.Audio.evidence();
            }
          }
          updateSceneCount(sc);
        }
        // 挖掘点（临时记录）
        box.querySelectorAll(".dig-label").forEach(function (dl, di) {
          dl.onclick = function (e) {
            e.stopPropagation();
            var did = node.clue + "-" + di;
            var row = dl.parentNode;
            var txt = row.querySelector(".dig-text");
            if (txt.classList.contains("on")) return;
            txt.classList.add("on");
            row.style.display = "none";
            if (GH.Save.hasDig(did) || (F._sceneDigs || []).indexOf(did) >= 0) return;
            F._sceneDigs = F._sceneDigs || [];
            F._sceneDigs.push(did);
            F.toast("挖掘成功 · " + dl.textContent, "dig");
            if (GH.Audio) GH.Audio.puzzleOk();
            updateSceneCount(sc);
          };
        });
      };
    } else {
      box.classList.add("plain");
    }

    if (depth > 0) container.appendChild(wrap);
  }

  function findClue(id) {
    var cs = GH.Data.CASES[F.chapter - 1];
    var v = cs.volumes[F.vol];
    for (var i = 0; i < (v.sources || []).length; i++) if (v.sources[i].id === id) return v.sources[i];
    return null;
  }

  function updateSceneCount(sc) {
    var d = GH.Save.get();
    var total = 0, got = 0;
    countScene(sc.root, function (node) {
      if (!node.clue) return;
      total++;
      if (d.clues.indexOf(node.clue) >= 0 || (F._sceneGot || []).indexOf(node.clue) >= 0) got++;
    });
    var el = document.getElementById("scene-count");
    if (!el) {
      var foot = document.querySelector(".scene-foot");
      if (!foot) return;
      var c = document.createElement("div");
      c.className = "scene-count";
      c.id = "scene-count";
      foot.appendChild(c);
    }
    el = document.getElementById("scene-count");
    el.innerHTML = "线索 <b>" + got + "</b> / " + total;
    // 全部找到后显示线索总结按钮
    var sumBtn = document.getElementById("btn-scene-sum");
    if (!sumBtn) {
      var foot2 = document.querySelector(".scene-foot");
      var nb = document.createElement("button");
      nb.id = "btn-scene-sum";
      nb.className = "btn";
      nb.innerHTML = GH.UI.glyph("key") + "线索总结";
      nb.onclick = function () { startQuiz(); };
      foot2.insertBefore(nb, foot2.firstChild);
    }
    var qb = document.getElementById("btn-scene-sum");
    if (qb) qb.style.display = got >= total ? "" : "none";
  }

  function countScene(node, fn) {
    if (!node) return;
    if (node.clue) fn(node);
    (node.children || []).forEach(function (k) { countScene(k, fn); });
  }

  /* ---------- 线索总结（原卷末小测）：无对错反馈，静默计分 ---------- */
  function startQuiz() {
    F.show("scr-quiz");
    var v = F.volDef;
    var body = document.getElementById("quiz-body");
    body.innerHTML = "";
    var caseEl = document.getElementById("qz-case");
    if (caseEl) caseEl.textContent = "SUMMARY " + String(F.chapter).padStart(2, "0") + "-" + String(F.vol + 1).padStart(2, "0");
    var title = document.createElement("div");
    title.className = "dlg-title";
    title.textContent = v.title + " · 线索总结";
    body.appendChild(title);
    var note = document.createElement("div");
    note.className = "quiz-note";
    note.textContent = "凭现场所得，回忆本卷脉络。选择你的判断，答案记入卷宗。";
    body.appendChild(note);
    // 返回现场：未完成总结，本次搜索不保存
    var qb = document.getElementById("btn-quiz-back");
    if (qb) {
      qb.style.display = "";
      qb.onclick = function () {
        F._sceneGot = [];
        F._sceneDigs = [];
        if (F.volDef) F.enterVol(F.volDef);
      };
    }
    var qs = v.quiz || [];
    var wrong = 0, answered = 0;
    qs.forEach(function (q, qi) {
      var qbox = document.createElement("div");
      qbox.className = "quiz-q";
      qbox.innerHTML = "Q" + (qi + 1) + " · " + q.question;
      body.appendChild(qbox);
      var opts = document.createElement("div");
      opts.className = "quiz-opts";
      (q.options || []).forEach(function (o, oi) {
        var b = document.createElement("button");
        b.className = "btn no-icon quiz-opt";
        b.setAttribute("data-no", String(oi + 1));
        b.textContent = o;
        b.onclick = function () {
          if (b.disabled) return;
          answered++;
          var isRight = oi === q.answer;
          var d2 = GH.Save.get();
          var st = d2.caseStats["ch" + F.chapter] = d2.caseStats["ch" + F.chapter] || { volDone: [], vdDone: false, cluesGot: 0, quizRight: 0, quizWrong: 0, vdRight: 0, vdWrong: 0 };
          if (isRight) { d2.quizRight++; st.quizRight++; }
          else { wrong++; d2.quizWrong++; st.quizWrong++; }
          b.classList.add("picked");
          opts.querySelectorAll(".quiz-opt").forEach(function (x) { x.disabled = true; });
          GH.Save.save();
          if (GH.Audio) GH.Audio.pickup();
          if (answered >= qs.length) {
            var next = document.createElement("button");
            next.className = "btn quiz-next";
            next.innerHTML = GH.UI.glyph("right") + (F.vol + 1 >= 6 ? "进入综合推理" : "下一卷");
            next.onclick = function () { volDone(wrong === 0); };
            body.appendChild(next);
          }
        };
        opts.appendChild(b);
      });
      body.appendChild(opts);
    });
  }

  /* ---------- 卷完成 ---------- */
  function volDone(perfect) {
    var d = GH.Save.get();
    // 线索总结完成：本次搜索的线索正式入档
    (F._sceneGot || []).forEach(function (cid) { GH.Save.addClue(cid); });
    (F._sceneDigs || []).forEach(function (did) { GH.Save.addDig(did); });
    F._sceneGot = [];
    F._sceneDigs = [];
    var stats = d.caseStats["ch" + F.chapter] = d.caseStats["ch" + F.chapter] || { volDone: [], vdDone: false, cluesGot: 0, quizRight: 0, quizWrong: 0, vdRight: 0, vdWrong: 0 };
    if (stats.volDone.indexOf(F.vol) < 0) stats.volDone.push(F.vol);
    if (perfect) {
      GH.Save.unlock("a_perfectquiz");
      F._perfectStreak = (F._perfectStreak || 0) + 1;
      if (F._perfectStreak >= 3) GH.Save.unlock("a_triple");
    } else F._perfectStreak = 0;
    // 第一章第一卷完成后
    if (F.chapter === 1 && F.vol === 0) GH.Save.unlock("a_first");
    // 神秘人卷（第 4 卷）线索全收
    if (F.vol === 3) {
      var v = F.caseDef.volumes[3];
      var allGot = (v.sources || []).every(function (c) { return d.clues.indexOf(c.id) >= 0; });
      if (allGot) GH.Save.unlock("a_mystery");
    }
    // 阅读全部三十卷
    var volsRead = 0;
    [1, 2, 3, 4, 5].forEach(function (n) {
      var st = d.caseStats["ch" + n];
      if (st && st.volDone) volsRead += st.volDone.length;
    });
    if (volsRead >= 30) GH.Save.unlock("a_reader");
    GH.Save.save();
    if (F.vol + 1 >= 6) {
      F.show("scr-verdict");
      renderVerdict(F.caseDef);
    } else {
      F.vol++;
      d.chapter = F.chapter; d.vol = F.vol;
      GH.Save.save();
      F.enterVol(F.caseDef.volumes[F.vol]);
    }
  }

  /* ---------- 章末综合推理 ---------- */
  function renderVerdict(cs) {
    F.show("scr-verdict");
    var caseEl = document.getElementById("vd-case");
    if (caseEl) caseEl.textContent = "FINAL DEDUCTION · " + cs.name;
    var body = document.getElementById("verdict-body");
    body.innerHTML = "";
    var vb = document.getElementById("btn-vd-back");
    if (vb) vb.onclick = function () { F.enterVolumes(); };
    var vb2 = document.getElementById("btn-vd-back");
    if (vb2) vb2.style.display = "";
    var intro = document.createElement("div");
    intro.className = "verdict-intro";
    intro.textContent = "六卷读完。现在指认这桩案件的真相：谁杀了" + cs.victim.name + "，为什么，以及哪件证据最直接。每答对一问，结案评级越高。";
    body.appendChild(intro);

    var vd = cs.verdict || [];
    var right = 0, answered = 0;
    vd.forEach(function (q, qi) {
      var qbox = document.createElement("div");
      qbox.className = "vd-q";
      qbox.innerHTML = "<span class='vd-no'>DEDUCTION " + String(qi + 1).padStart(2, "0") + " / " + String(vd.length).padStart(2, "0") + "</span>" + q.question;
      body.appendChild(qbox);
      var opts = document.createElement("div");
      opts.className = "vd-opts";
      (q.options || []).forEach(function (o, oi) {
        var b = document.createElement("button");
        b.className = "btn no-icon vd-opt";
        b.setAttribute("data-no", String(oi + 1));
        b.textContent = o;
        b.onclick = function () {
          if (b.disabled) return;
          answered++;
          var isRight = oi === q.answer;
          if (isRight) { right++; b.classList.add("right"); }
          else { b.classList.add("wrong"); qbox.classList.add("wrong"); }
          var fb = document.createElement("div");
          fb.className = "vd-explain";
          fb.innerHTML = "<b>" + (isRight ? "推理正确" : "推理有误") + "</b> " + q.explain;
          opts.appendChild(fb);
          opts.querySelectorAll(".vd-opt").forEach(function (x) { x.disabled = true; });
          if (answered >= vd.length) {
            var next = document.createElement("button");
            next.className = "btn vd-next";
            next.innerHTML = GH.UI.glyph("seal") + "结案本章";
            next.onclick = function () { caseDone(right); };
            body.appendChild(next);
          }
        };
        opts.appendChild(b);
      });
      body.appendChild(opts);
    });
  }

  /* ---------- 案件结算 ---------- */
  function caseDone(vdRight) {
    var d = GH.Save.get();
    var cs = F.caseDef;
    var stats = d.caseStats["ch" + F.chapter];
    stats.vdDone = true;
    stats.vdRight = vdRight;
    stats.vdWrong = (cs.verdict || []).length - vdRight;
    stats.cluesGot = countClues(cs);
    d.vdTotal = (d.vdTotal || 0) + (cs.verdict || []).length;
    d.vdRightTotal = (d.vdRightTotal || 0) + vdRight;
    var totalClues = 0;
    cs.volumes.forEach(function (v) {
      totalClues += (v.sources || []).length;
      v.sources.forEach(function (s) { totalClues += (s.dig || []).length; });
    });
    var clueRate = stats.cluesGot / Math.max(1, totalClues);
    var qTotal = stats.quizRight + stats.quizWrong;
    var quizRate = qTotal ? stats.quizRight / qTotal : 1;
    var vRate = vdRight / Math.max(1, (cs.verdict || []).length);
    var score = clueRate * 40 + quizRate * 30 + vRate * 30;
    var grade = gradeFor(score);
    GH.Save.recordChapter(F.chapter, grade, Math.round(score));
    if (grade === "SSS") GH.Save.unlock("a_grade");
    if (F.chapter === 2) GH.Save.unlock("a_ch2");
    if (F.chapter === 3) GH.Save.unlock("a_ch3");
    if (F.chapter === 4) GH.Save.unlock("a_ch4");
    // 推理三问全对
    if (vdRight >= (cs.verdict || []).length) GH.Save.unlock("a_deduce");
    // 关键线索 / 全部线索
    var keyAll = true, clueAll = true;
    GH.Data.CASES.forEach(function (c2) {
      c2.volumes.forEach(function (v2) {
        (v2.sources || []).forEach(function (c) {
          if (d.clues.indexOf(c.id) < 0) { clueAll = false; if (c.key) keyAll = false; }
        });
      });
    });
    if (keyAll) GH.Save.unlock("a_story");
    if (clueAll) GH.Save.unlock("a_allclue");

    // 结案陈词
    F.show("scr-result");
    var box = document.getElementById("result-box");
    box.innerHTML = "";
    box.innerHTML =
      "<div class='casebar'><span>CASE " + String(F.chapter).padStart(2, "0") + " / 05</span><span>章末结算</span></div>" +
      "<div class='rs-type'>结案 · " + cs.name + "</div>" +
      "<div class='rs-title'>第 " + F.chapter + " 案 结案</div>" +
      GH.UI.stamp(grade, "s-" + grade.toLowerCase()) +
      "<div class='rs-score'>线索 " + Math.round(clueRate * 100) + "% · 小测 " + Math.round(quizRate * 100) + "% · 推理 " + Math.round(vRate * 100) + "%</div>";
    var ep = document.createElement("div");
    ep.className = "quiz-fb";
    ep.style.marginTop = "12px";
    ep.textContent = cs.epilogue || "";
    box.appendChild(ep);
    var next = document.createElement("button");
    next.className = "btn rs-next";
    if (F.chapter >= 5) {
      next.innerHTML = GH.UI.glyph("fog") + "直面真相";
      next.onclick = finalEnding;
    } else {
      next.innerHTML = GH.UI.glyph("right") + "进入第 " + (F.chapter + 1) + " 案";
      next.onclick = function () {
        F.chapter++;
        F.vol = 0;
        var d2 = GH.Save.get();
        d2.chapter = F.chapter; d2.vol = 0;
        GH.Save.save();
        F.enterChapters();
      };
    }
    box.appendChild(next);
    // 返回档案柜（结算从档案柜链路进入）
    var backBtn = document.createElement("button");
    backBtn.className = "btn";
    backBtn.innerHTML = GH.UI.glyph("back") + "返回档案柜";
    backBtn.onclick = function () { F.enterChapters(); };
    box.appendChild(backBtn);
    GH.Save.save();
  }

  function countClues(cs) {
    var d = GH.Save.get();
    var n = 0;
    cs.volumes.forEach(function (v) {
      (v.sources || []).forEach(function (c) {
        if (d.clues.indexOf(c.id) >= 0) n++;
        (c.dig || []).forEach(function (dg, di) {
          if (d.digs.indexOf(c.id + "-" + di) >= 0) n++;
        });
      });
    });
    return n;
  }

  function gradeFor(score) {
    if (score >= 95) return "SSS";
    if (score >= 85) return "SS";
    if (score >= 72) return "S";
    if (score >= 58) return "A";
    if (score >= 42) return "B";
    return "C";
  }

  /* ---------- 结局判定 ---------- */
  function finalEnding() {
    var d = GH.Save.get();
    // 隐藏结局：五案全部线索收集
    var allClues = true;
    GH.Data.CASES.forEach(function (cs) {
      cs.volumes.forEach(function (v) {
        (v.sources || []).forEach(function (c) {
          if (d.clues.indexOf(c.id) < 0) allClues = false;
          (c.dig || []).forEach(function (dg, di) {
            if (d.digs.indexOf(c.id + "-" + di) < 0) allClues = false;
          });
        });
      });
    });
    var total = d.vdTotal || 1;
    var vRate = (d.vdRightTotal || 0) / total;
    var endId = "order";
    if (allClues && vRate >= 0.95) endId = "hidden";
    else if (vRate >= 0.95) endId = "truth";
    else if (vRate >= 0.65) endId = "mercy";
    GH.Save.finishEnding(endId);
    var end = GH.Data.WORLD.endings.filter(function (e) { return e.id === endId; })[0];
    GH.Save.unlock("a_ending");
    if (allClues) GH.Save.unlock("a_fog");
    if (d.endings.length >= 4) GH.Save.unlock("a_allending");
    if (d.endings.length >= 3) GH.Save.unlock("a_allending2");
    if (d.started && Date.now() - d.started < 45 * 60 * 1000) GH.Save.unlock("a_speed");
    var allSSS = [1, 2, 3, 4, 5].every(function (n) { return d.caseStats["ch" + n] && d.caseStats["ch" + n].grade === "SSS"; });
    if (allSSS) GH.Save.unlock("a_allgrade");
    var rank = { C: 0, B: 1, A: 2, S: 3, SS: 4, SSS: 5 };
    var list = ["C", "B", "A", "S", "SS", "SSS"];
    var sum = [1, 2, 3, 4, 5].reduce(function (s, n) { return s + (d.caseStats["ch" + n] ? rank[d.caseStats["ch" + n].grade] : 0); }, 0);
    var finalG = list[Math.min(5, Math.round(sum / 5 + vRate * 1.5))];
    d.overallRating = finalG;
    d.bestScore = Math.max(d.bestScore || 0, Math.round(sum / 5 * 20 + vRate * 80));
    GH.Save.save();

    F.show("scr-ending");
    var body = document.getElementById("ending-body");
    body.innerHTML = "";
    var endGlyph = end.icon && GH.UI.P[end.icon] ? end.icon : (allClues ? "fog" : "seal");
    body.innerHTML =
      "<div class='end-icon'>" + GH.UI.glyph(endGlyph) + "</div>" +
      "<div class='casebar'><span>FILE END · " + endId.toUpperCase() + "</span><span>" + (allClues && vRate >= 0.95 ? "隐藏结局" : "常规结局") + "</span></div>" +
      "<div class='end-title'>" + end.title + "</div>" +
      "<div class='end-text'>" + end.text.split("\n").join("<br>") + "</div>" +
      "<div class='end-final'>最终评级" + GH.UI.stamp(finalG, "s-" + finalG.toLowerCase() + " sm") + "</div>";
    var btn = document.createElement("button");
    btn.className = "btn rs-next";
    btn.innerHTML = GH.UI.glyph("seal") + "生成战绩海报";
    btn.onclick = function () { GH.Poster.show(finalG, end); };
    body.appendChild(btn);
    var menuBtn = document.createElement("button");
    menuBtn.className = "btn";
    menuBtn.innerHTML = GH.UI.glyph("archive") + "回到档案柜";
    menuBtn.onclick = function () { F.enterChapters(); };
    body.appendChild(menuBtn);
  }

  /* ---------- 档案簿（线索汇总） ---------- */
  F.openCasebook = function () {
    F.show("scr-casebook");
    var body = document.getElementById("casebook-body");
    body.innerHTML = "";
    var d = GH.Save.get();
    var head = document.createElement("div");
    head.className = "lv-head";
    head.innerHTML = "<div class='lv-tag'>EVIDENCE FILES</div><h2>线索档案簿</h2>" +
      GH.UI.bars("casebook-clues-" + d.clues.length, "");
    body.appendChild(head);

    if (!d.clues.length) {
      var empty = document.createElement("div");
      empty.className = "howto";
      empty.textContent = "档案簿还是空的。阅读卷宗时，点开每一件线索即可入档。";
      body.appendChild(empty);
    }

    var total = 0, keyTotal = 0;
    GH.Data.CASES.forEach(function (cs, ci) {
      var stats = d.caseStats["ch" + (ci + 1)];
      if (!stats || !stats.vdDone) return;
      var sec = document.createElement("div");
      sec.className = "ach-head";
      sec.textContent = "CASE " + String(ci + 1).padStart(2, "0") + " · " + cs.name;
      body.appendChild(sec);
      var listBox = document.createElement("div");
      listBox.className = "cb-list";
      cs.volumes.forEach(function (v) {
        (v.sources || []).forEach(function (c) {
          if (d.clues.indexOf(c.id) < 0) return;
          total++;
          if (c.key) keyTotal++;
          (c.dig || []).forEach(function (dg, di) {
            if (d.digs.indexOf(c.id + "-" + di) >= 0) total++;
          });
          var digsHtml = (c.dig || []).map(function (dg, di) {
            if (d.digs.indexOf(c.id + "-" + di) < 0) return "";
            return "<span class='cb-dig'>" + GH.UI.glyph("dig") + "挖出·" + dg.label + "：" + dg.text + "</span>";
          }).join("");
          var item = document.createElement("div");
          item.className = "cb-item" + (c.key ? " key" : "");
          item.innerHTML = "<b>" + GH.UI.glyph(GH.UI.clue(c.kind)) + c.title + "</b>" +
            "<span class='cb-from'>" + v.who + " · " + GH.UI.clueName(c.kind) + (c.key ? " · 关键" : "") + "</span>" +
            "<span>" + c.text + "</span>" +
            digsHtml;
          item.onclick = function () { item.classList.toggle("open"); };
          listBox.appendChild(item);
        });
      });
      body.appendChild(listBox);
    });
    var foot = document.createElement("div");
    foot.className = "ach-head";
    foot.textContent = "已入档 " + total + " 件 · 关键线索 " + keyTotal + " 件";
    body.appendChild(foot);
    var back = document.createElement("button");
    back.className = "btn";
    back.innerHTML = GH.UI.glyph("back") + "返回";
    back.onclick = function () {
      if (F._casebookFrom === "vol" && F.volDef) F.enterVol(F.volDef);
      else F.show("scr-menu");
    };
    body.appendChild(back);
  };

  /* ---------- 成就 ---------- */
  F.openAchieve = function () {
    F.show("scr-achieve");
    var body = document.getElementById("achieve-body");
    body.innerHTML = "";
    var head = document.createElement("div");
    head.className = "ach-head";
    head.textContent = "已解锁 " + GH.Save.countAchievements() + " / " + GH.Data.ACHIEVEMENTS.length;
    body.appendChild(head);
    var grid = document.createElement("div");
    grid.className = "ach-grid";
    GH.Data.ACHIEVEMENTS.forEach(function (a) {
      var on = GH.Save.has(a.id);
      var cell = document.createElement("div");
      cell.className = "ach-cell " + (on ? "on" : "off");
      cell.innerHTML = "<div class='ach-icon'>" + GH.UI.glyph(GH.UI.achieve(a.id)) + "</div><b>" + a.name + "</b><span>" + a.desc + "</span>";
      grid.appendChild(cell);
    });
    body.appendChild(grid);
    var back = document.createElement("button");
    back.className = "btn";
    back.innerHTML = GH.UI.glyph("back") + "返回";
    back.onclick = function () { F.show("scr-menu"); };
    body.appendChild(back);
  };

  /* ---------- 设置/存档 ---------- */
  F.openSettings = function () {
    F.show("scr-settings");
    var d = GH.Save.get();
    var box = document.getElementById("settings-body");
    box.innerHTML = "";

    // 名字（输入框保持空白，不预填、不加边界提示）
    var nameRow = document.createElement("div");
    nameRow.className = "set-row";
    nameRow.innerHTML = "<label>调查员署名<span class='set-val' id='set-name-cur'>" +
      (d.settings.name ? "当前 " + d.settings.name : "未署名") + "</span></label>" +
      "<input id='set-name' type='text' autocomplete='off'>";
    box.appendChild(nameRow);
    var nameInput = document.getElementById("set-name");
    var commitName = function () {
      var v = nameInput.value.trim();
      if (!v) return;
      d.settings.name = v;
      GH.Save.save();
      var cur = document.getElementById("set-name-cur");
      if (cur) cur.textContent = "当前 " + v;
      nameInput.value = "";
      F.toast("署名已更新", "check");
    };
    nameInput.addEventListener("blur", commitName);
    nameInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") commitName();
    });

    // 音效
    var audioRow = document.createElement("div");
    audioRow.className = "set-row";
    audioRow.innerHTML = "<label>音效音量 <span class='set-val'>" + Math.round((d.settings.audio || 0.7) * 100) + "%</span></label>" +
      "<input id='set-audio' type='range' min='0' max='100' value='" + Math.round((d.settings.audio || 0.7) * 100) + "'>";
    box.appendChild(audioRow);
    var audioInput = document.getElementById("set-audio");
    audioInput.addEventListener("input", function () {
      d.settings.audio = parseInt(audioInput.value, 10) / 100;
      if (GH.Audio) GH.Audio.setVolume(d.settings.audio);
      GH.Save.save();
    });

    // 导出
    var exRow = document.createElement("div");
    exRow.className = "set-row";
    exRow.innerHTML = "<label>存档</label><div class='set-row-btns'>" +
      "<button class='btn' id='btn-export'>" + GH.UI.glyph("down") + "导出存档</button>" +
      "<button class='btn' id='btn-reset'>" + GH.UI.glyph("refresh") + "清空进度</button></div>";
    box.appendChild(exRow);
    var exBtn = document.getElementById("btn-export");
    exBtn.onclick = function () {
      var json = GH.Save.exportSave();
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(json);
          F.toast("存档已复制到剪贴板", "copy");
        } else {
          var ta = document.createElement("textarea");
          ta.value = json;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          ta.remove();
          F.toast("存档已复制到剪贴板", "copy");
        }
      } catch (e) {
        F.toast("复制失败，请手动导出", "close");
      }
    };
    var resetBtn = document.getElementById("btn-reset");
    resetBtn.onclick = function () {
      if (confirm("确认清空全部进度？此操作不可撤销。")) {
        GH.Save.clear();
        F.toast("进度已清空", "check");
        setTimeout(function () { location.reload(); }, 400);
      }
    };

    // 导入
    var imRow = document.createElement("div");
    imRow.className = "set-row";
    imRow.innerHTML = "<label>导入存档（粘贴 JSON）</label><textarea id='set-import' class='import-ta' autocomplete='off'></textarea>" +
      "<button class='btn' id='btn-import'>" + GH.UI.glyph("up") + "导入</button>";
    box.appendChild(imRow);
    var importBtn = document.getElementById("btn-import");
    importBtn.onclick = function () {
      var ta = document.getElementById("set-import");
      var res = GH.Save.importSave(ta.value);
      F.toast(res.msg, res.ok ? "check" : "close");
      if (res.ok) setTimeout(function () { location.reload(); }, 500);
    };

    // 玩法说明
    var howtoRow = document.createElement("div");
    howtoRow.className = "set-row";
    howtoRow.innerHTML = "<label>玩法说明</label><div class='howto'>" +
      "<b>一、案件与卷</b>灰港共五桩案件，每案六卷。六卷分别以警长、侦探、邻居、神秘人、好友、好友的视角叙述——同一个案件，六双眼睛看到的是六种真相。" +
      "<b>二、线索</b>报纸、档案、不知名字条、被撕了一半的纸、书信、账册、电报、照片、日记、口供、随身物——点开每件线索细读，它会进入档案簿。关键线索（红边）是破案的核心。" +
      "<b>三、卷末小测</b>读完全卷线索后参加。答对越多，评级越高。答错会给出解释，但计入评分。" +
      "<b>四、综合推理</b>六卷读完，指认凶手、动机与关键证据。这是结案评级的重头。" +
      "<b>五、评级</b>线索收集 40% + 卷末小测 30% + 综合推理 30%，C~SSS。五案评级与推理正确率决定结局。" +
      "<b>六、神秘人</b>神秘人（修女伊芙）渠道最多，她的卷里藏着别的角色看不到的暗线，多读几遍没有坏处。</div>";
    box.appendChild(howtoRow);
    // 返回主菜单（设置从主菜单进入）
    var back = document.createElement("button");
    back.className = "btn";
    back.innerHTML = GH.UI.glyph("back") + "返回";
    back.onclick = function () { F.show("scr-menu"); };
    box.appendChild(back);
  };

  /* ---------- Toast ---------- */
  F.toast = function (msg, icon) {
    var el = document.getElementById("toast");
    if (!el) return;
    el.innerHTML = GH.UI.glyph(icon || "info") + "<span>" + msg + "</span>";
    el.classList.remove("hidden");
    el.classList.remove("toast-out");
    clearTimeout(F._toastT);
    F._toastT = setTimeout(function () { el.classList.add("toast-out"); }, 2600);
  };

  GH.Flow = F;
})();
