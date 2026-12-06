/* 中考化学专项练习 · 程序化题库 A（元素与化学用语 / 物质构成与微粒 / 化学方程式 / 空气与氧气）
 * 设计要点：
 *   1) 题面数值全部由代码算出，正确项与干扰项都不手抄，避免答案写错；
 *   2) 每个干扰项自带错因键与「具体错在哪一步」的说明；
 *   3) 同一模板按难度调参（难度只改变量级、步数与陷阱），保证 4 档递进。
 */
(function () {
  "use strict";

  var CHM = window.CHM = window.CHM || { questions: [] };
  var PER = 500;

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
  function round(x, d) {
    var m = Math.pow(10, d == null ? 2 : d);
    return Math.round(x * m) / m;
  }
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
  function pc(x) { return nf(round(x, 1)) + "%"; }

  /* ---------------- 相对原子质量与化学式解析 ---------------- */
  var AM = { H: 1, C: 12, N: 14, O: 16, Na: 23, Mg: 24, Al: 27, Si: 28, P: 31, S: 32, Cl: 35.5, K: 39, Ca: 40, Mn: 55, Fe: 56, Cu: 64, Zn: 65, Ag: 108, Ba: 137 };
  function parseF(f) {
    var n = {}, M = 0, re = /([A-Z][a-z]?)(\d*)/g, m;
    while ((m = re.exec(f))) {
      var el = m[1];
      if (AM[el] == null) return null;
      var c = m[2] ? parseInt(m[2], 10) : 1;
      n[el] = (n[el] || 0) + c;
      M += AM[el] * c;
    }
    if (!M) return null;
    return { n: n, M: round(M, 2) };
  }
  function wOf(f, el) {
    var p = parseF(f);
    if (!p || !p.n[el]) return null;
    return round(p.n[el] * AM[el] / p.M * 100, 1);
  }
  function massIn(f, el, mass) {
    var p = parseF(f);
    if (!p || !p.n[el]) return null;
    return round(mass * p.n[el] * AM[el] / p.M, 1);
  }
  function massBy(f, el, mass) {
    var p = parseF(f);
    if (!p || !p.n[el]) return null;
    return round(mass * p.M / (p.n[el] * AM[el]), 1);
  }
  function sumAtoms(f) {
    var p = parseF(f), s = 0;
    if (!p) return null;
    for (var k in p.n) s += p.n[k];
    return s;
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
      cands.push({ txt: txt, k: w.k || "kp", t: w.t || "答案与题目条件不符，回到定义重新推一遍" });
    }
    if (typeof cfg.right === "number" && isFinite(cfg.right) && cfg.right !== 0) {
      var fb = [cfg.right * 2, cfg.right / 2, cfg.right + 1, cfg.right * 10, cfg.right / 10];
      for (var f = 0; f < fb.length; f++) {
        if (!isFinite(fb[f]) || round(fb[f], 3) === round(cfg.right, 3)) continue;
        cands.push({ txt: nf(fb[f]) + unit, k: "calc", t: "这个数值与题目给的量级不匹配，属于计算时算错了" });
      }
    } else if (/^\d+(\.\d+)?%$/.test(rightTxt)) {
      var pv = parseFloat(rightTxt);
      var pf = [round(pv / 2, 1), round(pv * 2, 1), round(100 - pv, 1), round(pv + 10, 1)];
      for (var pf2 = 0; pf2 < pf.length; pf2++) {
        if (pf[pf2] <= 0 || pf[pf2] >= 100) continue;
        cands.push({ txt: pc(pf[pf2]), k: "calc", t: "换算百分数时分子或分母算错了一位，注意「部分÷整体」再乘 100%" });
      }
    } else if (/^\d+:\d+$/.test(rightTxt)) {
      var pr = rightTxt.split(":");
      cands.push({ txt: pr[1] + ":" + pr[0], k: "read", t: "两个量的先后顺序反了，题目问的顺序要看清" });
      cands.push({ txt: (parseInt(pr[0], 10) + 1) + ":" + pr[1], k: "calc", t: "系数读取时多算了一个，回到化学式或方程式核对" });
    } else {
      var tf = cfg.textFB || ["与题目现象不符", "把条件当成了结论", "方向或对象判断反了"];
      for (var q = 0; q < tf.length; q++) cands.push({ txt: tf[q], k: "read", t: "这个判断和题目给出的信息对不上，属于把现象和结论搞混" });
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

  CHM._u = { AM: AM, parseF: parseF, wOf: wOf, massIn: massIn, massBy: massBy, sumAtoms: sumAtoms, round: round, nf: nf, pc: pc, hashStr: hashStr, rng: rng, R: R, make: make, PER: PER };

  /* 可计算的化学式（不含括号，便于解析） */
  var COMP = [
    ["H2O", "O"], ["H2O", "H"], ["CO2", "C"], ["CO2", "O"], ["CO", "C"], ["CO", "O"],
    ["Fe2O3", "Fe"], ["Fe2O3", "O"], ["Fe3O4", "Fe"], ["FeO", "Fe"], ["CuO", "Cu"], ["MgO", "Mg"],
    ["CaO", "Ca"], ["Al2O3", "Al"], ["SO2", "S"], ["SO3", "S"], ["P2O5", "P"], ["SiO2", "Si"],
    ["CaCO3", "Ca"], ["CaCO3", "C"], ["Na2CO3", "Na"], ["Na2CO3", "C"], ["NaHCO3", "Na"], ["NaHCO3", "C"],
    ["KMnO4", "Mn"], ["KMnO4", "O"], ["KClO3", "Cl"], ["KClO3", "O"], ["KCl", "K"], ["NaCl", "Na"],
    ["NaOH", "Na"], ["KOH", "K"], ["H2SO4", "S"], ["H2SO4", "O"], ["HNO3", "N"], ["NH4NO3", "N"],
    ["CH4", "C"], ["C2H5OH", "C"], ["C6H12O6", "C"], ["CuSO4", "Cu"], ["ZnSO4", "Zn"], ["FeSO4", "Fe"],
    ["AgNO3", "Ag"], ["BaCl2", "Ba"], ["K2SO4", "K"], ["NaNO3", "N"], ["Na2SO4", "Na"], ["NH4Cl", "N"],
    ["CaCl2", "Ca"], ["MgCl2", "Mg"], ["AlCl3", "Al"], ["FeCl3", "Fe"], ["CuCl2", "Cu"], ["ZnCl2", "Zn"]
  ];

  /* 化合价数据：[化学式, 元素, 化合价] */
  var VAL = [
    ["H2O", "O", -2], ["H2O", "H", 1], ["CO2", "C", 4], ["CO", "C", 2], ["SO2", "S", 4], ["SO3", "S", 6],
    ["Fe2O3", "Fe", 3], ["FeO", "Fe", 2], ["Fe3O4", "O", -2], ["CuO", "Cu", 2], ["MnO2", "Mn", 4],
    ["KMnO4", "Mn", 7], ["KClO3", "Cl", 5], ["H2SO4", "S", 6], ["HNO3", "N", 5], ["NH3", "N", -3],
    ["CH4", "C", -4], ["Na2CO3", "C", 4], ["CaCO3", "C", 4], ["Al2O3", "Al", 3], ["ZnO", "Zn", 2],
    ["NaOH", "Na", 1], ["NaCl", "Na", 1], ["HCl", "H", 1], ["P2O5", "P", 5], ["K2SO4", "S", 6],
    ["NaNO3", "N", 5], ["BaSO4", "S", 6], ["MgCl2", "Mg", 2], ["AgNO3", "N", 5], ["K2CO3", "C", 4],
    ["CaCl2", "Ca", 2], ["FeCl3", "Fe", 3], ["CuSO4", "S", 6], ["NH4Cl", "N", -3], ["SiO2", "Si", 4]
  ];

  /* ---------------- 元素与化学用语 ---------------- */
  var ELEMENT = [
    /* 1. 相对原子质量 */
    function (r, lv) {
      var Z = r.i(1, lv <= 2 ? 12 : 20), N = r.i(lv <= 2 ? 0 : 4, lv <= 3 ? 16 : 30);
      var A = Z + N;
      return {
        kp: "e-atom", kpName: "原子构成与相对原子质量",
        stem: "某原子的原子核内有 " + Z + " 个质子和 " + N + " 个中子，这种原子的相对原子质量约为多少？",
        right: A, unit: "",
        wrongs: [
          { v: Z, k: "concept", t: "质子数只是相对原子质量的一部分，还要加上中子数" },
          { v: N, k: "cond", t: "只用中子数算，漏掉了质子对质量的贡献" },
          { v: Z + N + 1, k: "calc", t: "相对原子质量≈质子数+中子数，多加了一个 1" }
        ],
        sol: "电子的质量可以忽略，相对原子质量≈质子数+中子数=" + Z + "+" + N + "=" + A + "。"
      };
    },
    /* 2. 离子的电荷 */
    function (r, lv) {
      var Z = r.i(3, lv <= 2 ? 12 : 20), k = r.i(1, lv <= 2 ? 1 : 3), gain = r.chance(0.5);
      var sign = gain ? "负" : "正";
      var other = gain ? "正" : "负";
      return {
        kp: "e-ion", kpName: "离子符号与电荷",
        stem: "某原子的核电荷数为 " + Z + "，核外电子数也为 " + Z + "。该原子" + (gain ? "得到" : "失去") + " " + k + " 个电子后，形成的离子带什么电荷？",
        rightTxt: k + " 个单位" + sign + "电荷", unit: "",
        textFB: [k + " 个单位" + other + "电荷", "不带电", (k + 1) + " 个单位" + sign + "电荷"],
        wrongs: [
          { txt: k + " 个单位" + other + "电荷", k: "ion", t: "得到电子带负电、失去电子带正电，符号方向写反了" },
          { txt: "不带电", k: "concept", t: "得失电子后质子数与电子数不再相等，不再是中性原子" },
          { txt: (k + 1) + " 个单位" + sign + "电荷", k: "ion", t: "电荷数等于得失电子数，这里多算了一个" }
        ],
        sol: "质子数 " + Z + "，原电子数也是 " + Z + "；" + (gain ? "得到" : "失去") + " " + k + " 个电子后电子数为 " + (gain ? Z + k : Z - k) + "，电子比质子" + (gain ? "多" : "少") + " " + k + " 个，所以带 " + k + " 个单位" + sign + "电荷，写作 " + (gain ? "-" : "+") + k + "。"
      };
    },
    /* 3. 化合价 */
    function (r, lv) {
      var it = r.pick(VAL), f = it[0], el = it[1], v = it[2];
      var txt = (v > 0 ? "+" : "-") + Math.abs(v);
      return {
        kp: "e-val", kpName: "化合价与化学式",
        stem: "在 " + f + " 中，" + el + " 元素的化合价是多少？",
        rightTxt: txt, unit: "",
        wrongs: [
          { txt: (v > 0 ? "-" : "+") + Math.abs(v), k: "formula", t: "正负号写反了，金属与非金属的化合价符号要按「正负代数和为零」判断" },
          { txt: (v > 0 ? "+" : "-") + Math.abs(v + 1), k: "calc", t: "化合价算错了一档，重新列「已知价×原子数之和=0」再解" },
          { txt: (v > 0 ? "+" : "-") + Math.abs(v * 2), k: "formula", t: "把某个元素的化合价当成了整个原子团的化合价" }
        ],
        sol: "设 " + el + " 的化合价为 x，按「化合物中各元素正负化合价代数和为零」列式求解，得 x=" + txt + "。"
      };
    },
    /* 4. 元素质量分数 */
    function (r, lv) {
      var it = r.pick(COMP), f = it[0], el = it[1];
      var w = wOf(f, el);
      if (w == null) return null;
      var p = parseF(f);
      return {
        kp: "e-mass", kpName: "元素质量分数计算",
        stem: f + " 中 " + el + " 元素的质量分数约为多少？",
        rightTxt: pc(w), unit: "",
        wrongs: [
          { txt: pc(round(100 / (p.n[el] || 1), 1)), k: "calc", t: "用 100 除以原子个数算的，质量分数要用「该元素相对原子质量×个数÷相对分子质量」" },
          { txt: pc(round(AM[el] / p.M * 100, 1)), k: "cond", t: "漏乘了原子个数，一个分子里有 " + p.n[el] + " 个 " + el + " 原子" },
          { txt: pc(round(w / 2, 1)), k: "calc", t: "计算时把分母写成了两倍的相对分子质量" }
        ],
        sol: "相对分子质量 = " + p.M + "；" + el + " 的质量分数 = " + AM[el] + "×" + p.n[el] + "÷" + p.M + "×100% ≈ " + pc(w) + "。"
      };
    },
    /* 5. 一定质量化合物中某元素质量 */
    function (r, lv) {
      var it = r.pick(COMP), f = it[0], el = it[1];
      var m = lv <= 2 ? r.i(5, 60) * 2 : r.i(5, 400);
      var g = massIn(f, el, m);
      if (g == null) return null;
      var w = wOf(f, el);
      return {
        kp: "e-mass", kpName: "元素质量分数计算",
        stem: nf(m) + " g " + f + " 中含有多少克 " + el + " 元素？",
        right: g, unit: "g",
        wrongs: [
          { v: round(m * w / 100, 1), k: "calc", t: "把百分数当成了小数直接乘，或小数点位置错了" },
          { v: round(m / (w || 1) * 100, 1), k: "concept", t: "用了「总质量÷质量分数」，方向反了：要求的是部分质量" },
          { v: round(m - g, 1), k: "read", t: "算成了其他元素的质量，题目问的是 " + el + " 元素" }
        ],
        sol: f + " 中 " + el + " 的质量分数 = " + pc(w) + "；" + nf(m) + " g × " + pc(w) + " = " + nf(g) + " g。"
      };
    },
    /* 6. 元素质量比 */
    function (r, lv) {
      var f = r.pick(["H2O", "CO2", "Fe2O3", "CaCO3", "H2SO4", "CH4", "NH4NO3", "Al2O3", "CuSO4", "KMnO4"]);
      var p = parseF(f);
      var ks = [];
      for (var k in p.n) ks.push(k);
      if (ks.length < 2) return null;
      var a = ks[0], b = ks[1];
      var ma = p.n[a] * AM[a], mb = p.n[b] * AM[b];
      var g = (function (x, y) { while (y) { var t = x % y; x = y; y = t; } return x; })(ma, mb);
      var ra = ma / g, rb = mb / g;
      return {
        kp: "e-ratio", kpName: "元素质量比",
        stem: f + " 中 " + a + " 元素与 " + b + " 元素的质量比是多少？",
        rightTxt: ra + ":" + rb, unit: "",
        textFB: [rb + ":" + ra, (p.n[a]) + ":" + (p.n[b]), "无法确定"],
        wrongs: [
          { txt: rb + ":" + ra, k: "read", t: "两个元素的前后顺序搞反了，题目先问的是 " + a },
          { txt: p.n[a] + ":" + p.n[b], k: "concept", t: "用的是原子个数比，质量比要先乘各自的相对原子质量" },
          { txt: ma + ":" + mb, k: "calc", t: "没有约分，比值要求最简整数比" }
        ],
        sol: "质量比 =（原子个数×相对原子质量）之比 = " + p.n[a] + "×" + AM[a] + " : " + p.n[b] + "×" + AM[b] + " = " + ma + ":" + mb + " = " + ra + ":" + rb + "。"
      };
    },
    /* 7. 核外电子数与离子 */
    function (r, lv) {
      var Z = r.i(3, lv <= 2 ? 12 : 20), k = r.i(1, lv <= 2 ? 1 : 2), gain = r.chance(0.5);
      var e = gain ? Z + k : Z - k;
      return {
        kp: "e-ion", kpName: "离子符号与电荷",
        stem: "某离子由核电荷数为 " + Z + " 的原子" + (gain ? "得到 " + k + " 个电子" : "失去 " + k + " 个电子") + "形成，该离子的核外电子数是多少？",
        right: e, unit: "",
        wrongs: [
          { v: Z, k: "concept", t: "形成离子后电子数已经改变，不再是原来的 " + Z + " 个" },
          { v: gain ? Z - k : Z + k, k: "ion", t: "得到电子电子数增加、失去电子电子数减少，方向弄反了" },
          { v: Z + k, k: "calc", t: "不论得失都加上 k，只对得到电子成立" }
        ],
        sol: (gain ? "得到" : "失去") + " " + k + " 个电子，核外电子数 = " + Z + (gain ? "+" : "-") + k + " = " + e + "。"
      };
    }
  ];

  /* ---------------- 物质构成与微粒 ---------------- */
  var PARTICLE = [
    /* 1. 相对分子质量 */
    function (r, lv) {
      var it = r.pick(COMP), f = it[0];
      var p = parseF(f);
      return {
        kp: "p-mr", kpName: "相对分子质量",
        stem: f + " 的相对分子质量是多少？",
        right: p.M, unit: "",
        wrongs: [
          { v: round(p.M - AM[it[1]], 1), k: "cond", t: "漏掉了某个原子的相对原子质量，按化学式逐个加一遍" },
          { v: SumNoDigits(f), k: "concept", t: "把元素符号后的数字当成了下标以外的东西，数字表示原子个数要乘上去" },
          { v: round(p.M * 2, 1), k: "calc", t: "把相对分子质量多乘了一倍" }
        ],
        sol: "相对分子质量 = 各元素相对原子质量×原子个数之和：按 " + f + " 逐个相加得 " + p.M + "。"
      };
    },
    /* 2. 一个分子中的原子总数 */
    function (r, lv) {
      var it = r.pick(COMP), f = it[0];
      var s = sumAtoms(f);
      return {
        kp: "p-count", kpName: "分子中的原子个数",
        stem: "一个 " + f + " 分子中共含有多少个原子？",
        right: s, unit: "个",
        wrongs: [
          { v: Object.keys(parseF(f).n).length, k: "concept", t: "这是元素的种类数，题目问的是一个分子里原子的总个数" },
          { v: s + 1, k: "calc", t: "数错了一个，按化学式里的下标逐个累加" },
          { v: round(s / 2, 1), k: "calc", t: "把原子总数除以了 2，没有依据" }
        ],
        sol: f + " 中每种元素符号右下角的数字相加即为原子总数，等于 " + s + " 个。"
      };
    },
    /* 3. 原子个数比 */
    function (r, lv) {
      var f = r.pick(["H2O", "CO2", "CH4", "C2H5OH", "H2SO4", "NH4NO3", "CaCO3", "Fe2O3", "Al2O3", "Na2CO3"]);
      var p = parseF(f), ks = [];
      for (var k in p.n) ks.push(k);
      if (ks.length < 2) return null;
      var a = ks[0], b = ks[1];
      return {
        kp: "p-count", kpName: "分子中的原子个数",
        stem: f + " 中 " + a + " 原子与 " + b + " 原子的个数比是多少？",
        rightTxt: p.n[a] + ":" + p.n[b], unit: "",
        textFB: [p.n[b] + ":" + p.n[a], (p.n[a] * AM[a]) + ":" + (p.n[b] * AM[b]), "无法确定"],
        wrongs: [
          { txt: p.n[b] + ":" + p.n[a], k: "read", t: "顺序反了，题目先问 " + a },
          { txt: (p.n[a] * AM[a]) + ":" + (p.n[b] * AM[b]), k: "concept", t: "这是质量比，题目问的是原子个数比" },
          { txt: p.n[a] + 1 + ":" + p.n[b], k: "calc", t: "下标读取时多算了一个" }
        ],
        sol: "化学式右下角的数字就是原子个数，" + f + " 中 " + a + ":" + b + " = " + p.n[a] + ":" + p.n[b] + "。"
      };
    },
    /* 4. 质量分数（分子视角） */
    function (r, lv) {
      var it = r.pick(COMP), f = it[0], el = it[1];
      var w = wOf(f, el);
      if (w == null) return null;
      return {
        kp: "p-mass", kpName: "组成元素的质量分数",
        stem: "在 " + f + " 中，" + el + " 元素所占的质量分数约为多少？",
        rightTxt: pc(w), unit: "",
        wrongs: [
          { txt: pc(round(100 - w, 1)), k: "read", t: "算成了其余元素的总质量分数" },
          { txt: pc(round(w / 2, 1)), k: "calc", t: "分子或分母多算了一倍" },
          { txt: pc(round(AM[el] / w, 1)), k: "concept", t: "质量分数不能再用相对原子质量去除，方法用错了" }
        ],
        sol: "质量分数 = 该元素相对原子质量×原子个数 ÷ 相对分子质量 ×100% = " + pc(w) + "。"
      };
    },
    /* 5. 一定质量物质中的元素质量 */
    function (r, lv) {
      var it = r.pick(COMP), f = it[0], el = it[1];
      var m = lv <= 2 ? r.i(4, 40) * 5 : r.i(5, 500);
      var g = massIn(f, el, m);
      var back = massBy(f, el, lv <= 2 ? r.i(2, 20) : r.i(2, 80));
      if (g == null) return null;
      var askBack = lv >= 3 && r.chance(0.4);
      if (askBack) {
        return {
          kp: "p-mass", kpName: "组成元素的质量分数",
          stem: "要得到 " + nf(back) + " g " + el + " 元素，需要 " + f + " 多少克？",
          right: massBy(f, el, back), unit: "g",
          wrongs: [
            { v: round(back * wOf(f, el) / 100, 1), k: "calc", t: "把「元素质量÷质量分数」算成了乘法" },
            { v: round(back * 2, 1), k: "calc", t: "比例式列反或倍数算错" },
            { v: round(back + 10, 1), k: "cond", t: "没有用元素质量分数换算，只做了加减" }
          ],
          sol: "设需要 x g，" + f + " 中 " + el + " 的质量分数为 " + pc(wOf(f, el)) + "，则 x×" + pc(wOf(f, el)) + "=" + nf(back) + " g，x=" + nf(massBy(f, el, back)) + " g。"
        };
      }
      return {
        kp: "p-mass", kpName: "组成元素的质量分数",
        stem: nf(m) + " g " + f + " 中含有 " + el + " 元素多少克？",
        right: g, unit: "g",
        wrongs: [
          { v: round(m * wOf(f, el) / 10, 1), k: "calc", t: "百分数的小数点位置错了" },
          { v: round(m - g, 1), k: "read", t: "算成了该物质中其他元素的质量" },
          { v: round(m / 2, 1), k: "concept", t: "没有按质量分数换算，直接取了一半" }
        ],
        sol: f + " 中 " + el + " 的质量分数 = " + pc(wOf(f, el)) + "；" + nf(m) + " g×" + pc(wOf(f, el)) + "=" + nf(g) + " g。"
      };
    },
    /* 6. 物质由什么微粒构成 */
    function (r, lv) {
      var bank = [
        ["铁", "由原子直接构成", "铁是金属，金属由原子直接构成"],
        ["铜", "由原子直接构成", "铜是金属，金属由原子直接构成"],
        ["金刚石", "由原子直接构成", "金刚石是固态非金属单质，由碳原子直接构成"],
        ["氦气", "由原子直接构成", "稀有气体是单原子分子，直接由原子构成"],
        ["水", "由分子构成", "水是共价化合物，由水分子构成"],
        ["二氧化碳", "由分子构成", "二氧化碳是共价化合物，由二氧化碳分子构成"],
        ["氧气", "由分子构成", "氧气是气态非金属单质，由氧分子（O2）构成"],
        ["氢气", "由分子构成", "氢气是气态非金属单质，由氢分子（H2）构成"],
        ["酒精", "由分子构成", "酒精是共价化合物，由乙醇分子构成"],
        ["氯化钠", "由离子构成", "氯化钠是盐，由钠离子和氯离子构成"],
        ["硫酸铜", "由离子构成", "硫酸铜是盐，由铜离子和硫酸根离子构成"],
        ["氢氧化钠", "由离子构成", "氢氧化钠是碱，由钠离子和氢氧根离子构成"],
        ["碳酸钠", "由离子构成", "碳酸钠是盐，由钠离子和碳酸根离子构成"]
      ];
      var it = bank[r.i(0, bank.length - 1)];
      var right = it[1];
      var wrongs = ["由分子构成", "由原子构成", "由离子构成"].filter(function (x) { return x !== right; });
      return {
        kp: "p-kind", kpName: "物质的微粒构成",
        stem: it[0] + " 是由什么微粒构成的？",
        rightTxt: right, unit: "",
        textFB: [right, "由电子直接构成", "由质子直接构成"],
        wrongs: [
          { txt: wrongs[0], k: "concept", t: "这类物质的构成微粒记混了：金属与固态非金属、稀有气体由原子构成" },
          { txt: wrongs[1], k: "concept", t: "盐、碱等离子化合物由离子构成，气体和多数共价化合物由分子构成" }
        ],
        sol: it[2] + "，所以" + right + "。判断顺序：先看是否金属或稀有气体（原子），再看是否气态非金属单质或共价化合物（分子），最后看盐和碱（离子）。"
      };
    },
    /* 7. 纯净物与混合物 */
    function (r, lv) {
      var pure = ["蒸馏水", "氧气", "二氧化碳", "氯化钠", "铁粉", "碳酸钙", "硫酸铜", "金刚石", "氮气"];
      var mix = ["空气", "食盐水", "矿泉水", "合金", "大理石", "稀盐酸", "自来水", "汽油", "石灰水"];
      var isMix = r.chance(0.5);
      var name = isMix ? r.pick(mix) : r.pick(pure);
      return {
        kp: "p-pure", kpName: "纯净物与混合物",
        stem: name + " 属于下列哪一类？",
        rightTxt: isMix ? "混合物" : "纯净物", unit: "",
        textFB: ["化合物", "单质", "氧化物"],
        wrongs: [
          { txt: isMix ? "纯净物" : "混合物", k: "concept", t: "是否只含一种物质没分清，含两种及以上物质的是混合物" },
          { txt: "单质", k: "concept", t: "单质要求只由一种元素组成，这里不满足" }
        ],
        sol: name + (isMix ? " 中含有两种或两种以上的物质，属于混合物；判断的关键是看它由几种物质组成。" : " 只由一种物质组成，属于纯净物；纯净物可以是单质，也可以是化合物。")
      };
    }
  ];

  function SumNoDigits(f) {
    var s = 0, re = /([A-Z][a-z]?)/g, m;
    while ((m = re.exec(f))) { if (AM[m[1]]) s += AM[m[1]]; }
    return s;
  }

  /* ---------------- 化学方程式与质量守恒 ---------------- */
  var RX = [
    { eq: "2H2+O2=2H2O", sp: [["H2", 2], ["O2", 1], ["H2O", 2]], type: "化合" },
    { eq: "2KClO3=2KCl+3O2", sp: [["KClO3", 2], ["KCl", 2], ["O2", 3]], type: "分解" },
    { eq: "2KMnO4=K2MnO4+MnO2+O2", sp: [["KMnO4", 2], ["O2", 1]], type: "分解" },
    { eq: "2H2O2=2H2O+O2", sp: [["H2O2", 2], ["O2", 1]], type: "分解" },
    { eq: "CaCO3=CaO+CO2", sp: [["CaCO3", 1], ["CaO", 1], ["CO2", 1]], type: "分解" },
    { eq: "C+O2=CO2", sp: [["C", 1], ["O2", 1], ["CO2", 1]], type: "化合" },
    { eq: "S+O2=SO2", sp: [["S", 1], ["O2", 1], ["SO2", 1]], type: "化合" },
    { eq: "4P+5O2=2P2O5", sp: [["P", 4], ["O2", 5], ["P2O5", 2]], type: "化合" },
    { eq: "3Fe+2O2=Fe3O4", sp: [["Fe", 3], ["O2", 2], ["Fe3O4", 1]], type: "化合" },
    { eq: "2Mg+O2=2MgO", sp: [["Mg", 2], ["O2", 1], ["MgO", 2]], type: "化合" },
    { eq: "Fe+2HCl=FeCl2+H2", sp: [["Fe", 1], ["HCl", 2], ["H2", 1]], type: "置换" },
    { eq: "Zn+H2SO4=ZnSO4+H2", sp: [["Zn", 1], ["H2SO4", 1], ["H2", 1]], type: "置换" },
    { eq: "Mg+2HCl=MgCl2+H2", sp: [["Mg", 1], ["HCl", 2], ["H2", 1]], type: "置换" },
    { eq: "Fe+CuSO4=FeSO4+Cu", sp: [["Fe", 1], ["CuSO4", 1], ["Cu", 1]], type: "置换" },
    { eq: "CuO+H2=Cu+H2O", sp: [["CuO", 1], ["H2", 1], ["Cu", 1]], type: "置换" },
    { eq: "NaOH+HCl=NaCl+H2O", sp: [["NaOH", 1], ["HCl", 1], ["NaCl", 1]], type: "复分解" },
    { eq: "2NaOH+H2SO4=Na2SO4+2H2O", sp: [["NaOH", 2], ["H2SO4", 1], ["Na2SO4", 1]], type: "复分解" },
    { eq: "Na2CO3+2HCl=2NaCl+H2O+CO2", sp: [["Na2CO3", 1], ["HCl", 2], ["CO2", 1]], type: "复分解" },
    { eq: "CaCO3+2HCl=CaCl2+H2O+CO2", sp: [["CaCO3", 1], ["HCl", 2], ["CO2", 1]], type: "复分解" },
    { eq: "AgNO3+NaCl=AgCl+NaNO3", sp: [["AgNO3", 1], ["NaCl", 1], ["AgCl", 1]], type: "复分解" },
    { eq: "BaCl2+Na2SO4=BaSO4+2NaCl", sp: [["BaCl2", 1], ["Na2SO4", 1], ["BaSO4", 1]], type: "复分解" },
    { eq: "Fe2O3+3CO=2Fe+3CO2", sp: [["Fe2O3", 1], ["CO", 3], ["Fe", 2]], type: "其他" },
    { eq: "CH4+2O2=CO2+2H2O", sp: [["CH4", 1], ["O2", 2], ["CO2", 1]], type: "其他" },
    { eq: "C2H5OH+3O2=2CO2+3H2O", sp: [["C2H5OH", 1], ["O2", 3], ["CO2", 2]], type: "其他" },
    { eq: "2H2O=2H2+O2", sp: [["H2O", 2], ["H2", 2], ["O2", 1]], type: "分解" },
    { eq: "3CO+Fe2O3=2Fe+3CO2", sp: [["CO", 3], ["Fe2O3", 1], ["CO2", 3]], type: "其他" }
  ];

  function massOf(sp) {
    var p = parseF(sp[0]);
    return p ? round(p.M * sp[1], 2) : null;
  }

  var EQUATION = [
    /* 1. 已给质量求另一物质质量 */
    function (r, lv) {
      var rx = r.pick(RX);
      var a = rx.sp[0], b = rx.sp[1];
      if (!b) return null;
      var m = lv <= 2 ? r.i(2, 40) * 2 : r.i(2, 120);
      var ma = massOf(a), mb = massOf(b);
      if (!ma || !mb) return null;
      var right = round(m * mb / ma, 1);
      return {
        kp: "q-calc", kpName: "依据化学方程式的计算",
        stem: "按 " + rx.eq + " 反应，" + nf(m) + " g " + a[0] + " 完全反应可以生成多少克 " + b[0] + "？",
        right: right, unit: "g",
        wrongs: [
          { v: round(m * parseF(b[0]).M / parseF(a[0]).M, 1), k: "eqn", t: "没有代入方程式中的系数，直接用了相对分子质量之比" },
          { v: round(m * ma / mb, 1), k: "eqn", t: "比例式写反了，把生成物放在了分子上" },
          { v: round(m, 1), k: "concept", t: "质量守恒不等于质量不变，生成物质量由化学计量关系决定" }
        ],
        sol: "设生成 " + b[0] + " 质量为 x。" + rx.eq + " 中 " + a[0] + " 与 " + b[0] + " 的质量比为 " + nf(ma) + ":" + nf(mb) + "，所以 " + nf(m) + "/" + nf(ma) + " = x/" + nf(mb) + "，x=" + nf(right) + " g。"
      };
    },
    /* 2. 已给生成物求反应物 */
    function (r, lv) {
      var rx = r.pick(RX);
      var a = rx.sp[0], b = rx.sp[2] || rx.sp[1];
      if (!b || b === a) return null;
      var m = lv <= 2 ? r.i(4, 40) * 2 : r.i(4, 160);
      var ma = massOf(a), mb = massOf(b);
      if (!ma || !mb) return null;
      var right = round(m * ma / mb, 1);
      return {
        kp: "q-calc", kpName: "依据化学方程式的计算",
        stem: "要制得 " + nf(m) + " g " + b[0] + "，按 " + rx.eq + " 至少需要 " + a[0] + " 多少克？",
        right: right, unit: "g",
        wrongs: [
          { v: round(m * mb / ma, 1), k: "eqn", t: "比例式方向反了，已知的是生成物要求反应物" },
          { v: round(m, 1), k: "concept", t: "以为质量守恒就是反应物质量等于生成物质量，忽略了其他产物" },
          { v: round(m * ma / mb / 2, 1), k: "calc", t: "算完又除以了 2，多了一步没有依据的运算" }
        ],
        sol: "设需要 " + a[0] + " 为 x g。由 " + rx.eq + " 得质量比 " + nf(ma) + ":" + nf(mb) + "，x/" + nf(ma) + " = " + nf(m) + "/" + nf(mb) + "，x=" + nf(right) + " g。"
      };
    },
    /* 3. 质量守恒 */
    function (r, lv) {
      var mA = r.i(4, 60), mB = r.i(4, 60), mC = mA + mB;
      var extra = lv >= 3 ? r.i(5, 30) : 0;
      if (extra) {
        return {
          kp: "q-conserve", kpName: "质量守恒定律",
          stem: "密闭容器中 A 与 B 恰好完全反应生成 C 和 D。已知参加反应的 A 为 " + mA + " g、B 为 " + mB + " g，生成 C 为 " + (mC - extra) + " g，则生成 D 多少克？",
          right: mC - (mC - extra), unit: "g",
          wrongs: [
            { v: mA + mB, k: "cond", t: "这里生成了两种物质，C+D 的总质量才等于 A+B" },
            { v: mC - extra - mA, k: "cond", t: "减错了对象，应该用反应物总质量减去 C 的质量" },
            { v: mC, k: "calc", t: "把反应物总质量直接当作 D 的质量" }
          ],
          sol: "由质量守恒：mA+mB=mC+mD，即 " + mA + "+" + mB + "=" + (mC - extra) + "+mD，解得 mD=" + extra + " g。"
        };
      }
      return {
        kp: "q-conserve", kpName: "质量守恒定律",
        stem: "密闭容器中 A 与 B 恰好完全反应只生成 C。参加反应的 A 为 " + mA + " g、B 为 " + mB + " g，生成 C 多少克？",
        right: mC, unit: "g",
        wrongs: [
          { v: Math.abs(mB - mA), k: "concept", t: "质量守恒是相加，不是相减" },
          { v: mA, k: "cond", t: "只算了 A 的质量，漏掉了参加反应的 B" },
          { v: mC + 1, k: "calc", t: "加法进位上错了，反应物总质量是 " + mA + "+" + mB + "，重新相加一遍" }
        ],
        sol: "由质量守恒定律，生成物总质量等于参加反应的反应物总质量：" + mA + "+" + mB + "=" + mC + " g。"
      };
    },
    /* 4. 反应类型 */
    function (r, lv) {
      var rx = r.pick(RX);
      if (rx.type === "其他") return null;
      return {
        kp: "q-type", kpName: "化学反应类型",
        stem: "反应 " + rx.eq + " 属于哪种基本反应类型？",
        rightTxt: rx.type + "反应", unit: "",
        textFB: ["化合反应", "分解反应", "置换反应"],
        wrongs: [
          { txt: ["化合", "分解", "置换", "复分解"].filter(function (x) { return x !== rx.type; })[0] + "反应", k: "concept", t: "反应物与生成物的种类数没数清，先把「一变多、多变一、单换单、双交换」对上" },
          { txt: ["化合", "分解", "置换", "复分解"].filter(function (x) { return x !== rx.type; })[1] + "反应", k: "concept", t: "把两种反应类型记混了，注意反应物里有没有单质" }
        ],
        sol: "该反应的反应物与生成物种类符合「" + rx.type + "反应」的特征，因此属于" + rx.type + "反应。"
      };
    },
    /* 5. 化学方程式的意义（质量比） */
    function (r, lv) {
      var rx = r.pick(RX);
      var a = rx.sp[0], b = rx.sp[1];
      if (!b) return null;
      var ma = massOf(a), mb = massOf(b);
      if (!ma || !mb) return null;
      var g = (function (x, y) { while (y) { var t = x % y; x = y; y = t; } return x; })(Math.round(ma * 10), Math.round(mb * 10));
      var ra = Math.round(ma * 10) / g, rb = Math.round(mb * 10) / g;
      return {
        kp: "q-mean", kpName: "化学方程式的意义",
        stem: "从 " + rx.eq + " 可以读出，" + a[0] + " 与 " + b[0] + " 的质量比是多少？",
        rightTxt: ra + ":" + rb, unit: "",
        textFB: [rb + ":" + ra, a[1] + ":" + b[1], "无法确定"],
        wrongs: [
          { txt: a[1] + ":" + b[1], k: "eqn", t: "这是化学计量数之比（微粒个数比），质量比要乘相对分子质量" },
          { txt: rb + ":" + ra, k: "read", t: "顺序反了，题目先问 " + a[0] },
          { txt: Math.round(ma) + ":" + Math.round(mb), k: "calc", t: "没有约成最简整数比" }
        ],
        sol: "质量比 =（系数×相对分子质量）之比 = " + a[1] + "×" + parseF(a[0]).M + " : " + b[1] + "×" + parseF(b[0]).M + " = " + nf(ma) + ":" + nf(mb) + " = " + ra + ":" + rb + "。"
      };
    },
    /* 6. 催化剂 */
    function (r, lv) {
      var m = r.i(2, 60), half = lv >= 3;
      return {
        kp: "q-cat", kpName: "催化剂与反应条件",
        stem: "用 " + m + " g 过氧化氢溶液制氧气，加入少量二氧化锰后，最终得到的氧气质量与不加相比会怎样？",
        rightTxt: "相同（二氧化锰只加快反应速率）", unit: "",
        textFB: ["增多", "减少", "无法判断"],
        wrongs: [
          { txt: "增多，因为二氧化锰也分解放出氧气", k: "concept", t: "催化剂只改变速率，本身质量和化学性质在反应前后都不变，不产生额外氧气" },
          { txt: "减少，因为二氧化锰占了一部分质量", k: "concept", t: "催化剂不消耗反应物，氧气总量由过氧化氢的量决定" }
        ],
        sol: "二氧化锰是催化剂，只加快过氧化氢分解速率，反应前后质量和化学性质不变，因此氧气总量由 " + m + " g 溶液中过氧化氢的量决定，与是否加催化剂无关。"
      };
    },
    /* 7. 方程式书写正误 */
    function (r, lv) {
      var bank = [
        ["2H2+O2=2H2O（漏写点燃）", "缺少反应条件「点燃」"],
        ["H2+O2=H2O", "没有配平，两边原子个数不相等"],
        ["2KClO3=2KCl+3O2", "缺少反应条件「MnO2 催化、加热」"],
        ["Fe+O2=Fe3O4", "没有配平"],
        ["CaCO3=CaO+CO2↑", "反应条件应为高温，且常温下不分解"],
        ["2H2O2=2H2O+O2", "缺少催化剂条件，气体符号在溶液中可不标但条件必须写"],
        ["Zn+H2SO4=ZnSO4+H2↑", "书写正确，无需修改"],
        ["NaOH+HCl=NaCl+H2O", "书写正确，无需修改"]
      ];
      var it = r.pick(bank);
      var ok = it[1].indexOf("正确") >= 0;
      return {
        kp: "q-write", kpName: "化学方程式的书写",
        stem: "化学方程式「" + it[0] + "」的问题是什么？",
        rightTxt: it[1], unit: "",
        textFB: ["没有配平", "缺少反应条件", "生成物写错了"],
        wrongs: [
          { txt: ok ? "没有配平" : "书写正确，无需修改", k: "eqn", t: "检查顺序应是：反应物生成物是否写对→是否配平→条件是否齐全→气体沉淀符号" },
          { txt: ok ? "缺少反应条件" : "反应物或生成物写错了", k: "eqn", t: "把问题类型判断错了，逐项核对四项内容" }
        ],
        sol: "按「写对物质→配平→补条件→标↑↓」四步检查：" + it[1] + "。"
      };
    }
  ];

  /* ---------------- 空气、氧气与燃烧 ---------------- */
  var OXYGEN = [
    /* 1. 空气中氧气体积 */
    function (r, lv) {
      var V = lv <= 2 ? r.i(2, 40) * 5 : r.i(2, 120) * 5;
      var right = round(V * 0.21, 1);
      return {
        kp: "o-air", kpName: "空气的组成",
        stem: "常温常压下 " + V + " L 空气中约含氧气多少升？（氧气约占空气体积的 21%）",
        right: right, unit: "L",
        wrongs: [
          { v: round(V * 0.78, 1), k: "concept", t: "78% 是氮气的体积分数，问的是氧气" },
          { v: round(V * 0.01, 1), k: "concept", t: "1% 是稀有气体等其它成分，氧气占 21%" },
          { v: round(V * 0.21 * 2, 1), k: "calc", t: "多乘了一个 2，氧气约占空气体积的 21%，用体积直接乘 21% 即可" }
        ],
        sol: "氧气约占空气体积的 21%，" + V + " L×21% = " + nf(right) + " L。"
      };
    },
    /* 2. 燃烧耗氧 */
    function (r, lv) {
      var bank = [
        ["C", "C+O2=CO2", 12, 32], ["S", "S+O2=SO2", 32, 32], ["P", "4P+5O2=2P2O5", 124, 160],
        ["Mg", "2Mg+O2=2MgO", 48, 32], ["Fe", "3Fe+2O2=Fe3O4", 168, 64], ["H2", "2H2+O2=2H2O", 4, 32]
      ];
      var it = r.pick(bank);
      var m = lv <= 2 ? r.i(1, 36) : r.i(1, 90);
      var right = round(m * it[3] / it[2], 1);
      return {
        kp: "o-burn", kpName: "燃烧与耗氧量计算",
        stem: nf(m) + " g " + it[0] + " 完全燃烧，需要消耗氧气多少克？（" + it[1] + "）",
        right: right, unit: "g",
        wrongs: [
          { v: round(m, 1), k: "concept", t: "以为消耗氧气质量与可燃物质量相等，实际要按方程式质量比算" },
          { v: round(m * it[2] / it[3], 1), k: "eqn", t: "比例式写反了，把可燃物与氧气的质量比颠倒了" },
          { v: round(m * it[3] / it[2] / 2, 1), k: "eqn", t: "配平系数没有正确代入，氧气的计量数用错了" }
        ],
        sol: "由 " + it[1] + " 可知可燃物与氧气的质量比为 " + it[2] + ":" + it[3] + "，设需氧气 x g：x = " + nf(m) + "×" + it[3] + "÷" + it[2] + " = " + nf(right) + " g。"
      };
    },
    /* 3. 制氧计算 */
    function (r, lv) {
      var bank = [
        ["2KClO3=2KCl+3O2", "KClO3", 245, 96], ["2KMnO4=K2MnO4+MnO2+O2", "KMnO4", 316, 32],
        ["2H2O2=2H2O+O2", "H2O2", 68, 32]
      ];
      var it = r.pick(bank);
      var m = lv <= 2 ? r.i(1, 40) : r.i(1, 90);
      var right = round(m * it[3] / it[2], 1);
      return {
        kp: "o-prep", kpName: "氧气的实验室制法",
        stem: "实验室用 " + it[1] + " 制氧气，理论上 " + nf(m) + " g " + it[1] + " 完全分解可得氧气多少克？（" + it[0] + "）",
        right: right, unit: "g",
        wrongs: [
          { v: round(m * it[2] / it[3], 1), k: "eqn", t: "比例式方向反了，已知反应物求生成物" },
          { v: round(m, 1), k: "concept", t: "质量守恒不等于质量不变，还有其它产物" },
          { v: round(m * it[3] / it[2] * 2, 1), k: "eqn", t: "氧气系数用错，注意配平后的系数是 3 或 1" }
        ],
        sol: "设生成氧气 x g，由 " + it[0] + " 得质量比 " + it[2] + ":" + it[3] + "，x=" + nf(m) + "×" + it[3] + "÷" + it[2] + "=" + nf(right) + " g。"
      };
    },
    /* 4. 燃烧条件 */
    function (r, lv) {
      var bank = [
        ["用嘴吹灭蜡烛", "使温度降到着火点以下"],
        ["用锅盖盖灭油锅着火", "隔绝氧气"],
        ["森林火灾砍出隔离带", "移走可燃物"],
        ["用水浇灭木材火堆", "使温度降到着火点以下"],
        ["用沙土扑灭少量酒精燃烧", "隔绝氧气"],
        ["关闭燃气灶阀门灭火", "移走可燃物"]
      ];
      var it = r.pick(bank);
      return {
        kp: "o-cond", kpName: "燃烧条件与灭火原理",
        stem: it[0] + " 的灭火原理是什么？",
        rightTxt: it[1], unit: "",
        textFB: ["隔绝氧气", "移走可燃物", "使温度降到着火点以下"],
        wrongs: [
          { txt: it[1] === "隔绝氧气" ? "移走可燃物" : "隔绝氧气", k: "concept", t: "把灭火的三个途径混了：清可燃物、隔氧气、降温" },
          { txt: it[1] === "使温度降到着火点以下" ? "降低着火点" : "使温度降到着火点以下", k: "concept", t: "着火点是物质本身的属性，只能降温到着火点以下，不能降低着火点" }
        ],
        sol: it[0] + " 的做法对应「" + it[1] + "」这一途径。"
      };
    },
    /* 5. 空气成分与污染 */
    function (r, lv) {
      var bank = [
        ["空气中体积分数最大的气体", "氮气", ["氧气", "二氧化碳", "稀有气体"]],
        ["空气中约占 0.94% 的气体", "稀有气体", ["氮气", "氧气", "二氧化碳"]],
        ["植物光合作用的主要原料气体之一", "二氧化碳", ["氮气", "稀有气体", "水蒸气"]],
        ["下列不属于空气污染物的是", "二氧化碳", ["二氧化硫", "二氧化氮", "可吸入颗粒物"]],
        ["造成酸雨的主要气体是", "二氧化硫", ["二氧化碳", "氮气", "氧气"]],
        ["臭氧层破坏与下列物质有关的是", "氟利昂", ["二氧化碳", "氮气", "水蒸气"]]
      ];
      var it = r.pick(bank);
      var right = it[1];
      var wrongs = it[2].filter(function (x) { return x !== right; });
      return {
        kp: "o-air", kpName: "空气的组成",
        stem: it[0] + "是？",
        rightTxt: right, unit: "",
        textFB: wrongs,
        wrongs: [
          { txt: wrongs[0], k: "kp", t: "这是空气组成与污染的常见结论，记混了要成对记（如 78% 氮气、21% 氧气）" },
          { txt: wrongs[1], k: "read", t: "题目问的对象看错了，注意「最大」「污染物」「酸雨」这些限定词" }
        ],
        sol: "空气成分按体积：氮气 78%、氧气 21%、稀有气体 0.94%、二氧化碳 0.03%；" + it[0].replace("是？", "") + "对应 " + right + "。"
      };
    },
    /* 6. 燃烧现象 */
    function (r, lv) {
      var bank = [
        ["铁丝在氧气中燃烧", "火星四射，生成黑色固体"],
        ["硫在氧气中燃烧", "发出明亮的蓝紫色火焰"],
        ["木炭在氧气中燃烧", "发出白光，生成使石灰水变浑浊的气体"],
        ["红磷在空气中燃烧", "产生大量白烟"],
        ["镁条在空气中燃烧", "发出耀眼白光，生成白色固体"],
        ["氢气在空气中燃烧", "产生淡蓝色火焰"]
      ];
      var it = r.pick(bank);
      return {
        kp: "o-pheno", kpName: "燃烧现象的描述",
        stem: it[0] + " 的现象是？",
        rightTxt: it[1], unit: "",
        textFB: ["产生大量白烟", "发出蓝紫色火焰", "火星四射"],
        wrongs: [
          { txt: it[1] === "产生大量白烟" ? "产生大量白雾" : "产生大量白烟", k: "concept", t: "烟是固体小颗粒、雾是液体小液滴，说法不能混" },
          { txt: it[1] === "火星四射，生成黑色固体" ? "火星四射，生成白色固体" : "火星四射，生成黑色固体", k: "read", t: "产物颜色记错了，四氧化三铁是黑色固体" }
        ],
        sol: it[0] + " 的现象是「" + it[1] + "」。"
      };
    },
    /* 7. 空气各成分的体积 */
    function (r, lv) {
      var gases = [["氮气", 0.78], ["氧气", 0.21], ["稀有气体", 0.0094], ["二氧化碳", 0.0003]];
      var it = gases[r.i(0, 3)];
      var V = r.i(2, 120) * 5;
      var right = round(V * it[1], 2);
      return {
        kp: "o-air", kpName: "空气的组成",
        stem: "常温常压下 " + V + " L 空气中约含" + it[0] + "多少升？",
        right: right, unit: "L",
        wrongs: [
          { v: round(V * 0.21, 2), k: "concept", t: "空气里氧气占 21%、氮气占 78%，这里用的体积分数不对应" },
          { v: round(V * 0.78, 2), k: "concept", t: "78% 是氮气，0.94% 是稀有气体，0.03% 是二氧化碳，要对准成分" },
          { v: round(V * it[1] * 10, 2), k: "calc", t: "百分数换算时多乘了 10 倍，0.94% 应写作 0.0094" }
        ],
        sol: "空气按体积计：氮气 78%、氧气 21%、稀有气体 0.94%、二氧化碳 0.03%。" + it[0] + "体积 = " + V + " L×" + (it[1] * 100).toFixed(2).replace(/0+$/, "").replace(/\.$/, "") + "% = " + nf(right) + " L。"
      };
    }
  ];

  window.CHM.GEN = window.CHM.GEN || {};
  window.CHM.GEN.element = ELEMENT;
  window.CHM.GEN.particle = PARTICLE;
  window.CHM.GEN.equation = EQUATION;
  window.CHM.GEN.oxygen = OXYGEN;
  window.CHM.PER = PER;
  window.CHM._mk = make;
})();