/* ============================================================
   中考英语刷题 · 应用逻辑
   模块：工具函数 / 数据 / 存储 / 版本号 / 路由 / 首页 /
         答题 / 错因诊断 / 结果分析 / 针对性训练 / 学习报告 / 关于
   ============================================================ */
(function () {
"use strict";

/* ---------- 工具函数 ---------- */
function $(id) { return document.getElementById(id); }
function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}
function randInt(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function getToday() {
  const d = new Date();
  return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
}
function pad2(n) { return String(n).padStart(2, "0"); }
function fmtTime(sec) {
  const m = Math.floor(sec / 60), s = sec % 60;
  return pad2(m) + ":" + pad2(s);
}
function fmtDate(ymd) {
  const p = ymd.split("-");
  return p[1] + "月" + p[2] + "日";
}
/* 阅读/完形篇章：按句末标点换行，提升可读性 */
function formatPassage(text) {
  return esc(text).replace(/([.!?])\s+(?=[A-Z\u4e00-\u9fa5])/g, "$1\n");
}

/* ---------- 数据 ---------- */
const Q_ALL = Q_MC.concat(Q_CLOZE, Q_READING);
const QMAP = {};
Q_ALL.forEach(function (q) { QMAP[q.id] = q; });
const SUBJ_MAP = {};
SUBJECTS.forEach(function (s) { SUBJ_MAP[s.id] = s; });

/* 专项图形图标（内联 SVG，零外部资源；随卡片主题色显示为白色线条） */
const SVG_ICON = '<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
const SUBJ_ICONS = {
  vocab: SVG_ICON +
    '<rect x="3.5" y="4.5" width="17" height="15" rx="3"/>' +
    '<path d="M7.5 9.5h9"/><path d="M7.5 13h9"/><path d="M7.5 16.5h5"/></svg>',
  grammar: SVG_ICON +
    '<path d="M6.2 17.5L9.8 6.5l3.6 11"/><path d="M7.9 13.6h3.8"/>' +
    '<circle cx="18.1" cy="12.7" r="2.1"/><path d="M16.3 14.3v3.2"/></svg>',
  cloze: SVG_ICON +
    '<path d="M4 6.5h6"/><path d="M4 10h6"/><path d="M4 13.5h6"/><path d="M4 17h4"/>' +
    '<rect x="13" y="4.5" width="7.5" height="15" rx="2" stroke-dasharray="3 2.4"/></svg>',
  reading: SVG_ICON +
    '<path d="M4 5.5h4.6a2.4 2.4 0 0 1 2.4 2.4V20a2 2 0 0 0-2-2H4z"/>' +
    '<path d="M20 5.5h-4.6a2.4 2.4 0 0 0-2.4 2.4V20a2 2 0 0 1 2-2H20z"/>' +
    '<path d="M9 12.6c1.1-1.5 4.9-1.5 6 0-1.1 1.5-4.9 1.5-6 0z"/><circle cx="12" cy="12.6" r="1.15"/></svg>',
  dialogue: SVG_ICON +
    '<rect x="3.5" y="7" width="12.5" height="9.5" rx="2.5"/>' +
    '<path d="M6.8 16.3L4.6 20.4l4.6-3.3z" fill="currentColor" stroke="none"/>' +
    '<circle cx="8.2" cy="11.75" r="0.85" fill="currentColor" stroke="none"/>' +
    '<circle cx="11.5" cy="11.75" r="0.85" fill="currentColor" stroke="none"/>' +
    '<rect x="14.2" y="3.5" width="6.8" height="5.8" rx="2"/>' +
    '<circle cx="16.4" cy="6.4" r="0.75" fill="currentColor" stroke="none"/>' +
    '<circle cx="18.6" cy="6.4" r="0.75" fill="currentColor" stroke="none"/></svg>',
  fill: SVG_ICON +
    '<path d="M4 6h16"/><path d="M4 9.5h16"/><path d="M4 13h9"/>' +
    '<path d="M14.5 13h5.5" stroke-dasharray="2.6 2"/><path d="M4 16.5h16"/></svg>'
};

const DIFF_META = {
  basic: { tint: "#E7F4EC" },
  adv:   { tint: "#FBF1DE" },
  top:   { tint: "#FBEAE6" }
};

/* ---------- 存储 ---------- */
const K_REC = "zk_records";
const K_TR = "zk_training";
const K_MASTER = "zk_mastery";
const K_VER = "zk_version";
const K_USED = "zk_used"; /* 记录各专项×难度已练过的题号，保证连续组不重复 */

function loadJSON(key, def) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return def;
    return JSON.parse(raw);
  } catch (e) { return def; }
}
function saveJSON(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* 忽略 */ }
}

/* ---------- 版本号：只在「发布新版本」时更新（第二个小数点后随机加 1–9，满 10 向前进位） ---------- */
/* 日常打开不递增、不随机变化；发布时只改下面这行的随机增量（1–9） */
var RELEASE_VERSION = incrementVersion("1.0.0", 7); /* 本次发布：1.0.0 + 随机 7 → 1.0.7 */
function randVersion() {
  return { str: RELEASE_VERSION, date: getToday() };
}
/* step：每次递增均为随机 1–9；第二个小数点后的数达到 10 时，向前一位进 1 */
function incrementVersion(str, step) {
  const parts = str.split(".");
  const head = parts[0] || "1";
  let mid = parseInt(parts[1], 10) || 0;
  let last = (parseInt(parts[2], 10) || 0) + step;
  if (last >= 10) {
    mid += Math.floor(last / 10);
    last = last % 10;
  }
  return head + "." + mid + "." + last;
}
function loadVersion() {
  /* 以代码里的发布版本为准：本地旧值（含以前按天自增出来的值）一律覆盖，不再自增 */
  var v = loadJSON(K_VER, null);
  if (!v || v.str !== RELEASE_VERSION) {
    v = { str: RELEASE_VERSION, date: getToday() };
    saveJSON(K_VER, v);
  }
  return RELEASE_VERSION;
}

/* ---------- 记录相关 ---------- */
function getRecords() { return loadJSON(K_REC, []); }
function getTraining() { return loadJSON(K_TR, []); }
function getMastery() { return loadJSON(K_MASTER, {}); }

function addRecord(rec) {
  const list = getRecords();
  list.push(rec);
  saveJSON(K_REC, list);
}
function addTraining(entry) {
  const list = getTraining();
  list.push(entry);
  saveJSON(K_TR, list);
  const m = getMastery();
  if (!m[entry.kp]) m[entry.kp] = { status: "untrained", trained: 0, last: "" };
  m[entry.kp].status = entry.status;
  m[entry.kp].trained = (m[entry.kp].trained || 0) + 1;
  m[entry.kp].last = entry.date;
  saveJSON(K_MASTER, m);
}
function masteryOf(kp) {
  const m = getMastery();
  return m[kp] ? m[kp].status : "untrained";
}

/* ---------- 错因诊断 ---------- */
/* 返回 { cat: 错因类型, text: 具体错因说明 }；答对返回 null */
function diagnose(q, userAns) {
  if (userAns == null) {
    return { cat: "未作答", text: "本题未作答。空白往往说明对该考点「" + q.kpName + "」缺乏把握，建议先完成基础巩固再上难度。" };
  }
  if (userAns === q.ans) return null;
  const specific = q.errs ? q.errs[userAns] : null;
  const cat = (q.ecats && q.ecats[userAns]) ? q.ecats[userAns] : "知识点不牢固";
  const text = specific || ("对考点「" + q.kpName + "」掌握不牢固，请结合下方解析重新理解该知识点。");
  return { cat: cat, text: text };
}

/* ---------- 会话构建 ---------- */
function groupPassages(items) {
  const map = {};
  items.forEach(function (q) {
    if (!map[q.passage]) map[q.passage] = [];
    map[q.passage].push(q.id);
  });
  const groups = [];
  for (const p in map) groups.push({ passage: p, ids: map[p] });
  return groups;
}

/* 每批题量：一次进来先排 50 道；做到剩 5 道时自动续下一批，不再有 5 道的小分组 */
const BATCH = 50;
const REFILL_AT = 5;

/* 阅读/完形按整篇取题，凑够 want 道为止（同一篇的几道题不拆开） */
function passageIds(items, want) {
  const groups = shuffle(groupPassages(items));
  const chosen = [];
  let total = 0;
  for (const g of groups) {
    chosen.push(g.ids);
    total += g.ids.length;
    if (total >= want) break;
  }
  return [].concat.apply([], chosen);
}

function buildSession(subjId, diffId, want) {
  const n = want || BATCH;
  const pool = Q_ALL.filter(function (q) { return q.s === subjId && q.d === diffId; });
  /* 组间不重叠：跳过本专项×难度已练过的题；练满一轮后自动重新开始 */
  const used = loadJSON(K_USED, {})[subjId + "|" + diffId] || [];
  const fresh = pool.filter(function (q) { return used.indexOf(q.id) === -1; });
  const source = fresh.length >= n ? fresh : pool;
  if (subjId === "cloze" || subjId === "reading") return passageIds(source, n);
  return shuffle(source).slice(0, n).map(function (q) { return q.id; });
}

/* 续题：从同一专项×难度里再取最多 50 道本轮没出现过的题 */
function extendQuiz() {
  if (!quiz || quiz.exhausted) return false;
  const pool = Q_ALL.filter(function (q) {
    return q.s === quiz.subj && q.d === quiz.diff && quiz.items.indexOf(q.id) === -1;
  });
  if (!pool.length) { quiz.exhausted = true; return false; }
  const more = quiz.subj === "cloze" || quiz.subj === "reading" ? passageIds(pool, BATCH) : shuffle(pool).slice(0, BATCH).map(function (q) { return q.id; });
  if (!more.length) { quiz.exhausted = true; return false; }
  quiz.items = quiz.items.concat(more);
  return true;
}
function markUsed(subjId, diffId, ids) {
  const u = loadJSON(K_USED, {});
  const key = subjId + "|" + diffId;
  if (!u[key]) u[key] = [];
  ids.forEach(function (id) { if (u[key].indexOf(id) === -1) u[key].push(id); });
  saveJSON(K_USED, u);
}

/* 从记录中提取薄弱点 */
function weakPointsFrom(recItems) {
  const map = {};
  recItems.forEach(function (it) {
    if (it.correct) return;
    if (!map[it.kp]) {
      map[it.kp] = { kp: it.kp, kpName: it.kpName, subject: it.subject, cats: [], causes: [], count: 0, failedDiff: it.diff, failedForm: it.form };
    }
    const wp = map[it.kp];
    wp.count++;
    if (wp.cats.indexOf(it.cat) === -1) wp.cats.push(it.cat);
    if (wp.causes.indexOf(it.cause) === -1 && wp.causes.length < 3) wp.causes.push(it.cause);
    wp.failedDiff = it.diff;
    wp.failedForm = it.form;
  });
  const arr = [];
  for (const k in map) arr.push(map[k]);
  arr.sort(function (a, b) { return b.count - a.count; });
  return arr;
}

/* ---------- 视图路由 ---------- */
const VIEWS = ["view-home", "view-quiz", "view-result", "view-training", "view-report", "view-about"];
/* 返回导航：记录「返回上一层级」的目标视图与进入前需重新渲染的动作 */
let backTarget = null;
function setBack(view, render) { backTarget = { view: view, render: render }; }
function goBack() {
  if (!backTarget) { goHome(); return; }
  const t = backTarget;
  backTarget = null;
  if (t.render) t.render();
  /* 回到首页时重新渲染统计，保证练习后的数据即时更新 */
  if (t.view === "view-home") renderHome();
  showView(t.view);
}
function showView(id) {
  VIEWS.forEach(function (v) { $(v).classList.add("hidden"); });
  const target = $(id);
  target.classList.remove("hidden");
  /* 每次进入视图都重新播放淡入动效 */
  target.classList.remove("view-in");
  void target.offsetWidth;
  target.classList.add("view-in");
  /* 除首页外，顶栏都显示返回图标（返回上一层级） */
  $("btnBack").hidden = (id === "view-home");
  window.scrollTo(0, 0);
}
function goHome() {
  setBack(null);
  renderHome(); /* 回到首页时刷新统计：累计练习、题目、正确率、已掌握考点 */
  showView("view-home");
}
function goReport() {
  setBack("view-home", null);
  renderReport();
  showView("view-report");
}

/* ---------- 首页 ---------- */
let selSubject = null;
let selDiff = null;

function renderHome() {
  /* 统计条 */
  const recs = getRecords();
  let total = 0, correct = 0;
  recs.forEach(function (r) { total += r.total; correct += r.correct; });
  const sessions = recs.length;
  const acc = total ? Math.round(correct / total * 100) : 0;
  const m = getMastery();
  let mastered = 0;
  for (const k in m) { if (m[k].status === "mastered") mastered++; }

  const colors = [
    ["#2F855A", "#E7F4EC"], ["#C77414", "#FBF1DE"], ["#C03A2E", "#FBEAE6"], ["#2B5FA8", "#EAF1FA"]
  ];
  const strip = [
    { n: sessions, u: " 次练习", l: "累计完成练习" },
    { n: total, u: " 题", l: "累计练习题目" },
    { n: acc, u: "%", l: "总体正确率" },
    { n: mastered, u: " 个", l: "已掌握考点" }
  ];
  $("statStrip").innerHTML = strip.map(function (s, i) {
    return '<div class="stat-card"><div class="stat-num">' + s.n + '<small>' + s.u + "</small></div>" +
      '<div class="stat-label">' + s.l + "</div></div>";
  }).join("");

  /* 专项卡片 */
  $("subjectGrid").innerHTML = SUBJECTS.map(function (s) {
    return '<button type="button" class="subject-card" data-subject="' + s.id + '">' +
      '<span class="subject-icon" style="background:' + s.color + '">' + (SUBJ_ICONS[s.id] || esc(s.name.charAt(0))) + "</span>" +
      "<h4>" + s.name + "</h4><p>" + s.desc + "</p>" +
      '<span class="subject-count">' + s.count + " 道题 · 覆盖核心考点</span></button>";
  }).join("");

  /* 难度卡片 */
  const diffIds = ["basic", "adv", "top"];
  $("diffGrid").innerHTML = diffIds.map(function (id) {
    const d = DIFFS[id];
    const tint = DIFF_META[id].tint;
    let dots = "";
    for (let i = 0; i < 3; i++) {
      const on = (id === "basic" && i === 0) || (id === "adv" && i <= 1) || (id === "top" && i <= 2);
      dots += '<i class="' + (on ? "on" : "") + '"></i>';
    }
    return '<button type="button" class="diff-card" data-diff="' + id + '" style="--diff-color:' + d.color + ";--diff-tint:" + tint + '">' +
      '<span class="diff-tag" style="background:' + d.color + '">' + d.tag + "</span>" +
      "<h4>" + d.name + "</h4><p>" + d.desc + "</p>" +
      '<div class="diff-dots">' + dots + "</div></button>";
  }).join("");

  bindHome();
  updateStartBar(); /* 恢复上次选择的专项/难度状态与题目数 */
}

/* 首页静态按钮只绑定一次（init 时调用），避免返回首页重复渲染时叠加监听 */
function bindHomeStatic() {
  $("btnStart").addEventListener("click", function () {
    if (!selSubject || !selDiff) return;
    startQuiz(selSubject, selDiff);
  });
  $("btnStartTop").addEventListener("click", function () {
    if (!selSubject || !selDiff) { $("subjectGrid").scrollIntoView({ block: "center" }); return; }
    startQuiz(selSubject, selDiff);
  });
  $("btnReportTop").addEventListener("click", goReport);
}

function bindHome() {
  const cards = document.querySelectorAll(".subject-card");
  cards.forEach(function (c) {
    if (c.getAttribute("data-subject") === selSubject) c.classList.add("selected");
    c.addEventListener("click", function () {
      cards.forEach(function (x) { x.classList.remove("selected"); });
      c.classList.add("selected");
      selSubject = c.getAttribute("data-subject");
      updateStartBar();
    });
  });
  const diffs = document.querySelectorAll(".diff-card");
  diffs.forEach(function (d) {
    if (d.getAttribute("data-diff") === selDiff) d.classList.add("selected");
    d.addEventListener("click", function () {
      diffs.forEach(function (x) { x.classList.remove("selected"); });
      d.classList.add("selected");
      selDiff = d.getAttribute("data-diff");
      updateStartBar();
    });
  });
}

function updateStartBar() {
  const hasS = !!selSubject, hasD = !!selDiff;
  $("startSubjectName").textContent = hasS ? subjName(selSubject) : "请先选择专项";
  $("startDiffName").textContent = hasD ? DIFFS[selDiff].name + "难度" : "请先选择难度";
  if (hasS && hasD) {
    const items = buildSession(selSubject, selDiff);
    $("startCount").textContent = "共 " + items.length + " 题";
    $("btnStart").disabled = false;
  } else {
    $("startCount").textContent = "共 0 题";
    $("btnStart").disabled = true;
  }
}

/* ---------- 答题引擎 ---------- */
let quiz = null; // { items, answers, idx, start, timerInt, title, mode }
let timerTick = null;

function startQuiz(subjId, diffId) {
  const items = buildSession(subjId, diffId);
  if (!items.length) return;
  markUsed(subjId, diffId, items);
  setBack("view-home", null); /* 普通练习：返回上一层级 → 首页 */
  quiz = {
    items: items,
    answers: {},
    idx: 0,
    start: Date.now(),
    title: subjName(subjId) + " · " + DIFFS[diffId].name,
    mode: "quiz",
    subj: subjId,
    diff: diffId
  };
  $("quizSubjectBadge").textContent = subjName(subjId);
  $("quizSubjectBadge").style.background = subjColor(subjId);
  $("quizSubjectBadge").style.color = "#fff";
  $("quizDiffBadge").textContent = DIFFS[diffId].tag;
  $("quizDiffBadge").style.background = DIFFS[diffId].color;
  $("quizDiffBadge").style.color = "#fff";
  $("btnSubmitQuiz").textContent = "提交答卷";
  startTimer();
  renderQuizQuestion();
  showView("view-quiz");
}

function startTimer() {
  stopTimer();
  $("quizTimer").textContent = "00:00";
  timerTick = setInterval(function () {
    if (!quiz) return;
    $("quizTimer").textContent = fmtTime(Math.floor((Date.now() - quiz.start) / 1000));
  }, 1000);
}
function stopTimer() { if (timerTick) { clearInterval(timerTick); timerTick = null; } }

function renderQuizQuestion() {
  if (quiz.items.length - quiz.idx - 1 <= REFILL_AT) extendQuiz();
  const q = QMAP[quiz.items[quiz.idx]];
  const n = quiz.items.length;
  $("quizProgress").textContent = (quiz.idx + 1) + " / " + n;
  $("quizProgressBar").style.width = Math.round((quiz.idx + 1) / n * 100) + "%";

  const answeredCount = quiz.items.filter(function (id) { return quiz.answers[id] != null; }).length;
  $("btnSubmitQuiz").disabled = false;

  let passage = "";
  if (q.passage) passage = '<div class="passage-box">' + formatPassage(q.passage) + "</div>";
  const letters = ["A", "B", "C", "D"];
  const opts = q.opts.map(function (o, i) {
    const sel = quiz.answers[q.id] === i;
    return '<button type="button" class="option' + (sel ? " selected" : "") + '" data-opt="' + i + '">' +
      '<span class="opt-letter">' + letters[i] + "</span><span>" + esc(o) + "</span></button>";
  }).join("");

  $("quizBody").innerHTML =
    '<div class="quiz-card">' +
    '<div class="quiz-index">' + (q.s === "reading" ? "阅读理解" : q.s === "cloze" ? "完形填空" : "第 " + (quiz.idx + 1) + " 题") + " · 考点：" + esc(q.kpName) + "</div>" +
    passage +
    '<div class="q-text">' + esc(q.q) + "</div>" +
    opts +
    "</div>" +
    '<div class="quiz-nav">' +
    '<button type="button" class="pager-btn" id="btnPrev" ' + (quiz.idx === 0 ? "disabled" : "") + ">‹ 上一题</button>" +
    '<span class="answer-status">' + answeredCount + " / " + n + " 已作答</span>" +
    '<button type="button" class="pager-btn" id="btnNext" ' + (quiz.idx === n - 1 ? "disabled" : "") + ">下一题 ›</button>" +
    "</div>";

  document.querySelectorAll(".option").forEach(function (b) {
    b.addEventListener("click", function () {
      const oi = parseInt(b.getAttribute("data-opt"), 10);
      quiz.answers[q.id] = oi;
      renderQuizQuestion();
    });
  });
  $("btnPrev").addEventListener("click", function () { if (quiz.idx > 0) { quiz.idx--; renderQuizQuestion(); } });
  $("btnNext").addEventListener("click", function () { if (quiz.idx < n - 1) { quiz.idx++; renderQuizQuestion(); } });
}

/* ---------- 动态确认对话框（带弹出与转场动画，替代原生 confirm） ---------- */
function askConfirm(message, okText, cancelText) {
  return new Promise(function (resolve) {
    $("modalMessage").textContent = message;
    $("modalOk").textContent = okText || "确定";
    $("modalCancel").textContent = cancelText || "取消";
    const mask = $("modalMask");
    mask.hidden = false;
    void mask.offsetWidth; /* 先渲染初始态，再叠加 open 类以触发过渡动画（不依赖 rAF，后台标签也正常） */
    mask.classList.add("open");
    function settle(val) {
      mask.classList.remove("open");
      mask.classList.add("closing");
      $("modalOk").removeEventListener("click", onOk);
      $("modalCancel").removeEventListener("click", onCancel);
      resolve(val); /* 立即继续业务（提交/返回），动画关闭仅作视觉层，不阻塞功能 */
      setTimeout(function () {
        mask.hidden = true;
        mask.classList.remove("closing");
      }, 200);
    }
    function onOk() { settle(true); }
    function onCancel() { settle(false); }
    $("modalOk").addEventListener("click", onOk);
    $("modalCancel").addEventListener("click", onCancel);
  });
}

async function submitQuiz(skipConfirm) {
  const n = quiz.items.length;
  const unanswered = quiz.items.filter(function (id) { return quiz.answers[id] == null; }).length;
  if (unanswered > 0 && !skipConfirm) {
    if (!(await askConfirm("还有 " + unanswered + " 题未作答（未作答会计入错题并归因「未作答」），确定提交？", "确定提交", "再检查一下"))) return;
  }
  stopTimer();
  const seconds = Math.floor((Date.now() - quiz.start) / 1000);
  const items = quiz.items.map(function (id) {
    const q = QMAP[id];
    const userAns = quiz.answers[id] != null ? quiz.answers[id] : null;
    const d = diagnose(q, userAns);
    return {
      qid: id, userAns: userAns, correct: d === null, cat: d ? d.cat : "",
      cause: d ? d.text : "", kp: q.kp, kpName: q.kpName,
      subject: q.s, diff: q.d, form: q.f
    };
  });
  const correct = items.filter(function (it) { return it.correct; }).length;
  const rec = {
    date: getToday(), time: new Date().toTimeString().slice(0, 5),
    subject: quiz.subj, diff: quiz.diff, title: quiz.title,
    items: items, correct: correct, total: n, seconds: seconds
  };
  addRecord(rec);
  quiz = null;
  renderResult(rec);
}

/* ---------- 结果页 ---------- */
function renderResult(rec) {
  setBack("view-home", null); /* 结果页返回上一层级 → 首页 */
  const total = rec.total, correct = rec.correct;
  const wrongs = rec.items.filter(function (it) { return !it.correct; });
  const pct = Math.round(correct / total * 100);
  const C = 2 * Math.PI * 52;
  const off = C * (1 - correct / total);

  const details = rec.items.map(function (it) {
    const q = QMAP[it.qid];
    const letters = ["A", "B", "C", "D"];
    let passage = q.passage ? '<div class="detail-passage">' + formatPassage(q.passage) + "</div>" : "";
    let causeBox = "";
    if (!it.correct) {
      causeBox = '<div class="cause-find"><div class="cf-label">错因定位</div><p>「' +
        esc(it.cat) + "」 " + esc(it.cause) + "</p></div>";
    }
    let ansRow;
    if (it.correct) {
      ansRow = '<div class="ans-row"><span class="lbl">你的答案</span><span class="right-ans">' + letters[it.userAns] + "</span></div>";
    } else {
      ansRow = '<div class="ans-row"><span class="lbl">你的答案</span><span class="your-ans">' +
        (it.userAns == null ? "未作答" : letters[it.userAns]) + "</span>" +
        '<span class="lbl">正确答案</span><span class="right-ans">' + letters[q.ans] + "</span></div>";
    }
    return '<div class="detail-item ' + (it.correct ? "right" : "wrong") + '">' +
      '<div class="detail-top"><span class="detail-tag ' + (it.correct ? "tag-right" : "tag-wrong") + '">' +
      (it.correct ? "答对" : "答错") + "</span>" +
      '<span class="detail-kp">考点：' + esc(it.kpName) + " · " + DIFFS[q.d].tag + "难度</span></div>" +
      '<div class="detail-q">' + esc(q.q) + "</div>" +
      passage + ansRow + causeBox +
      '<div class="explain-box"><div class="ex-label">解题过程</div><p>' + esc(q.ex) + "</p></div>" +
      "</div>";
  }).join("");

  /* 错因汇总 */
  const causeMap = {};
  wrongs.forEach(function (it) {
    if (!causeMap[it.cat]) causeMap[it.cat] = { n: 0, texts: [] };
    causeMap[it.cat].n++;
    if (causeMap[it.cat].texts.indexOf(it.cause) === -1 && causeMap[it.cat].texts.length < 2) causeMap[it.cat].texts.push(it.cause);
  });
  const causeHtml = Object.keys(causeMap).map(function (c) {
    return '<div class="cause-card"><div class="cause-name">' + esc(c) + "</div>" +
      '<div class="cause-count">出现 ' + causeMap[c].n + " 次</div>" +
      '<div class="cause-detail">' + causeMap[c].texts.map(esc).join("<br>") + "</div></div>";
  }).join("");

  /* 薄弱点 */
  const wps = weakPointsFrom(rec.items);
  const weakHtml = wps.length ? wps.map(function (wp) {
    return '<div class="weak-item"><div><div class="wk-name">' + esc(wp.kpName) + "</div>" +
      '<div class="wk-meta">错误 ' + wp.count + " 次 · 错因：" + esc(wp.cats.join("、")) + "</div></div>" +
      '<button type="button" class="btn btn-sm btn-red" data-train-kp="' + wp.kp + '">去训练</button></div>';
  }).join("") : '<div class="empty-state">本次没有错题，薄弱点暂未发现，继续保持！</div>';

  $("resultBody").innerHTML =
    '<div class="result-top">' +
    '<div class="score-ring"><svg width="128" height="128" viewBox="0 0 120 120">' +
    '<circle class="ring-bg" cx="60" cy="60" r="52"></circle>' +
    '<circle class="ring-fg" cx="60" cy="60" r="52" style="stroke-dasharray:' + C.toFixed(1) + ";stroke-dashoffset:" + off.toFixed(1) + '"></circle></svg>' +
    '<div class="score-num">' + correct + "<small> / " + total + "</small></div></div>" +
    '<div class="result-head"><h3>' + (pct >= 85 ? "很棒，继续保持！" : pct >= 60 ? "有进步空间，看看错因" : "别灰心，错因就是突破口") + "</h3>" +
    '<p>' + esc(rec.title) + " · " + fmtDate(rec.date) + " " + rec.time + "</p>" +
    '<div class="result-stats">' +
    '<span class="rs"><b>' + pct + "%</b>正确率</span>" +
    '<span class="rs"><b>' + wrongs.length + "</b>道错题</span>" +
    '<span class="rs"><b>' + fmtTime(rec.seconds) + "</b>用时</span>" +
    "</div></div></div>" +

    '<div class="result-section"><h4>本次错因汇总</h4>' +
    (causeHtml || '<div class="empty-state">本次没有错因记录。</div>') +
    "</div>" +

    '<div class="result-section"><h4>发现薄弱点</h4>' +
    '<div class="weak-list">' + weakHtml + "</div></div>" +

    '<div class="result-section"><h4>逐题批改与解析</h4>' +
    '<div class="detail-list">' + details + "</div></div>" +

    '<div class="start-bar" style="position:static">' +
    (wrongs.length ? '<button type="button" class="btn btn-primary btn-lg" id="btnTrain">开始针对性训练</button>' : "") +
    '<button type="button" class="btn btn-ghost btn-lg" id="btnAgain">再做一组</button>' +
    '<button type="button" class="btn btn-ghost btn-lg" id="btnResultHome">返回首页</button>' +
    "</div>";

  if (wrongs.length) {
    $("btnTrain").addEventListener("click", function () {
      setBack("view-result", function () { renderResult(rec); }); /* 训练返回上一层级 → 本次结果页 */
      startTraining(weakPointsFrom(rec.items));
    });
  }
  $("btnAgain").addEventListener("click", function () { startQuiz(rec.subject, rec.diff); });
  $("btnResultHome").addEventListener("click", goHome);
  document.querySelectorAll("[data-train-kp]").forEach(function (b) {
    b.addEventListener("click", function () {
      const kp = b.getAttribute("data-train-kp");
      const wp = weakPointsFrom(rec.items).filter(function (w) { return w.kp === kp; })[0];
      if (wp) {
        setBack("view-result", function () { renderResult(rec); });
        startTraining([wp]);
      }
    });
  });
  showView("view-result");
}

/* ---------- 针对性训练（错因分支的自适应流程） ---------- */
let train = null; // { units, unitIdx, stageIdx, answers, idx, start }

function decideStages(wp) {
  /* 错因分类决定训练路径，不让所有错题走同一种流程：
     粗心/审题/语境/逻辑类问题 -> 同类强化 + 变式迁移（检验迁移，不重夯基础）
     知识型问题（不牢固/混淆）-> 基础巩固 + 同类强化 + 变式迁移 */
  const strategy = wp.cats.some(function (c) {
    return c === "粗心大意" || c === "审题不清" || c === "语境理解偏差" || c === "逻辑错误" || c === "细节理解偏差" || c === "推理过度";
  });
  if (strategy) return ["same", "variant"];
  return ["basic", "same", "variant"];
}

/* 旧题库时代的专项 ID（v/g/d/r/c/f）映射到新题库专项 ID */
function normalizeSubject(s) {
  if (!s) return null;
  if (SUBJ_MAP[s]) return s;
  const map = { v: "vocab", g: "grammar", d: "dialogue", r: "reading", c: "cloze", f: "fill" };
  return map[s] || null;
}
/* 安全取专项名称/颜色：历史脏数据（旧专项 ID）也不会导致渲染崩溃 */
function subjName(s) { const n = normalizeSubject(s); return n ? SUBJ_MAP[n].name : "综合"; }
function subjColor(s) { const n = normalizeSubject(s); return n ? SUBJ_MAP[n].color : "#2B5FA8"; }

function buildUnits(wps) {
  return wps.slice(0, 4).map(function (wp) {
    let pool = Q_ALL.filter(function (q) { return q.kp === wp.kp; });
    /* 历史错题若来自旧题库（考点已不在新题库），回退到同专项题目 */
    if (!pool.length) {
      const subj = normalizeSubject(wp.subject);
      if (subj) pool = Q_ALL.filter(function (q) { return q.s === subj; });
    }
    /* 最后兜底：任意专项，保证训练一定有题可练 */
    if (!pool.length) pool = Q_ALL.slice();
    const subj = normalizeSubject(wp.subject) || pool[0].s;
    const basicPool = pool.filter(function (q) { return q.d === "basic"; });
    const samePool = pool.filter(function (q) { return q.d === wp.failedDiff; });
    const variantPool = pool.filter(function (q) { return q.d !== wp.failedDiff; });
    const used = new Set();
    function pick(arr, n) {
      const got = [];
      shuffle(arr.filter(function (q) { return !used.has(q.id); })).slice(0, n).forEach(function (q) {
        used.add(q.id); got.push(q);
      });
      /* 该子池不足 n 道时，从同一考点大池补齐，保证每阶段恰好 3 道 */
      if (got.length < n) {
        shuffle(pool.filter(function (q) { return !used.has(q.id); })).slice(0, n - got.length).forEach(function (q) {
          used.add(q.id); got.push(q);
        });
      }
      return got.map(function (q) { return q.id; });
    }
    const seq = decideStages(wp);
    const stages = [];
    seq.forEach(function (key) {
      if (key === "basic") {
        stages.push({ key: "basic", name: "基础巩固", items: pick(basicPool.length ? basicPool : pool, 3), correct: 0, total: 0, passed: false, retried: false });
      } else if (key === "same") {
        stages.push({ key: "same", name: "同类强化", items: pick(samePool.length ? samePool : pool, 3), correct: 0, total: 0, passed: false, retried: false });
      } else if (key === "variant") {
        stages.push({ key: "variant", name: "变式迁移", items: pick(variantPool.length ? variantPool : pool, 3), correct: 0, total: 0, passed: false, retried: false });
      }
    });
    return {
      kp: wp.kp, kpName: wp.kpName, subject: subj, /* 专项 ID 标准化，保证界面显示与后续取题一致 */
      cats: wp.cats, causes: wp.causes, failedDiff: wp.failedDiff,
      stages: stages, status: "pending"
    };
  });
}

function startTraining(wps) {
  if (!wps.length) return;
  train = {
    units: buildUnits(wps), unitIdx: 0, stageIdx: 0, answers: {}, idx: 0, start: Date.now(),
    /* 记录训练来源层级：从训练计划页返回时回到进入训练前的页面 */
    from: backTarget || { view: "view-home", render: null }
  };
  renderTrainingPlan();
  showView("view-training");
}

function renderTrainingPlan() {
  const unit = train.units[train.unitIdx];
  const stage = unit.stages[train.stageIdx];
  /* 返回导航被消费后，重新挂回「训练来源」层级 */
  if (train.from) setBack(train.from.view, train.from.render);
  const badges = unit.stages.map(function (st, i) {
    const cls = i < train.stageIdx ? "done" : (i === train.stageIdx ? "current" : "");
    const mark = i < train.stageIdx ? (st.passed ? "✓" : "△") : "";
    return '<span class="stage-badge ' + cls + '">' + mark + " " + st.name + "</span>";
  }).join("");

  const causeLine = unit.causes.map(esc).join("<br>");

  $("trainingBody").innerHTML =
    '<div class="train-plan">' +
    "<h3>训练目标：" + esc(unit.kpName) + "</h3>" +
    '<p>专项：' + subjName(unit.subject) + " · 依据本次错因安排训练路径</p>" +
    '<div class="train-stages">' + badges + "</div>" +
    '<div class="cause-find" style="margin-top:14px"><div class="cf-label">本次错因</div><p>' + causeLine + "</p></div>" +
    "</div>" +
    '<div class="stage-result"><h4>第 ' + (train.stageIdx + 1) + " 阶段 · " + stage.name + "</h4>" +
    "<p>" + stageDesc(stage.key) + "（共 " + stage.items.length + " 题）</p></div>" +
    '<div class="quiz-nav" style="max-width:860px"><button type="button" class="btn btn-primary btn-lg" id="btnBeginStage">开始本阶段</button></div>';

  $("btnBeginStage").addEventListener("click", beginStage);
}

function stageDesc(key) {
  if (key === "basic") return "先用基础题把该考点的底层规则重新搭稳";
  if (key === "same") return "用同类题强化同一知识点的应用";
  return "用变式题检验迁移能力，防止机械记忆";
}

function beginStage() {
  train.answers = {};
  train.idx = 0;
  train.stageStart = Date.now();
  renderTrainQuestion();
}

function renderTrainQuestion() {
  const unit = train.units[train.unitIdx];
  const stage = unit.stages[train.stageIdx];
  const q = QMAP[stage.items[train.idx]];
  const n = stage.items.length;
  setBack("view-training", renderTrainingPlan); /* 训练答题页：返回上一层级 → 训练计划 */
  $("quizProgress").textContent = stage.name + " " + (train.idx + 1) + " / " + n;
  $("quizProgressBar").style.width = Math.round((train.idx + 1) / n * 100) + "%";
  $("quizSubjectBadge").textContent = unit.kpName;
  $("quizSubjectBadge").style.background = subjColor(unit.subject);
  $("quizSubjectBadge").style.color = "#fff";
  $("quizDiffBadge").textContent = DIFFS[q.d].tag;
  $("quizDiffBadge").style.background = DIFFS[q.d].color;
  $("quizDiffBadge").style.color = "#fff";
  $("btnSubmitQuiz").textContent = "提交本阶段";
  startTimer();

  let passage = q.passage ? '<div class="passage-box">' + formatPassage(q.passage) + "</div>" : "";
  const letters = ["A", "B", "C", "D"];
  const opts = q.opts.map(function (o, i) {
    const sel = train.answers[q.id] === i;
    return '<button type="button" class="option' + (sel ? " selected" : "") + '" data-opt="' + i + '">' +
      '<span class="opt-letter">' + letters[i] + "</span><span>" + esc(o) + "</span></button>";
  }).join("");

  $("quizBody").innerHTML =
    '<div class="quiz-card">' +
    '<div class="quiz-index">' + stage.name + " · 考点：" + esc(q.kpName) + "</div>" +
    passage + '<div class="q-text">' + esc(q.q) + "</div>" + opts +
    "</div>" +
    '<div class="quiz-nav">' +
    '<button type="button" class="pager-btn" id="btnPrev" ' + (train.idx === 0 ? "disabled" : "") + ">‹ 上一题</button>" +
    '<span class="answer-status">' + Object.keys(train.answers).length + " / " + n + " 已作答</span>" +
    '<button type="button" class="pager-btn" id="btnNext" ' + (train.idx === n - 1 ? "disabled" : "") + ">下一题 ›</button>" +
    "</div>";

  document.querySelectorAll(".option").forEach(function (b) {
    b.addEventListener("click", function () {
      train.answers[q.id] = parseInt(b.getAttribute("data-opt"), 10);
      renderTrainQuestion();
    });
  });
  $("btnPrev").addEventListener("click", function () { if (train.idx > 0) { train.idx--; renderTrainQuestion(); } });
  $("btnNext").addEventListener("click", function () { if (train.idx < n - 1) { train.idx++; renderTrainQuestion(); } });
  showView("view-quiz");
}

async function submitStage() {
  const unit = train.units[train.unitIdx];
  const stage = unit.stages[train.stageIdx];
  const unanswered = stage.items.filter(function (id) { return train.answers[id] == null; }).length;
  if (unanswered > 0 && !(await askConfirm("还有 " + unanswered + " 题未作答，确定提交本阶段？", "确定提交", "再检查一下"))) return;
  stopTimer();
  let correct = 0;
  stage.items.forEach(function (id) {
    const q = QMAP[id];
    const d = diagnose(q, train.answers[id] != null ? train.answers[id] : null);
    if (d === null) correct++;
  });
  stage.correct = correct;
  stage.total = stage.items.length;
  stage.passed = correct / stage.total >= 0.6;
  renderStageResult(unit, stage);
}

function renderStageResult(unit, stage) {
  setBack("view-training", renderTrainingPlan); /* 阶段结果页：返回上一层级 → 训练计划 */
  const pct = Math.round(stage.correct / stage.total * 100);
  const passMsg = stage.passed
    ? "本阶段达标（正确率 " + pct + "% ≥ 60%），掌握情况良好。"
    : "本阶段未达标（正确率 " + pct + "% < 60%），建议把错题再看一遍。";

  let nextBtn;
  const lastStage = train.stageIdx === unit.stages.length - 1;
  if (lastStage) {
    nextBtn = '<button type="button" class="btn btn-primary btn-lg" id="btnFinishUnit">完成本考点训练</button>';
  } else if (!stage.passed && !stage.retried) {
    nextBtn = '<button type="button" class="btn btn-red btn-lg" id="btnRetryStage">本阶段未达标，再做一遍</button>' +
      '<button type="button" class="btn btn-ghost btn-lg" id="btnNextStage">继续下一阶段</button>';
  } else {
    nextBtn = '<button type="button" class="btn btn-primary btn-lg" id="btnNextStage">进入下一阶段</button>';
  }

  $("quizBody").innerHTML =
    '<div class="stage-result" style="max-width:860px;margin:0 auto">' +
    "<h4>" + stage.name + " · 结果</h4>" +
    '<p>' + passMsg + "</p>" +
    '<div class="result-stats"><span class="rs"><b>' + stage.correct + "</b>答对</span>" +
    '<span class="rs"><b>' + stage.total + "</b>共 " + stage.total + " 题</span>" +
    '<span class="rs"><b>' + pct + "%</b>正确率</span></div></div>" +
    '<div class="quiz-nav" style="max-width:860px">' + nextBtn + "</div>";

  if ($("btnRetryStage")) $("btnRetryStage").addEventListener("click", function () {
    stage.retried = true;
    train.answers = {};
    train.idx = 0;
    renderTrainQuestion();
  });
  if ($("btnNextStage")) $("btnNextStage").addEventListener("click", function () {
    train.stageIdx++;
    train.answers = {};
    train.idx = 0;
    renderTrainingPlan();
  });
  if ($("btnFinishUnit")) $("btnFinishUnit").addEventListener("click", finishUnit);
}

function finishUnit() {
  const unit = train.units[train.unitIdx];
  unit.status = unit.stages.every(function (s) { return s.passed; }) ? "mastered" : "needsWork";
  setBack("view-home", null); /* 训练完成页：返回上一层级 → 首页 */
  addTraining({
    date: getToday(),
    kp: unit.kp, kpName: unit.kpName, subject: unit.subject,
    stages: unit.stages.map(function (s) { return { key: s.key, name: s.name, correct: s.correct, total: s.total, passed: s.passed }; }),
    status: unit.status
  });

  const isLast = train.unitIdx === train.units.length - 1;
  const badges = unit.stages.map(function (st) {
    return '<span class="stage-badge ' + (st.passed ? "done" : "fail") + '">' + (st.passed ? "✓" : "△") + " " + st.name + "</span>";
  }).join("");
  const statusChip = unit.status === "mastered"
    ? '<span class="mastery-chip mastery-mastered">已掌握</span>'
    : '<span class="mastery-chip mastery-training">待巩固</span>';

  let nextBtn;
  if (isLast) {
    nextBtn = '<button type="button" class="btn btn-primary btn-lg" id="btnTrainDone">完成全部训练</button>' +
      '<button type="button" class="btn btn-ghost btn-lg" id="btnTrainReport">查看学习报告</button>';
  } else {
    nextBtn = '<button type="button" class="btn btn-primary btn-lg" id="btnNextUnit">训练下一个薄弱点</button>';
  }

  $("quizBody").innerHTML =
    '<div class="stage-result" style="max-width:860px;margin:0 auto">' +
    '<div class="detail-top"><h4 style="margin:0">' + esc(unit.kpName) + " 训练完成</h4>" + statusChip + "</div>" +
    '<p style="margin-top:8px">训练路径：' + badges + "</p>" +
    '<div class="result-stats" style="margin-top:12px">' +
    '<span class="rs"><b>' + unit.stages.reduce(function (a, s) { return a + s.correct; }, 0) + "</b>阶段内答对</span>" +
    '<span class="rs"><b>' + unit.stages.reduce(function (a, s) { return a + s.total; }, 0) + "</b>共训练</span></div></div>" +
    '<div class="quiz-nav" style="max-width:860px">' + nextBtn + "</div>";

  if ($("btnNextUnit")) $("btnNextUnit").addEventListener("click", function () {
    train.unitIdx++;
    train.stageIdx = 0;
    train.answers = {};
    renderTrainingPlan();
  });
  if ($("btnTrainDone")) $("btnTrainDone").addEventListener("click", goHome);
  if ($("btnTrainReport")) $("btnTrainReport").addEventListener("click", goReport);
}

/* ---------- 学习报告 ---------- */
function renderReport() {
  renderReportOverview();
  $("tabOverview").classList.add("active");
  $("tabMistakes").classList.remove("active");
}

function renderReportOverview() {
  const recs = getRecords();
  const training = getTraining();
  const mastery = getMastery();
  let totalQ = 0, correctQ = 0;
  recs.forEach(function (r) { totalQ += r.total; correctQ += r.correct; });

  let mastered = 0, trainingCnt = 0;
  for (const k in mastery) {
    if (mastery[k].status === "mastered") mastered++;
    else if (mastery[k].status === "needsWork" || mastery[k].status === "training") trainingCnt++;
  }

  const acc = totalQ ? Math.round(correctQ / totalQ * 100) : 0;

  /* 各专项正确率 */
  const subjAcc = SUBJECTS.map(function (s) {
    let t = 0, c = 0;
    recs.forEach(function (r) {
      if (r.subject !== s.id) return;
      r.items.forEach(function (it) {
        if (!QMAP[it.qid]) return; /* 跳过旧题库遗留题目 */
        t++; if (it.correct) c++;
      });
    });
    return { name: s.name, acc: t ? Math.round(c / t * 100) : 0, n: t, color: s.color };
  });

  /* 各难度正确率 */
  const diffAcc = ["basic", "adv", "top"].map(function (d) {
    let t = 0, c = 0;
    recs.forEach(function (r) {
      r.items.forEach(function (it) {
        if (!QMAP[it.qid]) return; /* 跳过旧题库遗留题目 */
        if (it.diff !== d) return;
        t++; if (it.correct) c++;
      });
    });
    return { name: DIFFS[d].name, acc: t ? Math.round(c / t * 100) : 0, n: t, color: DIFFS[d].color };
  });

  /* 错因分布 */
  const causeMap = {};
  recs.forEach(function (r) {
    r.items.forEach(function (it) {
      if (!QMAP[it.qid]) return; /* 跳过旧题库遗留题目 */
      if (it.correct || !it.cat) return;
      causeMap[it.cat] = (causeMap[it.cat] || 0) + 1;
    });
  });
  const causeArr = Object.keys(causeMap).map(function (c) { return { name: c, n: causeMap[c] }; })
    .sort(function (a, b) { return b.n - a.n; }).slice(0, 6);
  const causeMax = causeArr.length ? causeArr[0].n : 1;

  /* 薄弱考点清单 */
  const kpMap = {};
  recs.forEach(function (r) {
    r.items.forEach(function (it) {
      if (!QMAP[it.qid]) return; /* 跳过旧题库遗留题目 */
      if (it.correct) return;
      if (!kpMap[it.kp]) kpMap[it.kp] = { kp: it.kp, kpName: it.kpName, n: 0, subject: it.subject };
      kpMap[it.kp].n++;
    });
  });
  const kpArr = [];
  for (const k in kpMap) kpArr.push(kpMap[k]);
  kpArr.sort(function (a, b) { return b.n - a.n; });

  const kpHtml = kpArr.length ? kpArr.slice(0, 8).map(function (k) {
    const st = masteryOf(k.kp);
    const chip = st === "mastered"
      ? '<span class="mastery-chip mastery-mastered">已掌握</span>'
      : st === "needsWork" || st === "training"
        ? '<span class="mastery-chip mastery-training">待巩固</span>'
        : '<span class="mastery-chip mastery-untrained">未训练</span>';
    return '<div class="weak-item"><div><div class="wk-name">' + esc(k.kpName) + "</div>" +
      '<div class="wk-meta">累计错误 ' + k.n + " 次 · " + subjName(k.subject) + "</div></div>" +
      "<div style='display:flex;gap:8px;align-items:center'>" + chip +
      '<button type="button" class="btn btn-sm btn-red" data-wk-kp="' + k.kp + '">去训练</button></div></div>';
  }).join("") : '<div class="empty-state">还没有错题记录，先去练一组吧。</div>';

  function barHtml(arr, maxN) {
    return arr.map(function (b) {
      const pct = maxN ? Math.round(b.acc) : 0;
      return '<div class="bar-row"><span class="bar-name" title="' + esc(b.name) + '">' + esc(b.name) + "</span>" +
        '<span class="bar-track"><span class="bar-fill" style="width:' + pct + "%;background:" + b.color + '"></span></span>' +
        '<span class="bar-val" style="color:' + b.color + '">' + pct + "%</span></div>";
    }).join("");
  }

  const recent = recs.slice(-5).reverse().map(function (r) {
    return '<div class="weak-item" style="padding:10px 14px"><div><div class="wk-name" style="font-size:13.5px">' +
      esc(r.title) + "</div><div class='wk-meta'>" + fmtDate(r.date) + " " + r.time + "</div></div>" +
      '<span class="stat-num" style="font-size:18px;color:' + (r.correct / r.total >= .6 ? "var(--green)" : "var(--red)") + '">' +
      Math.round(r.correct / r.total * 100) + "%</span></div>";
  }).join("");

  $("reportBody").innerHTML =
    '<div class="report-grid">' +
    '<div class="report-card"><div class="rc-label">累计练习</div><div class="rc-num">' + recs.length + " 次</div></div>" +
    '<div class="report-card"><div class="rc-label">总题数</div><div class="rc-num">' + totalQ + " 题</div></div>" +
    '<div class="report-card"><div class="rc-label">总体正确率</div><div class="rc-num">' + acc + "%</div></div>" +
    '<div class="report-card"><div class="rc-label">已掌握考点</div><div class="rc-num">' + mastered + "</div></div>" +
    '<div class="report-card"><div class="rc-label">待巩固考点</div><div class="rc-num">' + trainingCnt + "</div></div>" +
    '<div class="report-card"><div class="rc-label">训练次数</div><div class="rc-num">' + training.length + "</div></div>" +
    "</div>" +

    '<div class="chart-block"><h4>各专项正确率</h4>' + barHtml(subjAcc) + "</div>" +
    '<div class="chart-block"><h4>各难度正确率</h4>' + barHtml(diffAcc) + "</div>" +
    '<div class="chart-block"><h4>错因分布</h4>' + (causeArr.length ? causeArr.map(function (c) {
      return '<div class="bar-row"><span class="bar-name">' + esc(c.name) + "</span>" +
        '<span class="bar-track"><span class="bar-fill" style="width:' + Math.round(c.n / causeMax * 100) + "%;background:var(--red)\"></span></span>" +
        '<span class="bar-val" style="color:var(--red)">' + c.n + " 次</span></div>";
    }).join("") : '<div class="empty-state">暂无错因记录。</div>') + "</div>" +

    '<div class="chart-block"><h4>薄弱考点（错误次数）</h4><div class="weak-list">' + kpHtml + "</div></div>" +
    '<div class="chart-block"><h4>最近练习</h4>' + (recent || '<div class="empty-state">还没有练习记录。</div>') + "</div>";

  document.querySelectorAll("[data-wk-kp]").forEach(function (b) {
    b.addEventListener("click", function () {
      const kp = b.getAttribute("data-wk-kp");
      const wp = buildWpFromHistory(kp);
      if (wp) {
        setBack("view-report", renderReportOverview); /* 训练返回上一层级 → 学习报告 */
        startTraining([wp]);
      }
    });
  });
}

/* 从历史记录构造单个考点的薄弱点信息 */
function buildWpFromHistory(kp) {
  const recs = getRecords();
  const items = [];
  recs.forEach(function (r) {
    r.items.forEach(function (it) {
      if (!QMAP[it.qid]) return; /* 跳过旧题库遗留题目 */
      if (it.kp === kp && !it.correct) items.push(it);
    });
  });
  if (!items.length) return null;
  const wp = {
    kp: kp, kpName: items[0].kpName, subject: items[0].subject,
    cats: [], causes: [], count: items.length,
    failedDiff: items[items.length - 1].diff, failedForm: items[items.length - 1].form
  };
  items.forEach(function (it) {
    if (wp.cats.indexOf(it.cat) === -1) wp.cats.push(it.cat);
    if (wp.causes.indexOf(it.cause) === -1 && wp.causes.length < 3) wp.causes.push(it.cause);
  });
  return wp;
}

/* ---------- 错题本 ---------- */
let mistakeQuiz = null;

function renderMistakes() {
  setBack("view-home", null); /* 错题本返回上一层级 → 首页 */
  $("tabMistakes").classList.add("active");
  $("tabOverview").classList.remove("active");
  const recs = getRecords();
  const map = {};
  recs.forEach(function (r) {
    r.items.forEach(function (it) {
      if (it.correct) return;
      if (!map[it.qid]) {
        map[it.qid] = { qid: it.qid, kp: it.kp, kpName: it.kpName, subject: it.subject, lastCat: it.cat, lastCause: it.cause, times: 0, userAns: it.userAns };
      }
      map[it.qid].times++;
      map[it.qid].lastCat = it.cat;
      map[it.qid].lastCause = it.cause;
      map[it.qid].userAns = it.userAns;
    });
  });

  const ids = Object.keys(map).filter(function (id) { return !!QMAP[id]; });
  if (!ids.length) {
    $("reportBody").innerHTML = '<div class="empty-state">错题本是空的——目前还没有错题，继续保持！</div>';
    return;
  }
  const letters = ["A", "B", "C", "D"];
  const html = ids.map(function (id) {
    const it = map[id];
    const q = QMAP[id];
    const st = masteryOf(it.kp);
    const chip = st === "mastered"
      ? '<span class="mastery-chip mastery-mastered">考点已掌握</span>'
      : st === "needsWork" || st === "training"
        ? '<span class="mastery-chip mastery-training">待巩固</span>'
        : '<span class="mastery-chip mastery-untrained">未训练</span>';
    return '<div class="mistake-item">' +
      '<div class="mistake-top"><span class="detail-tag tag-wrong">' + esc(it.lastCat) + "</span>" + chip + "</div>" +
      '<div class="mistake-q">' + esc(q.q) + "</div>" +
      '<div class="mistake-meta">考点：' + esc(it.kpName) + " · " + subjName(it.subject) + " · 错 " + it.times + " 次 · 你选了 " +
      (it.userAns == null ? "未作答" : letters[it.userAns]) + "，正确 " + letters[q.ans] + "</div>" +
      '<div class="mistake-causes"><div class="mc"><b>错因：</b>' + esc(it.lastCause) + "</div></div>" +
      '<div class="quiz-nav" style="margin-top:12px"><button type="button" class="btn btn-sm btn-primary" data-re-qid="' + id + '">重做这道题</button></div>' +
      "</div>";
  }).join("");
  $("reportBody").innerHTML = '<div class="chart-block" style="border-left:5px solid var(--red)"><h4>错题本 · 共 ' +
    ids.length + " 道错题</h4><p style='font-size:13px;color:var(--ink-faint)'>重做答对后，对应考点会被标记为已掌握。</p></div>" +
    html;

  document.querySelectorAll("[data-re-qid]").forEach(function (b) {
    b.addEventListener("click", function () {
      const qid = b.getAttribute("data-re-qid");
      startMistakeQuiz([qid]);
    });
  });
}

function startMistakeQuiz(ids) {
  setBack("view-report", renderMistakes); /* 错题重做：返回上一层级 → 错题本 */
  quiz = {
    items: ids, answers: {}, idx: 0, start: Date.now(),
    title: "错题重做", mode: "mistake", subj: QMAP[ids[0]].s, diff: QMAP[ids[0]].d
  };
  $("quizSubjectBadge").textContent = "错题重做";
  $("quizSubjectBadge").style.background = "#C03A2E";
  $("quizSubjectBadge").style.color = "#fff";
  $("quizDiffBadge").textContent = "针对性";
  $("quizDiffBadge").style.background = "#C77414";
  $("quizDiffBadge").style.color = "#fff";
  $("btnSubmitQuiz").textContent = "提交答卷";
  startTimer();
  renderQuizQuestion();
  showView("view-quiz");
}

/* 提交答卷时区分普通练习与错题重做 */
const _origSubmitQuiz = submitQuiz;
submitQuiz = async function () {
  const isMistake = quiz && quiz.mode === "mistake";
  const n = quiz.items.length;
  const unanswered = quiz.items.filter(function (id) { return quiz.answers[id] == null; }).length;
  if (unanswered > 0 && !(await askConfirm("还有 " + unanswered + " 题未作答，确定提交？", "确定提交", "再检查一下"))) return;
  stopTimer();
  const seconds = Math.floor((Date.now() - quiz.start) / 1000);
  const items = quiz.items.map(function (id) {
    const q = QMAP[id];
    const userAns = quiz.answers[id] != null ? quiz.answers[id] : null;
    const d = diagnose(q, userAns);
    return {
      qid: id, userAns: userAns, correct: d === null, cat: d ? d.cat : "",
      cause: d ? d.text : "", kp: q.kp, kpName: q.kpName,
      subject: q.s, diff: q.d, form: q.f
    };
  });
  const correct = items.filter(function (it) { return it.correct; }).length;
  if (isMistake) {
    /* 错题重做：答对的题标记对应考点已掌握 */
    const mastery = getMastery();
    items.forEach(function (it) {
      if (!it.correct) return;
      if (!mastery[it.kp]) mastery[it.kp] = { status: "untrained", trained: 0, last: "" };
      mastery[it.kp].status = "mastered";
      mastery[it.kp].last = getToday();
    });
    saveJSON(K_MASTER, mastery);
    const rec = {
      date: getToday(), time: new Date().toTimeString().slice(0, 5),
      subject: quiz.subj, diff: quiz.diff, title: "错题重做",
      items: items, correct: correct, total: n, seconds: seconds
    };
    addRecord(rec);
    quiz = null;
    renderMistakeResult(rec);
  } else {
    /* 普通练习：确认已在本函数完成，委托原逻辑时跳过重复确认（避免弹两次窗） */
    _origSubmitQuiz.call(this, true);
  }
};

function renderMistakeResult(rec) {
  setBack("view-report", renderMistakes); /* 错题重做结果：返回上一层级 → 错题本 */
  const details = rec.items.map(function (it) {
    const q = QMAP[it.qid];
    const letters = ["A", "B", "C", "D"];
    let causeBox = "";
    if (!it.correct) {
      causeBox = '<div class="cause-find"><div class="cf-label">错因定位</div><p>「' + esc(it.cat) + "」 " + esc(it.cause) + "</p></div>";
    }
    const ansRow = it.correct
      ? '<div class="ans-row"><span class="lbl">你的答案</span><span class="right-ans">' + letters[it.userAns] + "</span></div>"
      : '<div class="ans-row"><span class="lbl">你的答案</span><span class="your-ans">' + (it.userAns == null ? "未作答" : letters[it.userAns]) +
        "</span><span class='lbl'>正确答案</span><span class='right-ans'>" + letters[q.ans] + "</span></div>";
    return '<div class="detail-item ' + (it.correct ? "right" : "wrong") + '">' +
      '<div class="detail-top"><span class="detail-tag ' + (it.correct ? "tag-right" : "tag-wrong") + '">' + (it.correct ? "重做答对" : "仍答错") + "</span>" +
      '<span class="detail-kp">考点：' + esc(it.kpName) + "</span></div>" +
      '<div class="detail-q">' + esc(q.q) + "</div>" + ansRow + causeBox +
      '<div class="explain-box"><div class="ex-label">解题过程</div><p>' + esc(q.ex) + "</p></div></div>";
  }).join("");

  $("resultBody").innerHTML =
    '<div class="stage-result" style="max-width:860px;margin:0 auto">' +
    "<h4>错题重做完成</h4>" +
    '<p>' + (rec.correct === rec.total ? "全对！对应考点已标记为「已掌握」。"
      : "答对 " + rec.correct + " / " + rec.total + " 题。答对的题目对应考点已标记为「已掌握」，仍答错的题可继续训练巩固。") + "</p>" +
    '<div class="result-stats"><span class="rs"><b>' + rec.correct + "</b>答对</span><span class='rs'><b>" +
    rec.total + "</b>共练</span><span class='rs'><b>" + Math.round(rec.correct / rec.total * 100) + "%</b>正确率</span></div></div>" +
    '<div class="detail-list" style="margin-top:18px">' + details + "</div>" +
    '<div class="quiz-nav" style="max-width:860px">' +
    '<button type="button" class="btn btn-primary" id="btnBackMistakes">返回错题本</button>' +
    '<button type="button" class="btn btn-ghost" id="btnReport2">学习报告</button></div>';

  $("btnBackMistakes").addEventListener("click", function () {
    renderMistakes(); /* 刷新错题本内容并激活「错题本」页签 */
    showView("view-report"); /* 切换到错题本视图 */
  });
  $("btnReport2").addEventListener("click", goReport);
  showView("view-result");
}

/* ---------- 关于与设置 ---------- */
function renderAbout() {
  setBack("view-home", null); /* 关于页返回上一层级 → 首页 */
  const v = loadVersion();
  $("aboutVersion").textContent = "测试版 V" + v;
  showView("view-about");
}

function bindSettings() {
  const menu = $("settingsMenu");
  $("btnBack").addEventListener("click", goBack);
  $("btnSettings").addEventListener("click", function (e) {
    e.stopPropagation();
    menu.hidden = !menu.hidden;
  });
  $("menuAbout").addEventListener("click", function () {
    menu.hidden = true;
    renderAbout();
  });
  document.addEventListener("click", function (e) {
    if (!menu.hidden && !menu.contains(e.target) && e.target !== $("btnSettings")) {
      menu.hidden = true;
    }
  });
  $("btnBackHome").addEventListener("click", goHome);
}

/* ---------- 初始化 ---------- */
function onQuizAction() {
  if (train && !quiz) { submitStage(); }
  else { submitQuiz(); }
}
function init() {
  bindSettings();
  bindHomeStatic(); /* 首页静态按钮只绑定一次 */
  $("btnSubmitQuiz").addEventListener("click", onQuizAction);
  $("tabOverview").addEventListener("click", renderReportOverview);
  $("tabMistakes").addEventListener("click", renderMistakes);
  renderHome();
  loadVersion();
}
init();

})();
