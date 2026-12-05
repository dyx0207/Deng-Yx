/* 中考物理专项练习 · 程序化题库（A：公共设施 + 电路基础 + 欧姆定律与电功率）
 * 设计要点：
 *   1) 题面里的数值全部由代码算出来，正确项与干扰项都不手抄，避免答案错。
 *   2) 每个干扰项自带错因键与「具体错在哪一步」的说明。
 *   3) 同一模板按难度调参（难度只改变量级、步数与陷阱），保证 4 档递进。
 */
(function () {
  "use strict";

  var PHY = window.PHY = window.PHY || { questions: [] };
  var PER = 500;

  /* ---------------- 伪随机 ---------------- */
  function hashStr(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) | 0;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function round(x, d) { var m = Math.pow(10, d == null ? 2 : d); return Math.round(x * m) / m; }
  function nf(x) {
    if (x == null || !isFinite(x)) return "—";
    var v = Math.round(x * 1000) / 1000;
    var s = String(v);
    if (s.indexOf(".") >= 0) s = s.replace(/0+$/, "").replace(/\.$/, "");
    if (s === "-0") s = "0";
    return s;
  }
  function R(seed) {
    var r = rng(seed);
    return {
      f: r,
      i: function (a, b) { return a + Math.floor(r() * (b - a + 1)); },
      pick: function (arr) { return arr[Math.floor(r() * arr.length)]; },
      chance: function (p) { return r() < p; }
    };
  }

  /* ---------------- 组装一道题 ---------------- */
  function make(cfg, sub, lv, n) {
    var unit = cfg.unit || "";
    var rightTxt = cfg.rightTxt != null ? cfg.rightTxt : (nf(cfg.right) + unit);
    var cands = [];
    var ws = cfg.wrongs || [];
    for (var i = 0; i < ws.length; i++) {
      var w = ws[i];
      var txt = w.txt != null ? w.txt : (nf(w.v) + unit);
      cands.push({ txt: txt, k: w.k || "kp", t: w.t || "答案与题目条件不符，回到公式重新代入一遍" });
    }
    if (typeof cfg.right === "number" && isFinite(cfg.right) && cfg.right !== 0) {
      var fb = [cfg.right * 2, cfg.right / 2, cfg.right + 1, cfg.right * 10, cfg.right / 10];
      for (var f = 0; f < fb.length; f++) {
        if (!isFinite(fb[f]) || round(fb[f], 3) === round(cfg.right, 3)) continue;
        cands.push({ txt: nf(fb[f]) + unit, k: "calc", t: "这个数值与题目给的量级不匹配，属于代公式时算错了" });
      }
    } else {
      var tf = cfg.textFB || ["与题目现象不符", "方向或对象判断反了", "把条件当结论了"];
      for (var q = 0; q < tf.length; q++) cands.push({ txt: tf[q], k: "read", t: "这个判断和题目给出的现象对不上，属于把现象和结论搞混" });
    }

    var used = {}; used[rightTxt] = 1;
    var chosen = [], chMis = [];
    for (var c = 0; c < cands.length && chosen.length < 3; c++) {
      if (used[cands[c].txt]) continue;
      used[cands[c].txt] = 1;
      chosen.push(cands[c].txt); chMis.push(cands[c]);
    }
    if (chosen.length < 3) return null;

    var all = [{ txt: rightTxt, ok: true }];
    for (var d = 0; d < 3; d++) all.push({ txt: chosen[d], k: chMis[d].k, t: chMis[d].t });

    var sr = rng(hashStr(sub + "|" + lv + "|" + n + "|shuffle"));
    for (var s = all.length - 1; s > 0; s--) {
      var j = Math.floor(sr() * (s + 1));
      var tmp = all[s]; all[s] = all[j]; all[j] = tmp;
    }
    var opts = [], mis = {}, ans = 0;
    for (var p = 0; p < all.length; p++) {
      opts.push(all[p].txt);
      if (all[p].ok) ans = p; else mis[p] = { k: all[p].k, t: all[p].t };
    }
    return {
      id: "g-" + sub + "-" + lv + "-" + n,
      sub: sub, lv: lv, kp: cfg.kp, kpName: cfg.kpName,
      stem: cfg.stem, opts: opts, ans: ans, sol: cfg.sol, mis: mis, tags: cfg.tags || []
    };
  }

  /* =====================================================================
   * 电路基础：c-series 串联 / c-parallel 并联 / c-meter 电表读数与接法
   *           c-fault 故障判断 / c-dynamic 开关与滑片
   * ===================================================================== */
  var CIRCUIT = [
    /* 1. 串联分压 */
    function (r, lv) {
      var I = lv <= 2 ? r.pick([0.5, 1, 1.5, 2]) : r.pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1, 1.2, 1.5, 2]);
      var R1 = r.i(2, lv <= 2 ? 10 : 20);
      var R2 = r.i(2, lv <= 2 ? 10 : 20);
      if (R2 === R1) R2 = R1 + r.i(1, 6);
      var U1 = round(I * R1, 3), U2 = round(I * R2, 3), U = round(U1 + U2, 3);
      var giveI = lv <= 2;
      var stem = "电阻 R1=" + R1 + "Ω 与 R2=" + R2 + "Ω 串联接在 " + nf(U) + "V 的电源两端" +
        (giveI ? "，测得电路中的电流为 " + nf(I) + "A。" : "。") +
        "R1 两端的电压是多少？";
      var sol = "串联电路电流处处相等，I=U/(R1+R2)=" + nf(U) + "V÷(" + R1 + "+" + R2 + ")Ω=" + nf(I) + "A；" +
        "由 U=IR 得 U1=I·R1=" + nf(I) + "A×" + R1 + "Ω=" + nf(U1) + "V。" +
        "校验：R2 两端电压 " + nf(U2) + "V，两段相加 " + nf(U) + "V 正好等于电源电压。";
      return {
        kp: "c-series", kpName: "串联电路的电流与电压",
        stem: stem, unit: "V", right: U1,
        wrongs: [
          { v: U2, k: "read", t: "题目问的是 R1 两端的电压，你用的是 R2 的阻值，把看哪一段搞反了" },
          { v: U, k: "concept", t: "把某一段的电压当成了电源电压；串联电路里各段电压之和才等于电源电压" },
          { v: round(U / I, 2), k: "unit", t: "U÷I 得到的是总电阻（" + nf(round(U / I, 2)) + "Ω），单位已经不是电压" }
        ],
        sol: sol
      };
    },
    /* 2. 并联支路与干路电流 */
    function (r, lv) {
      var U = r.pick([6, 9, 12, 18, 24]);
      var R1 = r.pick([2, 3, 4, 5, 6, 10, 12, 15, 20]);
      var R2 = r.pick([2, 3, 4, 5, 6, 10, 12, 15, 20]);
      if (R2 === R1) R2 = R1 === 20 ? 10 : R1 + 2;
      var I1 = round(U / R1, 3), I2 = round(U / R2, 3), I = round(I1 + I2, 3);
      var askMain = lv <= 2 || r.chance(0.6);
      var stem = "电阻 R1=" + R1 + "Ω 与 R2=" + R2 + "Ω 并联在 " + U + "V 的电源上。" + (askMain ? "干路电流是多少？" : "通过 R1 的电流是多少？");
      var sol = "并联各支路两端电压相等，都等于电源电压 " + U + "V。I1=U/R1=" + U + "÷" + R1 + "=" + nf(I1) + "A，I2=U/R2=" + U + "÷" + R2 + "=" + nf(I2) + "A。" +
        (askMain ? "干路电流等于各支路之和：I=I1+I2=" + nf(I) + "A。" : "所以通过 R1 的电流就是 " + nf(I1) + "A。");
      return {
        kp: "c-parallel", kpName: "并联电路的电流与电压",
        stem: stem, unit: "A", right: askMain ? I : I1,
        wrongs: askMain ? [
          { v: I1, k: "cond", t: "只算了 R1 这一条支路；干路电流要把所有支路电流加起来" },
          { v: round(Math.abs(I1 - I2), 3), k: "concept", t: "把并联当成了串联做减法；并联电路干路电流是各支路相加" },
          { v: round(U / (R1 + R2), 3), k: "circuit", t: "用 U÷(R1+R2) 算的是把两个电阻串联时的电流，并联不能这样算" }
        ] : [
          { v: I, k: "read", t: "问的是支路电流，你算成了干路总电流" },
          { v: round(U / (R1 + R2), 3), k: "circuit", t: "把并联当成串联，用了总阻值 R1+R2 去算" },
          { v: I2, k: "read", t: "算成了另一条支路的电流，支路和电阻的对应关系看错了" }
        ],
        sol: sol
      };
    },
    /* 3. 电表读数 */
    function (r, lv) {
      var volt = lv >= 3 && r.chance(0.5);
      if (volt) {
        var big = lv >= 4 && r.chance(0.5);
        var range = big ? 15 : 3, div = big ? 0.5 : 0.1;
        var k = r.i(2, 30);
        var right = round(k * div, 2);
        var stem = "电压表选用 0~" + range + "V 量程（每小格 " + nf(div) + "V），指针指在第 " + k + " 小格处，读数是多少？";
        return {
          kp: "c-meter", kpName: "电表量程与读数",
          stem: stem, unit: "V", right: right,
          wrongs: [
            { v: round(k * (big ? 0.1 : 0.5), 2), k: "exp", t: "按另一个量程的分度值读了；换量程后每小格代表的电压不同，读数必须先确认量程" },
            { v: round((k + 1) * div, 2), k: "exp", t: "少数了一小格，读数要从刻度线正对的位置数，不能凭感觉取整" },
            { v: round(k * div * 10, 2), k: "unit", t: "把格数当成了电压值，没有乘每小格的分度值" }
          ],
          sol: "先确认量程是 0~" + range + "V，每小格 " + nf(div) + "V，共 " + k + " 小格，读数=" + k + "×" + nf(div) + "=" + nf(right) + "V。读数时要估读到分度值的下一位。"
        };
      }
      var amp = lv >= 4 && r.chance(0.5);
      var rng2 = amp ? 3 : 0.6, dv = amp ? 0.1 : 0.02;
      var kk = r.i(2, amp ? 30 : 30);
      var rt = round(kk * dv, 3);
      return {
        kp: "c-meter", kpName: "电表量程与读数",
        stem: "电流表选用 0~" + rng2 + "A 量程（每小格 " + nf(dv) + "A），指针指在第 " + kk + " 小格处，读数是多少？",
        unit: "A", right: rt,
        wrongs: [
          { v: round(kk * (amp ? 0.02 : 0.1), 3), k: "exp", t: "按另一个量程的分度值读了；0~0.6A 每小格 0.02A，0~3A 每小格 0.1A，读前必须先看量程" },
          { v: round((kk + 1) * dv, 3), k: "exp", t: "少数了一小格，读数要对准刻度线，不能取整" },
          { v: round(kk * dv * 10, 3), k: "unit", t: "把格数直接当成了电流值，漏乘每小格的分度值" }
        ],
        sol: "量程 0~" + rng2 + "A，分度值 " + nf(dv) + "A，指针在第 " + kk + " 小格：读数=" + kk + "×" + nf(dv) + "=" + nf(rt) + "A。"
      };
    },
    /* 4. 故障判断（串联两灯 + 电压表并在 L1 两端） */
    function (r, lv) {
      var U = r.pick([3, 4.5, 6, 12]);
      var modes = [
        { t: "L1 断路", s: "两灯都不亮，电压表示数接近电源电压 " + U + "V" },
        { t: "L2 断路", s: "两灯都不亮，电压表示数为 0" },
        { t: "L1 短路", s: "L1 不亮、L2 亮，电压表示数为 0" },
        { t: "L2 短路", s: "L1 亮、L2 不亮，电压表示数接近电源电压" }
      ];
      var mi = r.i(0, 3);
      var m = modes[mi];
      var stem = "L1、L2 串联接在 " + U + "V 电源上，电压表并联在 L1 两端。闭合开关后，" + m.s + "。电路的故障是什么？";
      var why = [
        "电压表有示数说明电流能经电压表所在的两端与电源连通，断点就在电压表并联的这段（L1）上",
        "电压表无示数说明它并联的这段是通的，断点在 L1 以外的 L2 或其他位置",
        "L1 短路时它两端电压为 0，电流绕过 L1 使 L2 正常发光",
        "L2 短路时 L2 两端电压为 0，L1 单独接在电源上正常发光"
      ];
      var wrongs = [];
      for (var i = 0; i < modes.length; i++) {
        if (i === mi) continue;
        wrongs.push({ txt: modes[i].t, k: "circuit", t: "这个判断和现象矛盾：" + why[mi] + "，所以不是" + modes[i].t + "；对应" + modes[i].t + "时应该出现「" + modes[i].s + "」" });
      }
      return {
        kp: "c-fault", kpName: "电路故障判断",
        stem: stem, rightTxt: m.t, wrongs: wrongs,
        textFB: ["电源断路", "电压表被烧坏", "开关接触不良"],
        sol: "把现象拆成两条线索：①灯亮不亮说明该段有没有电流；②电压表有没有示数说明它并联的这段是否断开。" + m.s + "，说明" + why[mi] + "，因此故障是" + m.t + "。"
      };
    },
    /* 5. 开关改变电路结构 */
    function (r, lv) {
      var U = r.pick([6, 9, 12, 18]);
      var R1 = r.pick([4, 5, 6, 10, 12, 15, 20]);
      var R2 = r.pick([4, 5, 6, 10, 12, 15, 20]);
      if (R1 === R2) R2 = R1 + 5;
      var I0 = round(U / (R1 + R2), 3), I1 = round(U / R1, 3);
      var stem = "R1=" + R1 + "Ω 与 R2=" + R2 + "Ω 串联在 " + U + "V 电源上，开关 S 与 R2 并联。S 闭合后，电路中的电流变为多少？";
      return {
        kp: "c-dynamic", kpName: "开关与滑片引起的电路变化",
        stem: stem, unit: "A", right: I1,
        wrongs: [
          { v: I0, k: "circuit", t: "这是 S 断开时（两电阻串联）的电流，S 闭合后 R2 被短路，电路里只剩 R1" },
          { v: round(U / R2, 3), k: "circuit", t: "S 闭合时被短路的是 R2，剩下的电阻是 R1，接错对象了" },
          { v: round(I1 + I0, 3), k: "concept", t: "把开关闭合前后的电流相加了；闭合后是一种新状态，不是两种状态叠加" }
        ],
        sol: "S 断开时两电阻串联，I=" + nf(U) + "÷(" + R1 + "+" + R2 + ")=" + nf(I0) + "A；S 闭合后 R2 被短路，电路中只有 R1，I′=" + nf(U) + "÷" + R1 + "=" + nf(I1) + "A。开关闭合改变的是电路结构，不是数值叠加。"
      };
    },
    /* 6. 混联等效电阻 */
    function (r, lv) {
      var pairs = [[6, 3, 2], [12, 6, 4], [20, 5, 4], [10, 10, 5], [8, 8, 4], [12, 12, 6], [6, 6, 3], [15, 10, 6], [4, 4, 2]];
      var p = r.pick(pairs);
      var R1 = p[0], R2 = p[1], Rp = p[2];
      if (lv <= 2) {
        var stem = R1 + "Ω 与 " + R2 + "Ω 的两个电阻并联，等效电阻是多少？";
        return {
          kp: "c-parallel", kpName: "并联电路的电流与电压",
          stem: stem, unit: "Ω", right: Rp,
          wrongs: [
            { v: R1 + R2, k: "concept", t: "把并联当成了串联相加；并联后的等效电阻一定小于其中任何一个电阻" },
            { v: round(1 / (1 / R1 + 1 / R2) * 2, 2), k: "calc", t: "并联公式 1/R=1/R1+1/R2 只算了一半，忘了最后要再取倒数" },
            { v: round(R1 * R2 / (R1 + R2) + Rp, 2), k: "calc", t: "把并联部分的阻值又加了一遍，重复计入" }
          ],
          sol: "并联：1/R=1/" + R1 + "+1/" + R2 + "，R=R1R2/(R1+R2)=" + R1 + "×" + R2 + "÷(" + R1 + "+" + R2 + ")=" + nf(Rp) + "Ω。并联等效电阻一定小于任一支路电阻，可用这一点快速验算。"
        };
      }
      var R3 = r.pick([2, 3, 4, 5, 6, 8, 10, 12]);
      var total = round(Rp + R3, 2);
      var stem = R1 + "Ω 与 " + R2 + "Ω 并联后再与 " + R3 + "Ω 串联，整个电路的等效电阻是多少？";
      return {
        kp: "c-dynamic", kpName: "开关与滑片引起的电路变化",
        stem: stem, unit: "Ω", right: total,
        wrongs: [
          { v: round((R1 + R2) * R3 / (R1 + R2 + R3), 2), k: "circuit", t: "把「先并后串」看成了「先串后并」：并联的是 R1 和 R2，R3 是串在干路上的" },
          { v: round(R1 + R2 + R3, 2), k: "concept", t: "三个电阻全按串联相加了，忽略了 R1、R2 是并联关系" },
          { v: Rp, k: "cond", t: "只算了并联部分的等效电阻，漏掉了串联的 R3" }
        ],
        sol: "先算并联部分：R并=R1R2/(R1+R2)=" + R1 + "×" + R2 + "÷(" + R1 + "+" + R2 + ")=" + nf(Rp) + "Ω；再与 R3 串联：R总=R并+R3=" + nf(Rp) + "+" + R3 + "=" + nf(total) + "Ω。混联要先在电路图上圈出「局部并联」再逐层化简。"
      };
    },
    /* 7. 导体电阻随长度与横截面积变化 */
    function (r, lv) {
      var R0 = r.pick([2, 4, 6, 8, 10, 12, 20, 24]);
      var cases = [
        { s: "把一根电阻为 " + R0 + "Ω 的均匀导线对折后并联使用", k: 0.25, e: "对折后长度变为一半、横截面积变为两倍，R 变为原来的 1/4" },
        { s: "把一根电阻为 " + R0 + "Ω 的均匀导线均匀拉长到原来的 2 倍", k: 4, e: "拉长时长变 2 倍、体积不变故横截面积变一半，R 变为 4 倍" },
        { s: "把一根电阻为 " + R0 + "Ω 的均匀导线剪去一半，剩下部分", k: 0.5, e: "材料和横截面积不变，长度减半，电阻减半" },
        { s: "长度不变，把一根电阻为 " + R0 + "Ω 的导线横截面积增大到原来的 4 倍", k: 0.25, e: "长度、材料不变时电阻与横截面积成反比，面积 4 倍则电阻 1/4" }
      ];
      var ci = lv >= 4 ? r.i(0, 3) : r.i(2, 3);
      var c = cases[ci];
      var right = round(R0 * c.k, 3);
      return {
        kp: "c-resist", kpName: "电阻与导体性质",
        stem: c.s + "的电阻是多少？",
        unit: "Ω", right: right,
        wrongs: [
          { v: round(R0 / c.k, 3), k: "concept", t: "把长度与横截面积对电阻的影响搞反了：" + c.e },
          { v: round(R0 * (c.k === 4 ? 2 : 1), 3), k: "cond", t: "只考虑了长度的变化，漏掉了横截面积同时改变的影响" },
          { v: R0, k: "kp", t: "认为电阻与形状无关；电阻由材料、长度、横截面积共同决定" }
        ],
        sol: c.e + "。原来 " + R0 + "Ω，现在 " + nf(right) + "Ω。判断电阻变化只看三件事：材料、长度、横截面积。"
      };
    },
    /* 8. 电流表接法错误 */
    function (r, lv) {
      var items = [
        {
          s: "某同学把电流表并联在灯泡两端，闭合开关后",
          a: "灯泡被短路不发光，电流表可能被烧坏",
          w: [
            ["灯泡正常发光，电流表示数正常", "电流表内阻极小，并联在灯泡两端等于用导线把灯泡短接，灯泡不会正常发光"],
            ["电流表示数为零，灯泡正常发光", "并联后电流会大量从电流表流过，示数不是零"],
            ["电源被断开，两灯都不亮", "短路不等于断路，电源不会被「断开」，而是电流过大"]
          ],
          sol: "电流表内阻很小，必须串联使用。并联在用电器两端时，用电器被短路不工作，同时通过电流表的电流过大，可能烧坏电流表甚至电源。"
        },
        {
          s: "某同学把电压表串联在电路中（与灯泡串联），闭合开关后",
          a: "灯泡不亮，电压表示数接近电源电压",
          w: [
            ["灯泡正常发光，电压表示数为零", "电压表内阻极大，串联进电路后电流几乎为零，灯不会亮"],
            ["灯泡很亮，电压表示数很小", "串联大电阻后电流极小，灯不可能变亮"],
            ["电压表被烧坏，灯泡正常", "电压表内阻大，串联时不会因过流烧坏"]
          ],
          sol: "电压表内阻很大，必须并联使用。串联进电路后相当于给电路串了一个大电阻，电流几乎为零，灯不亮；电压表两端电压接近电源电压。"
        }
      ];
      var it = items[lv >= 3 ? r.i(0, 1) : 0];
      var wrongs = [];
      for (var i = 0; i < it.w.length; i++) wrongs.push({ txt: it.w[i][0], k: "circuit", t: it.w[i][1] });
      return {
        kp: "c-meter", kpName: "电表量程与接法",
        stem: it.s + "会出现什么现象？", rightTxt: it.a, wrongs: wrongs,
        textFB: ["电表指针反偏", "两表都无示数", "电表量程选小了"],
        sol: it.sol
      };
    }
  ];

  /* =====================================================================
   * 欧姆定律与电功率
   * ===================================================================== */
  var OHM = [
    /* 1. R = U/I */
    function (r, lv) {
      var I = r.pick([0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6]);
      var Rv = r.pick([5, 10, 12, 15, 20, 25, 30, 40, 50]);
      var U = round(I * Rv, 3);
      var stem = "某导体两端加 " + nf(U) + "V 电压时，通过它的电流是 " + nf(I) + "A。这段导体的电阻是多少？";
      return {
        kp: "o-law", kpName: "欧姆定律",
        stem: stem, unit: "Ω", right: Rv,
        wrongs: [
          { v: round(U * I, 3), k: "unit", t: "把 U 和 I 相乘了；R=U/I，是相除不是相乘" },
          { v: round(I / U, 4), k: "concept", t: "把公式写反了；R=U/I，不是 I/U" },
          { v: round(U / (2 * I), 3), k: "calc", t: "代入时把电流多除了一次 2，代公式要照原式逐项代入" }
        ],
        sol: "由欧姆定律 I=U/R 变形得 R=U/I=" + nf(U) + "V÷" + nf(I) + "A=" + nf(Rv) + "Ω。注意电阻是导体本身的性质，与所加电压、通过的电流无关，不能用「电压越大电阻越大」来判断。"
      };
    },
    /* 2. I = U/R */
    function (r, lv) {
      var Rv = r.pick([4, 5, 6, 10, 12, 15, 20, 25, 30]);
      var U = r.pick([3, 6, 9, 12, 18, 24]);
      var I = round(U / Rv, 3);
      var stem = "定值电阻 R=" + Rv + "Ω 接在 " + U + "V 电源上，通过它的电流是多少？";
      return {
        kp: "o-law", kpName: "欧姆定律",
        stem: stem, unit: "A", right: I,
        wrongs: [
          { v: round(U * Rv, 3), k: "unit", t: "把电压和电阻相乘了；求电流要用 I=U/R" },
          { v: round(Rv / U, 3), k: "concept", t: "公式写反了；I=U/R，不是 R/U" },
          { v: round(U / (Rv + 1), 3), k: "calc", t: "分母多加了 1，代公式时不要随意改动已知量" }
        ],
        sol: "I=U/R=" + U + "V÷" + Rv + "Ω=" + nf(I) + "A。用欧姆定律时，U、I、R 必须对应同一段导体；电阻一定时，电流与电压成正比。"
      };
    },
    /* 3. P = UI 与变形 */
    function (r, lv) {
      var U = r.pick([2, 3, 6, 9, 12, 24, 36]);
      var I = r.pick([0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 1, 1.5, 2]);
      var P = round(U * I, 3);
      var byP = lv >= 3 && r.chance(0.5);
      if (byP) {
        var Ur = U;
        return {
          kp: "o-power", kpName: "电功率",
          stem: "某用电器两端电压 " + Ur + "V，消耗的电功率是 " + nf(P) + "W。通过它的电流是多少？",
          unit: "A", right: I,
          wrongs: [
            { v: round(P * Ur, 3), k: "unit", t: "把功率和电压相乘了；由 P=UI 得 I=P/U" },
            { v: round(Ur / P, 3), k: "concept", t: "公式写反了；I=P/U，不是 U/P" },
            { v: round(P / (Ur * 2), 3), k: "calc", t: "分母多乘了 2，代公式要按 I=P/U 原样代入" }
          ],
          sol: "由 P=UI 得 I=P/U=" + nf(P) + "W÷" + Ur + "V=" + nf(I) + "A。"
        };
      }
      return {
        kp: "o-power", kpName: "电功率",
        stem: "一段导体两端电压 " + U + "V，通过它的电流是 " + nf(I) + "A。它消耗的电功率是多少？",
        unit: "W", right: P,
        wrongs: [
          { v: round(U / I, 3), k: "concept", t: "算成了电阻（U/I）；功率要用 P=UI" },
          { v: round(U + I, 3), k: "unit", t: "把电压和电流相加了，两者单位不同，不能直接相加" },
          { v: round(U * I * 2, 3), k: "calc", t: "多乘了一个 2，代公式时不要凭印象加系数" }
        ],
        sol: "P=UI=" + U + "V×" + nf(I) + "A=" + nf(P) + "W。电功率的三个常用式：P=UI、P=I²R、P=U²/R，已知哪两个量就用最直接的那个。"
      };
    },
    /* 4. 电能与 kW·h */
    function (r, lv) {
      var Pw = r.pick([500, 800, 1000, 1200, 1500, 2000, 2200]);
      var min = r.pick([6, 10, 15, 20, 30, 45, 60, 90, 120]);
      var kWh = round(Pw / 1000 * (min / 60), 4);
      var stem = "一台 " + Pw + "W 的用电器正常工作 " + min + "min，消耗的电能是多少 kW·h？";
      return {
        kp: "o-energy", kpName: "电能与电功",
        stem: stem, unit: "kW·h", right: kWh,
        wrongs: [
          { v: round(Pw * min / 60, 2), k: "unit", t: "功率没换算成 kW：W=Pt 里 P 若用 W（瓦），算出来是 J，不是 kW·h" },
          { v: round(Pw / 1000 * min, 4), k: "unit", t: "时间没换算成小时，直接用分钟乘了；1h=60min" },
          { v: round(Pw / 1000, 3), k: "cond", t: "只写了功率，没有乘工作时间" }
        ],
        sol: "先把单位统一：P=" + nf(round(Pw / 1000, 3)) + "kW，t=" + nf(round(min / 60, 3)) + "h，W=Pt=" + nf(round(Pw / 1000, 3)) + "kW×" + nf(round(min / 60, 3)) + "h=" + nf(kWh) + "kW·h。1kW·h=3.6×10⁶J。"
      };
    },
    /* 5. 电能表转数 */
    function (r, lv) {
      var N = r.pick([600, 1200, 1500, 2000, 2500, 3000, 3600]);
      var rev = r.i(10, 90);
      var min = r.pick([1, 2, 3, 5, 6, 10]);
      var kWh = rev / N;
      var Pw = round(kWh / (min / 60) * 1000, 1);
      var askP = lv >= 2;
      return {
        kp: "o-energy", kpName: "电能表与电功测量",
        stem: "电能表上标着「" + N + "r/(kW·h)」，只让一个用电器工作，观察到 " + min + "min 内表盘转了 " + rev + " 转。" + (askP ? "该用电器的功率约为多少？" : "这段时间内消耗的电能是多少 kW·h？"),
        unit: askP ? "W" : "kW·h",
        right: askP ? Pw : round(kWh, 4),
        wrongs: askP ? [
          { txt: nf(round(kWh, 4)) + "kW·h", k: "cond", t: "只算出了电能，没有除以时间，量还不是功率" },
          { v: round(Pw * 60, 1), k: "unit", t: "时间没换算成小时就把分钟除进去了，结果大了 60 倍" },
          { v: round(Pw / 1000, 1), k: "unit", t: "单位换算错了：按 kW·h 与 h 算出来是 kW，题目要 W，还要乘 1000" }
        ] : [
          { v: rev, k: "unit", t: "把转数直接当成了电能；要除以「每 kW·h 转多少转」" },
          { v: round(rev / N * 60, 4), k: "unit", t: "多乘了 60，电能只与转数有关，不需要时间换算" },
          { v: round(N / rev, 4), k: "concept", t: "把除法做反了：W=转数÷每 kW·h 的转数" }
        ],
        sol: "电能 W=" + rev + "÷" + N + "=" + nf(round(kWh, 4)) + "kW·h。" + (askP ? "t=" + min + "min=" + nf(round(min / 60, 3)) + "h，P=W/t=" + nf(round(kWh, 4)) + "÷" + nf(round(min / 60, 3)) + "≈" + nf(round(Pw / 1000, 3)) + "kW=" + nf(Pw) + "W。" : "1kW·h=3.6×10⁶J。")
      };
    },
    /* 6. 额定功率与实际功率 */
    function (r, lv) {
      var pairs = [[220, 25], [220, 40], [220, 60], [220, 100], [220, 200], [220, 500], [220, 1000], [36, 25], [36, 40], [36, 60], [12, 6], [12, 12], [12, 24], [6, 3], [6, 6]];
      var pr = r.pick(pairs);
      var Ue = pr[0], Pe = pr[1];
      var Rl = round(Ue * Ue / Pe, 2);
      var frac = r.pick([0.5, 0.4, 0.6, 0.8]);
      var Ua = round(Ue * frac, 2);
      var Pa = round(Ua * Ua / Rl, 1);
      var stem = "一只标着「" + Ue + "V " + Pe + "W」的灯泡，灯丝电阻不变。把它接在 " + nf(Ua) + "V 的电源上，它的实际功率是多少？";
      return {
        kp: "o-rated", kpName: "额定功率与实际功率",
        stem: stem, unit: "W", right: Pa,
        wrongs: [
          { v: round(Pe * frac, 1), k: "concept", t: "按电压比例直接折算功率了；实际功率与电压是平方关系，不是正比" },
          { v: Pe, k: "cond", t: "把额定功率当成了实际功率；额定功率只在额定电压下才成立" },
          { v: round(Pe / frac, 1), k: "concept", t: "把电压变小的比例用反了，功率反而变大了" }
        ],
        sol: "先求灯丝电阻（不随电压变）：R=U额²/P额=" + Ue + "²÷" + Pe + "=" + nf(Rl) + "Ω；再算实际功率：P实=U实²/R=" + nf(Ua) + "²÷" + nf(Rl) + "=" + nf(Pa) + "W。也可用 P实/P额=(U实/U额)² 直接比。"
      };
    },
    /* 7. 串联功率比 */
    function (r, lv) {
      var R1 = r.pick([2, 4, 5, 6, 8, 10, 12, 15]);
      var R2 = r.pick([2, 3, 4, 5, 6, 8, 10, 12, 15]);
      if (R1 === R2) R2 = R1 + 3;
      var U = r.pick([6, 9, 12, 18]);
      var P1 = round(U * U * R1 / Math.pow(R1 + R2, 2), 2);
      var P2 = round(U * U * R2 / Math.pow(R1 + R2, 2), 2);
      var askRatio = lv >= 3 && r.chance(0.5);
      if (askRatio) {
        return {
          kp: "o-calc", kpName: "串并联电路的电功率",
          stem: "R1=" + R1 + "Ω 与 R2=" + R2 + "Ω 串联接在 " + U + "V 电源上。R1 与 R2 消耗的电功率之比是多少？",
          rightTxt: R1 + " : " + R2,
          wrongs: [
            { txt: R2 + " : " + R1, k: "concept", t: "串联时电流相同，P=I²R 与电阻成正比；写成反比是并联时的结论" },
            { txt: (R1 * R1) + " : " + (R2 * R2), k: "concept", t: "串联电流相同，功率与电阻成正比，不是与电阻的平方成正比" },
            { txt: "1 : 1", k: "cond", t: "串联只有电流相等，电压和功率都不等；电阻不同功率就不同" }
          ],
          textFB: ["无法比较", "与电压成正比", "与电阻成反比"],
          sol: "串联电路电流处处相等，由 P=I²R 得 P1:P2=R1:R2=" + R1 + ":" + R2 + "。具体值：I=" + nf(round(U / (R1 + R2), 3)) + "A，P1≈" + nf(P1) + "W，P2≈" + nf(P2) + "W，比值一致。"
        };
      }
      return {
        kp: "o-calc", kpName: "串并联电路的电功率",
        stem: "R1=" + R1 + "Ω 与 R2=" + R2 + "Ω 串联接在 " + U + "V 电源上。R1 消耗的电功率是多少？",
        unit: "W", right: P1,
        wrongs: [
          { v: round(U * U / R1, 2), k: "circuit", t: "用了 U²/R1，把 R1 当成了直接接在电源上的唯一电阻；串联时要先求电流" },
          { v: P2, k: "read", t: "算成了 R2 的功率，看错了对象" },
          { v: round(U * U / (R1 + R2), 2), k: "calc", t: "把总功率 U²/(R1+R2) 当成了 R1 的功率" }
        ],
        sol: "先求电流 I=U/(R1+R2)=" + U + "÷(" + R1 + "+" + R2 + ")=" + nf(round(U / (R1 + R2), 3)) + "A；再求 P1=I²R1=" + nf(round(U / (R1 + R2), 3)) + "²×" + R1 + "≈" + nf(P1) + "W。"
      };
    },
    /* 8. 焦耳定律 */
    function (r, lv) {
      var I = r.pick([0.2, 0.3, 0.5, 1, 1.5, 2]);
      var Rv = r.pick([2, 4, 5, 10, 20, 50]);
      var t = r.pick([10, 30, 60, 120, 300]);
      var Q = round(I * I * Rv * t, 1);
      return {
        kp: "o-heat", kpName: "焦耳定律",
        stem: "通过一个 " + Rv + "Ω 的电阻的电流是 " + nf(I) + "A，通电 " + t + "s，产生的热量是多少？",
        unit: "J", right: Q,
        wrongs: [
          { v: round(I * Rv * t, 1), k: "concept", t: "用了 Q=IRt，漏了电流的平方；焦耳定律是 Q=I²Rt" },
          { v: round(I * I * Rv, 1), k: "cond", t: "没有乘通电时间；热量与通电时间成正比" },
          { v: round(I * I * Rv * t * 2, 1), k: "calc", t: "多乘了一个 2，代公式时不要凭印象加系数" }
        ],
        sol: "Q=I²Rt=(" + nf(I) + "A)²×" + Rv + "Ω×" + t + "s=" + nf(Q) + "J。纯电阻电路中 Q 与消耗的电能相等，可用 W=UIt 复核。"
      };
    },
    /* 9. 电热效率 */
    function (r, lv) {
      var P = r.pick([500, 800, 1000, 1500, 2000]);
      var min = r.pick([5, 6, 8, 10, 12, 15, 20]);
      var m = r.pick([0.5, 1, 1.5, 2, 2.5, 3]);
      var t0 = r.pick([20, 25, 30]);
      var dt = r.pick([20, 30, 40, 50, 60, 75]);
      var c = 4200;
      var Qs = round(c * m * dt, 0);
      var W = round(P * min * 60, 0);
      var eff = round(Qs / W * 100, 1);
      if (eff > 100) {
        m = round(m / 2, 2);
        Qs = round(c * m * dt, 0);
        eff = round(Qs / W * 100, 1);
      }
      return {
        kp: "o-heat", kpName: "电热与效率",
        stem: "一台 " + P + "W 的电热水壶正常工作 " + min + "min，把 " + nf(m) + "kg 的水从 " + t0 + "℃ 加热到 " + (t0 + dt) + "℃。水吸收的热量是多少？（c水=4.2×10³J/(kg·℃)）",
        unit: "J", right: Qs,
        wrongs: [
          { v: W, k: "cond", t: "算成了电流做的总功；题目问的是水吸收的热量，要用 Q=cmΔt" },
          { v: round(c * m, 0), k: "cond", t: "漏掉了温度变化 Δt，Q=cmΔt 三个量缺一不可" },
          { v: round(m * dt, 1), k: "kp", t: "漏了比热容 c，忘记水吸热要用 Q=cmΔt" }
        ],
        sol: "Q吸=cmΔt=4.2×10³J/(kg·℃)×" + nf(m) + "kg×" + dt + "℃=" + nf(Qs) + "J。若再问效率：η=Q吸/W总=" + nf(Qs) + "÷(" + P + "W×" + (min * 60) + "s)≈" + nf(eff) + "%。"
      };
    },
    /* 10. 极值/取值范围 */
    function (r, lv) {
      var U = r.pick([6, 9, 12]);
      var R0 = r.pick([5, 10, 15, 20]);
      var Rmax = r.pick([10, 15, 20, 30, 40]);
      var Imax = round(U / R0, 3), Imin = round(U / (R0 + Rmax), 3);
      return {
        kp: "o-calc", kpName: "串并联电路的电功率",
        stem: "电源电压 " + U + "V 保持不变，定值电阻 R0=" + R0 + "Ω 与规格「" + Rmax + "Ω 1A」的滑动变阻器串联。移动滑片，电路中电流的变化范围是多少？",
        rightTxt: nf(Imin) + "A ~ " + nf(Imax) + "A",
        wrongs: [
          { txt: nf(Imax) + "A ~ " + nf(round(U / (R0 + Rmax) + 0.1, 3)) + "A", k: "circuit", t: "把范围的上限和下限搞反了：滑片阻值为 0 时电流最大，阻值最大时电流最小" },
          { txt: "0A ~ " + nf(Imax) + "A", k: "cond", t: "滑动变阻器接入最大阻值时电流最小但不为零，电路始终是通路的" },
          { txt: nf(round(U / Rmax, 3)) + "A ~ " + nf(round(U / R0, 3)) + "A", k: "circuit", t: "最小电流也要把定值电阻算进总阻值，总电阻是 R0+R滑" }
        ],
        textFB: ["0A ~ 1A", "无法确定", "随滑片位置均匀变化"],
        sol: "滑片使接入阻值为 0 时电流最大：I大=U/R0=" + U + "÷" + R0 + "=" + nf(Imax) + "A；接入最大阻值 " + Rmax + "Ω 时电流最小：I小=U/(R0+R滑)=" + U + "÷(" + R0 + "+" + Rmax + ")=" + nf(Imin) + "A。还要核对变阻器允许的最大电流 1A：本题最大电流 " + (Imax <= 1 ? "未超过，取值有效。" : "超过 1A，实际电流上限应为 1A。")
      };
    }
  ];

  window.PHY.GEN = window.PHY.GEN || {};
  window.PHY.GEN.circuit = CIRCUIT;
  window.PHY.GEN.ohm = OHM;
  window.PHY.PER = PER;
  window.PHY._mk = make;
})();