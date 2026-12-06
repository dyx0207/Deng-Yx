/* 中考化学专项练习 · 基础数据（专项、难度、错因）
 * 题目由 chemistry-gen-a.js / chemistry-gen-b.js 程序化生成，数值全部由代码算出
 */
window.CHM = window.CHM || { questions: [] };

window.CHM.subjects = [
  { id: "element",    name: "元素与化学用语",     desc: "元素符号、化合价、化学式与相对质量", color: "#B45309" },
  { id: "particle",   name: "物质构成与微粒",     desc: "分子、原子、离子，构成与分类",       color: "#0E7490" },
  { id: "equation",   name: "化学方程式与守恒",   desc: "配平、反应类型、质量守恒与计算",     color: "#7C3AED" },
  { id: "oxygen",     name: "空气、氧气与燃烧",   desc: "空气成分、制氧、燃烧与灭火",         color: "#DC2626" },
  { id: "solution",   name: "水与溶液",           desc: "溶质质量分数、稀释、溶解度",         color: "#0D9488" },
  { id: "metal",      name: "金属与金属材料",     desc: "活动性顺序、置换、炼铁与防锈",       color: "#475569" },
  { id: "acidbase",   name: "酸碱盐与 pH",        desc: "中和反应、复分解、指示剂与化肥",     color: "#BE123C" },
  { id: "experiment", name: "化学实验与安全",     desc: "仪器操作、气体制取、检验与误差",     color: "#1D4ED8" }
];

window.CHM.diffs = [
  { lv: 1, name: "基础", tag: "基础", desc: "单一考点，一步就能算出或判断", color: "#2F855A", tint: "#E7F4EC" },
  { lv: 2, name: "进阶", tag: "进阶", desc: "两个考点连在一起，要先选对关系式", color: "#C77414", tint: "#FBF1DE" },
  { lv: 3, name: "综合", tag: "综合", desc: "多步计算，含溶液、纯度与图象读数", color: "#C03A2E", tint: "#FBEAE6" },
  { lv: 4, name: "压轴", tag: "压轴", desc: "带过量判断、纯度与产率，接近中考压轴", color: "#1F4580", tint: "#EAF1FA" }
];

window.CHM.CAUSES = {
  kp:      { name: "知识点不牢固",   advice: "这个考点本身的规律没记准，先把定义与常用结论过一遍，再做同考点基础题。" },
  cond:    { name: "条件遗漏",       advice: "题目里的关键条件没用上（如「恰好完全反应」「标准状况」「杂质不参与」），动笔前先把条件圈出来。" },
  concept: { name: "概念混淆",       advice: "两个相近概念混在一起了（单质与化合物、物理变化与化学变化），把区别列成对照表看一遍。" },
  calc:    { name: "计算失误",       advice: "思路对但算错了，按步骤重算，特别是相对分子质量与比例式这两步。" },
  formula: { name: "化学式与化合价错误", advice: "化学式写错或化合价代错，先按「正负化合价代数和为零」检查一遍再往下算。" },
  eqn:     { name: "方程式书写与配平错误", advice: "方程式没配平、漏条件或漏气体符号，写完后逐项核对：配平、条件、箭头、↑↓。" },
  ion:     { name: "离子符号与电荷错误", advice: "离子符号的电荷数与正负号写错，记住「右上角写电荷，数字在前符号在后」。" },
  exp:     { name: "实验操作与读数不规范", advice: "仪器用法、读数视线、气密性检查这类操作规范没掌握，属于实验基本功。" },
  safety:  { name: "安全与规范疏漏",   advice: "漏掉了安全要求（稀释顺序、尾气处理、防倒吸），化学题里安全条件常常就是得分点。" },
  read:    { name: "审题偏差",       advice: "看漏了「不正确」「质量分数」「恰好完全反应」这类限定，或者问的对象搞错了。" }
};

window.CHM.questions = window.CHM.questions.concat([]);