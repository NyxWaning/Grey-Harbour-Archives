/* ============================================================
 * 灰港档案 · 战绩海报
 * Canvas 合成复古档案卷宗风海报 → 保存 PNG / 复制分享文案
 * ============================================================ */
window.GH = window.GH || {};
(function () {
  "use strict";

  var Poster = {
    finalGrade: "", ending: null,
  };

  Poster.show = function (grade, end) {
    Poster.finalGrade = grade;
    Poster.ending = end;
    GH.Flow.show("scr-poster");
    var canvas = document.getElementById("poster-canvas");
    Poster.draw(canvas);
  };

  Poster.draw = function (canvas) {
    var W = 720, H = 1000;
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext("2d");
    var d = GH.Save.get();

    /* 底色：雾夜渐变 */
    var bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#10161d");
    bg.addColorStop(0.55, "#0a0e13");
    bg.addColorStop(1, "#07090c");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    /* 雾纹 */
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = "#7d9aa8";
    for (var i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.ellipse(W / 2 + (i - 3) * 90, 780 + Math.sin(i * 2) * 120, 240, 46, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    /* 网格 */
    ctx.strokeStyle = "rgba(111, 214, 255, 0.08)";
    ctx.lineWidth = 1;
    for (var gx = 0; gx <= W; gx += 60) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
    for (var gy = 0; gy <= H; gy += 60) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }

    /* 顶部装饰线 */
    ctx.strokeStyle = "rgba(255, 210, 94, 0.7)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(40, 86); ctx.lineTo(W - 40, 86); ctx.stroke();

    /* 标题 */
    ctx.textAlign = "center";
    ctx.fillStyle = "#e8e0d0";
    ctx.font = "600 44px serif";
    ctx.fillText("灰港档案", W / 2, 54);
    ctx.fillStyle = "rgba(216, 200, 168, 0.75)";
    ctx.font = "600 15px monospace";
    ctx.fillText("G R E Y H A R B O R   F I L E S", W / 2, 74);

    /* 调查员名 */
    ctx.fillStyle = "#c8d8e8";
    ctx.font = "600 20px sans-serif";
    ctx.fillText("档案员：" + (d.settings.name || "无名调查员"), W / 2, 120);

    /* 最终评级大章 */
    var grade = Poster.finalGrade || "C";
    var gcolor = { SSS: "#ffd25e", SS: "#ffb347", S: "#ff8a3d", A: "#6fd6ff", B: "#8fb3c7", C: "#7d90a6" }[grade] || "#7d90a6";
    ctx.shadowColor = gcolor;
    ctx.shadowBlur = 40;
    ctx.fillStyle = gcolor;
    ctx.font = "800 120px serif";
    ctx.fillText(grade, W / 2, 250);
    ctx.shadowBlur = 0;

    /* 结局 */
    if (Poster.ending) {
      ctx.fillStyle = "#e8e0d0";
      ctx.font = "600 28px serif";
      ctx.fillText("结案 · " + Poster.ending.name, W / 2, 296);
    }

    /* 分隔 */
    ctx.strokeStyle = "rgba(255, 210, 94, 0.7)";
    ctx.beginPath(); ctx.moveTo(120, 318); ctx.lineTo(W - 120, 318); ctx.stroke();

    /* 五案评级条 */
    ctx.textAlign = "left";
    ctx.font = "600 16px sans-serif";
    var y = 352;
    for (var c = 1; c <= 5; c++) {
      var cs = GH.Data.CASES[c - 1];
      var chName = cs ? cs.name : ("第 " + c + " 案");
      var chGrade = d.ratings["ch" + c] || "·";
      ctx.fillStyle = "rgba(200, 216, 232, 0.8)";
      ctx.fillText("第 " + c + " 案 · " + chName, 90, y);
      ctx.textAlign = "right";
      ctx.fillStyle = gcolor;
      ctx.font = "700 22px serif";
      ctx.fillText(chGrade, W - 90, y);
      ctx.textAlign = "left";
      ctx.font = "600 16px sans-serif";
      y += 34;
    }

    /* 数据行 */
    ctx.strokeStyle = "rgba(255, 210, 94, 0.7)";
    ctx.beginPath(); ctx.moveTo(120, y + 6); ctx.lineTo(W - 120, y + 6); ctx.stroke();
    y += 30;

    /* 统计：线索收集率 / 小测正确率 / 推理正确率 */
    var totalClues = 0, gotClues = 0, keyClues = 0, gotKeys = 0;
    GH.Data.CASES.forEach(function (cs2) {
      cs2.volumes.forEach(function (v) {
        (v.sources || []).forEach(function (cl) {
          totalClues++;
          if (cl.key) { keyClues++; if (d.clues.indexOf(cl.id) >= 0) gotKeys++; }
          if (d.clues.indexOf(cl.id) >= 0) gotClues++;
          (cl.dig || []).forEach(function (dg, di) {
            totalClues++;
            if (dg.key && d.digs.indexOf(cl.id + "-" + di) >= 0) keyClues++;
            if (d.digs.indexOf(cl.id + "-" + di) >= 0) gotClues++;
          });
        });
      });
    });
    var qTotal = d.quizRight + d.quizWrong;
    var vTotal = d.vdTotal || 1;
    var stats = [
      "线索收集 " + gotClues + " / " + totalClues + "（" + Math.round(gotClues / Math.max(1, totalClues) * 100) + "%）",
      "关键线索 " + gotKeys + " / " + keyClues,
      "卷末小测 " + (qTotal ? Math.round(d.quizRight / qTotal * 100) : 100) + "%",
      "综合推理 " + Math.round((d.vdRightTotal || 0) / vTotal * 100) + "%",
      "成就 " + d.achievements.length + " 枚",
    ];
    ctx.fillStyle = "#c8d8e8";
    ctx.font = "600 16px sans-serif";
    for (var s = 0; s < stats.length; s++) {
      ctx.fillText(stats[s], W / 2 - 150, y + s * 26);
    }

    /* 专属称号 */
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffd25e";
    ctx.font = "600 18px sans-serif";
    ctx.fillText(Poster.title(), W / 2, y + 26 * stats.length + 16);

    /* 底部印章 */
    ctx.strokeStyle = "rgba(255, 77, 106, 0.85)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(W / 2, y + 118, 44, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "rgba(255, 77, 106, 0.9)";
    ctx.font = "700 20px serif";
    ctx.fillText("已结案", W / 2, y + 124);
    ctx.strokeStyle = "rgba(255, 210, 94, 0.5)";
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(60, H - 40); ctx.lineTo(W - 60, H - 40); ctx.stroke();
    ctx.fillStyle = "rgba(200, 216, 232, 0.55)";
    ctx.font = "600 13px sans-serif";
    ctx.fillText("灰港档案 · 纯文字推理解密 · 打开即玩", W / 2, H - 20);
  };

  Poster.title = function () {
    var g = Poster.finalGrade;
    if (g === "SSS") return "传奇档案员 · 雾都传说中的男人";
    if (g === "SS") return "首席档案员 · 雾都传奇";
    if (g === "S") return "资深档案员 · 雾中老手";
    if (g === "A") return "合格档案员 · 案卷常客";
    return "见习档案员 · 还有很长的路";
  };

  Poster.save = function () {
    var canvas = document.getElementById("poster-canvas");
    var a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = "灰港档案-战绩-" + (Poster.ending ? Poster.ending.name : "结案") + ".png";
    a.click();
    GH.Flow.toast("战绩海报已保存", "");
  };

  Poster.copyText = function () {
    var d = GH.Save.get();
    var grade = Poster.finalGrade || "C";
    var endName = Poster.ending ? Poster.ending.name : "未知结局";
    var totalClues = 0, gotClues = 0;
    GH.Data.CASES.forEach(function (cs) {
      cs.volumes.forEach(function (v) {
        (v.sources || []).forEach(function (cl) {
          totalClues++;
          if (d.clues.indexOf(cl.id) >= 0) gotClues++;
          (cl.dig || []).forEach(function (dg, di) {
            totalClues++;
            if (d.digs.indexOf(cl.id + "-" + di) >= 0) gotClues++;
          });
        });
      });
    });
    var text = "【灰港档案】我在雾都灰港结案了「" + endName + "」！最终评级 " + grade +
      "，线索收集 " + gotClues + "/" + totalClues + "，推理破案率 " +
      Math.round((d.vdRightTotal || 0) / Math.max(1, d.vdTotal || 1) * 100) + "%。\n" +
      "五案三十卷，六双眼睛看同一个真相。来测测你的调查力：";
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { GH.Flow.toast("分享文案已复制", ""); });
        return;
      }
    } catch (e) { /* 降级 */ }
    var ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); GH.Flow.toast("分享文案已复制", ""); } catch (e2) { GH.Flow.toast("复制失败，请手动复制", ""); }
    ta.remove();
  };

  GH.Poster = Poster;
})();
