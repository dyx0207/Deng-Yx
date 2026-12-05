/* 中考数学专项练习 · 基础数据（专项、难度档位、错因词表） */
(function () {
  "use strict";
  var M = window.MATH = window.MATH || {};

  M.subjects = [
    { id: "real", name: "实数与运算", desc: "绝对值、平方根、科学计数法、二次根式与非负性", color: "#2563EB" },
    { id: "algebra", name: "整式与因式分解", desc: "幂的运算、乘法公式、十字相乘与分式化简", color: "#0E9488" },
    { id: "equation", name: "方程与不等式", desc: "一次方程、方程组、一元二次方程与不等式（组）", color: "#7C3AED" },
    { id: "function", name: "函数与图象", desc: "一次函数、反比例函数、二次函数与图象信息", color: "#C2410C" },
    { id: "triangle", name: "三角形与全等", desc: "内角外角、等腰三角形、全等判定与勾股定理", color: "#1D4ED8" },
    { id: "quad", name: "四边形与圆", desc: "平行四边形、矩形菱形正方形、圆周角与圆中计算", color: "#BE123C" },
    { id: "similar", name: "相似与锐角三角函数", desc: "相似判定与比例、面积比、解直角三角形与实际测量", color: "#0F766E" },
    { id: "stat", name: "统计与概率", desc: "平均数中位数众数、方差、频率估计与概率计算", color: "#A16207" }
  ];

  M.diffs = [
    { lv: 1, name: "基础", tag: "一层", desc: "只有一个考点，一步套定义或公式就能出结果，先把公式写清楚再代", color: "#15803D", tint: "#E8F7EE" },
    { lv: 2, name: "进阶", tag: "两步", desc: "多一步推理：先求中间量、先化简或先判断符号，再代入计算", color: "#B45309", tint: "#FDF3E3" },
    { lv: 3, name: "综合", tag: "跨点", desc: "跨知识点或带实际情境，要自己列式，代数和几何条件一起用", color: "#B91C1C", tint: "#FDECEC" },
    { lv: 4, name: "压轴", tag: "参数", desc: "含参数、要分类讨论，解完还要检验取舍，别漏解", color: "#6D28D9", tint: "#F3EEFE" }
  ];

  M.CAUSES = {
    kp: { name: "知识点不牢固", advice: "这个考点的定义或公式记不准，先把结论自己推一遍，再回来做题。" },
    cond: { name: "条件遗漏", advice: "题目给的条件没用全：每条条件圈出来，分别写清它能得到什么。" },
    concept: { name: "概念混淆", advice: "两个相近的概念或公式弄混了，把它们并排写下来，标出差别。" },
    calc: { name: "计算失误", advice: "思路对但算错了：草稿分步写，每一步回代或估算检验。" },
    unit: { name: "单位与符号错误", advice: "符号、单位没处理干净：去括号、去绝对值、开方各占一行，别心算。" },
    safety: { name: "忽略取值范围与实际限制", advice: "取值范围、检验、实际意义都没查：解完先回代，再看是否符合题意。" },
    circuit: { name: "分类讨论不全", advice: "该分的情形没分完：先问「图形位置、边的角色、参数符号」各有几种可能。" },
    graph: { name: "图象与数据读取错误", advice: "图象没读准：先标出与坐标轴的交点、顶点、斜率代表的实际意义。" },
    exp: { name: "情境建模错误", advice: "实际情境没转成式子：先写清「总量 = 比例 × 主体」这类关系，再代数。" },
    read: { name: "审题偏差", advice: "问的对象或所求量看错了：最后一句问题圈出来，答完对一遍是不是它。" }
  };

  /* 静态种子题（本轮为 0 条，题库由 math-gen-*.js 程序化生成） */
  M.questions = [];
})();