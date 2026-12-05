/* 中考数学专项练习 · 程序化题库（B：函数与图象 + 三角形与全等 + 四边形与圆） */
(function () {
  "use strict";
  var M = window.MATH = window.MATH || { questions: [] };
  M.TPL = M.TPL || {};

  /* 与 A 文件同名的工具函数（各文件独立作用域，必须各自定义） */
  function round(x, d) { var m = Math.pow(10, d == null ? 2 : d); return Math.round(x * m) / m; }
  function nf(x) {
    if (x == null || !isFinite(x)) return "—";
    var v = Math.round(x * 1000) / 1000;
    var s = String(v);
    if (s.indexOf(".") >= 0) s = s.replace(/0+$/, "").replace(/\.$/, "");
    if (s === "-0") s = "0";
    return s;
  }

  /* =====================================================================
   * 4 函数与图象
   * ===================================================================== */
  M.TPL.function = {
    1: [
      /* 一步：一次函数求函数值 */
      function (r) {
        var a = r.i(2, 6), b = r.i(-9, 9), x0 = r.i(1, 6);
        var y = a * x0 + b;
        return {
          kp: "fn-linear", kpName: "一次函数的函数值",
          stem: "已知一次函数 y=" + a + "x" + (b >= 0 ? "+" + b : b) + "，当 x=" + x0 + " 时，y 等于多少？",
          right: y,
          wrongs: [
            { v: a + x0 + b, k: "concept", t: "把 " + a + "x 读成了 " + a + "+x，系数与自变量是相乘关系" },
            { v: a * x0 - b, k: "unit", t: "常数项代入时符号写反了" }
          ],
          sol: "把 x=" + x0 + " 代入：y=" + a + "×" + x0 + (b >= 0 ? "+" + b : b) + "=" + y + "。"
        };
      },
      /* 一步：反比例函数求 k */
      function (r) {
        var x0 = r.i(1, 8), y0 = r.i(1, 9);
        return {
          kp: "fn-inverse", kpName: "反比例函数的比例系数",
          stem: "反比例函数 y=k/x 的图象经过点 (" + x0 + "，" + y0 + ")，则 k 等于多少？",
          right: x0 * y0,
          wrongs: [
            { v: y0 / x0, k: "concept", t: "k=xy 是相乘，不是相除" },
            { v: x0 + y0, k: "calc", t: "把坐标相加了，k 要由 xy=k 得到" }
          ],
          sol: "点在图象上就满足解析式：k=xy=" + x0 + "×" + y0 + "=" + (x0 * y0) + "。"
        };
      }
    ],
    2: [
      /* 两步：两点求斜率 */
      function (r) {
        var k = r.i(2, 5) * (r.chance(0.5) ? 1 : -1), b = r.i(-6, 6);
        var x1 = r.i(-4, 0), x2 = x1 + r.i(1, 4);
        var y1 = k * x1 + b, y2 = k * x2 + b;
        return {
          kp: "fn-linear", kpName: "由两点求一次函数",
          stem: "一次函数 y=kx+b 的图象经过点 (" + x1 + "，" + y1 + ") 与 (" + x2 + "，" + y2 + ")，则 k 等于多少？",
          right: k,
          wrongs: [
            { v: -k, k: "unit", t: "k=(y₂-y₁)/(x₂-x₁)，分子分母的先后顺序要一致，符号反了" },
            { v: k * 2, k: "calc", t: "两点的纵坐标之差与横坐标之差要对应相除，倍数关系算错了" }
          ],
          sol: "k=(y₂-y₁)/(x₂-x₁)=(" + y2 + "-" + y1 + ")/(" + x2 + "-" + x1 + ")=" + (y2 - y1) + "/" + (x2 - x1) + "=" + k + "。"
        };
      },
      /* 两步：抛物线对称轴 */
      function (r) {
        var a = r.i(1, 3), h = r.i(-4, 4), c = r.i(-6, 6);
        var b = -2 * a * h;
        var aTxt = a === 1 ? "" : String(a);
        var bTxt = b === 0 ? "" : (b > 0 ? "+" + b : String(b)) + "x";
        var cTxt = c === 0 ? "" : (c > 0 ? "+" + c : String(c));
        return {
          kp: "fn-quad", kpName: "二次函数的对称轴",
          stem: "抛物线 y=" + aTxt + "x²" + bTxt + cTxt + " 的对称轴是",
          rightTxt: "x=" + h,
          wrongs: [
            { txt: "x=" + (-h), k: "unit", t: "对称轴是 x=-b/(2a)，代入时把负号丢了" },
            { txt: "x=" + (2 * h), k: "calc", t: "分母是 2a=" + (2 * a) + "，不是 a，除错了" }
          ],
          sol: "对称轴 x=-b/(2a)=-(" + b + ")/(" + (2 * a) + ")=" + h + "。",
          tags: ["graph"]
        };
      }
    ],
    3: [
      /* 综合：正反比例交点对称性 */
      function (r) {
        var x0 = r.i(1, 6), y0 = r.i(1, 8);
        var k = x0 * y0, a = round(y0 / x0, 4);
        return {
          kp: "fn-intersect", kpName: "一次函数与反比例函数的交点",
          stem: "直线 y=" + a + "x 与双曲线 y=" + k + "/x 的一个交点是 (" + x0 + "，" + y0 + ")，则另一个交点的坐标是",
          rightTxt: "(-" + x0 + "，-" + y0 + ")",
          wrongs: [
            { txt: "(" + x0 + "，-" + y0 + ")", k: "concept", t: "正比例函数与反比例函数的两个交点关于原点对称，两个坐标要同时变号" },
            { txt: "(-" + x0 + "，" + y0 + ")", k: "calc", t: "关于原点对称是横纵坐标都取相反数，你只改了横坐标" }
          ],
          sol: "两个函数图象都关于原点对称，所以交点也成对关于原点对称：另一个交点是 (-" + x0 + "，-" + y0 + ")。",
          tags: ["graph"]
        };
      },
      /* 综合：顶点式读顶点 */
      function (r) {
        var a = r.pick([1, 2, -1, -2]), h = r.i(-5, 5), k = r.i(-6, 6);
        var aTxt = a === 1 ? "" : (a === -1 ? "-" : String(a));
        var hTxt = h === 0 ? "" : (h > 0 ? "-" + h : "+" + (-h));
        var kTxt = k === 0 ? "" : (k > 0 ? "+" + k : String(k));
        return {
          kp: "fn-vertex", kpName: "二次函数的顶点式",
          stem: "抛物线 y=" + aTxt + (h === 0 ? "x²" : "(x" + hTxt + ")²") + kTxt + " 的顶点坐标是",
          rightTxt: "(" + h + "，" + k + ")",
          wrongs: [
            { txt: "(" + (-h) + "，" + k + ")", k: "unit", t: "顶点式 y=a(x-h)²+k 里括号内是 x 减 h，顶点横坐标就是 h，不要取反" },
            { txt: "(" + h + "，" + (-k) + ")", k: "calc", t: "常数项 k 就是顶点的纵坐标，符号照抄即可" }
          ],
          sol: "y=a(x-h)²+k 的顶点是 (h，k)，所以顶点是 (" + h + "，" + k + ")。",
          tags: ["graph"]
        };
      }
    ],
    4: [
      /* 压轴：闭区间上的最值，分类讨论 */
      function (r) {
        var m = r.pick([-2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
        var R = r.pick([4, 5, 6, 8, 10]);
        var min, why;
        if (m < 0) {
          min = 0;
          why = "对称轴 x=" + m + " 在区间左侧，函数在 [0，" + R + "] 上单调递增，最小值在 x=0 处取到 0";
        } else if (m > R) {
          min = R * R - 2 * m * R;
          why = "对称轴 x=" + m + " 在区间右侧，函数在 [0，" + R + "] 上单调递减，最小值在 x=" + R + " 处取到 " + (R * R - 2 * m * R);
        } else {
          min = -m * m;
          why = "对称轴 x=" + m + " 落在区间内，最小值在顶点处取到 " + (-m * m);
        }
        var bx = m > 0 ? "-" + (2 * m) + "x" : "+" + (-2 * m) + "x";
        var vertex = "y=(x" + (m > 0 ? "-" + m : "+" + (-m)) + ")²-" + (m * m);
        return {
          kp: "fn-extreme", kpName: "二次函数在区间上的最值",
          stem: "已知 y=x²" + bx + "，当 0≤x≤" + R + " 时，y 的最小值是多少？",
          right: min,
          wrongs: [
            { v: -m * m, k: "cond", t: "顶点不一定落在给定区间内，要先比较对称轴 x=" + m + " 与区间 [0，" + R + "] 的位置" },
            { v: R * R - 2 * m * R, k: "cond", t: "这是区间右端点的函数值，先看单调性再决定取端点还是顶点" }
          ],
          sol: "配方得 " + vertex + "，对称轴 x=" + m + "。" + why + "。",
          tags: ["graph"]
        };
      },
      /* 压轴：含参直线过定点 */
      function (r) {
        var a = r.i(1, 5), b = r.i(-5, 5);
        var kTxt = a === 1 ? "-k" : "-" + a + "k";
        var bTxt = b === 0 ? "" : (b > 0 ? "+" + b : String(b));
        return {
          kp: "fn-fixed", kpName: "含参函数图象过定点",
          stem: "无论 k 取何值，直线 y=kx" + kTxt + bTxt + " 都经过一个定点，这个定点的坐标是",
          rightTxt: "(" + a + "，" + b + ")",
          wrongs: [
            { txt: "(" + (-a) + "，" + b + ")", k: "unit", t: "把含 k 的项整理成 k(x-" + a + ")，令 x-" + a + "=0 得 x=" + a + "，符号取反了" },
            { txt: "(" + a + "，0)", k: "calc", t: "定点纵坐标是剩下不含 k 的常数项 " + b + "，不是 0" }
          ],
          sol: "整理为 y=k(x-" + a + ")" + bTxt + "。要让 y 与 k 无关，需 x-" + a + "=0，即 x=" + a + "，此时 y=" + b + "，定点为 (" + a + "，" + b + ")。",
          tags: ["graph"]
        };
      }
    ]
  };

  /* =====================================================================
   * 5 三角形与全等
   * ===================================================================== */
  M.TPL.triangle = {
    1: [
      /* 一步：内角和 */
      function (r) {
        var A = r.i(30, 80), B = r.i(30, 80);
        var C = 180 - A - B;
        return {
          kp: "tri-angle", kpName: "三角形内角和",
          stem: "在 △ABC 中，∠A=" + A + "°，∠B=" + B + "°，则 ∠C 等于多少度？",
          right: C, unit: "°",
          wrongs: [
            { v: 180 - A, k: "cond", t: "三角形内角和是 180°，要同时减去另外两个角，你只减了一个" },
            { v: 360 - A - B, k: "concept", t: "360° 是四边形内角和，三角形是 180°" }
          ],
          sol: "三角形内角和为 180°：∠C=180°-" + A + "°-" + B + "°=" + C + "°。"
        };
      },
      /* 一步：等腰三角形底角 */
      function (r) {
        var top = r.i(10, 50) * 2; /* 偶数，保证底角为整数 */
        var base = (180 - top) / 2;
        return {
          kp: "tri-iso", kpName: "等腰三角形的角",
          stem: "等腰三角形的顶角是 " + top + "°，则它的一个底角是多少度？",
          right: base, unit: "°",
          wrongs: [
            { v: 180 - top, k: "cond", t: "两个底角相等，先把 180°-顶角 平分，不能整个当底角" },
            { v: (180 - top) * 2, k: "concept", t: "求的是一个底角，不是两个底角之和" }
          ],
          sol: "等腰三角形两底角相等，底角=(180°-顶角)÷2=(180°-" + top + "°)÷2=" + base + "°。"
        };
      }
    ],
    2: [
      /* 两步：外角定理 */
      function (r) {
        var A = r.i(20, 70), B = r.i(20, 70);
        var ext = A + B;
        return {
          kp: "tri-exterior", kpName: "三角形的外角",
          stem: "在 △ABC 中，∠A=" + A + "°，∠B=" + B + "°，则 ∠C 的外角等于多少度？",
          right: ext, unit: "°",
          wrongs: [
            { v: 180 - ext, k: "concept", t: "这是 ∠C 本身的度数（内角），外角与它互补" },
            { v: 180 - A, k: "cond", t: "外角等于与它不相邻的两个内角之和，要加上 ∠B" }
          ],
          sol: "三角形的一个外角等于与它不相邻的两个内角之和：∠C 的外角=∠A+∠B=" + A + "°+" + B + "°=" + ext + "°。"
        };
      },
      /* 两步：勾股定理 */
      function (r) {
        var m = r.i(1, 7);
        var a = 3 * m, b = 4 * m, c = 5 * m;
        return {
          kp: "tri-pyth", kpName: "勾股定理",
          stem: "直角三角形的两条直角边分别是 " + a + " 和 " + b + "，则斜边长是多少？",
          right: c,
          wrongs: [
            { v: a + b, k: "concept", t: "两边平方和再开方，不能直接把两条直角边相加" },
            { v: Math.abs(b - a), k: "calc", t: "斜边最长，不可能比直角边还短或相等" }
          ],
          sol: "由勾股定理，斜边 =√(" + a + "²+" + b + "²)=√(" + (a * a) + "+" + (b * b) + ")=√" + (c * c) + "=" + c + "。"
        };
      }
    ],
    3: [
      /* 综合：面积法求斜边上的高 */
      function (r) {
        var m = r.i(1, 5);
        var a = 3 * m, b = 4 * m, c = 5 * m;
        var h = round(12 * m / 5, 2);
        return {
          kp: "tri-height", kpName: "直角三角形斜边上的高",
          stem: "直角三角形的两条直角边分别是 " + a + " 和 " + b + "，则斜边上的高是多少？",
          right: h,
          wrongs: [
            { v: round(a * b / 2, 2), k: "concept", t: "这是三角形面积，不是高；面积=斜边×高÷2，还要再除以斜边" },
            { v: round(a * b / c, 2) * 2, k: "calc", t: "面积等于两条直角边乘积的一半，用面积法时少除了一个 2" }
          ],
          sol: "斜边 =√(" + a + "²+" + b + "²)=" + c + "。用面积相等：½×" + a + "×" + b + "=½×" + c + "×h，得 h=" + (a * b) + "/" + c + "=" + h + "。"
        };
      },
      /* 综合：垂直平分线转化周长 */
      function (r) {
        var ac = r.i(6, 15), bc = r.i(4, 14);
        return {
          kp: "tri-perp", kpName: "线段垂直平分线的性质",
          stem: "在 △ABC 中，AB 的垂直平分线交 AC 于点 D。若 AC=" + ac + "，BC=" + bc + "，则 △BCD 的周长是多少？",
          right: ac + bc,
          wrongs: [
            { v: ac + bc + 2, k: "cond", t: "周长不含 AB，因为 BD 已经用 AD 替换掉了，别把 AB 算进去" },
            { v: ac + bc - 2, k: "calc", t: "BD=AD，所以 BD+CD=AC，" + ac + "+" + bc + " 就是周长" }
          ],
          sol: "垂直平分线上的点到两端距离相等，BD=AD。所以 △BCD 周长=BC+CD+BD=BC+(CD+AD)=BC+AC=" + bc + "+" + ac + "=" + (ac + bc) + "。"
        };
      }
    ],
    4: [
      /* 压轴：等腰三角形边的分类讨论 */
      function (r) {
        var a = r.i(5, 12), b = r.i(3, a - 1);
        var p1 = 2 * a + b, p2 = a + 2 * b;      /* 以 a 为腰 / 以 b 为腰 的周长 */
        var ok1 = 2 * a > b, ok2 = 2 * b > a;    /* 能否构成三角形 */
        var valid = [], invalid = [];
        (ok1 ? valid : invalid).push(p1);
        (ok2 ? valid : invalid).push(p2);
        var txt = valid.join(" 或 ");
        var wrongs = [];
        if (valid.length === 2) {
          wrongs.push({ txt: String(valid[0]), k: "circuit", t: "哪条边是腰没定，两种情形都要算，你只算了一种" });
          wrongs.push({ txt: String(valid[0] + valid[1]), k: "calc", t: "周长只由三条边相加，不能把两种情形的周长再加一遍" });
          if (invalid.length) wrongs.push({ txt: String(invalid[0]), k: "safety", t: "这一组三边不能构成三角形（两腰之和不大于底），必须舍去" });
        } else {
          wrongs.push({ txt: String(invalid[0]), k: "safety", t: "没检验三边关系：两腰之和不大于底时这一情形不成立，要舍去" });
          wrongs.push({ txt: String(valid[0] + invalid[0]), k: "calc", t: "被舍去的情形不能计入，周长只有一个值" });
        }
        return {
          kp: "tri-iso", kpName: "等腰三角形中的分类讨论",
          stem: "已知等腰三角形的两条边长分别是 " + a + " 和 " + b + "，则它的周长是",
          rightTxt: txt,
          wrongs: wrongs,
          sol: "分两种情形：以 " + a + " 为腰时周长=" + a + "×2+" + b + "=" + p1 + (ok1 ? "（可以构成三角形）" : "（两腰之和 " + (2 * a) + " 不大于底 " + b + "，不成立）") +
            "；以 " + b + " 为腰时周长=" + b + "×2+" + a + "=" + p2 + (ok2 ? "（可以构成三角形）" : "（两腰之和 " + (2 * b) + " 不大于底 " + a + "，不成立）") +
            "。所以周长是 " + txt + "。"
        };
      },
      /* 压轴：等边三角形的高 */
      function (r) {
        var a = r.i(1, 10) * 2;
        var half = a / 2;
        return {
          kp: "tri-eq", kpName: "等边三角形的高",
          stem: "等边三角形的边长是 " + a + "，则它的一条高是多少？",
          rightTxt: half + "√3",
          wrongs: [
            { txt: a + "√3", k: "concept", t: "高是边长的一半再乘 √3，不是整条边长乘 √3" },
            { txt: String(half), k: "cond", t: "只算了一半的底边，忘了乘 √3" }
          ],
          sol: "等边三角形的高把底边平分，由勾股定理 h=√(" + a + "²-" + half + "²)=√(" + (a * a) + "-" + (half * half) + ")=" + half + "√3。"
        };
      }
    ]
  };

  /* =====================================================================
   * 6 四边形与圆
   * ===================================================================== */
  M.TPL.quad = {
    1: [
      /* 一步：平行四边形邻角互补 */
      function (r) {
        var A = r.i(40, 140);
        return {
          kp: "q-parallel", kpName: "平行四边形的角",
          stem: "在平行四边形 ABCD 中，∠A=" + A + "°，则 ∠B 等于多少度？",
          right: 180 - A, unit: "°",
          wrongs: [
            { v: A, k: "concept", t: "平行四边形的对角相等、邻角互补，∠B 与 ∠A 是邻角" },
            { v: 360 - A, k: "calc", t: "邻角之和是 180°，不是 360°" }
          ],
          sol: "平行四边形邻角互补：∠B=180°-∠A=180°-" + A + "°=" + (180 - A) + "°。"
        };
      },
      /* 一步：直径与半径 */
      function (r) {
        var d = r.i(2, 20) * 2;
        return {
          kp: "q-circle", kpName: "圆的基本元素",
          stem: "一个圆的直径是 " + d + " cm，则它的半径是多少 cm？",
          right: d / 2, unit: "",
          wrongs: [
            { v: d * 2, k: "concept", t: "半径是直径的一半，你乘了 2" },
            { v: d, k: "read", t: "题目问半径，不要直接把直径写上去" }
          ],
          sol: "同圆中半径等于直径的一半：r=" + d + "÷2=" + (d / 2) + " cm。"
        };
      }
    ],
    2: [
      /* 两步：菱形面积 */
      function (r) {
        var d1 = r.i(2, 12), d2 = r.i(2, 12);
        return {
          kp: "q-rhombus", kpName: "菱形的面积",
          stem: "菱形的两条对角线分别是 " + d1 + " 和 " + d2 + "，则它的面积是多少？",
          right: round(d1 * d2 / 2, 2),
          wrongs: [
            { v: d1 * d2, k: "concept", t: "菱形面积是对角线乘积的一半，你漏了除以 2" },
            { v: d1 + d2, k: "calc", t: "面积要用乘法，两条对角线不能直接相加" }
          ],
          sol: "菱形面积 S=½×d₁×d₂=½×" + d1 + "×" + d2 + "=" + round(d1 * d2 / 2, 2) + "。"
        };
      },
      /* 两步：圆周角定理 */
      function (r) {
        var center = r.i(2, 18) * 10;
        return {
          kp: "q-angle", kpName: "圆周角定理",
          stem: "在 ⊙O 中，圆心角 ∠AOB=" + center + "°，则同弧所对的圆周角 ∠ACB 等于多少度？",
          right: center / 2, unit: "°",
          wrongs: [
            { v: center * 2, k: "concept", t: "同弧所对的圆周角是圆心角的一半，方向反了" },
            { v: 180 - center, k: "calc", t: "圆周角等于圆心角的一半，不是与它互补" }
          ],
          sol: "同弧所对的圆周角等于圆心角的一半：∠ACB=½×" + center + "°=" + (center / 2) + "°。"
        };
      }
    ],
    3: [
      /* 综合：垂径定理 */
      function (r) {
        var m = r.i(1, 12), R = 5 * m, d = 3 * m;
        return {
          kp: "q-chord", kpName: "垂径定理",
          stem: "⊙O 的半径是 " + R + "，圆心到弦 AB 的距离是 " + d + "，则弦 AB 的长是多少？",
          right: 8 * m,
          wrongs: [
            { v: 4 * m, k: "concept", t: "垂径定理只把弦平分了一半，求出半弦长后还要乘 2" },
            { v: 2 * R, k: "calc", t: "弦长不会超过直径，这里直接用半径的一半计算" }
          ],
          sol: "由垂径定理，半径、弦心距与半弦长构成直角三角形：半弦 =√(" + R + "²-" + d + "²)=" + 4 * m + "，所以弦长 =2×" + 4 * m + "=" + (8 * m) + "。"
        };
      },
      /* 综合：扇形面积 */
      function (r) {
        var r0 = r.pick([6, 9, 12, 15, 18]), n = r.pick([30, 60, 90, 120, 150]);
        var area = round(n * r0 * r0 / 360, 4);
        return {
          kp: "q-sector", kpName: "扇形的面积",
          stem: "一个扇形的圆心角是 " + n + "°，半径是 " + r0 + "，则它的面积是",
          rightTxt: area + "π",
          wrongs: [
            { txt: round(2 * n * r0 / 360, 4) + "π", k: "concept", t: "这是弧长公式 nπr/180 的结果，题目问面积，要用 nπr²/360" },
            { txt: round(n * r0 / 360, 4) + "π", k: "calc", t: "面积公式里半径要平方，你只乘了一次" }
          ],
          sol: "S=nπr²/360=" + n + "×π×" + r0 + "²/360=" + area + "π。"
        };
      }
    ],
    4: [
      /* 压轴：切线长与圆心角 */
      function (r) {
        var p = r.i(2, 30) * 5;
        return {
          kp: "q-tangent", kpName: "切线的性质",
          stem: "PA、PB 分别切 ⊙O 于 A、B，若 ∠APB=" + p + "°，则 ∠AOB 等于多少度？",
          right: 180 - p, unit: "°",
          wrongs: [
            { v: p, k: "concept", t: "四边形 PAOB 中两个直角加 ∠P 与 ∠AOB，两者是互补关系，不是相等" },
            { v: 360 - p, k: "calc", t: "四边形内角和 360° 里还要减掉两个 90° 的切点直角" }
          ],
          sol: "切线垂直于过切点的半径，∠OAP=∠OBP=90°。四边形 PAOB 内角和 360°，所以 ∠AOB=360°-90°-90°-" + p + "°=" + (180 - p) + "°。"
        };
      },
      /* 压轴：阴影面积 */
      function (r) {
        var a = r.i(1, 12) * 2;
        var part = a * a / 4;
        return {
          kp: "q-shadow", kpName: "组合图形中的阴影面积",
          stem: "正方形 ABCD 的边长是 " + a + "，以 A 为圆心、AB 为半径画四分之一圆，则正方形内、四分之一圆外的阴影部分面积是",
          rightTxt: (a * a) + "-" + part + "π",
          wrongs: [
            { txt: part + "π", k: "concept", t: "这是四分之一圆的面积，阴影是正方形减去它" },
            { txt: (a * a) + "-" + (a * a) + "π", k: "calc", t: "四分之一圆的半径是 " + a + "，面积是 ¼π×" + a + "²，系数算错了" }
          ],
          sol: "正方形面积 " + a + "²=" + (a * a) + "，四分之一圆面积 ¼π×" + a + "²=" + part + "π，阴影=" + (a * a) + "-" + part + "π。"
        };
      },
      /* 压轴：圆内接正方形的阴影面积 */
      function (r) {
        var R = r.i(2, 10);
        return {
          kp: "q-shadow", kpName: "圆与内接正方形的面积关系",
          stem: "半径为 " + R + " 的圆内有一个内接正方形，则圆内、正方形外的阴影部分面积是",
          rightTxt: (R * R) + "π-" + (2 * R * R),
          wrongs: [
            { txt: (R * R) + "π-" + (4 * R * R), k: "concept", t: "内接正方形的对角线等于直径 2r，面积 =½×(2r)²=2r²，不是 4r²" },
            { txt: (R * R) + "π-" + (R * R), k: "calc", t: "正方形面积是 2r²，不是 r²" }
          ],
          sol: "圆的面积 " + (R * R) + "π；内接正方形对角线为 " + (2 * R) + "，面积 =½×" + (2 * R) + "×" + (2 * R) + "=" + (2 * R * R) + "；阴影=" + (R * R) + "π-" + (2 * R * R) + "。"
        };
      }
    ]
  };
})();