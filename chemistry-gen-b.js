/* 中考化学专项练习 · 程序化题库 B（水与溶液 / 金属与金属材料 / 酸碱盐 / 化学实验与安全） */
(function () {
  "use strict";

  var CHM = window.CHM = window.CHM || { questions: [] };
  var U = CHM._u;
  var round = U.round, nf = U.nf, pc = U.pc, parseF = U.parseF;

  /* ---------------- 水与溶液 ---------------- */
  var SOLUTION = [
    /* 1. 溶质质量分数 */
    function (r, lv) {
      var ms = lv <= 2 ? r.i(2, 20) * 2 : r.i(1, 60);
      var mw = lv <= 2 ? r.i(10, 50) * 2 : r.i(10, 300);
      var w = round(ms / (ms + mw) * 100, 1);
      return {
        kp: "s-frac", kpName: "溶质质量分数",
        stem: "把 " + ms + " g 氯化钠溶于 " + mw + " g 水中，所得溶液的溶质质量分数约为多少？",
        rightTxt: pc(w), unit: "",
        wrongs: [
          { txt: pc(round(ms / mw * 100, 1)), k: "formula", t: "分母用了水的质量，溶质质量分数要用「溶质÷溶液」" },
          { txt: pc(round(mw / (ms + mw) * 100, 1)), k: "read", t: "把水的质量当成了溶质，分子分母颠倒了" },
          { txt: pc(round(ms / (ms + mw) * 100, 0)), k: "calc", t: "四舍五入的位数不对，或计算时把溶液质量算错了" }
        ],
        sol: "溶液质量 = " + ms + "+" + mw + " = " + (ms + mw) + " g；溶质质量分数 = " + ms + "÷" + (ms + mw) + "×100% ≈ " + pc(w) + "。"
      };
    },
    /* 2. 稀释加水 */
    function (r, lv) {
      var m1 = lv <= 2 ? r.i(5, 30) * 10 : r.i(5, 60) * 10;
      var w1 = r.pick([10, 20, 25, 30, 40, 50]);
      var w2 = r.pick([5, 10, 15, 20].filter(function (x) { return x < w1; }));
      var m2 = m1 * w1 / w2;
      var add = round(m2 - m1, 1);
      return {
        kp: "s-dilute", kpName: "溶液的稀释",
        stem: "把 " + m1 + " g 溶质质量分数为 " + w1 + "% 的溶液稀释成 " + w2 + "%，需要加水多少克？",
        right: add, unit: "g",
        wrongs: [
          { v: round(m1 * w1 / w2, 1), k: "cond", t: "这是稀释后的溶液总质量，题目问的是「加水的质量」还要减去原来的溶液" },
          { v: round(m1 * (w1 - w2) / 100, 1), k: "formula", t: "稀释时溶质质量不变，不能用质量分数的差值直接乘" },
          { v: round(m1, 1), k: "concept", t: "直接取了原溶液质量，没有按溶质守恒换算" }
        ],
        sol: "稀释前后溶质不变：" + m1 + "×" + w1 + "% = m2×" + w2 + "%，m2=" + nf(round(m2, 1)) + " g；加水 = " + nf(round(m2, 1)) + "−" + m1 + " = " + nf(add) + " g。"
      };
    },
    /* 3. 蒸发浓缩 */
    function (r, lv) {
      var m1 = r.i(10, 60) * 10;
      var w1 = r.pick([5, 10, 15, 20]);
      var w2 = r.pick([20, 25, 30, 40].filter(function (x) { return x > w1; }));
      var solute = m1 * w1 / 100;
      var m2 = solute / w2 * 100;
      var evap = round(m1 - m2, 1);
      return {
        kp: "s-conc", kpName: "溶液的浓缩与蒸发",
        stem: "把 " + m1 + " g 溶质质量分数为 " + w1 + "% 的溶液蒸发掉一部分水，浓缩成 " + w2 + "% 的溶液，需要蒸发多少克水？",
        right: evap, unit: "g",
        wrongs: [
          { v: round(m2, 1), k: "read", t: "这是浓缩后溶液的质量，不是蒸发掉的水" },
          { v: round(m1 * (w2 - w1) / 100, 1), k: "formula", t: "蒸发时溶质不变，不能按质量分数差乘原溶液质量" },
          { v: round(m1 * w1 / w2, 1), k: "cond", t: "漏减了浓缩后剩下的溶液质量" }
        ],
        sol: "溶质质量 = " + m1 + "×" + w1 + "% = " + nf(round(solute, 1)) + " g，浓缩后溶液质量 = " + nf(round(solute, 1)) + "÷" + w2 + "% ≈ " + nf(round(m2, 1)) + " g，蒸发水 = " + m1 + "−" + nf(round(m2, 1)) + " = " + nf(evap) + " g。"
      };
    },
    /* 4. 加入溶质后浓度 */
    function (r, lv) {
      var m = r.i(10, 50) * 5, w1 = r.pick([5, 10, 15, 20]);
      var add = r.i(2, 20);
      var s0 = m * w1 / 100;
      var w2 = round((s0 + add) / (m + add) * 100, 1);
      return {
        kp: "s-frac", kpName: "溶质质量分数",
        stem: "向 " + m + " g 溶质质量分数为 " + w1 + "% 的溶液中再加入 " + add + " g 该溶质（全部溶解），溶质质量分数变为多少？",
        rightTxt: pc(w2), unit: "",
        wrongs: [
          { txt: pc(round(w1 + add / m * 100, 1)), k: "formula", t: "溶液质量也增加了，分母要同步加上加入的溶质" },
          { txt: pc(round((s0 + add) / m * 100, 1)), k: "cond", t: "分母仍用原溶液质量，漏加了新溶质" },
          { txt: pc(round(s0 / (m + add) * 100, 1)), k: "cond", t: "分子漏加了新加入的溶质" }
        ],
        sol: "原有溶质 = " + m + "×" + w1 + "% = " + nf(round(s0, 1)) + " g；加入后溶质 " + nf(round(s0 + add, 1)) + " g，溶液 " + (m + add) + " g，质量分数 = " + nf(round(s0 + add, 1)) + "÷" + (m + add) + "×100% ≈ " + pc(w2) + "。"
      };
    },
    /* 5. 溶解度求饱和溶液质量分数 */
    function (r, lv) {
      var S = r.pick([10, 20, 25, 30, 36, 40, 50, 60, 80, 110]);
      var w = round(S / (100 + S) * 100, 1);
      return {
        kp: "s-solub", kpName: "溶解度与饱和溶液",
        stem: "某温度下某物质的溶解度为 " + S + " g，该温度下其饱和溶液的溶质质量分数约为多少？",
        rightTxt: pc(w), unit: "",
        wrongs: [
          { txt: pc(S), k: "formula", t: "溶解度不是质量分数，饱和溶液里还有 100 g 水" },
          { txt: pc(round(100 / (100 + S) * 100, 1)), k: "read", t: "算成了水的质量分数" },
          { txt: pc(round(S / 100 * 100, 1)), k: "cond", t: "分母漏加了溶质质量，饱和溶液质量是 " + (100 + S) + " g" }
        ],
        sol: "溶解度 " + S + " g 表示 100 g 水中最多溶 " + S + " g，饱和溶液质量 " + (100 + S) + " g，质量分数 = " + S + "÷" + (100 + S) + "×100% ≈ " + pc(w) + "。"
      };
    },
    /* 6. 配制溶液所需溶质 */
    function (r, lv) {
      var m = lv <= 2 ? r.i(5, 20) * 10 : r.i(5, 50) * 10;
      var w = r.pick([5, 10, 15, 20, 25]);
      var s = round(m * w / 100, 1);
      return {
        kp: "s-prep", kpName: "溶液的配制",
        stem: "要配制 " + m + " g 溶质质量分数为 " + w + "% 的溶液，需要溶质多少克？",
        right: s, unit: "g",
        wrongs: [
          { v: round(m - s, 1), k: "read", t: "这是需要的水的质量，题目问的是溶质" },
          { v: round(m / w * 100, 1), k: "formula", t: "把除法当成了乘法，应用溶液质量×质量分数" },
          { v: round(m * w, 1), k: "calc", t: "百分数没有除以 100，小数点位置错了" }
        ],
        sol: "溶质质量 = 溶液质量×质量分数 = " + m + "×" + w + "% = " + nf(s) + " g，水 = " + nf(round(m - s, 1)) + " g。"
      };
    },
    /* 7. 溶解度概念判断 */
    function (r, lv) {
      var bank = [
        ["把 20 g 某物质放入 100 g 水中，充分搅拌后剩余 4 g 未溶，该温度下它的溶解度是", "16 g", ["20 g", "24 g", "4 g"]],
        ["某温度下硝酸钾饱和溶液，再加入硝酸钾固体后", "固体不再溶解，溶液质量不变", ["溶液变浓", "溶质质量分数变大", "溶液质量增大"]],
        ["把接近饱和的硝酸钾溶液变成饱和溶液，最可靠的方法是", "降温或加溶质", ["加水", "升温", "蒸发溶剂后再升温"]],
        ["氢氧化钙的溶解度随温度升高而", "减小", ["增大", "不变", "先增后减"]]
      ];
      var it = r.pick(bank);
      return {
        kp: "s-solub", kpName: "溶解度与饱和溶液",
        stem: it[0] + "？",
        rightTxt: it[1], unit: "",
        textFB: it[2],
        wrongs: [
          { txt: it[2][0], k: "concept", t: "饱和溶液与不饱和溶液的判断条件没掌握，注意「能否继续溶解」" },
          { txt: it[2][1], k: "formula", t: "溶解度的定义是「100 g 水中达到饱和时溶解的质量」，分母固定是 100 g 水" }
        ],
        sol: "按溶解度的定义与饱和溶液的判据分析，正确答案是「" + it[1] + "」。"
      };
    }
  ];

  /* ---------------- 金属与金属材料 ---------------- */
  var METAL = [
    /* 1. 金属与酸产氢 */
    function (r, lv) {
      var bank = [["Mg", 24, 2], ["Al", 54, 6], ["Zn", 65, 2], ["Fe", 56, 2]];
      var it = r.pick(bank);
      var m = lv <= 2 ? r.i(1, 50) : r.i(1, 90);
      var h = round(m * it[2] / it[1], 2);
      return {
        kp: "m-h2", kpName: "金属与酸反应",
        stem: nf(m) + " g " + it[0] + " 与足量稀盐酸完全反应，最多可生成氢气多少克？",
        right: h, unit: "g",
        wrongs: [
          { v: round(m, 2), k: "concept", t: "生成的氢气质量由金属的质量和化学计量关系决定，不等于金属质量" },
          { v: round(m * it[1] / it[2], 2), k: "eqn", t: "比例式写反了，把金属与氢气的质量比颠倒了" },
          { v: round(m * it[2] / it[1] / 2, 2), k: "eqn", t: "系数没有正确代入，注意配平后氢气的系数" }
        ],
        sol: "由方程式可得 " + it[0] + " 与 H2 的质量比为 " + it[1] + ":" + it[2] + "，设生成氢气 x g：x = " + nf(m) + "×" + it[2] + "÷" + it[1] + " = " + nf(h) + " g。"
      };
    },
    /* 2. 置换后溶液质量变化 */
    function (r, lv) {
      var m = r.i(1, 60);
      var d = 64 - 56;
      var dec = round(m * d / 56, 2);
      return {
        kp: "m-displace", kpName: "金属与盐溶液的置换",
        stem: "把 " + m + " g 铁粉放入足量硫酸铜溶液中，充分反应后溶液质量会怎样变化？（Fe+CuSO4=FeSO4+Cu）",
        rightTxt: "减少 " + nf(dec) + " g", unit: "",
        textFB: ["增加 " + nf(dec) + " g", "不变", "减少 " + nf(round(m, 2)) + " g"],
        wrongs: [
          { txt: "增加 " + nf(dec) + " g", k: "concept", t: "56 份质量的铁置换出 64 份质量的铜，进入溶液的质量少于析出的，溶液应减少" },
          { txt: "不变", k: "cond", t: "置换反应中析出金属与溶解金属的质量不相等，溶液质量会变化" },
          { txt: "减少 " + nf(round(m, 2)) + " g", k: "calc", t: "差值应按 64−56=8 每 56 份铁计算，不是把铁的质量全减掉" }
        ],
        sol: "每 56 份质量的铁进入溶液，会析出 64 份质量的铜，溶液净减 8 份；" + m + " g 铁对应减少 " + nf(dec) + " g。"
      };
    },
    /* 3. 炼铁计算 */
    function (r, lv) {
      var ore = lv <= 2 ? r.i(2, 40) * 5 : r.i(2, 80) * 5;
      var purity = r.pick([60, 70, 80, 85, 90]);
      var pure = round(ore * purity / 100, 1);
      var fe = round(pure * 112 / 160, 1);
      return {
        kp: "m-iron", kpName: "铁的冶炼与计算",
        stem: "用 " + ore + " g 含氧化铁 " + purity + "% 的赤铁矿炼铁（Fe2O3+3CO=2Fe+3CO2），理论上可炼得铁多少克？",
        right: fe, unit: "g",
        wrongs: [
          { v: round(ore * 112 / 160, 1), k: "cond", t: "没有先按纯度折算氧化铁的质量，把矿石全当成了氧化铁" },
          { v: round(pure, 1), k: "read", t: "这是氧化铁的质量，题目要的是铁" },
          { v: round(pure * 160 / 112, 1), k: "eqn", t: "比例式写反了，铁与氧化铁的质量比应为 112:160" }
        ],
        sol: "氧化铁质量 = " + ore + "×" + purity + "% = " + nf(pure) + " g；由 Fe2O3+3CO=2Fe+3CO2，Fe2O3 与 Fe 的质量比为 160:112，铁 = " + nf(pure) + "×112÷160 = " + nf(fe) + " g。"
      };
    },
    /* 4. 活动性顺序 */
    function (r, lv) {
      var bank = [
        ["下列金属中，能与稀硫酸反应放出氢气的是", "锌", ["铜", "银", "金"]],
        ["下列金属中，不能把铁从硫酸亚铁溶液中置换出来的是", "铜", ["锌", "镁", "铝"]],
        ["把铁钉放入硫酸铜溶液中，能观察到的现象是", "铁钉表面出现红色物质，溶液由蓝色变浅绿", ["无明显现象", "产生大量气泡", "溶液变浑浊并放热"]],
        ["金属活动性由强到弱的顺序正确的是", "镁>锌>铁>铜", ["铜>铁>锌>镁", "铁>镁>锌>铜", "锌>镁>铜>铁"]]
      ];
      var it = r.pick(bank);
      return {
        kp: "m-order", kpName: "金属活动性顺序",
        stem: it[0] + "？",
        rightTxt: it[1], unit: "",
        textFB: it[2],
        wrongs: [
          { txt: it[2][0], k: "kp", t: "活动性顺序记错了：钾钙钠镁铝、锌铁锡铅氢、铜汞银铂金" },
          { txt: it[2][1], k: "cond", t: "只有排在氢前面的金属才能置换出酸中的氢，只有排在前面的金属才能置换后面的金属" }
        ],
        sol: "按金属活动性顺序「钾钙钠镁铝 锌铁锡铅氢 铜汞银铂金」判断，答案应为「" + it[1] + "」。"
      };
    },
    /* 5. 合金 */
    function (r, lv) {
      var bank = [
        ["与组成它的纯金属相比，合金的硬度一般", "更大", ["更小", "相同", "无法比较"]],
        ["与组成它的纯金属相比，合金的熔点一般", "更低", ["更高", "相同", "先高后低"]],
        ["下列属于合金的是", "生铁", ["氧化铁", "四氧化三铁", "铁锈"]],
        ["钢与生铁的主要区别是", "含碳量不同", ["含铁量相同但颜色不同", "一个是纯净物一个是混合物", "硬度完全相同"]]
      ];
      var it = r.pick(bank);
      return {
        kp: "m-alloy", kpName: "合金与金属材料",
        stem: it[0] + "？",
        rightTxt: it[1], unit: "",
        textFB: it[2],
        wrongs: [
          { txt: it[2][0], k: "concept", t: "合金的性能规律记反了：硬度变大、熔点变低" },
          { txt: it[2][1], k: "kp", t: "合金是混合物，由一种金属与其他金属或非金属熔合而成，注意与化合物的区别" }
        ],
        sol: "合金的硬度一般大于成分金属，熔点一般低于成分金属；" + it[0] + "的答案是「" + it[1] + "」。"
      };
    },
    /* 6. 锈蚀与防锈 */
    function (r, lv) {
      var bank = [
        ["铁生锈的条件是铁同时与", "氧气和水接触", ["氧气接触即可", "水接触即可", "二氧化碳接触"]],
        ["下列做法不能防止铁生锈的是", "把铁制品长期放在潮湿处", ["刷漆", "涂油", "镀锌"]],
        ["切完菜的菜刀要保持干燥，原因是", "隔绝水可以减缓生锈", ["防止菜刀变重", "防止菜刀导电", "让菜刀更锋利"]]
      ];
      var it = r.pick(bank);
      return {
        kp: "m-rust", kpName: "金属的锈蚀与防护",
        stem: it[0] + "？",
        rightTxt: it[1], unit: "",
        textFB: it[2],
        wrongs: [
          { txt: it[2][0], k: "concept", t: "铁生锈需要氧气和水同时作用，只隔离其中一项也能减缓" },
          { txt: it[2][1], k: "read", t: "题目问的是「不能防止」，注意否定的限定词" }
        ],
        sol: "铁的锈蚀是铁与氧气、水共同作用的结果，防锈思路就是隔绝氧气或水（刷漆、涂油、镀层、保持干燥）。"
      };
    },
    /* 7. 由氢气质量反推金属 */
    function (r, lv) {
      var bank = [["Mg", 24, 2], ["Zn", 65, 2], ["Fe", 56, 2]];
      var it = bank[r.i(0, 2)];
      var m = lv <= 2 ? r.i(2, 30) : r.i(2, 70);
      var h = round(m * it[2] / it[1], 3);
      return {
        kp: "m-h2", kpName: "金属与酸反应",
        stem: "某二价金属 " + m + " g 与足量稀盐酸完全反应，生成氢气 " + nf(h) + " g。该金属是下列哪一种？",
        rightTxt: it[0], unit: "",
        textFB: ["Mg", "Zn", "Fe", "Cu"],
        wrongs: [
          { txt: "Cu", k: "concept", t: "铜排在氢后面，与稀盐酸不反应，不可能放出氢气" },
          { txt: it[0] === "Mg" ? "Zn" : "Mg", k: "eqn", t: "算出的氢气与金属质量之比对不上，注意 Mg、Zn、Fe 与 H2 的质量比分别是 24:2、65:2、56:2" },
          { txt: "Fe", k: "calc", t: "比值算错了，重新用 m(金属):2 = " + nf(m) + ":" + nf(h) + " 反推相对原子质量" }
        ],
        sol: "由方程式可知二价金属与氢气的质量比等于相对原子质量比 2，即 M:2 = " + nf(m) + ":" + nf(h) + "，解得 M≈" + nf(round(m * 2 / h, 1)) + "，对应 " + it[0] + "（相对原子质量 " + it[1] + "）。"
      };
    },
    /* 8. 铁铜合金中铜的质量分数 */
    function (r, lv) {
      var fe = r.i(2, 40);
      var cu = r.i(2, 40);
      var m = fe + cu;
      var h = round(fe * 2 / 56, 3);
      var w = round(cu / m * 100, 1);
      return {
        kp: "m-alloy", kpName: "合金与金属材料",
        stem: "取 " + m + " g 铁铜合金粉末放入足量稀盐酸中，充分反应后收集到氢气 " + nf(h) + " g。该合金中铜的质量分数约为多少？",
        rightTxt: pc(w), unit: "",
        wrongs: [
          { txt: pc(round(fe / m * 100, 1)), k: "read", t: "算成了铁的质量分数，题目问的是铜" },
          { txt: pc(round(cu / fe * 100, 1)), k: "formula", t: "分母用了铁的质量，质量分数要以合金总质量为分母" },
          { txt: pc(round(h / m * 100, 1)), k: "cond", t: "直接用了氢气质量，要先由氢气算出参加反应的铁" }
        ],
        sol: "铜不与稀盐酸反应，氢气全部来自铁：Fe+2HCl=FeCl2+H2↑，Fe 与 H2 质量比 56:2，铁质量 = " + nf(h) + "×56÷2 = " + nf(round(h * 28, 2)) + " g；铜 = " + m + "−" + nf(round(h * 28, 2)) + " = " + nf(round(m - h * 28, 2)) + " g，质量分数 ≈ " + pc(w) + "。"
      };
    }
  ];

  /* ---------------- 酸碱盐 ---------------- */
  var ACIDBASE = [
    /* 1. 中和反应计算 */
    function (r, lv) {
      var m = lv <= 2 ? r.i(2, 60) : r.i(2, 120);
      var w = r.pick([5, 10, 20]);
      var hcl = round(m * w / 100, 1);
      var naoh = round(hcl * 40 / 36.5, 1);
      return {
        kp: "a-neutral", kpName: "中和反应与计算",
        stem: "用 " + m + " g 溶质质量分数为 " + w + "% 的稀盐酸恰好与氢氧化钠完全反应，需要氢氧化钠多少克？（NaOH+HCl=NaCl+H2O）",
        right: naoh, unit: "g",
        wrongs: [
          { v: hcl, k: "read", t: "这是盐酸中溶质的质量，题目要的是氢氧化钠" },
          { v: round(hcl * 36.5 / 40, 1), k: "eqn", t: "比例式写反了，NaOH 与 HCl 的质量比是 40:36.5" },
          { v: round(m * w / 100 * 40, 1), k: "calc", t: "百分数没有除以 100，直接把质量分数当成了比例" }
        ],
        sol: "HCl 质量 = " + m + "×" + w + "% = " + nf(hcl) + " g；NaOH 与 HCl 质量比 40:36.5，NaOH = " + nf(hcl) + "×40÷36.5 ≈ " + nf(naoh) + " g。"
      };
    },
    /* 2. 碳酸盐与酸 */
    function (r, lv) {
      var m = lv <= 2 ? r.i(5, 40) * 2 : r.i(5, 100);
      var purity = lv >= 3 ? r.pick([80, 90, 95]) : 100;
      var pure = round(m * purity / 100, 1);
      var co2 = round(pure * 44 / 100, 1);
      return {
        kp: "a-carbonate", kpName: "碳酸盐与酸的反应",
        stem: (purity === 100 ? "" : "含碳酸钙 " + purity + "% 的石灰石 ") + nf(m) + " g 与足量稀盐酸完全反应，可生成二氧化碳多少克？（CaCO3+2HCl=CaCl2+H2O+CO2↑）",
        right: co2, unit: "g",
        wrongs: [
          { v: round(m * 44 / 100, 1), k: "cond", t: "没有按纯度折算碳酸钙的质量" },
          { v: round(pure, 1), k: "read", t: "这是碳酸钙的质量，题目问的是二氧化碳" },
          { v: round(pure * 100 / 44, 1), k: "eqn", t: "比例式写反了，CO2 与 CaCO3 的质量比是 44:100" }
        ],
        sol: "碳酸钙质量 = " + nf(pure) + " g；由方程式，CaCO3 与 CO2 质量比 100:44，CO2 = " + nf(pure) + "×44÷100 = " + nf(co2) + " g。"
      };
    },
    /* 3. pH 与酸碱性 */
    function (r, lv) {
      var bank = [
        ["某溶液 pH=3，该溶液呈", "酸性", ["碱性", "中性", "无法判断"]],
        ["某溶液 pH=9，滴入紫色石蕊试液后呈", "蓝色", ["红色", "紫色", "无色"]],
        ["下列物质的水溶液 pH 最小的是", "稀盐酸", ["氢氧化钠溶液", "食盐水", "碳酸钠溶液"]],
        ["向 pH=2 的盐酸中不断加水稀释，pH 会", "增大但小于 7", ["减小", "增大到大于 7", "保持不变"]]
      ];
      var it = r.pick(bank);
      return {
        kp: "a-ph", kpName: "溶液的酸碱性与 pH",
        stem: it[0] + "？",
        rightTxt: it[1], unit: "",
        textFB: it[2],
        wrongs: [
          { txt: it[2][0], k: "concept", t: "pH<7 酸性、=7 中性、>7 碱性，方向记反了" },
          { txt: it[2][1], k: "kp", t: "石蕊遇酸变红、遇碱变蓝，酚酞遇碱变红、遇酸不变色" }
        ],
        sol: "按 pH 与酸碱性的对应关系，以及常见指示剂的变色规律，答案是「" + it[1] + "」。"
      };
    },
    /* 4. 复分解反应条件 */
    function (r, lv) {
      var bank = [
        ["下列反应能发生的是", "Na2CO3+2HCl", ["NaCl+KNO3", "Na2SO4+KCl", "CaCO3+NaOH"]],
        ["下列各组物质在溶液中能大量共存的是", "NaCl 与 KNO3", ["HCl 与 NaOH", "Na2CO3 与 HCl", "BaCl2 与 Na2SO4"]],
        ["复分解反应发生的条件是有沉淀、气体或", "水生成", ["颜色变化", "放热", "催化剂"]]
      ];
      var it = r.pick(bank);
      return {
        kp: "a-double", kpName: "复分解反应的条件",
        stem: it[0] + "？",
        rightTxt: it[1], unit: "",
        textFB: it[2],
        wrongs: [
          { txt: it[2][0], k: "concept", t: "复分解反应要看能否生成沉淀、气体或水，不能只看是否见面" },
          { txt: it[2][1], k: "kp", t: "把「能共存」与「能反应」搞反了：能发生反应的就无法大量共存" }
        ],
        sol: "复分解反应发生的条件是生成沉淀、气体或水；据此判断答案为「" + it[1] + "」。"
      };
    },
    /* 5. 指示剂与鉴别 */
    function (r, lv) {
      var bank = [
        ["要区分稀盐酸和食盐水，可选用的试剂是", "紫色石蕊试液", ["酚酞试液", "蒸馏水", "无色酚酞"]],
        ["要检验某溶液是否呈酸性，最简便的方法是", "用 pH 试纸测定", ["尝味道", "加锌粒看是否放热", "观察颜色"]],
        ["鉴别氢氧化钠溶液与碳酸钠溶液，可加入", "稀盐酸", ["酚酞试液", "蒸馏水", "氯化钠溶液"]]
      ];
      var it = r.pick(bank);
      return {
        kp: "a-test", kpName: "酸碱盐的检验与鉴别",
        stem: it[0] + "？",
        rightTxt: it[1], unit: "",
        textFB: it[2],
        wrongs: [
          { txt: it[2][0], k: "exp", t: "鉴别方案要能产生不同的明显现象，酚酞对酸和中性都不变色，无法区分" },
          { txt: it[2][1], k: "safety", t: "化学药品不能尝味道、不能直接闻，鉴别要用规范的方法" }
        ],
        sol: "选择鉴别试剂的关键是「现象不同且明显」，本题答案是「" + it[1] + "」。"
      };
    },
    /* 6. 化肥 */
    function (r, lv) {
      var bank = [
        ["尿素 CO(NH2)2 属于", "氮肥", ["磷肥", "钾肥", "复合肥"]],
        ["氯化钾属于", "钾肥", ["氮肥", "磷肥", "复合肥"]],
        ["磷酸二氢钙属于", "磷肥", ["氮肥", "钾肥", "复合肥"]],
        ["硝酸钾属于", "复合肥", ["氮肥", "磷肥", "钾肥"]]
      ];
      var it = r.pick(bank);
      return {
        kp: "a-fert", kpName: "化学肥料",
        stem: it[0] + "哪一类化肥？",
        rightTxt: it[1], unit: "",
        textFB: it[2],
        wrongs: [
          { txt: it[2][0], k: "kp", t: "看化肥类别主要看含 N、P、K 中的哪一种，同时含两种及以上才是复合肥" },
          { txt: it[2][1], k: "concept", t: "复合肥的判断标准是含两种或两种以上营养元素" }
        ],
        sol: "按所含营养元素判断：" + it[0] + "对应「" + it[1] + "」。"
      };
    },
    /* 7. 由 pH 判断酸碱性（数值参数化） */
    function (r, lv) {
      var pH = r.i(10, 139) / 10;
      var kind = pH < 7 ? "酸性" : (pH === 7 ? "中性" : "碱性");
      return {
        kp: "a-ph", kpName: "溶液的酸碱性与 pH",
        stem: "测得某溶液的 pH=" + nf(pH) + "，该溶液呈什么性？",
        rightTxt: kind, unit: "",
        textFB: ["酸性", "中性", "碱性"],
        wrongs: [
          { txt: kind === "酸性" ? "碱性" : "酸性", k: "concept", t: "pH<7 呈酸性、pH=7 呈中性、pH>7 呈碱性，区间判断反了" },
          { txt: "中性", k: "concept", t: "只有 pH 恰好等于 7 才是中性" }
        ],
        sol: "pH=" + nf(pH) + (pH < 7 ? "<7" : pH === 7 ? "=7" : ">7") + "，因此溶液呈" + kind + "。常温下 pH 越小酸性越强，越大碱性越强。"
      };
    },
    /* 8. 石蕊变色（数值参数化） */
    function (r, lv) {
      var pH = r.i(10, 139) / 10;
      var color = pH < 7 ? "红色" : (pH === 7 ? "紫色" : "蓝色");
      return {
        kp: "a-test", kpName: "酸碱指示剂",
        stem: "向 pH=" + nf(pH) + " 的溶液中滴入紫色石蕊试液，溶液变成什么颜色？",
        rightTxt: color, unit: "",
        textFB: ["红色", "紫色", "蓝色"],
        wrongs: [
          { txt: color === "红色" ? "蓝色" : "红色", k: "concept", t: "石蕊遇酸变红、遇碱变蓝，变色规律记反了" },
          { txt: "无色", k: "concept", t: "紫色石蕊在酸性或碱性溶液中都会显色，只在近中性时仍为紫色" }
        ],
        sol: "紫色石蕊遇酸变红、遇碱变蓝、近中性仍为紫色。pH=" + nf(pH) + " 的溶液呈" + (pH < 7 ? "酸性" : pH === 7 ? "中性" : "碱性") + "，故呈" + color + "。"
      };
    },
    /* 9. 酚酞变色（数值参数化） */
    function (r, lv) {
      var pH = r.i(10, 139) / 10;
      var color = pH > 7 ? "红色" : "无色";
      return {
        kp: "a-test", kpName: "酸碱指示剂",
        stem: "向 pH=" + nf(pH) + " 的溶液中滴入无色酚酞试液，溶液呈现什么颜色？",
        rightTxt: color, unit: "",
        textFB: ["红色", "蓝色", "无色"],
        wrongs: [
          { txt: pH > 7 ? "无色" : "红色", k: "concept", t: "酚酞遇碱变红、遇酸和中性都不变色" },
          { txt: "蓝色", k: "concept", t: "酚酞只有「红色/无色」两种情况，蓝色是石蕊遇碱的颜色" }
        ],
        sol: "无色酚酞遇碱性溶液变红，遇酸性或中性溶液不变色。pH=" + nf(pH) + " 呈" + (pH < 7 ? "酸性" : pH === 7 ? "中性" : "碱性") + "，故呈" + color + "。"
      };
    },
    /* 10. 硫酸与氢氧化钡的沉淀计算 */
    function (r, lv) {
      var m = lv <= 2 ? r.i(2, 40) : r.i(2, 90);
      var w = r.pick([5, 10, 20]);
      var pure = round(m * w / 100, 1);
      var baso4 = round(pure * 233 / 98, 1);
      return {
        kp: "a-neutral", kpName: "中和反应与计算",
        stem: nf(m) + " g 溶质质量分数为 " + w + "% 的稀硫酸与足量氢氧化钡溶液反应，可生成沉淀多少克？（Ba(OH)2+H2SO4=BaSO4↓+2H2O）",
        right: baso4, unit: "g",
        wrongs: [
          { v: round(m * 233 / 98, 1), k: "cond", t: "没有按质量分数折算纯硫酸的质量，把溶液当成了纯硫酸" },
          { v: pure, k: "read", t: "这是硫酸的质量，题目要的是硫酸钡沉淀" },
          { v: round(pure * 98 / 233, 1), k: "eqn", t: "比例式写反了，BaSO4 与 H2SO4 的质量比是 233:98" }
        ],
        sol: "纯硫酸 = " + nf(m) + "×" + w + "% = " + nf(pure) + " g；由方程式 BaSO4 与 H2SO4 质量比 233:98，沉淀 = " + nf(pure) + "×233÷98 ≈ " + nf(baso4) + " g。"
      };
    },
    /* 11. 碳酸钠与盐酸生成氯化钠 */
    function (r, lv) {
      var m = lv <= 2 ? r.i(5, 60) : r.i(5, 150);
      var w = r.pick([5, 10, 15, 20]);
      var pure = round(m * w / 100, 1);
      var nacl = round(pure * 117 / 106, 1);
      return {
        kp: "a-carbonate", kpName: "碳酸盐与酸的反应",
        stem: nf(m) + " g 溶质质量分数为 " + w + "% 的碳酸钠溶液与足量稀盐酸恰好完全反应，可生成氯化钠多少克？（Na2CO3+2HCl=2NaCl+H2O+CO2↑）",
        right: nacl, unit: "g",
        wrongs: [
          { v: pure, k: "read", t: "这是碳酸钠的质量，题目问的是氯化钠" },
          { v: round(pure * 58.5 / 106, 1), k: "eqn", t: "只按 1 个 NaCl 计算，配平后系数是 2" },
          { v: round(pure * 106 / 117, 1), k: "eqn", t: "比例式写反了，NaCl 与 Na2CO3 的质量比是 117:106" }
        ],
        sol: "碳酸钠 = " + nf(m) + "×" + w + "% = " + nf(pure) + " g；2NaCl 与 Na2CO3 质量比 117:106，NaCl = " + nf(pure) + "×117÷106 ≈ " + nf(nacl) + " g。"
      };
    }
  ];

  /* ---------------- 化学实验与安全 ---------------- */
  var EXPERIMENT = [
    /* 1. 配制溶液所需固体与水的质量 */
    function (r, lv) {
      var m = lv <= 2 ? r.i(5, 20) * 10 : r.i(5, 50) * 10;
      var w = r.pick([5, 10, 15, 20, 25, 30]);
      var s = round(m * w / 100, 1);
      var askWater = lv >= 3 && r.chance(0.5);
      if (askWater) {
        return {
          kp: "x-prep", kpName: "溶液的配制与仪器",
          stem: "配制 " + m + " g 溶质质量分数为 " + w + "% 的氯化钠溶液，需要量取水多少毫升？（水的密度取 1 g/mL）",
          right: round(m - s, 1), unit: "mL",
          wrongs: [
            { v: s, k: "read", t: "这是需要称取的氯化钠质量，题目问的是水" },
            { v: round(m, 1), k: "cond", t: "用了溶液总质量，水量要减去溶质质量" },
            { v: round(m + s, 1), k: "calc", t: "把溶质质量加到了溶液质量上" }
          ],
          sol: "溶质 = " + m + "×" + w + "% = " + nf(s) + " g；水 = " + m + "−" + nf(s) + " = " + nf(round(m - s, 1)) + " g，即 " + nf(round(m - s, 1)) + " mL。"
        };
      }
      return {
        kp: "x-prep", kpName: "溶液的配制与仪器",
        stem: "用氯化钠固体配制 " + m + " g 溶质质量分数为 " + w + "% 的溶液，需要称取氯化钠多少克？",
        right: s, unit: "g",
        wrongs: [
          { v: round(m * w, 1), k: "calc", t: "百分数没有除以 100，小数点错位" },
          { v: round(m - s, 1), k: "read", t: "这是水（溶剂）的质量，题目要的是氯化钠" },
          { v: round(m, 1), k: "concept", t: "溶液质量不等于溶质质量，要按质量分数换算" }
        ],
        sol: "溶质质量 = 溶液质量×质量分数 = " + m + "×" + w + "% = " + nf(s) + " g。"
      };
    },
    /* 2. 量筒读数误差 */
    function (r, lv) {
      var V = r.i(5, 40) * 5;
      var d = r.pick([1, 2, 3, 5]);
      var down = r.chance(0.5);
      return {
        kp: "x-read", kpName: "量筒读数与操作规范",
        stem: "用量筒量取 " + V + " mL 水，" + (down ? "俯视" : "仰视") + "液面最低处读数，读数比实际体积" + (down ? "偏大" : "偏小") + " " + d + " mL。该同学实际量取的水体积是多少毫升？",
        right: (down ? V - d : V + d), unit: "mL",
        wrongs: [
          { v: (down ? V + d : V - d), k: "exp", t: "俯视时读数偏大、实际偏少；仰视时读数偏小、实际偏多，方向判断反了" },
          { v: V, k: "cond", t: "忽略了视线的偏差，读数不等于实际体积" },
          { v: V + 2 * d, k: "calc", t: "偏差量算成了两倍" }
        ],
        sol: "俯视读数会偏大（实际体积偏小），仰视读数偏小（实际体积偏大）；本题读数为 " + V + " mL 且偏" + (down ? "大" : "小") + " " + d + " mL，故实际体积为 " + (down ? V - d : V + d) + " mL。"
      };
    },
    /* 3. 纯度与产率 */
    function (r, lv) {
      var m = r.i(10, 50) * 5;
      var purity = r.pick([70, 75, 80, 85, 90]);
      var theory = round(m * purity / 100, 1);
      var actual = round(theory * r.pick([80, 85, 90, 95]) / 100, 1);
      var rate = round(actual / theory * 100, 1);
      return {
        kp: "x-yield", kpName: "纯度与产率的计算",
        stem: "某样品 " + m + " g 含碳酸钙 " + purity + "%，理论上可生成二氧化碳 " + nf(theory) + " g，实际收集到 " + nf(actual) + " g。本次实验的产率是多少？",
        rightTxt: pc(rate), unit: "",
        wrongs: [
          { txt: pc(purity), k: "read", t: "这是样品的纯度，题目问的是实际产量占理论产量的百分比" },
          { txt: pc(round(actual / m * 100, 1)), k: "calc", t: "分母用了样品质量，产率的分母应是理论产量" },
          { txt: pc(round(100 - rate, 1)), k: "read", t: "算成了损耗率，方向反了" }
        ],
        sol: "产率 = 实际产量÷理论产量×100% = " + nf(actual) + "÷" + nf(theory) + "×100% ≈ " + pc(rate) + "。"
      };
    },
    /* 4. 气体制取装置 */
    function (r, lv) {
      var bank = [
        ["实验室用过氧化氢溶液制氧气，应选用的发生装置是", "固液常温型", ["固体加热型", "固固加热型", "电解装置"]],
        ["实验室用高锰酸钾制氧气，试管口要略向下倾斜，原因是", "防止冷凝水倒流炸裂试管", ["便于收集气体", "防止药品滑出", "为了美观"]],
        ["收集二氧化碳气体时，验满的方法是", "把燃着的木条放在集气瓶口", ["伸入瓶内", "用带火星木条伸入", "闻气味"]],
        ["用排水法收集氧气结束时，应先", "把导管移出水面再熄灭酒精灯", ["先熄灭酒精灯", "先拆装置", "迅速取出集气瓶"]]
      ];
      var it = r.pick(bank);
      return {
        kp: "x-gas", kpName: "气体制取与装置选择",
        stem: it[0] + "？",
        rightTxt: it[1], unit: "",
        textFB: it[2],
        wrongs: [
          { txt: it[2][0], k: "exp", t: "发生装置的选择看反应物状态与反应条件：固体加热、固液常温、固固加热三种要对上" },
          { txt: it[2][1], k: "safety", t: "涉及加热与气体的操作先考虑安全顺序：先移导管再熄灯，验满在瓶口" }
        ],
        sol: "按反应物状态与条件选择装置，并按安全规范操作，答案为「" + it[1] + "」。"
      };
    },
    /* 5. 检验与现象 */
    function (r, lv) {
      var bank = [
        ["检验二氧化碳气体常用的试剂是", "澄清石灰水", ["紫色石蕊试液", "燃着的木条", "氢氧化钠溶液"]],
        ["检验氧气的方法是", "用带火星的木条伸入瓶中", ["用燃着的木条伸入", "闻气味", "滴加石灰水"]],
        ["检验某溶液中含有碳酸根离子，可加入", "稀盐酸并把气体通入石灰水", ["氯化钠溶液", "酚酞试液", "蒸馏水"]],
        ["硬水与软水可用什么区分", "肥皂水", ["食盐水", "石灰水", "蒸馏水"]]
      ];
      var it = r.pick(bank);
      return {
        kp: "x-test", kpName: "物质的检验与现象",
        stem: it[0] + "？",
        rightTxt: it[1], unit: "",
        textFB: it[2],
        wrongs: [
          { txt: it[2][0], k: "exp", t: "检验方法的典型现象没记准：石灰水变浑浊对应 CO2，带火星木条复燃对应 O2" },
          { txt: it[2][1], k: "read", t: "把「检验」与「验满」「除杂」的操作混了，位置与方法都不同" }
        ],
        sol: "按常见气体的检验方法与现象，答案为「" + it[1] + "」。"
      };
    },
    /* 6. 安全操作 */
    function (r, lv) {
      var bank = [
        ["稀释浓硫酸时，正确的操作是", "把浓硫酸沿器壁慢慢注入水中并不断搅拌", ["把水倒入浓硫酸中", "迅速混合并加热", "在量筒中稀释"]],
        ["实验室闻气体气味的正确方法是", "用手在瓶口轻轻扇动，使少量气体飘入鼻孔", ["把鼻子凑到瓶口深吸", "直接尝味道", "用嘴吹气后再闻"]],
        ["酒精灯不慎打翻燃烧起来，应立即", "用湿抹布盖灭", ["用水浇灭", "用嘴吹灭", "用扇子扇灭"]],
        ["给试管中的液体加热时，液体体积不应超过试管容积的", "三分之一", ["二分之一", "三分之二", "全部"]]
      ];
      var it = r.pick(bank);
      return {
        kp: "x-safe", kpName: "实验安全与基本操作",
        stem: it[0] + "？",
        rightTxt: it[1], unit: "",
        textFB: it[2],
        wrongs: [
          { txt: it[2][0], k: "safety", t: "这条安全规范记反了：稀释酸必须酸入水，灭火要隔绝氧气" },
          { txt: it[2][1], k: "exp", t: "基本操作规范不熟，注意「不能尝、不能直闻、不能直接加热量筒」" }
        ],
        sol: "按实验室安全规范，正确做法是「" + it[1] + "」。"
      };
    },
    /* 7. 误差分析（仰视读数导致浓度偏小） */
    function (r, lv) {
      var m = r.i(10, 40) * 5, w = r.pick([5, 10, 15, 20]);
      var s = round(m * w / 100, 1);
      var water = round(m - s, 1);
      var d = r.pick([2, 4, 5, 10]);
      var realW = round(s / (s + water + d) * 100, 1);
      return {
        kp: "x-error", kpName: "实验误差分析",
        stem: "配制 " + m + " g 溶质质量分数为 " + w + "% 的氯化钠溶液，氯化钠称量准确，但量取水时仰视读数，实际比应量多取了 " + d + " mL。最终所得溶液的溶质质量分数约为多少？",
        rightTxt: pc(realW), unit: "",
        wrongs: [
          { txt: pc(w), k: "exp", t: "仰视读数会使实际水偏多，溶液变稀，质量分数一定小于目标值" },
          { txt: pc(round(s / (s + water) * 100 + d, 1)), k: "concept", t: "水多了浓度应下降，这里却把偏差当成了增大" },
          { txt: pc(round(s / (m + d) * 100, 1)), k: "cond", t: "分母用溶液质量加偏差，但水的偏差已经包含在溶液质量里，应重算" }
        ],
        sol: "溶质 = " + nf(s) + " g，原需水 " + nf(water) + " g，实际水 " + nf(round(water + d, 1)) + " g；质量分数 = " + nf(s) + "÷(" + nf(s) + "+" + nf(round(water + d, 1)) + ")×100% ≈ " + pc(realW) + "。"
      };
    }
  ];

  window.CHM.GEN = window.CHM.GEN || {};
  window.CHM.GEN.solution = SOLUTION;
  window.CHM.GEN.metal = METAL;
  window.CHM.GEN.acidbase = ACIDBASE;
  window.CHM.GEN.experiment = EXPERIMENT;
})();