/* 中考数学专项练习 · 程序化题库（A：公共设施 + 实数与运算 + 整式与因式分解 + 方程与不等式）
 * 设计要点：
 *   1) 四档难度按「题目结构」分层，不是只把数字改大：
 *      L1 一步套定义/公式；L2 两步推理；L3 跨知识点或实际情境；L4 含参数与分类讨论。
 *   2) 题面里的数全部由代码算，正确项与干扰项都不手抄，避免答案错。
 *   3) 每个干扰项自带错因键与「具体错在哪一步」的说明。
 */
(function () {
  "use strict";

  var M = window.MATH = window.MATH || { questions: [] };
  M.PER = 32;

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
  /* 把 x + p 写成 (x+3) / (x-3) 的形式 */
  function fac(p) { return p >= 0 ? "(x+" + p + ")" : "(x-" + (-p) + ")"; }

  /* ---------------- 组装一道题 ---------------- */
  function make(cfg, sub, lv, n) {
    var unit = cfg.unit || "";
    var rightTxt = cfg.rightTxt != null ? cfg.rightTxt : (nf(cfg.right) + unit);
    var cands = [];
    var ws = cfg.wrongs || [];
    for (var i = 0; i < ws.length; i++) {
      var w = ws[i];
      var txt = w.txt != null ? w.txt : (nf(w.v) + unit);
      cands.push({ txt: txt, k: w.k || "calc", t: w.t || "这一步算错了，回到公式再代一次" });
    }
    if (typeof cfg.right === "number" && isFinite(cfg.right) && cfg.right !== 0) {
      var fb = [cfg.right * 2, cfg.right / 2, cfg.right + 2, cfg.right + cfg.right * 3];
      for (var f = 0; f < fb.length; f++) {
        if (!isFinite(fb[f])) continue;
        if (Math.abs(fb[f] - cfg.right) < 1e-9) continue;
        cands.push({ txt: nf(fb[f]) + unit, k: "calc", t: "答案与题目的量级对不上，多半是代入时把某个数算错了" });
      }
    } else {
      /* 文本型答案：用「把其中一个数改一位」造干扰项，比通用话术更接近真实选项 */
      var tv = [];
      var nums = rightTxt.match(/-?\d+(\.\d+)?/g) || [];
      for (var ni = 0; ni < nums.length && tv.length < 4; ni++) {
        var b0 = parseFloat(nums[ni]);
        var alt = [b0 + 1, b0 - 1, b0 * 2];
        for (var ai = 0; ai < alt.length && tv.length < 4; ai++) {
          if (!isFinite(alt[ai])) continue;
          var piece = rightTxt.replace(nums[ni], nf(alt[ai]));
          if (piece !== rightTxt && tv.indexOf(piece) < 0) tv.push(piece);
        }
      }
      if (!tv.length && /[<>]/.test(rightTxt)) {
        tv.push(rightTxt.replace("<", "\u00a7").replace(">", "<").replace("\u00a7", ">"));
      }
      if (!tv.length && cfg.textFB) {
        for (var tf = 0; tf < cfg.textFB.length; tf++) tv.push(cfg.textFB[tf]);
      }
      if (!tv.length) return null;
      for (var q = 0; q < tv.length; q++) cands.push({ txt: tv[q], k: "calc", t: "把正确答案里的一个数改了一位，先自己算一遍再对照选项" });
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
      id: "m-" + sub + "-" + lv + "-" + n,
      sub: sub, lv: lv, kp: cfg.kp, kpName: cfg.kpName,
      stem: cfg.stem, opts: opts, ans: ans, sol: cfg.sol, mis: mis, tags: cfg.tags || []
    };
  }
  M._mk = make;

  M.TPL = M.TPL || {};

  /* =====================================================================
   * 1 实数与运算
   * ===================================================================== */
  M.TPL.real = {
    1: [
      /* 一步：绝对值的几何意义 */
      function (r) {
        var a = r.i(3, 80);
        return {
          kp: "re-abs", kpName: "绝对值与相反数",
          stem: "点 A 在数轴上表示 -" + a + "，点 A 到原点的距离是多少？",
          right: a,
          wrongs: [
            { v: -a, k: "unit", t: "距离是长度不带负号，你把数轴上的坐标直接当成了距离" },
            { v: a + 1, k: "calc", t: "数轴上一个单位长度对应距离 1，这里多数了一个格" }
          ],
          sol: "点到原点的距离等于这个数的绝对值：|-" + a + "|=" + a + "，所以点 A 到原点的距离是 " + a + "。"
        };
      },
      /* 一步：算术平方根 */
      function (r) {
        var n = r.i(2, 25);
        return {
          kp: "re-sqrt", kpName: "平方根与立方根",
          stem: "√(" + n + "²) 的值是多少？",
          right: n,
          wrongs: [
            { v: -n, k: "unit", t: "算术平方根的结果一定是非负数，你多加了负号" },
            { v: n * n, k: "concept", t: "把平方根当成了平方，√(n²) 不是 n²" }
          ],
          sol: "算术平方根只取非负值，√(" + n + "²)=|" + n + "|=" + n + "。"
        };
      }
    ],
    2: [
      /* 两步：负指数幂 */
      function (r) {
        var a = r.i(2, 7), m = r.i(2, 3);
        var right = Math.pow(a, m);
        return {
          kp: "re-pow", kpName: "零指数与负指数幂",
          stem: "计算 (1/" + a + ")^-" + m + " 的值。",
          right: right,
          wrongs: [
            { v: 1 / right, k: "concept", t: "负指数表示先取倒数再取正指数，你又取了一次倒数" },
            { v: a * m, k: "calc", t: "把负指数当成了乘数，指数不是用来乘底数的" }
          ],
          sol: "(1/" + a + ")^-" + m + " = " + a + "^" + m + " = " + a + " 连乘 " + m + " 次 = " + right + "。负指数先把底数取倒数，指数再取正。"
        };
      },
      /* 两步：二次根式化简 √(m²n)=m√n */
      function (r) {
        var m = r.i(2, 6), n = r.i(2, 13);
        return {
          kp: "re-radical", kpName: "二次根式的化简",
          stem: "化简 √(" + (m * m * n) + ") 的结果是",
          rightTxt: m + "√" + n,
          wrongs: [
            { txt: "√" + (m * n), k: "concept", t: "把根号外的因数又乘回根号里了，开方要把完全平方因数提到根号外" },
            { txt: n + "√" + m, k: "concept", t: "根号内外的因数位置弄反了，提出来的是平方因数 " + m + "，留在根号里的是 " + n }
          ],
          textFB: ["√" + (m * m * n), m * n + "√" + n, m + "√" + (n * n)],
          sol: "√(" + (m * m * n) + ")=√(" + (m * m) + "×" + n + ")=√(" + m + "²)×√" + n + "=" + m + "√" + n + "。"
        };
      }
    ],
    3: [
      /* 三步：含根式的代数式求值 */
      function (r) {
        var a = r.i(2, 40);
        return {
          kp: "re-eval", kpName: "含根式代数式求值",
          stem: "已知 x=√" + a + "+1，则 x²-2x 的值是多少？",
          right: a - 1,
          wrongs: [
            { v: a, k: "calc", t: "展开 (√a+1)² 得到 a+2√a+1，再减 2√a+2，剩下的常数是 -1，你漏掉了这个 -1" },
            { v: a + 1, k: "cond", t: "只代入了 x²，没有把 -2x 一起代入" }
          ],
          sol: "x²-2x=(√" + a + "+1)²-2(√" + a + "+1)=(" + a + "+2√" + a + "+1)-(2√" + a + "+2)=" + a + "-1=" + (a - 1) + "。"
        };
      },
      /* 三步：非负性求值 */
      function (r) {
        var a = r.i(1, 9), b = r.i(1, 9);
        return {
          kp: "re-nonneg", kpName: "非负数的性质",
          stem: "若 √(x-" + a + ") + |y+" + b + "| = 0，则 x-y 的值是多少？",
          right: a + b,
          wrongs: [
            { v: a - b, k: "unit", t: "由 y+" + b + "=0 得 y=-" + b + "，x-y 里要减负数，你写成了减正数" },
            { v: -a - b, k: "calc", t: "把 x 也解成了负数；x-" + a + "=0 得 x=" + a + " 是正数" }
          ],
          sol: "两个非负数相加为 0，只能各自为 0：x-" + a + "=0 得 x=" + a + "；y+" + b + "=0 得 y=-" + b + "。所以 x-y=" + a + "-(-" + b + ")=" + (a + b) + "。"
        };
      }
    ],
    4: [
      /* 压轴：分类讨论 */
      function (r) {
        var k = r.i(2, 12);
        return {
          kp: "re-abs", kpName: "绝对值方程的分类讨论",
          stem: "若 √(x²)=" + k + "，则 x 的值是",
          rightTxt: "x=±" + k,
          wrongs: [
            { txt: "x=" + k, k: "circuit", t: "√(x²)=|x|，绝对值等于 " + k + " 的数有两个，你只取了正的那个" },
            { txt: "x=" + (-k), k: "circuit", t: "同理只取了负的那个，绝对值方程一般有两解" },
            { txt: "x=" + (k * k), k: "concept", t: "把 |x|=" + k + " 解成了 x²=" + k + "，开方与平方搞混了" }
          ],
          sol: "√(x²)=|x|=" + k + "，即 x 到原点的距离是 " + k + "，所以 x=" + k + " 或 x=-" + k + "。"
        };
      },
      /* 压轴：数轴上的绝对值化简 */
      function (r) {
        var a = r.i(-9, -1), b = r.i(0, 4), c = r.i(b + 2, b + 9);
        return {
          kp: "re-abs", kpName: "含绝对值的化简",
          stem: "已知 a<b<c，且 a=" + a + "，b=" + b + "，c=" + c + "，则 √((a-b)²)+|b-c| 的值是",
          right: c - a,
          wrongs: [
            { v: (b - a) - (c - b), k: "circuit", t: "b-c<0，去绝对值要取相反数，你直接减了" },
            { v: a - c, k: "unit", t: "去绝对值后两项都变号了，但 a-b<0 应取 b-a，方向反了" }
          ],
          sol: "a-b<0，√((a-b)²)=|a-b|=b-a；b-c<0，|b-c|=c-b。两项相加 (b-a)+(c-b)=c-a=" + (c - a) + "。"
        };
      }
    ]
  };

  /* =====================================================================
   * 2 整式与因式分解
   * ===================================================================== */
  M.TPL.algebra = {
    1: [
      /* 一步：同底数幂相乘 */
      function (r) {
        var a = r.i(2, 9), m = r.i(2, 6), n = r.i(2, 6);
        return {
          kp: "al-pow", kpName: "幂的运算",
          stem: "计算 a^" + m + " · a^" + n + " 的结果（a≠0）。",
          rightTxt: "a^" + (m + n),
          wrongs: [
            { txt: "a^" + (m * n), k: "concept", t: "同底数幂相乘是指数相加，不是相乘；指数相乘对应的是幂的乘方" },
            { txt: "a^" + Math.abs(m - n), k: "concept", t: "把乘法当成了除法，同底数幂相除才是指数相减" },
            { txt: "2a^" + (m + n), k: "calc", t: "系数只有 1，不要凭空写出一个 2" }
          ],
          sol: "同底数幂相乘，底数不变、指数相加：a^" + m + "·a^" + n + "=a^(" + m + "+" + n + ")=a^" + (m + n) + "。"
        };
      },
      /* 一步：合并同类项 */
      function (r) {
        var p = r.i(3, 12), q = r.i(2, 9), s = r.i(1, 5);
        var k = p + q - s;
        if (k === 0) { s = s + 1; k = p + q - s; }
        return {
          kp: "al-simplify", kpName: "合并同类项",
          stem: "化简 " + p + "x² + " + q + "x² - " + s + "x² 的结果是",
          rightTxt: k + "x²",
          wrongs: [
            { txt: (p + q + s) + "x²", k: "unit", t: "减号后面的项系数要变号，你把它当成加 " + s + " 了" },
            { txt: (p * q - s) + "x²", k: "concept", t: "同类项合并是系数相加减，不是相乘" }
          ],
          sol: "同类项的字母和指数都不变，只把系数相加减：" + p + "+" + q + "-" + s + "=" + k + "，结果是 " + k + "x²。"
        };
      }
    ],
    2: [
      /* 两步：平方差 */
      function (r) {
        var a = r.i(2, 12);
        return {
          kp: "al-formula", kpName: "平方差公式",
          stem: "计算 (x+" + a + ")(x-" + a + ") 的结果。",
          rightTxt: "x²-" + (a * a),
          wrongs: [
            { txt: "x²+" + (a * a), k: "unit", t: "平方差是「平方相减」，中间项抵消后符号是减号" },
            { txt: "x²-" + a, k: "calc", t: "公式里减的是 " + a + " 的平方，不是 " + a + " 本身" },
            { txt: "x²-" + (2 * a) + "x+" + (a * a), k: "concept", t: "这是完全平方公式的结果，平方差没有中间的 2ax 项" }
          ],
          sol: "(x+" + a + ")(x-" + a + ")=x²-" + a + "²=x²-" + (a * a) + "。"
        };
      },
      /* 两步：十字相乘因式分解 */
      function (r) {
        var p = r.i(1, 12) * (r.chance(0.5) ? 1 : -1);
        var q = r.i(1, 12) * (r.chance(0.5) ? 1 : -1);
        if (p === q) q = q + (q > 0 ? 1 : -1);
        var b = p + q, c = p * q;
        var stem = "分解因式：x²" + (b === 0 ? "" : (b > 0 ? "+" + b : b) + "x") + (c >= 0 ? "+" + c : c) + "。";
        return {
          kp: "al-factor", kpName: "用十字相乘法分解因式",
          stem: stem,
          rightTxt: fac(p) + fac(q),
          wrongs: [
            { txt: fac(-p) + fac(-q), k: "unit", t: "一次项系数是两根之和，你把它当成两根之差了，符号整体反了" },
            { txt: fac(p) + fac(-q), k: "calc", t: "常数项 " + c + " 的符号说明两个因数的符号，这里配上后乘积不对" },
            { txt: "(x" + (b >= 0 ? "+" : "-") + Math.abs(b) + ")(x" + (c >= 0 ? "+" : "-") + Math.abs(c) + ")", k: "concept", t: "把一次项系数和常数项直接搬进括号，展开后与题目不符" }
          ],
          sol: "设 x²+" + b + "x+" + c + "=(x+p)(x+q)，则 p+q=" + b + "、pq=" + c + "，取 p=" + p + "、q=" + q + "，所以原式=" + fac(p) + fac(q) + "。"
        };
      }
    ],
    3: [
      /* 综合：分式化简 */
      function (r) {
        var a = r.i(2, 15);
        return {
          kp: "al-frac", kpName: "分式的化简",
          stem: "化简 (x²-" + (a * a) + ")/(x-" + a + ")（x≠" + a + "）的结果是",
          rightTxt: "x+" + a,
          wrongs: [
            { txt: "x-" + a, k: "concept", t: "分子分解成 (x+" + a + ")(x-" + a + ") 后约掉的是 (x-" + a + ")，剩下的是 x+" + a },
            { txt: "x²+" + a, k: "calc", t: "只约掉了分母的常数，没有把整个因式约掉" }
          ],
          sol: "分子用平方差分解：x²-" + (a * a) + "=(x+" + a + ")(x-" + a + ")，与分母的 (x-" + a + ") 约掉，得 x+" + a + "。"
        };
      },
      /* 综合：提公因式 + 平方差 */
      function (r) {
        var k = r.i(2, 6), m = r.i(2, 7);
        return {
          kp: "al-factor", kpName: "因式分解的综合",
          stem: "分解因式：" + k + "x²-" + (k * m * m) + "。",
          rightTxt: k + fac(m) + fac(-m),
          wrongs: [
            { txt: k + "(x²-" + m + ")", k: "concept", t: "平方差分解不彻底，" + (m * m) + " 还要继续写成 " + m + "² 再分解" },
            { txt: k + "(x-" + m + ")²", k: "concept", t: "这是完全平方式的形式，展开后中间项不为 0，与题目不符" }
          ],
          sol: "先提公因式 " + k + "：" + k + "(x²-" + (m * m) + ")，再用平方差：" + k + "(x+" + m + ")(x-" + m + ")。"
        };
      }
    ],
    4: [
      /* 压轴：由和与积求平方和 */
      function (r) {
        var s = r.i(3, 12), p = r.i(1, 4) * r.i(1, 4);
        return {
          kp: "al-identity", kpName: "完全平方公式的变形",
          stem: "已知 a+b=" + s + "，ab=" + p + "，则 a²+b² 的值是多少？",
          right: s * s - 2 * p,
          wrongs: [
            { v: s * s - p, k: "calc", t: "(a+b)² 展开是 a²+2ab+b²，要减两个 ab，你只减了一个" },
            { v: s * s + 2 * p, k: "unit", t: "求的是 a²+b²，应该把 2ab 减掉，你加上了" }
          ],
          sol: "a²+b²=(a+b)²-2ab=" + s + "²-2×" + p + "=" + (s * s) + "-" + (2 * p) + "=" + (s * s - 2 * p) + "。"
        };
      },
      /* 压轴：整数分解的可能个数 */
      function (r) {
        var cand = [6, 8, 10, 12, 15, 18, 20, 24];
        var n = r.pick(cand);
        var d = 0;
        for (var i = 1; i <= n; i++) { if (n % i === 0) d += 1; }
        return {
          kp: "al-factor", kpName: "含参因式分解的分类讨论",
          stem: "若关于 x 的多项式 x²+mx+" + n + " 能分解成 (x+a)(x+b)，其中 a、b 为整数，则 m 可能的取值共有多少个？",
          right: d,
          wrongs: [
            { v: d / 2, k: "circuit", t: "a、b 可以都是负数，两个负因数的情形你漏掉了" },
            { v: d + 2, k: "calc", t: "整数因数对是按乘积 " + n + " 配的，不需要再加额外的情形" }
          ],
          unit: " 个",
          sol: "由 (x+a)(x+b)=x²+(a+b)x+ab 得 ab=" + n + "、m=a+b。" + n + " 的正因数对共 " + (d / 2) + " 组，每组可取全正或全负，得到 ±（两数之和），共 " + d + " 个互不相同的 m。"
        };
      }
    ]
  };

  /* =====================================================================
   * 3 方程与不等式
   * ===================================================================== */
  M.TPL.equation = {
    1: [
      /* 一步：一元一次方程 */
      function (r) {
        var a = r.i(2, 9), x0 = r.i(1, 12), b = r.i(1, 20);
        var c = a * x0 + b;
        return {
          kp: "eq-linear", kpName: "一元一次方程",
          stem: "解方程：" + a + "x+" + b + "=" + c + "。x 等于多少？",
          right: x0,
          wrongs: [
            { v: c - b, k: "cond", t: "移项后还要除以未知数的系数 " + a + "，你只做了移项" },
            { v: c + b, k: "unit", t: "把 +" + b + " 移到右边要变号成 -" + b + "，符号没变" }
          ],
          sol: "移项得 " + a + "x=" + c + "-" + b + "=" + (c - b) + "，两边同除以 " + a + " 得 x=" + x0 + "。"
        };
      },
      /* 一步：一元一次不等式 */
      function (r) {
        var a = r.i(2, 9), q = r.i(1, 9);
        return {
          kp: "eq-ineq", kpName: "一元一次不等式",
          stem: "解不等式 " + a + "x>" + (a * q) + "，解集是",
          rightTxt: "x>" + q,
          wrongs: [
            { txt: "x<" + q, k: "concept", t: "两边同除以正数 " + a + "，不等号方向不变" },
            { txt: "x>" + (a * q - a), k: "calc", t: "只把常数项移过去，忘了两边要同时除以系数 " + a }
          ],
          sol: "两边同除以正数 " + a + "，不等号方向不变：x>" + (a * q) + "÷" + a + "=" + q + "。"
        };
      }
    ],
    2: [
      /* 两步：二元一次方程组 */
      function (r) {
        var x0 = r.i(1, 8), y0 = r.i(1, 8);
        var a = r.i(2, 5), b = r.i(1, 5), c = r.i(1, 5), d = r.i(2, 5);
        if (a * d - b * c === 0) { d = d + 1; }
        var e1 = a * x0 + b * y0, e2 = c * x0 + d * y0;
        return {
          kp: "eq-system", kpName: "二元一次方程组",
          stem: "解方程组：" + a + "x" + (b === 1 ? "+y" : "+" + b + "y") + "=" + e1 + "，" + c + "x" + (d === 1 ? "+y" : "+" + d + "y") + "=" + e2 + "。x 等于多少？",
          right: x0,
          wrongs: [
            { v: y0, k: "read", t: "题目问的是 x，你求出 y 就停了" },
            { v: x0 + y0, k: "concept", t: "把两个未知数的值相加了，方程组的解要分别写" }
          ],
          sol: "消元后解得 x=" + x0 + "、y=" + y0 + "。代回第一个方程校验：" + a + "×" + x0 + "+" + b + "×" + y0 + "=" + e1 + "，成立。"
        };
      },
      /* 两步：因式分解法解一元二次方程 */
      function (r) {
        var p = r.i(1, 9), q = r.i(p + 1, p + 9);
        return {
          kp: "eq-quad", kpName: "一元二次方程的解法",
          stem: "方程 (x-" + p + ")(x-" + q + ")=0 的解是",
          rightTxt: "x=" + p + " 或 x=" + q,
          wrongs: [
            { txt: "x=" + (-p) + " 或 x=" + (-q), k: "unit", t: "括号里是 x 减常数，令括号为 0 得 x 等于这个常数本身，符号不要反" },
            { txt: "x=" + p + " 或 x=" + (-q), k: "calc", t: "两个括号要分别等于 0，其中一个符号取反了" }
          ],
          sol: "两个因式相乘为 0，则至少一个为 0：x-" + p + "=0 或 x-" + q + "=0，所以 x=" + p + " 或 x=" + q + "。"
        };
      }
    ],
    3: [
      /* 综合：判别式判断根的情况 */
      function (r) {
        var m = r.i(2, 9), n = r.i(1, 15);
        var delta = m * m - 4 * n;
        var ansTxt = delta > 0 ? "有两个不相等的实数根" : (delta === 0 ? "有两个相等的实数根" : "没有实数根");
        return {
          kp: "eq-disc", kpName: "一元二次方程根的判别式",
          stem: "关于 x 的方程 x²-" + (2 * m) + "x+" + n + "=0 的根的情况是",
          rightTxt: ansTxt,
          textFB: ["有两个不相等的实数根", "有两个相等的实数根", "没有实数根"],
          wrongs: [
            { txt: delta > 0 ? "没有实数根" : "有两个不相等的实数根", k: "unit", t: "先算 Δ=b²-4ac=" + delta + "，正负决定根的情况，符号判反了" },
            { txt: "有两个相等的实数根", k: "calc", t: "Δ=" + delta + " 不等于 0，只有 Δ=0 才是两个相等实根" }
          ],
          sol: "Δ=(-" + (2 * m) + ")²-4×1×" + n + "=" + (m * m * 4) + "-" + (4 * n) + "=" + delta + "。" +
            (delta > 0 ? "Δ>0，方程有两个不相等的实数根。" : (delta === 0 ? "Δ=0，方程有两个相等的实数根。" : "Δ<0，方程没有实数根。"))
        };
      },
      /* 综合：根与系数的关系 */
      function (r) {
        var p = r.i(1, 9), q = r.i(1, 9);
        var s = p + q, prod = p * q;
        var num = s, den = prod;
        var g = 1;
        for (var i = 2; i <= Math.min(num, den); i++) { if (num % i === 0 && den % i === 0) g = i; }
        var txt = (num / g) + (den / g === 1 ? "" : "/" + (den / g));
        return {
          kp: "eq-vieta", kpName: "根与系数的关系",
          stem: "设 x₁、x₂ 是方程 x²-" + s + "x+" + prod + "=0 的两个根，则 1/x₁+1/x₂ 的值是",
          rightTxt: txt,
          wrongs: [
            { txt: (prod + "/" + s), k: "unit", t: "1/x₁+1/x₂=(x₁+x₂)/(x₁x₂)，分子是两根之和，位置写反了" },
            { txt: String(s), k: "calc", t: "通分后分母是两根之积 " + prod + "，不能直接丢掉" }
          ],
          sol: "由韦达定理 x₁+x₂=" + s + "、x₁x₂=" + prod + "，所以 1/x₁+1/x₂=(x₁+x₂)/(x₁x₂)=" + s + "/" + prod + (txt === s + "/" + prod ? "" : "=" + txt) + "。"
        };
      }
    ],
    4: [
      /* 压轴：含参方程根的情况 */
      function (r) {
        var a = r.i(2, 13);
        return {
          kp: "eq-param", kpName: "含参一元二次方程",
          stem: "若关于 x 的方程 x²-" + (2 * a) + "x+m=0 有两个不相等的实数根，则 m 的取值范围是",
          rightTxt: "m<" + (a * a),
          wrongs: [
            { txt: "m<" + (2 * a), k: "unit", t: "判别式是 b²-4ac，这里 b=-" + (2 * a) + "，b²=" + (4 * a * a) + "，除 4 后是 " + (a * a) },
            { txt: "m>" + (a * a), k: "circuit", t: "两个不相等实根要求 Δ>0，即 " + (4 * a * a) + "-4m>0，不等号方向写反了" }
          ],
          sol: "Δ=(-" + (2 * a) + ")²-4×1×m=" + (4 * a * a) + "-4m>0，解得 m<" + (a * a) + "。别漏掉二次项系数不为 0 这一前提（本题已是 1）。",
          tags: ["safety"]
        };
      },
      /* 压轴：增长率实际情境 */
      function (r) {
        var rate = r.pick([5, 10, 15, 20, 25, 30, 40, 50]);
        var base = 100;
        var now = Math.round(base * Math.pow(1 - rate / 100, 2) * 100) / 100;
        return {
          kp: "eq-growth", kpName: "一元二次方程的实际应用",
          stem: "某商品原价 " + base + " 元，连续两次降价，每次降价的百分率相同，现价为 " + nf(now) + " 元，则每次降价的百分率是",
          rightTxt: rate + "%",
          wrongs: [
            { txt: (rate * 2) + "%", k: "concept", t: "两次降价的百分率是叠乘关系，不能把总降幅平分成两次" },
            { txt: (100 - rate) + "%", k: "read", t: "把「降价后的价格占原价的百分比」当成了降价的百分率" }
          ],
          sol: "设每次降价率为 x，则 " + base + "(1-x)²=" + nf(now) + "，(1-x)²=" + nf(now / base) + "，1-x=" + nf(1 - rate / 100) + "，x=" + rate + "%。增长率问题注意「两次」是平方关系。",
          tags: ["safety"]
        };
      },
      /* 压轴：不等式组整数解的个数（端点归属是关键） */
      function (r) {
        var a = r.i(-6, 6), gap = r.i(2, 9), b = a + gap;
        var cnt = 0;
        for (var v = a + 1; v <= b; v++) cnt += 1;
        return {
          kp: "eq-ineqset", kpName: "一元一次不等式组",
          stem: "关于 x 的不等式组 x>" + a + " 且 x≤" + b + " 的整数解共有多少个？",
          right: cnt,
          wrongs: [
            { v: cnt + 1, k: "safety", t: "端点要单独看：x>" + a + " 不含 " + a + "，x≤" + b + " 含 " + b + "，两头容易多算一个" },
            { v: cnt - 1, k: "safety", t: "少算了一个端点：x≤" + b + " 是含 " + b + " 的，别把它漏掉" }
          ],
          sol: "先把解集写成 " + a + "<x≤" + b + "，其中的整数是 " + (a + 1) + " 到 " + b + "，共 " + gap + " 个。判断个数时只看端点是否取到。",
          tags: ["safety"]
        };
      }
    ]
  };
})();