/* 程序化题库（C：功与简单机械 + 热与内能 + 声与光 + 题库装配） */
(function () {
  "use strict";

  var PHY = window.PHY = window.PHY || { questions: [] };
  var GEN = window.PHY.GEN = window.PHY.GEN || {};
  var PER = 500;

  function round(x, d) { var m = Math.pow(10, d == null ? 2 : d); return Math.round(x * m) / m; }
  function nf(x) {
    if (x == null || !isFinite(x)) return "—";
    var v = Math.round(x * 1000) / 1000;
    var s = String(v);
    if (s.indexOf(".") >= 0) s = s.replace(/0+$/, "").replace(/\.$/, "");
    if (s === "-0") s = "0";
    return s;
  }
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
  function R(seed) {
    var r = rng(seed);
    return {
      f: r,
      i: function (a, b) { return a + Math.floor(r() * (b - a + 1)); },
      pick: function (arr) { return arr[Math.floor(r() * arr.length)]; },
      chance: function (p) { return r() < p; }
    };
  }

  /* =====================================================================
   * 功、功率与简单机械
   * ===================================================================== */
  var WORK = [
    /* 1. W = Fs */
    function (r, lv) {
      var F = r.pick([10, 20, 25, 30, 40, 50, 60, 80, 100, 200]);
      var s = r.pick([2, 3, 4, 5, 6, 8, 10, 12, 15, 20]);
      var W = round(F * s, 2);
      return {
        kp: "w-work", kpName: "功与做功条件",
        stem: "用 " + F + "N 的水平推力把物体沿力的方向推动了 " + s + "m。这个力做的功是多少？",
        unit: "J", right: W,
        wrongs: [
          { v: round(F / s, 2), k: "concept", t: "公式用反了；W=Fs，不是 F/s" },
          { v: F + s, k: "unit", t: "把力和距离相加了，两者单位不同，不能直接相加" },
          { v: round(W / 1000, 4), k: "unit", t: "换算成了 kJ，题目要 J，还要乘 1000" }
        ],
        sol: "W=Fs=" + F + "N×" + s + "m=" + nf(W) + "J。做功的两个必要条件：有力的作用，且物体在力的方向上移动了距离，两者缺一不可。"
      };
    },
    /* 2. P = W/t */
    function (r, lv) {
      var W = r.pick([1200, 1800, 2400, 3000, 3600, 4800, 6000, 9000, 12000]);
      var t = r.pick([5, 10, 12, 15, 20, 30, 40, 60, 120]);
      var P = round(W / t, 1);
      return {
        kp: "w-power", kpName: "功率",
        stem: "某机器在 " + t + "s 内做了 " + W + "J 的功，它的功率是多少？",
        unit: "W", right: P,
        wrongs: [
          { v: round(W * t, 1), k: "concept", t: "把功和时间相乘了；功率等于功除以时间" },
          { v: round(t / W, 5), k: "concept", t: "公式写反了；P=W/t，不是 t/W" },
          { v: round(P / 1000, 3), k: "unit", t: "算成了 kW，题目要 W，还要乘 1000" }
        ],
        sol: "P=W/t=" + W + "J÷" + t + "s=" + nf(P) + "W。功率表示做功快慢，不表示做功多少。"
      };
    },
    /* 3. P = Fv */
    function (r, lv) {
      var F = r.pick([100, 200, 250, 300, 400, 500, 800, 1000]);
      var v = r.pick([2, 3, 4, 5, 6, 8, 10, 15, 20]);
      var P = round(F * v, 1);
      return {
        kp: "w-power", kpName: "功率与速度",
        stem: "汽车以 " + v + "m/s 的速度匀速行驶，发动机提供的牵引力为 " + F + "N。发动机的输出功率是多少？",
        unit: "W", right: P,
        wrongs: [
          { v: round(P / 1000, 2), k: "unit", t: "算成了 kW，题目要 W；1kW=1000W" },
          { v: round(F / v, 2), k: "concept", t: "公式用反了；P=Fv，不是 F/v" },
          { v: F + v, k: "unit", t: "把力和速度相加了，单位不同不能相加" }
        ],
        sol: "P=Fv=" + F + "N×" + v + "m/s=" + nf(P) + "W。由 P=Fv 可知，功率一定时牵引力与速度成反比，所以汽车上坡要减速增力。"
      };
    },
    /* 4. 杠杆平衡 */
    function (r, lv) {
      var L1 = r.pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1, 1.2, 1.5]);
      var L2 = r.pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1, 1.2, 1.5]);
      if (Math.abs(L2 - L1) < 0.05) L2 = round(L1 + 0.4, 2);
      var F2 = r.pick([20, 30, 40, 50, 60, 80, 100, 120, 200]);
      var F1 = round(F2 * L2 / L1, 2);
      return {
        kp: "w-lever", kpName: "杠杆平衡条件",
        stem: "杠杆平衡时，动力臂为 " + nf(L1) + "m，阻力臂为 " + nf(L2) + "m，阻力为 " + F2 + "N。动力是多少？",
        unit: "N", right: F1,
        wrongs: [
          { v: round(F2 * L1 / L2, 2), k: "concept", t: "力臂用反了；F1L1=F2L2，求 F1 时要用 F2 乘 L2 再除以 L1" },
          { v: round(F2 * L2, 2), k: "cond", t: "只做了 F2×L2，忘了再除以动力臂" },
          { v: round(F2 / 2, 2), k: "cond", t: "用「一半」估算，没有代入具体力臂数据" }
        ],
        sol: "由 F1L1=F2L2 得 F1=F2L2/L1=" + F2 + "×" + nf(L2) + "÷" + nf(L1) + "=" + nf(F1) + "N。省力杠杆的动力臂大于阻力臂。"
      };
    },
    /* 5. 滑轮组拉力 */
    function (r, lv) {
      var n = r.pick([2, 3, 4]);
      var G = r.pick([60, 80, 100, 120, 150, 180, 200, 240, 300, 400, 600]);
      var G动 = r.pick([10, 20, 30, 40, 50]);
      var withDong = lv >= 3;
      var F = withDong ? round((G + G动) / n, 1) : round(G / n, 1);
      return {
        kp: "w-pulley", kpName: "滑轮组",
        stem: "用滑轮组提升重 " + G + "N 的物体，" + (withDong ? "动滑轮重 " + G动 + "N，" : "") + "承担物重的绳子有 " + n + " 段，不计摩擦和绳重。拉力至少是多少？",
        unit: "N", right: F,
        wrongs: [
          { v: round(G * n, 1), k: "concept", t: "把物重乘以绳数了；多股绳分担物重，应是除" },
          { v: withDong ? round(G / n, 1) : round((G + 40) / n, 1), k: "cond", t: withDong ? "漏了动滑轮自身的重力，动滑轮也被一起提升" : "凭印象加了动滑轮重，题目没给这个条件" },
          { v: G, k: "concept", t: "直接把物重当成拉力，忽略了滑轮组分担了力" }
        ],
        sol: (withDong ? "把动滑轮一起算进被提升的总重：G总=" + G + "+" + G动 + "=" + (G + G动) + "N；" : "") + "F=G总/n=" + (withDong ? (G + G动) : G) + "÷" + n + "=" + nf(F) + "N。绳数 n 要数「直接承担物重的绳子段数」，不是滑轮个数。"
      };
    },
    /* 6. 绳端移动距离 */
    function (r, lv) {
      var n = r.pick([2, 3, 4, 5]);
      var h = r.pick([0.5, 1, 1.5, 2, 3, 4, 5]);
      var s = round(n * h, 2);
      return {
        kp: "w-pulley", kpName: "滑轮组",
        stem: "用 " + n + " 段绳子的滑轮组把物体匀速提升 " + nf(h) + "m。绳端移动的距离是多少？",
        unit: "m", right: s,
        wrongs: [
          { v: h, k: "concept", t: "绳端移动距离是物体上升高度的 n 倍，不是相等" },
          { v: round(h / n, 3), k: "concept", t: "除法用反了；省力必然费距离，s=nh" },
          { v: round(n + h, 3), k: "unit", t: "把绳数和高度相加了，两者意义不同" }
        ],
        sol: "s=nh=" + n + "×" + nf(h) + "m=" + nf(s) + "m。滑轮组省力必然费距离，这是功的原理的体现。"
      };
    },
    /* 7. 机械效率（滑轮组） */
    function (r, lv) {
      var n = r.pick([2, 3, 4]);
      var G = r.pick([60, 80, 100, 120, 150, 200, 240, 300]);
      var F = round(G / n / r.pick([0.6, 0.7, 0.75, 0.8, 0.85]), 1);
      var eff = round(G / (n * F) * 100, 1);
      var Wyou = round(G * 1, 1);
      var s = n;
      var Wtot = round(F * s, 1);
      return {
        kp: "w-eff", kpName: "机械效率",
        stem: "用 " + n + " 段绳子的滑轮组把重 " + G + "N 的物体匀速提升 1m，绳端拉力为 " + F + "N。该滑轮组的机械效率约为多少？",
        unit: "%", right: eff,
        wrongs: [
          { v: round(Wtot / Wyou * 100, 1), k: "concept", t: "把效率算反了；η=W有用/W总，一定小于 100%" },
          { v: round(100 - eff, 1), k: "concept", t: "算成了额外功占的比例，效率是有效部分占的比例" },
          { v: 100, k: "cond", t: "认为机械效率可以达到 100%；有摩擦和动滑轮自重，必然存在额外功" }
        ],
        sol: "W有用=Gh=" + G + "N×1m=" + nf(Wyou) + "J；绳端 s=nh=" + n + "m，W总=Fs=" + F + "N×" + n + "m=" + nf(Wtot) + "J；η=W有用/W总=" + nf(Wyou) + "÷" + nf(Wtot) + "≈" + nf(eff) + "%。也可用 η=G/(nF) 直接算。"
      };
    },
    /* 8. 斜面 */
    function (r, lv) {
      var G = r.pick([100, 200, 300, 400, 500, 600, 800]);
      var h = r.pick([0.5, 1, 1.5, 2, 2.5, 3]);
      var L = r.pick([2, 3, 4, 5, 6, 8]);
      var F = r.pick([50, 80, 100, 120, 150, 200, 250, 300]);
      if (F * L <= G * h) F = round(G * h / L * 1.5, 1);
      var Wyou = round(G * h, 1);
      var Wtot = round(F * L, 1);
      var eff = round(Wyou / Wtot * 100, 1);
      var f = round((Wtot - Wyou) / L, 1);
      var askFriction = lv >= 4 && r.chance(0.5);
      if (askFriction) {
        return {
          kp: "w-slope", kpName: "斜面与机械效率",
          stem: "沿长 " + L + "m 的斜面把重 " + G + "N 的物体推上高 " + nf(h) + "m 的顶端，沿斜面向上的推力为 " + F + "N。物体受到的摩擦力是多少？",
          unit: "N", right: f,
          wrongs: [
            { v: F, k: "concept", t: "把推力当成了摩擦力；推力要同时克服重力和摩擦力" },
            { v: round(G * h / L, 1), k: "cond", t: "算的是克服重力沿斜面方向的分量，还要用总功减去有用功后除以斜面长才是摩擦力" },
            { v: round(Wtot - Wyou, 1), k: "cond", t: "得到的是额外功（J），还要除以斜面长度才是摩擦力（N）" }
          ],
          sol: "W总=FL=" + F + "×" + L + "=" + nf(Wtot) + "J，W有用=Gh=" + G + "×" + nf(h) + "=" + nf(Wyou) + "J，W额外=" + nf(Wtot) + "-" + nf(Wyou) + "=" + nf(round(Wtot - Wyou, 1)) + "J。摩擦力 f=W额外/L=" + nf(f) + "N。"
        };
      }
      return {
        kp: "w-slope", kpName: "斜面与机械效率",
        stem: "沿长 " + L + "m 的斜面把重 " + G + "N 的物体匀速拉到高 " + nf(h) + "m 的顶端，拉力为 " + F + "N。该斜面的机械效率约为多少？",
        unit: "%", right: eff,
        wrongs: [
          { v: round(Wtot / Wyou * 100, 1), k: "concept", t: "把效率算反了；η=W有用/W总" },
          { v: round(100 - eff, 1), k: "concept", t: "算成了额外功的比例，不是机械效率" },
          { v: round(F / G * 100, 1), k: "concept", t: "用力的比值代替了功的比值；效率必须用功来算" }
        ],
        sol: "W有用=Gh=" + G + "×" + nf(h) + "=" + nf(Wyou) + "J；W总=FL=" + F + "×" + L + "=" + nf(Wtot) + "J；η=" + nf(Wyou) + "÷" + nf(Wtot) + "≈" + nf(eff) + "%。斜面越陡（h/L 越大）效率越高。"
      };
    },
    /* 9. 做功与否判断 */
    function (r, lv) {
      var items = [
        {
          s: "下列情况中，人对物体做了功的是",
          a: "用力推着购物车沿水平方向前进了一段距离",
          w: [
            ["用力搬石头但没有搬动", "没有移动距离，力不做功"],
            ["提着水桶在水平地面上匀速前进", "提力竖直向上，运动方向水平，力与运动方向垂直，不做功"],
            ["举着杠铃停在头顶不动", "没有位移，不做功"]
          ],
          sol: "做功需要力与沿力方向的位移同时存在。推车前进时推力方向与位移同向，做了功；其余三种情况要么无位移，要么力与位移垂直。"
        },
        {
          s: "关于功率和机械效率，说法正确的是",
          a: "功率大的机械，做功不一定多",
          w: [
            ["机械效率越高，功率越大", "效率与功率是两个不同概念，效率高只说明有用功占比大"],
            ["功率越大，机械效率一定越高", "功率表示做功快慢，与有用功占比无关"],
            ["机械效率可以大于 1", "效率是有用功与总功之比，总有额外功，必然小于 1"]
          ],
          sol: "功率是做功快慢（W/t），机械效率是有用功占总功的比例，两者没有必然联系。功率大的机器可能效率很低。"
        }
      ];
      var it = items[r.i(0, 1)];
      var wrongs = [];
      for (var i = 0; i < it.w.length; i++) wrongs.push({ txt: it.w[i][0], k: "concept", t: it.w[i][1] });
      return {
        kp: "w-work", kpName: "功与做功条件",
        stem: it.s + "？", rightTxt: it.a, wrongs: wrongs,
        textFB: ["只要有力就一定做功", "位移越大做功一定越多", "效率与功率成正比"],
        sol: it.sol
      };
    }
  ];

  /* =====================================================================
   * 热与内能
   * ===================================================================== */
  var HEAT = [
    /* 1. Q = cmΔt */
    function (r, lv) {
      var m = r.pick([0.5, 1, 1.5, 2, 2.5, 3, 4, 5]);
      var dt = r.pick([10, 20, 30, 40, 50, 60, 80]);
      var c = r.pick([4200, 2100, 460, 880, 2400]);
      var sub = c === 4200 ? "水" : (c === 2100 ? "冰" : (c === 460 ? "铁" : (c === 880 ? "铝" : "酒精")));
      var Q = round(c * m * dt, 0);
      return {
        kp: "h-heat", kpName: "热量计算",
        stem: "把 " + nf(m) + "kg 的" + sub + "温度升高 " + dt + "℃，需要吸收多少热量？（c=" + nf(c) + "J/(kg·℃)）",
        unit: "J", right: Q,
        wrongs: [
          { v: round(c * m, 0), k: "cond", t: "漏掉了温度变化 Δt；Q=cmΔt 三个量缺一不可" },
          { v: round(c * dt, 0), k: "cond", t: "漏掉了质量 m；热量与质量成正比" },
          { v: round(m * dt, 1), k: "kp", t: "漏掉了比热容 c，忘记用 Q=cmΔt" }
        ],
        sol: "Q吸=cmΔt=" + nf(c) + "J/(kg·℃)×" + nf(m) + "kg×" + dt + "℃=" + nf(Q) + "J。"
      };
    },
    /* 2. Δt = Q/(cm) */
    function (r, lv) {
      var m = r.pick([0.5, 1, 2, 3, 5]);
      var c = 4200;
      var dt = r.pick([10, 20, 25, 30, 40, 50]);
      var Q = round(c * m * dt, 0);
      var dtr = round(Q / (c * m), 2);
      return {
        kp: "h-heat", kpName: "热量计算",
        stem: "质量为 " + nf(m) + "kg 的水吸收了 " + nf(Q) + "J 的热量，温度升高了多少？（c水=4.2×10³J/(kg·℃)）",
        unit: "℃", right: dtr,
        wrongs: [
          { v: round(Q / c, 1), k: "cond", t: "漏除以质量；Δt=Q/(cm)" },
          { v: round(Q / m, 1), k: "cond", t: "漏除以比热容；Δt=Q/(cm)" },
          { v: round(c * m / Q, 4), k: "concept", t: "公式写反了；Δt=Q/(cm)，不是 cm/Q" }
        ],
        sol: "由 Q=cmΔt 得 Δt=Q/(cm)=" + nf(Q) + "÷(" + nf(c) + "×" + nf(m) + ")=" + nf(dtr) + "℃。"
      };
    },
    /* 3. 求比热容 */
    function (r, lv) {
      var m = r.pick([0.5, 1, 2, 3]);
      var dt = r.pick([10, 20, 30, 40, 50]);
      var c = r.pick([4200, 2100, 880, 460, 2400]);
      var Q = round(c * m * dt, 0);
      return {
        kp: "h-specific", kpName: "比热容",
        stem: "质量为 " + nf(m) + "kg 的某种物质温度升高 " + dt + "℃ 时吸收了 " + nf(Q) + "J 的热量，它的比热容是多少？",
        unit: "J/(kg·℃)", right: c,
        wrongs: [
          { v: round(Q / dt, 1), k: "cond", t: "漏除以质量；c=Q/(mΔt)" },
          { v: round(Q / m, 1), k: "cond", t: "漏除以温度变化；c=Q/(mΔt)" },
          { v: round(m * dt / Q, 6), k: "concept", t: "公式写反了；比热容是 Q 除以 (m·Δt)" }
        ],
        sol: "c=Q/(mΔt)=" + nf(Q) + "÷(" + nf(m) + "×" + dt + ")=" + nf(c) + "J/(kg·℃)。比热容是物质的特性，与质量、温度变化无关。"
      };
    },
    /* 4. Q = mq 燃料放热 */
    function (r, lv) {
      var m = r.pick([0.5, 1, 1.5, 2, 3, 5, 10]);
      var q = r.pick([30000000, 44000000, 46000000, 120000000, 140000000]);
      var name = q === 30000000 ? "焦炭" : (q === 44000000 ? "汽油" : (q === 46000000 ? "柴油" : (q === 120000000 ? "氢气" : "天然气")));
      var Q = round(m * q, 0);
      return {
        kp: "h-engine", kpName: "燃料与热值",
        stem: nf(m) + "kg " + name + "完全燃烧放出多少热量？（q=" + nf(q / 1000000) + "×10⁶J/kg）",
        unit: "J", right: Q,
        wrongs: [
          { v: round(m / q, 10), k: "concept", t: "公式用反了；Q放=mq，不是 m/q" },
          { v: round(q, 0), k: "cond", t: "只写了热值，没有乘燃料质量" },
          { v: round(Q / 1000, 0), k: "unit", t: "换算成了 kJ，题目要 J" }
        ],
        sol: "Q放=mq=" + nf(m) + "kg×" + nf(q) + "J/kg=" + nf(Q) + "J。热值是燃料的特性，与是否完全燃烧无关（完全燃烧时才按此式算）。"
      };
    },
    /* 5. 热机效率 */
    function (r, lv) {
      var W = r.pick([1000, 2000, 3000, 4000, 5000, 6000, 8000]);
      var eff = r.pick([20, 25, 30, 35, 40, 45]);
      var Q = round(W / (eff / 100), 0);
      var askQ = lv >= 3 && r.chance(0.5);
      if (askQ) {
        return {
          kp: "h-engine", kpName: "热机效率",
          stem: "某热机的效率为 " + eff + "%，对外做功 " + nf(W) + "J。它完全燃烧燃料放出的热量是多少？",
          unit: "J", right: Q,
          wrongs: [
            { v: round(W * eff / 100, 0), k: "concept", t: "把效率当成了乘数；W=ηQ放，所以 Q放=W/η" },
            { v: round(W * 100 / eff * 100, 0), k: "unit", t: "百分数换算多乘了 100，η=" + eff + "% 即 " + nf(eff / 100) + "" },
            { v: W, k: "cond", t: "把有用功当成了总热量" }
          ],
          sol: "由 η=W/Q放 得 Q放=W/η=" + nf(W) + "÷" + nf(eff / 100) + "=" + nf(Q) + "J。"
        };
      }
      return {
        kp: "h-engine", kpName: "热机效率",
        stem: "某热机完全燃烧燃料放出 " + nf(Q) + "J 的热量，对外做功 " + nf(W) + "J。它的效率是多少？",
        unit: "%", right: eff,
        wrongs: [
          { v: round(Q / W * 100, 1), k: "concept", t: "把效率算反了；η=W有用/Q放，一定小于 100%" },
          { v: round(100 - eff, 1), k: "concept", t: "算成了损失部分的比例，不是效率" },
          { v: round(W / Q * 1000, 1), k: "unit", t: "百分数换算多乘了，比值乘 100 即可" }
        ],
        sol: "η=W/Q放×100%=" + nf(W) + "÷" + nf(Q) + "×100%≈" + nf(eff) + "%。热机效率总小于 100%，因为有废气带走热量、摩擦损耗等。"
      };
    },
    /* 6. 热平衡（混合） */
    function (r, lv) {
      var m1 = r.pick([0.5, 1, 2]);
      var t1 = r.pick([80, 90, 100]);
      var m2 = r.pick([1, 2, 3, 4]);
      var t2 = r.pick([10, 20, 25, 30]);
      var t = round((m1 * t1 + m2 * t2) / (m1 + m2), 1);
      return {
        kp: "h-heat", kpName: "热平衡计算",
        stem: "把 " + nf(m1) + "kg、" + t1 + "℃ 的热水和 " + nf(m2) + "kg、" + t2 + "℃ 的冷水混合（不计热损失），混合后的温度约为多少？",
        unit: "℃", right: t,
        wrongs: [
          { v: round((t1 + t2) / 2, 1), k: "concept", t: "直接把温度取平均了；质量不同时，混合温度要向质量大的一方偏" },
          { v: round((m1 * t1 - m2 * t2) / (m1 + m2), 1), k: "calc", t: "热量方程里符号弄错了，冷水和热水都是「升温/降温到同一温度」再相加" },
          { v: t1, k: "cond", t: "直接取了热水温度，忽略了冷水吸热" }
        ],
        sol: "不计热损失：c水m1(t1-t)=c水m2(t-t2)，即 m1t1+m2t2=(m1+m2)t，t=(" + nf(m1) + "×" + t1 + "+" + nf(m2) + "×" + t2 + ")÷(" + nf(m1) + "+" + nf(m2) + ")≈" + nf(t) + "℃。"
      };
    },
    /* 7. 物态变化 */
    function (r, lv) {
      var items = [
        { s: "夏天从冰箱里拿出的饮料瓶外壁「出汗」，这是", a: "空气中的水蒸气遇冷液化", w: [["瓶内的水渗出来了", "瓶壁是完好的，水来自空气中的水蒸气"], ["水蒸气凝华", "凝华是气态直接变固态，出汗是液态"], ["水汽化", "汽化是液态变气态，方向相反"]] },
        { s: "冬天窗玻璃内侧出现冰花，这是", a: "室内水蒸气遇冷凝华", w: [["水凝固成冰", "冰花是水蒸气直接变成固态，不是先液化再凝固"], ["室外水蒸气凝华", "冰花在室内一侧，来源是室内水蒸气"], ["水蒸气液化", "液化形成的是小水滴，不是冰晶"]] },
        { s: "用久的白炽灯钨丝变细、玻璃壁变黑，涉及的物态变化是", a: "先升华后凝华", w: [["先汽化后液化", "钨丝是固态直接变气态，属于升华"], ["只有升华", "还要解释玻璃壁变黑，那是钨蒸气凝华"], ["先熔化后凝固", "灯丝工作时温度高但未熔化，是升华"]] },
        { s: "夏天在地上洒水感觉凉快，主要原因是", a: "水蒸发吸热", w: [["水的温度低，直接吸热", "凉快主要来自蒸发吸热，水本身温度并不低"], ["水凝固放热", "凝固放热会让环境更热"], ["水蒸气液化放热", "液化放热同样会变热"]] }
      ];
      var it = items[r.i(0, 3)];
      var wrongs = [];
      for (var i = 0; i < it.w.length; i++) wrongs.push({ txt: it.w[i][0], k: "concept", t: it.w[i][1] });
      return {
        kp: "h-melt", kpName: "物态变化",
        stem: it.s + "？", rightTxt: it.a, wrongs: wrongs,
        textFB: ["与温度无关", "需要放热", "属于化学变化"],
        sol: it.sol + "。六种物态变化里，吸热的是熔化、汽化、升华，放热的是凝固、液化、凝华。"
      };
    },
    /* 8. 内能与改变方式 */
    function (r, lv) {
      var items = [
        { s: "下列现象中，通过做功改变物体内能的是", a: "反复弯折铁丝，弯折处变热", w: [["用热水袋暖手", "热水袋与手之间只发生热量转移，属于热传递，没有做功"], ["晒太阳感到暖和", "热量以辐射方式从太阳传给人体，属于热传递"], ["把冰块放进饮料里降温", "热量从饮料传给冰块，属于热传递，不是做功"]] },
        { s: "关于内能，说法正确的是", a: "一切物体都有内能", w: [["0℃ 的冰块没有内能", "任何温度的物体，分子都在运动，都有内能"], ["内能只与温度有关", "内能还与质量、状态有关"], ["内能可以为负值", "内能是分子动能与势能之和，不能为负"]] },
        { s: "扩散现象说明了什么", a: "分子在不停地做无规则运动", w: [["分子间存在引力", "扩散现象直接说明的是分子在不停地运动，引力要用其他实验说明"], ["分子间存在斥力", "扩散不能说明斥力，斥力通常由压缩困难等现象体现"], ["分子间隙存在但分子静止", "扩散恰恰说明分子在不停地运动，不是静止"]] }
      ];
      var it = items[r.i(0, 2)];
      var wrongs = [];
      for (var i = 0; i < it.w.length; i++) wrongs.push({ txt: it.w[i][0], k: "concept", t: it.w[i][1] });
      return {
        kp: "h-state", kpName: "内能与改变方式",
        stem: it.s + "？", rightTxt: it.a, wrongs: wrongs,
        textFB: ["温度越低内能越大", "内能与机械能是同一个概念", "只有气体有内能"],
        sol: it.sol + "。改变内能有两条途径：做功和热传递，二者在改变内能上是等效的。"
      };
    }
  ];

  /* =====================================================================
   * 声与光
   * ===================================================================== */
  var SOUND = [
    /* 1. 回声测距 */
    function (r, lv) {
      var v = 340;
      var t = r.i(2, 60) / 10;
      var s = round(v * t / 2, 1);
      return {
        kp: "so-sound", kpName: "声音的传播与回声",
        stem: "对着山崖喊一声，经过 " + nf(t) + "s 听到回声。人距山崖大约多远？（声速取 340m/s）",
        unit: "m", right: s,
        wrongs: [
          { v: round(v * t, 1), k: "concept", t: "没有除以 2；声音往返一次，单程距离是总路程的一半" },
          { v: round(t / 2, 2), k: "cond", t: "只把时间除以 2，没有乘声速" },
          { v: round(v / t, 1), k: "concept", t: "公式用反了；s=vt/2" }
        ],
        sol: "声音往返路程 s总=vt=340×" + nf(t) + "=" + nf(round(v * t, 1)) + "m；单程距离 s=s总/2=" + nf(s) + "m。回声测距必须除以 2。"
      };
    },
    /* 2. 雷声与闪电 */
    function (r, lv) {
      var t = r.i(1, 100) / 10;
      var v = 340;
      var s = round(v * t, 0);
      return {
        kp: "so-sound", kpName: "声速与距离",
        stem: "看到闪电后经过 " + nf(t) + "s 才听到雷声，打雷处距人大约多远？（声速取 340m/s，光速极大可忽略传播时间）",
        unit: "m", right: s,
        wrongs: [
          { v: round(t / v, 6), k: "concept", t: "公式用反了；s=vt" },
          { v: round(s / 1000, 2), k: "unit", t: "换算成了 km，题目要 m" },
          { v: round(340 / t, 1), k: "concept", t: "把声速除以时间了，量纲不是距离" }
        ],
        sol: "s=vt=340m/s×" + nf(t) + "s=" + nf(s) + "m。光速约 3×10⁸m/s，传播这段距离的时间可以忽略不计。"
      };
    },
    /* 3. 音调/响度/音色 */
    function (r, lv) {
      var items = [
        { s: "调节吉他弦的松紧，改变的是声音的", a: "音调", w: [["响度", "改变松紧改变的是振动快慢，即音调"], ["音色", "音色由发声体材料和结构决定"], ["传播速度", "声音在同种介质中传播速度不变"]] },
        { s: "「闻其声知其人」，主要依据的是声音的", a: "音色", w: [["音调", "不同人说话音调可能相同，靠音色区分"], ["响度", "响度只反映声音强弱"], ["频率", "频率决定音调，不能区分是谁"]] },
        { s: "用大小不同的力敲同一面鼓，改变的是声音的", a: "响度", w: [["音调", "同一个鼓音调不变"], ["音色", "鼓的材料结构没变，音色不变"], ["传播速度", "响度只反映声音强弱，同种介质中声速不变，敲得再重也不会改变声速"]] },
        { s: "人耳能听到的声音频率范围大约是", a: "20Hz ~ 20000Hz", w: [["1Hz ~ 100Hz", "这个范围太窄，低于人耳可听范围的下限之上部分"], ["20000Hz ~ 100000Hz", "这是超声波范围，人耳听不到"], ["0Hz ~ 20Hz", "这是次声波范围，人耳听不到"]] }
      ];
      var it = items[r.i(0, 3)];
      var wrongs = [];
      for (var i = 0; i < it.w.length; i++) wrongs.push({ txt: it.w[i][0], k: "concept", t: it.w[i][1] });
      return {
        kp: "so-feature", kpName: "声音的三个特性",
        stem: it.s + "？", rightTxt: it.a, wrongs: wrongs,
        textFB: ["振幅", "传播介质", "声源位置"],
        sol: it.sol + "。音调由频率决定，响度由振幅和距离决定，音色由发声体的材料和结构决定。"
      };
    },
    /* 4. 平面镜成像距离 */
    function (r, lv) {
      var d = r.i(5, 100) / 10;
      var move = r.i(1, Math.max(1, Math.round(d * 10) - 3)) / 10;
      var mode = r.i(0, 2);
      if (mode === 0) {
        return {
          kp: "so-reflect", kpName: "平面镜成像",
          stem: "人站在平面镜前 " + nf(d) + "m 处，人与像之间的距离是多少？",
          unit: "m", right: round(2 * d, 2),
          wrongs: [
            { v: d, k: "concept", t: "只算了人到镜的距离；像到镜的距离与人到镜的距离相等，所以要乘 2" },
            { v: round(d / 2, 3), k: "concept", t: "把像距当成了人像距离的一半，像与人是关于镜面对称的" },
            { v: 0, k: "concept", t: "平面镜成的是虚像，像与人不重合" }
          ],
          sol: "平面镜成像时像与物到镜面距离相等，像距=" + nf(d) + "m，人像距离=" + nf(d) + "+" + nf(d) + "=" + nf(round(2 * d, 2)) + "m。像与物等大、左右相反。"
        };
      }
      return {
        kp: "so-reflect", kpName: "平面镜成像",
        stem: "人站在平面镜前 " + nf(d) + "m 处，若人向镜面靠近 " + nf(move) + "m，人与像之间的距离变为多少？",
        unit: "m", right: round(2 * (d - move), 2),
        wrongs: [
          { v: round(2 * d - move, 2), k: "concept", t: "人靠近时像也同步靠近，距离减少量是人移动量的 2 倍" },
          { v: round(d - move, 2), k: "cond", t: "只算了人到镜的新距离，还要乘 2 才是人像距离" },
          { v: round(2 * d, 2), k: "cond", t: "没有考虑人移动后位置的变化" }
        ],
        sol: "人靠近 " + nf(move) + "m 后，人到镜距离=" + nf(round(d - move, 2)) + "m；像到镜距离相同，人像距离=" + nf(round(2 * (d - move), 2)) + "m。像的大小始终不变。"
      };
    },
    /* 5. 反射角 */
    function (r, lv) {
      var ang = r.i(10, 80);
      var inc = 90 - ang;
      return {
        kp: "so-reflect", kpName: "光的反射定律",
        stem: "一束光射到平面镜上，入射光线与镜面的夹角为 " + ang + "°，反射角是多少？",
        unit: "°", right: inc,
        wrongs: [
          { v: ang, k: "concept", t: "入射角是入射光线与法线的夹角，不是与镜面的夹角，要用 90° 减去它" },
          { v: 90, k: "cond", t: "反射角等于入射角，不是固定的 90°" },
          { v: round(ang / 2, 1), k: "calc", t: "没有依据地取了一半；反射角等于入射角" }
        ],
        sol: "入射角=90°-" + ang + "°=" + inc + "°；由反射定律，反射角=入射角=" + inc + "°。法线是过入射点垂直于镜面的直线。"
      };
    },
    /* 6. 折射 */
    function (r, lv) {
      var items = [
        { s: "光从空气斜射入水中时，折射角与入射角的关系是", a: "折射角小于入射角", w: [["折射角大于入射角", "光从光疏介质进入光密介质时，折射角变小"], ["折射角等于入射角", "只有垂直入射时折射角才等于入射角（都为 0°）"], ["无法比较", "两种介质折射率不同，可以比较"]] },
        { s: "插入水中的筷子看起来向上弯折，原因是", a: "光从水中射入空气时发生折射", w: [["光的反射", "反射不会让水中的部分位置看起来改变"], ["光的直线传播", "如果只沿直线传播就不会弯折"], ["光的色散", "色散是白光分解成彩色光，与弯折无关"]] },
        { s: "光垂直射到水面上时，折射角是", a: "0°", w: [["90°", "垂直入射时折射光线不偏折，与法线重合"], ["45°", "没有偏折，不存在 45°"], ["等于入射角的一半", "入射角为 0°，不存在「一半」"]] }
      ];
      var it = items[r.i(0, 2)];
      var wrongs = [];
      for (var i = 0; i < it.w.length; i++) wrongs.push({ txt: it.w[i][0], k: "concept", t: it.w[i][1] });
      return {
        kp: "so-refract", kpName: "光的折射",
        stem: it.s + "？", rightTxt: it.a, wrongs: wrongs,
        textFB: ["折射角恒为 90°", "与介质无关", "折射光线与入射光线在同一直线上"],
        sol: it.sol + "。折射规律：光从空气斜射入水或玻璃时，折射角小于入射角；反之折射角大于入射角。"
      };
    },
    /* 7. 凸透镜焦距范围 */
    function (r, lv) {
      var f = r.i(40, 300) / 10;
      var mode = r.i(0, 2);
      if (mode === 0) {
        var u = round(f * r.pick([2.5, 3, 3.5, 4]), 1);
        return {
          kp: "so-lens", kpName: "凸透镜成像规律",
          stem: "把物体放在凸透镜前 " + nf(u) + "cm 处，在光屏上得到一个倒立、缩小的实像。该凸透镜的焦距可能是多少？",
          unit: "cm", right: f,
          wrongs: [
            { v: round(u / 2, 1), k: "concept", t: "u>2f 才成缩小实像，焦距必须小于 u/2，等于 u/2 时成等大实像" },
            { v: round(u, 1), k: "concept", t: "焦距等于物距时物体在焦点上，不成像" },
            { v: round(u * 1.5, 1), k: "concept", t: "焦距比物距还大，物体就在一倍焦距以内，成虚像" }
          ],
          sol: "成倒立缩小实像的条件是 u>2f，即 f<u/2=" + nf(round(u / 2, 1)) + "cm；同时 u>f 自然满足。选项中只有 " + nf(f) + "cm 满足 f<" + nf(round(u / 2, 1)) + "cm。"
        };
      }
      if (mode === 1) {
        var u2 = round(f * r.pick([1.25, 1.5, 1.75]), 1);
        return {
          kp: "so-lens", kpName: "凸透镜成像规律",
          stem: "物体到凸透镜的距离为 " + nf(u2) + "cm 时，在光屏上得到倒立、放大的实像。该凸透镜的焦距可能是多少？",
          unit: "cm", right: f,
          wrongs: [
            { v: round(u2 * 2, 1), k: "concept", t: "成放大实像要求 f<u<2f，焦距不能大于物距" },
            { v: round(u2, 1), k: "concept", t: "焦距等于物距时物体在焦点上，不成实像" },
            { v: round(u2 / 3, 1), k: "cond", t: "焦距太小则 u>2f，成的是缩小的实像" }
          ],
          sol: "成倒立放大实像的条件是 f<u<2f，即 " + nf(round(u2 / 2, 1)) + "cm<f<" + nf(u2) + "cm。选项中只有 " + nf(f) + "cm 落在该范围内。"
        };
      }
      var u3 = round(f * r.pick([0.5, 0.6, 0.7]), 1);
      return {
        kp: "so-lens", kpName: "凸透镜成像规律",
        stem: "物体放在凸透镜前 " + nf(u3) + "cm 处，透过透镜看到正立、放大的虚像。该凸透镜的焦距可能是多少？",
        unit: "cm", right: f,
        wrongs: [
          { v: round(u3 / 2, 1), k: "concept", t: "成虚像要求 u<f；焦距小于物距时物体在焦点以外，成实像" },
          { v: round(u3, 1), k: "concept", t: "焦距等于物距时物体在焦点上，不成像" },
          { v: round(u3 * 0.8, 1), k: "cond", t: "焦距仍小于物距，物体在焦点以外，不会成正立放大的虚像" }
        ],
        sol: "成正立放大虚像的条件是 u<f，即 f>" + nf(u3) + "cm。选项中只有 " + nf(f) + "cm 满足。放大镜就是这一情况的應用。".replace("應用", "应用")
      };
    },
    /* 8. 眼睛与视力矫正 */
    function (r, lv) {
      var items = [
        { s: "近视眼看不清远处物体，矫正时应该配戴", a: "凹透镜", w: [["凸透镜", "凸透镜会进一步会聚光线，近视眼需要发散光线"], ["平面镜", "平面镜改变光路方向，不能矫正视力"], ["三棱镜", "三棱镜会使光色散，不能矫正近视"]] },
        { s: "远视眼看不清近处物体，矫正时应该配戴", a: "凸透镜", w: [["凹透镜", "凹透镜发散光线，会使远视更严重"], ["平面镜", "平面镜不能改变眼睛的会聚能力"], ["潜望镜", "潜望镜是改变观察位置的装置，不是矫正镜"]] },
        { s: "照相机的镜头相当于一个", a: "凸透镜，成倒立缩小的实像", w: [["凹透镜，成正立缩小的虚像", "凹透镜不能成缩小的实像"], ["平面镜，成等大的虚像", "平面镜成等大虚像，不能成像于底片"], ["凸透镜，成正立放大的虚像", "放大虚像是放大镜的情况，照相机成缩小实像"]] }
      ];
      var it = items[r.i(0, 2)];
      var wrongs = [];
      for (var i = 0; i < it.w.length; i++) wrongs.push({ txt: it.w[i][0], k: "concept", t: it.w[i][1] });
      return {
        kp: "so-eye", kpName: "眼睛与视力矫正",
        stem: it.s + "？", rightTxt: it.a, wrongs: wrongs,
        textFB: ["不需要矫正", "凸透镜与凹透镜均可", "与晶状体无关"],
        sol: it.sol + "。近视眼像成在视网膜前，用凹透镜发散；远视眼像成在视网膜后，用凸透镜会聚。"
      };
    }
  ];

  GEN.work = WORK;
  GEN.heat = HEAT;
  GEN.sound = SOUND;

  /* =====================================================================
   * 题库装配：每个「专项 × 难度」500 题（含原手写题）
   * ===================================================================== */
  var CACHE = {};
  var TAGMAP = {
    "c-meter": ["exp"], "s-cap": ["safety"], "s-short": ["safety"], "s-earth": ["safety"],
    "s-shock": ["safety"], "f-image": ["graph"], "pr-liquid": ["exp"], "h-melt": ["exp"]
  };
  PHY.PER = PER;
  PHY.totalCount = function () {
    var n = 0, subs = PHY.subjects || [];
    for (var i = 0; i < subs.length; i++) n += PER * 4;
    return n || PER * 4 * 8;
  };
  PHY.countSub = function () { return PER * 4; };

  PHY.pool = function (sub, lv) {
    var key = sub + "|" + lv;
    if (CACHE[key]) return CACHE[key];
    var seeds = [], qs = PHY.questions || [];
    for (var i = 0; i < qs.length; i++) { if (qs[i].sub === sub && qs[i].lv === lv) seeds.push(qs[i]); }
    var out = seeds.slice(0);
    var gens = GEN[sub] || [];
    var seenStem = {};
    for (var s = 0; s < out.length; s++) seenStem[out[s].stem] = 1;

    var dead = [], miss = [], attempt = 0, made = 0;
    while (out.length < PER && attempt < PER * 120) {
      attempt += 1;
      var gi = attempt % gens.length;
      if (dead[gi]) continue;
      var seed = (hashStr(sub + "|" + lv + "|" + gi + "|" + attempt) ^ Math.imul(attempt + 1, 2654435761)) >>> 0;
      var rr = R(seed);
      var cfg = null;
      try { cfg = gens[gi](rr, lv); } catch (e) { cfg = null; }
      if (!cfg) {
        miss[gi] = (miss[gi] || 0) + 1;
        if (miss[gi] >= 40) dead[gi] = true;
        continue;
      }
      var q = PHY._mk(cfg, sub, lv, made);
      if (!q) {
        miss[gi] = (miss[gi] || 0) + 1;
        if (miss[gi] >= 40) dead[gi] = true;
        continue;
      }
      if (seenStem[q.stem]) {
        miss[gi] = (miss[gi] || 0) + 1;
        if (miss[gi] >= 30) dead[gi] = true;
        continue;
      }
      miss[gi] = 0;
      seenStem[q.stem] = 1;
      if ((!q.tags || !q.tags.length) && TAGMAP[q.kp]) q.tags = TAGMAP[q.kp].slice(0);
      out.push(q); made += 1;
    }
    CACHE[key] = out;
    return out;
  };
})();