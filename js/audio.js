/* ============================================================
 * 灰港档案 · 音频
 * WebAudio 实时合成：枪声/命中/拾取/升级/受击 + 章节氛围 BGM
 * ============================================================ */
window.GH = window.GH || {};
(function () {
  "use strict";

  var A = { ctx: null, master: null, musicGain: null, enabled: false, chapter: 0, _timer: null };

  A.init = function () {
    if (A.ctx) return;
    try {
      A.ctx = new (window.AudioContext || window.webkitAudioContext)();
      A.master = A.ctx.createGain();
      A.master.gain.value = GH.Save.get().settings.audio || 0.7;
      A.master.connect(A.ctx.destination);
      A.musicGain = A.ctx.createGain();
      A.musicGain.gain.value = (GH.Save.get().settings.music || 0.6) * 0.5;
      A.musicGain.connect(A.master);
      A.enabled = true;
    } catch (e) { A.enabled = false; }
  };

  A.setVolume = function (v) {
    if (A.master) A.master.gain.value = v;
  };

  A.resume = function () {
    A.init();
    if (A.ctx && A.ctx.state === "suspended") A.ctx.resume();
  };

  /* 基础噪声 */
  function noise(dur) {
    var len = Math.floor(A.ctx.sampleRate * dur);
    var buf = A.ctx.createBuffer(1, len, A.ctx.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    return buf;
  }

  function tone(freq, dur, type, vol, slide) {
    if (!A.enabled || !A.ctx) return;
    var t = A.ctx.currentTime;
    var o = A.ctx.createOscillator();
    var g = A.ctx.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(vol || 0.3, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(A.master);
    o.start(t); o.stop(t + dur + 0.02);
  }

  function playNoise(dur, vol, filterFreq, q) {
    if (!A.enabled || !A.ctx) return;
    var t = A.ctx.currentTime;
    var src = A.ctx.createBufferSource();
    src.buffer = noise(dur);
    var f = A.ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = filterFreq || 1800;
    f.Q.value = q || 1;
    var g = A.ctx.createGain();
    g.gain.setValueAtTime(vol || 0.3, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f); f.connect(g); g.connect(A.master);
    src.start(t);
  }

  /* ---------- 音效 ---------- */
  A.shoot = function () { playNoise(0.12, 0.22, 2400, 2); tone(160, 0.09, "square", 0.06, 60); };
  A.silver = function () { playNoise(0.2, 0.3, 3200, 3); tone(880, 0.16, "sine", 0.12, 220); };
  A.hit = function () { playNoise(0.06, 0.16, 1200, 2); };
  A.kill = function () { playNoise(0.16, 0.2, 700, 1.5); tone(110, 0.16, "sawtooth", 0.08, 55); };
  A.hurt = function () { playNoise(0.2, 0.3, 500, 2); tone(90, 0.22, "sawtooth", 0.12, 45); };
  A.dash = function () { playNoise(0.12, 0.12, 3600, 3); tone(420, 0.1, "sine", 0.05, 720); };
  A.pickup = function () { tone(660, 0.08, "sine", 0.1); tone(990, 0.1, "sine", 0.08); };
  A.upgrade = function () { tone(523, 0.12, "triangle", 0.14); setTimeout(function () { tone(659, 0.12, "triangle", 0.14); }, 110); setTimeout(function () { tone(784, 0.2, "triangle", 0.16); }, 220); };
  A.evidence = function () { tone(392, 0.14, "sine", 0.12); setTimeout(function () { tone(587, 0.2, "sine", 0.1); }, 130); };
  A.puzzleOk = function () { tone(587, 0.1, "triangle", 0.12); setTimeout(function () { tone(880, 0.18, "triangle", 0.12); }, 100); };
  A.puzzleNo = function () { tone(200, 0.2, "sawtooth", 0.08, 120); };
  A.bossRoar = function () { playNoise(0.5, 0.3, 400, 3); tone(65, 0.5, "sawtooth", 0.14, 40); };
  A.ending = function () {
    var seq = [261, 329, 392, 523, 659];
    seq.forEach(function (f, i) { setTimeout(function () { tone(f, 0.3, "triangle", 0.14); }, i * 180); });
  };

  /* ---------- BGM（氛围循环） ---------- */
  A.playChapter = function (ch) {
    A.chapter = ch;
    if (!A.enabled || !A.ctx) return;
    if (A._timer) { clearInterval(A._timer); A._timer = null; }
    var base = [0, 55, 49, 58, 62, 65][ch] || 55; // 各章低音基调
    var i = 0;
    A._timer = setInterval(function () {
      if (!A.enabled || A.ctx.state !== "running") return;
      var t = A.ctx.currentTime;
      // 低音垫
      var o = A.ctx.createOscillator();
      var g = A.ctx.createGain();
      o.type = "sawtooth";
      o.frequency.value = base;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.05, t + 0.6);
      g.gain.exponentialRampToValueAtTime(0.001, t + 4.2);
      var f = A.ctx.createBiquadFilter();
      f.type = "lowpass"; f.frequency.value = 420;
      o.connect(f); f.connect(g); g.connect(A.musicGain);
      o.start(t); o.stop(t + 4.3);
      // 高音点缀
      if (i % 3 === 0) {
        var hz = base * (1.5 + Math.random() * 0.4);
        var o2 = A.ctx.createOscillator();
        var g2 = A.ctx.createGain();
        o2.type = "sine";
        o2.frequency.value = hz;
        g2.gain.setValueAtTime(0.0001, t);
        g2.gain.linearRampToValueAtTime(0.02, t + 0.4);
        g2.gain.exponentialRampToValueAtTime(0.001, t + 1.4);
        o2.connect(g2); g2.connect(A.musicGain);
        o2.start(t); o2.stop(t + 1.5);
      }
      i++;
    }, 4200);
  };

  A.stopMusic = function () {
    if (A._timer) { clearInterval(A._timer); A._timer = null; }
  };

  GH.Audio = A;
})();
