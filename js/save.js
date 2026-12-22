/* ============================================================
 * 灰港档案 · 存档系统（纯文字解密版 v2）
 * localStorage + 导出/导入 JSON + 字段容错 + 成就解锁
 * 旧 v1（3D 射击版）存档不兼容，按新档处理。
 * ============================================================ */
window.GH = window.GH || {};
(function () {
  "use strict";

  var KEY = "greyharbor_save_v2";
  var VERSION = 2;

  var empty = function () {
    return {
      version: VERSION,
      /* 流程 */
      chapter: 1, vol: 0,          // 当前位置（chapter 1~5, vol 0~5）
      started: 0,                   // 新档开始时间戳（速通徽章用）
      finished: false,
      endings: [],                  // 已达成结局 id
      /* 线索与推理 */
      clues: [],                    // 已收集线索 id（跨案累计）
      digs: [],                     // 已挖掘点 id（线索id-序号，如 s121-0）
      quizRight: 0, quizWrong: 0,   // 卷末小测累计
      vdRightTotal: 0, vdTotal: 0,  // 章末推理累计
      /* 每案统计 */
      caseStats: {},                // { ch1: { volDone: [], vdDone, grade, cluesGot, quizRight, quizWrong, vdRight, vdWrong } }
      /* 评级记录 */
      ratings: {},                  // { ch1: "A", ... }（兼容保留）
      chapterRuns: [],              // 案件通关记录 {ch, grade, time, score}
      bestScore: 0, overallRating: "", ending: "",
      /* 成就与设置 */
      achievements: [],
      settings: { name: "", audio: 0.7, music: 0.6 },
    };
  };

  var Save = {
    key: KEY,
    data: empty(),

    load: function () {
      var raw = null;
      try { raw = localStorage.getItem(KEY); } catch (e) { raw = null; }
      var d = empty();
      if (raw) {
        try {
          var j = JSON.parse(raw);
          if (j && typeof j === "object" && j.version === VERSION) {
            for (var k in d) {
              if (k === "settings") {
                d.settings = Object.assign({}, d.settings, j.settings || {});
              } else if (k === "caseStats") {
                for (var c in (j.caseStats || {})) d.caseStats[c] = j.caseStats[c];
              } else if (Array.isArray(d[k])) {
                if (Array.isArray(j[k])) d[k] = j[k];
              } else if (typeof d[k] === "object" && d[k] !== null && j[k] !== undefined) {
                d[k] = Object.assign({}, d[k], j[k]);
              } else if (j[k] !== undefined) {
                d[k] = j[k];
              }
            }
            d.version = VERSION;
          }
        } catch (e) { /* 损坏存档按空档处理 */ }
      }
      Save.data = d;
      return d;
    },

    get: function () { return Save.data; },

    save: function () {
      try { localStorage.setItem(KEY, JSON.stringify(Save.data)); return true; }
      catch (e) { return false; }
    },

    exportSave: function () {
      return JSON.stringify(Save.data, null, 2);
    },

    importSave: function (json) {
      var j;
      try { j = JSON.parse(json); } catch (e) { return { ok: false, msg: "不是有效的 JSON 存档" }; }
      if (!j || typeof j !== "object" || j.version !== VERSION) {
        return { ok: false, msg: "版本不匹配或字段缺失，拒绝导入" };
      }
      var merged = empty();
      for (var k in merged) {
        if (k === "settings") merged.settings = Object.assign({}, merged.settings, j.settings || {});
        else if (k === "caseStats") { for (var c in (j.caseStats || {})) merged.caseStats[c] = j.caseStats[c]; }
        else if (Array.isArray(merged[k])) { if (Array.isArray(j[k])) merged[k] = j[k]; }
        else if (typeof merged[k] === "object" && merged[k] !== null && j[k] !== undefined) merged[k] = Object.assign({}, merged[k], j[k]);
        else if (j[k] !== undefined) merged[k] = j[k];
      }
      Save.data = merged;
      Save.save();
      return { ok: true, msg: "存档已导入" };
    },

    clear: function () {
      Save.data = empty();
      Save.save();
    },

    /* ---------- 流程 ---------- */
    newRun: function () {
      var d = Save.data;
      d.chapter = 1; d.vol = 0;
      d.started = Date.now();
      d.finished = false;
      d.clues = [];
      d.digs = [];
      d.quizRight = 0; d.quizWrong = 0;
      d.vdRightTotal = 0; d.vdTotal = 0;
      d.caseStats = {};
      d.ratings = {};
      // 成就与设置保留
      Save.save();
    },

    /* ---------- 线索 ---------- */
    addClue: function (id) {
      var d = Save.data;
      if (d.clues.indexOf(id) >= 0) return false;
      d.clues.push(id);
      Save.save();
      return true;
    },

    /* ---------- 挖掘点 ---------- */
    addDig: function (id) {
      var d = Save.data;
      if (d.digs.indexOf(id) >= 0) return false;
      d.digs.push(id);
      Save.save();
      return true;
    },

    hasDig: function (id) { return Save.data.digs.indexOf(id) >= 0; },

    /* ---------- 成就 ---------- */
    unlock: function (id) {
      var d = Save.data;
      if (d.achievements.indexOf(id) >= 0) return false;
      var def = (GH.Data.ACHIEVEMENTS || []).filter(function (a) { return a.id === id; })[0];
      if (!def) return false;
      d.achievements.push(id);
      Save.save();
      if (GH.Flow && GH.Flow.toast) GH.Flow.toast("成就解锁 · " + def.name, GH.UI ? GH.UI.achieve(id) : "seal");
      return true;
    },

    has: function (id) { return Save.data.achievements.indexOf(id) >= 0; },

    countAchievements: function () { return Save.data.achievements.length; },

    /* ---------- 评级记录 ---------- */
    recordChapter: function (ch, grade, score) {
      var d = Save.data;
      var stats = d.caseStats["ch" + ch] = d.caseStats["ch" + ch] || { volDone: [], vdDone: false };
      stats.grade = grade;
      var prev = d.ratings["ch" + ch];
      var rank = { C: 0, B: 1, A: 2, S: 3, SS: 4, SSS: 5 };
      if (!prev || rank[grade] > rank[prev]) d.ratings["ch" + ch] = grade;
      d.chapterRuns.push({ ch: ch, grade: grade, time: Date.now() - d.started, score: score });
      Save.save();
    },

    bestOf: function (ch) { return Save.data.ratings["ch" + ch] || ""; },

    /* ---------- 结局 ---------- */
    finishEnding: function (endingId) {
      var d = Save.data;
      if (d.endings.indexOf(endingId) < 0) d.endings.push(endingId);
      d.finished = true;
      d.ending = endingId;
      Save.save();
    },
  };

  GH.Save = Save;
  Save.load();
})();
