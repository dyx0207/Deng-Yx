/* 中考数学专项练习 · 程序化题库（C：相似与锐角三角函数 + 统计与概率 + 题库装配） */
(function () {
  "use strict";
  var M = window.MATH = window.MATH || { questions: [] };
  M.TPL = M.TPL || {};

  /* ---------------- 伪随机（与 A 文件同一算法，装配时按种子复现） ---------------- */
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

  /* =====================================================================
   * 7 相似与锐角三角函数
   * ===================================================================== */
  var TRIG = [
    { q: "sin30°", a: "1/2" },
    { q: "cos60°", a: "1/2" },
    { q: "tan45°", a: "1" },
    { q: "sin45°", a: "√2/2" },
    { q: "cos30°", a: "√3/2" },
    { q: "tan30°", a: "√3/3" }
  ];

  M.TPL.similar = {
    1: [
      /* 一步：特殊角的三角函数值 */
      function (r) {
        var it = r.pick(TRIG);
        var others = [];
        for (var i = 0; i < TRIG.length; i++) { if (TRIG[i].a !== it.a) others.push(TRIG[i].a); }
        var w1 = others[r.i(0, others.length - 1)];
        var w2 = "√3";
        return {
          kp: "s-trig", kpName: "特殊角的三角函数值",
          stem: it.q + " 的值是",
          rightTxt: it.a,
          wrongs: [
            { txt: w1, k: "concept", t: "特殊角的值要背准：30° 与 60° 的正余弦正好互换，45° 的两个值相等" },
            { txt: w2, k: "calc", t: "√3 是 tan60° 的值，不是这个三角函数的值" },
            { txt: "2", k: "unit", t: "正弦、余弦的值不会超过 1，这个数不可能出现" }
          ],
          sol: "特殊角三角函数值：sin30°=cos60°=1/2，sin45°=cos45°=√2/2，sin60°=cos30°=√3/2，tan45°=1，tan30°=√3/3，tan60°=√3。所以 " + it.q + "=" + it.a + "。"
        };
      },
      /* 一步：相似三角形对应边成比例 */
      function (r) {
        var k = r.i(2, 6), bc = r.i(2, 12);
        var ef = bc * k;
        return {
          kp: "s-ratio", kpName: "相似三角形的对应边",
          stem: "△ABC∽△DEF，相似比 AB:DE=1:" + k + "。若 BC=" + bc + "，则 EF 等于多少？",
          right: ef,
          wrongs: [
            { v: round(bc / k, 2), k: "concept", t: "相似比是 1:" + k + "，对应边同比放大，你把 EF 缩小了" },
            { v: bc + k, k: "read", t: "相似三角形对应边成比例，不是简单加减" }
          ],
          sol: "相似三角形对应边成比例：BC:EF=1:" + k + "，所以 EF=" + k + "×BC=" + k + "×" + bc + "=" + ef + "。"
        };
      }
    ],
    2: [
      /* 两步：解直角三角形（已知斜边与角求对边） */
      function (r) {
        var ang = r.pick([30, 45, 60]);
        var c = r.i(2, 10) * 2;
        var txt, sol;
        if (ang === 30) { txt = String(c / 2); sol = "sin30°=1/2，对边=" + c + "×1/2=" + (c / 2); }
        else if (ang === 45) { txt = (c / 2) + "√2"; sol = "sin45°=√2/2，对边=" + c + "×√2/2=" + (c / 2) + "√2"; }
        else { txt = (c / 2) + "√3"; sol = "sin60°=√3/2，对边=" + c + "×√3/2=" + (c / 2) + "√3"; }
        return {
          kp: "s-solve", kpName: "解直角三角形",
          stem: "在 Rt△ABC 中，∠C=90°，斜边 AB=" + c + "，∠A=" + ang + "°，则 ∠A 的对边 BC 等于",
          rightTxt: txt,
          wrongs: [
            { txt: (c / 2) + "√3", k: "concept", t: "sin" + ang + "° 的取值记错了，30° 是 1/2、45° 是 √2/2、60° 是 √3/2" },
            { txt: String(c), k: "read", t: "对边一定比斜边短，等于斜边说明把斜边当成了对边" }
          ],
          sol: sol + "。用正弦：对边=斜边×sin∠A。"
        };
      },
      /* 两步：坡度问题 */
      function (r) {
        var m = r.pick([2, 3, 4, 5]), l = r.i(2, 12) * m;
        return {
          kp: "s-slope", kpName: "坡度与坡角",
          stem: "某斜坡的坡度 i=1:" + m + "，沿斜坡水平前进 " + l + " 米，则上升的高度是多少米？",
          right: l / m,
          wrongs: [
            { v: l * m, k: "concept", t: "i=1:" + m + " 表示竖直高度与水平距离的比是 1:" + m + "，高度是水平距离除以 " + m },
            { v: l, k: "read", t: "水平距离与上升高度不是同一个量，坡度说明高度只有水平的 1/" + m }
          ],
          sol: "坡度 i=铅直高度:水平宽度=1:" + m + "，所以上升高度=" + l + "÷" + m + "=" + (l / m) + " 米。"
        };
      }
    ],
    3: [
      /* 综合：相似比与面积比 */
      function (r) {
        var k = r.pick([2, 3, 4]);
        return {
          kp: "s-area", kpName: "相似三角形的面积比",
          stem: "两个相似三角形的相似比是 1:" + k + "，则它们的面积比是",
          rightTxt: "1:" + (k * k),
          wrongs: [
            { txt: "1:" + k, k: "concept", t: "面积比是相似比的平方，不是相似比本身" },
            { txt: "1:" + (2 * k), k: "calc", t: "对应边放大 " + k + " 倍，面积要平方，不是乘 2" },
            { txt: "1:" + (k * k + k), k: "calc", t: "平方后多加了 " + k + "，面积比只由相似比的平方决定" }
          ],
          sol: "相似三角形的面积比等于相似比的平方：1²:" + k + "²=1:" + (k * k) + "。"
        };
      },
      /* 综合：仰角测高 */
      function (r) {
        var kind = r.pick([45, 30, 60]);
        var d = r.i(3, 15) * 3;
        var txt, sol;
        if (kind === 45) { txt = String(d); sol = "tan45°=1，楼高=" + d + "×1=" + d; }
        else if (kind === 30) { txt = round(d / 3, 2) + "√3"; sol = "tan30°=√3/3，楼高=" + d + "×√3/3=" + round(d / 3, 2) + "√3"; }
        else { txt = (d * 3) + "√3"; sol = "tan60°=√3，楼高=" + d + "×√3=" + (d * 3 > 999 ? nf(d) : d * 3) + "√3"; }
        return {
          kp: "s-app", kpName: "仰角与测高",
          stem: "在距楼底 " + d + " 米处测得楼顶的仰角为 " + kind + "°，则楼高是（视线、楼、地面构成直角三角形）",
          rightTxt: txt,
          wrongs: [
            { txt: round(d / 3, 2) + "√3", k: "concept", t: "仰角 " + kind + "° 对应的是 tan" + kind + "°，用错了三角函数" },
            { txt: String(d), k: "calc", t: "只有 45° 时楼高才等于水平距离，其他角度要乘对应的正切" }
          ],
          sol: sol + " 米。"
        };
      }
    ],
    4: [
      /* 压轴：面积和按相似比分配 */
      function (r) {
        var k1 = 2, k2 = 3;
        var s = r.i(2, 20) * 13;
        return {
          kp: "s-area", kpName: "相似多边形的面积分配",
          stem: "两个相似三角形的相似比是 2:3，它们的面积之和是 " + s + "，则较小三角形的面积是多少？",
          right: round(s * 4 / 13, 2),
          wrongs: [
            { v: round(s * 2 / 5, 2), k: "concept", t: "面积按相似比的平方分配（4:9），不是按 2:3 分配" },
            { v: round(s * 9 / 13, 2), k: "read", t: "题目问较小的三角形，你算的是较大的那个" }
          ],
          sol: "面积比 =2²:3²=4:9，共 13 份对应 " + s + "，每份 " + round(s / 13, 2) + "，较小面积 =4 份 =" + round(s * 4 / 13, 2) + "。"
        };
      },
      /* 压轴：两次观测的仰角 */
      function (r) {
        var d = r.i(2, 15);
        return {
          kp: "s-app", kpName: "两次观测求高",
          stem: "在 A 处测得塔顶仰角 60°，向塔走 " + d + " 米到 B 处，测得仰角 30°，则塔高是",
          rightTxt: round(d * 3 / 2, 2) + "√3",
          wrongs: [
            { txt: round(d / 2, 2) + "√3", k: "circuit", t: "两处观测对应两个直角三角形，要联立两个方程，只用一个条件会少一半" },
            { txt: String(d * 3), k: "calc", t: "解方程时把 √3 当成了 1，两个仰角的正切值不同" }
          ],
          sol: "设塔高 h，B 处到塔底距离 x：h=x·tan30°=√3x/3，h=(x+" + d + ")·tan60°=√3(x+" + d + ")。联立得 √3x/3=√3x+√3×" + d + "，解得 x=" + round(d / 2, 2) + "，h=√3×" + d + "×3/2=" + round(d * 3 / 2, 2) + "√3。"
        };
      }
    ]
  };

  /* =====================================================================
   * 8 统计与概率
   * ===================================================================== */
  M.TPL.stat = {
    1: [
      /* 一步：平均数 */
      function (r) {
        var mean = r.i(62, 95);
        var o1 = r.pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]);
        var o2 = r.pick([-6, -5, -4, 3, 4, 5, 6, 7]);
        var o3 = r.pick([-7, -5, -3, 2, 4, 6]);
        var o4 = -(o1 + o2 + o3);
        var a = mean + o1, b = mean + o2, c = mean + o3, d = mean + o4;
        return {
          kp: "st-mean", kpName: "平均数",
          stem: "某小组 4 名同学的得分分别是 " + a + "、" + b + "、" + c + "、" + d + "，这组数据的平均数是",
          right: mean,
          wrongs: [
            { v: a + b + c + d, k: "concept", t: "这是总和，平均数还要除以数据个数 4" },
            { v: round((a + b + c) / 3, 2), k: "cond", t: "漏掉了第 4 个数，求平均要把所有数据都算进去" }
          ],
          sol: "平均数 =(" + a + "+" + b + "+" + c + "+" + d + ")÷4=" + (a + b + c + d) + "÷4=" + mean + "。"
        };
      },
      /* 一步：中位数 */
      function (r) {
        var nums = [];
        for (var i = 0; i < 5; i++) nums.push(r.i(50, 100));
        nums.sort(function (x, y) { return x - y; });
        var med = nums[2];
        return {
          kp: "st-median", kpName: "中位数",
          stem: "一组数据（已按从小到大排列）：" + nums.join("、") + "，这组数据的中位数是",
          right: med,
          wrongs: [
            { v: nums[4] - nums[0], k: "concept", t: "这是极差，中位数是位置居中的那个数" },
            { v: round((nums[0] + nums[4]) / 2, 2), k: "calc", t: "中位数要看位置，不是首尾两数的平均" }
          ],
          sol: "数据共 5 个，中位数是第 3 个（位置居中）的数，即 " + med + "。"
        };
      }
    ],
    2: [
      /* 两步：加权平均数 */
      function (r) {
        var a = r.i(70, 95), b = r.i(70, 95), c = r.i(70, 95);
        var w1 = 4, w2 = 3, w3 = 3;
        var sum = a * w1 + b * w2 + c * w3;
        var avg = round(sum / 10, 2);
        return {
          kp: "st-weight", kpName: "加权平均数",
          stem: "某同学的平时成绩 " + a + " 分（占 40%）、期中 " + b + " 分（占 30%）、期末 " + c + " 分（占 30%），他的总评成绩是",
          right: avg,
          wrongs: [
            { v: round((a + b + c) / 3, 2), k: "concept", t: "三项权重不同，不能直接取算术平均" },
            { v: round(sum / 3, 2), k: "calc", t: "加权后应该除以权重之和 10（即 1），不是除以 3" }
          ],
          sol: "总评 =40%×" + a + "+30%×" + b + "+30%×" + c + "=" + round(a * 0.4, 2) + "+" + round(b * 0.3, 2) + "+" + round(c * 0.3, 2) + "=" + avg + "。"
        };
      },
      /* 两步：简单两步概率 */
      function (r) {
        var kind = r.pick([1, 2]);
        if (kind === 1) {
          return {
            kp: "st-prob", kpName: "两步事件的概率",
            stem: "同时抛掷两枚质地均匀的硬币，恰好一枚正面朝上的概率是",
            rightTxt: "1/2",
            wrongs: [
              { txt: "1/4", k: "concept", t: "两枚硬币共 4 种等可能结果，「恰好一正一反」占其中 2 种" },
              { txt: "3/4", k: "cond", t: "把「至少一枚正面」当成了「恰好一枚正面」，多算了两个都正面" }
            ],
            sol: "所有结果为（正,正）、（正,反）、（反,正）、（反,反）共 4 种，恰好一枚正面占 2 种，概率 =2/4=1/2。"
          };
        }
        return {
          kp: "st-prob", kpName: "两步事件的概率",
          stem: "袋中有 3 个红球和 2 个白球，随机摸出一个球记下颜色后放回，再摸一次，两次都摸到红球的概率是",
          rightTxt: "9/25",
          wrongs: [
            { txt: "3/5", k: "concept", t: "这是摸一次得到红球的概率，两次要相乘" },
            { txt: "9/20", k: "cond", t: "有放回时第二次分母仍是 5，不能按不放回算成 20" },
            { txt: "6/25", k: "calc", t: "两次独立事件要相乘而不是相加：3/5×3/5=9/25" }
          ],
          sol: "每次摸到红球的概率都是 3/5，两次独立，概率 =(3/5)×(3/5)=9/25。"
        };
      }
    ],
    3: [
      /* 综合：扇形统计图读数 */
      function (r) {
        var pct = r.pick([20, 25, 30, 40, 50]);
        var total = r.i(4, 20) * 20;
        var part = total * pct / 100;
        if (part !== Math.round(part)) return null;
        return {
          kp: "st-chart", kpName: "统计图的信息读取",
          stem: "某校共有学生 " + total + " 人，扇形统计图中「步行上学」占 " + pct + "%，则步行上学的学生有多少人？",
          right: part,
          wrongs: [
            { v: total - part, k: "read", t: "这是其余方式的人数，题目问的是步行的人数" },
            { v: round(total / pct, 2), k: "concept", t: "百分比是乘除关系，人数 =总数×百分比，不是相除" }
          ],
          sol: "步行人数 = 总人数×所占百分比 =" + total + "×" + pct + "%=" + part + " 人。",
          tags: ["exp"]
        };
      },
      /* 综合：方差计算 */
      function (r) {
        var base = r.i(4, 12);
        var data = [base, base + 1, base - 1, base + 2];
        var mean = base + 0.5;
        var v = 0;
        for (var i = 0; i < data.length; i++) v += Math.pow(data[i] - mean, 2);
        v = round(v / 4, 3);
        return {
          kp: "st-var", kpName: "方差",
          stem: "一组数据：" + data.join("、") + "，这组数据的方差是",
          right: v,
          wrongs: [
            { v: round(Math.sqrt(v), 3), k: "concept", t: "这是标准差，方差是标准差再平方" },
            { v: round(v / 3, 3), k: "calc", t: "方差要除以数据个数 4，不是 3" }
          ],
          sol: "平均数 =(" + data.join("+") + ")÷4=" + mean + "，方差 =[(各数与平均数的差)² 之和]÷4=" + v + "。",
          tags: ["exp"]
        };
      }
    ],
    4: [
      /* 压轴：用样本估计总体 */
      function (r) {
        var n = r.i(5, 20) * 10;          /* 样本容量 50~200 */
        var tenths = r.i(3, 8);            /* 每 10 件里达标的件数，即达标率 tenths/10 */
        var good = n / 10 * tenths;
        var p = tenths / 10;
        var total = r.pick([400, 600, 800, 1000, 1200, 2000]);
        var est = Math.round(total * p);
        return {
          kp: "st-estimate", kpName: "用样本估计总体",
          stem: "从一批 " + total + " 件产品中随机抽取 " + n + " 件检测，发现 " + good + " 件达到优秀标准。据此估计这批产品中达到优秀标准的有多少件？",
          right: est,
          wrongs: [
            { v: good, k: "concept", t: "这是样本里的达标件数，要按比例换算到总体" },
            { v: Math.round(total * (1 - p)), k: "read", t: "题目问达标数量，你算的是未达标的数量" }
          ],
          sol: "样本达标率 =" + good + "/" + n + "=" + nf(p) + "，估计总体达标数 =" + total + "×" + nf(p) + "=" + est + " 件。",
          tags: ["exp"]
        };
      },
      /* 压轴：概率与方程 */
      function (r) {
        var a = r.i(2, 8);
        var x = 2 * a;
        return {
          kp: "st-prob", kpName: "概率中的方程思想",
          stem: "不透明袋中装有 " + a + " 个红球和一些白球，每个球除颜色外都相同。随机摸出一个球，若摸到红球的概率是 1/3，则白球有多少个？",
          right: x,
          wrongs: [
            { v: a, k: "circuit", t: "红球概率 1/3 说明红球只占总数的三分之一，白球应是红球的 2 倍" },
            { v: 3 * a, k: "calc", t: "3a 是球的总数，白球数是总数减去红球" }
          ],
          sol: "设白球 x 个，则 " + a + "/((" + a + ")+x)=1/3，解得 3×" + a + "=" + a + "+x，x=2×" + a + "=" + x + " 个。注意概率题要回到「总数 = 各颜色之和」。",
          tags: ["exp"]
        };
      }
    ]
  };

  /* =====================================================================
   * 题库装配：每个（专项 × 难度）池 PER 道，按题干去重，模板枯竭自动淘汰
   * ===================================================================== */
  M._cache = M._cache || {};

  M.pool = function (sub, lv) {
    var key = sub + "|" + lv;
    if (M._cache[key]) return M._cache[key];
    var list = (M.TPL[sub] && M.TPL[sub][lv]) || [];
    var out = [], seen = {}, dead = {}, tries = 0, dupRun = {};

    while (out.length < M.PER && tries < 3000) {
      var idx = tries % list.length;
      tries += 1;
      if (dead[idx] || !list[idx]) continue;

      var item = null;
      for (var a = 0; a < 6 && !item; a++) {
        var seed = hashStr(sub + "|" + lv + "|" + idx + "|" + tries + "|" + a);
        var cfg = null;
        try { cfg = list[idx](R(seed)); } catch (e) { cfg = null; }
        if (!cfg) continue;
        var cand = M._mk(cfg, sub, lv, out.length + 1);
        if (!cand) continue;
        if (seen[cand.stem]) continue;
        cand.id = "m-" + sub + "-" + lv + "-" + (out.length + 1);
        item = cand;
      }

      if (item) {
        seen[item.stem] = 1;
        out.push(item);
        dupRun[idx] = 0;
      } else {
        dupRun[idx] = (dupRun[idx] || 0) + 1;
        if (dupRun[idx] > 40) dead[idx] = 1;
      }

      var alive = 0;
      for (var k = 0; k < list.length; k++) { if (!dead[k]) alive += 1; }
      if (!alive) break;
    }
    M._cache[key] = out;
    return out;
  };

  M.totalCount = function () {
    var subs = M.subjects || [];
    var n = 0;
    for (var i = 0; i < subs.length; i++) n += M.countSub();
    return n;
  };
  M.countSub = function () {
    var diffs = M.diffs || [];
    return M.PER * diffs.length;
  };
})();