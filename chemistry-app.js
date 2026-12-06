/* 中考化学专项练习 · 引擎
 * 流程：选专项/难度 → 答题（每题可回看）→ 提交后公布完整答案与逐题错因
 *      → 按错因生成差异化训练计划（不同错因走不同阶段与顺序）→ 逐阶段训练并记录
 *      → 学习报告（知识点掌握 / 错因分布 / 错因档案 / 训练记录）
 */
(function () {
  "use strict";

  var CHM = window.CHM || {};
  var QS = CHM.questions || [];
  var SUBS = CHM.subjects || [];
  /* 八个专项的线描图标（与数学页同一套画法：24 网格、currentColor、1.7 描边） */
  var SUB_ICONS = {
    element: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="2"/><ellipse cx="12" cy="12" rx="9" ry="3.9"/><ellipse cx="12" cy="12" rx="9" ry="3.9" transform="rotate(60 12 12)"/></svg>',
    particle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="7.2" cy="15.4" r="2.6"/><circle cx="16.8" cy="15.4" r="2.6"/><circle cx="12" cy="6.8" r="2.6"/><path d="M10.2 9.1 9.1 12.9M13.8 9.1l1.1 3.8M9.8 15.4h4.4"/></svg>',
    equation: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3.4 9.2h5.6M3.4 14.8h5.6"/><path d="M12.4 12h7.6M17 8.5 20.5 12 17 15.5"/></svg>',
    oxygen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.2c3.6 4.4 5.2 7 5.2 9.5a5.2 5.2 0 0 1-10.4 0c0-2.5 1.6-5.1 5.2-9.5z"/><path d="M12 19.6a3.3 3.3 0 0 1-1.7-2.9"/></svg>',
    solution: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7.2 3.4h9.6"/><path d="M8.5 3.4v12.4a3.5 3.5 0 0 0 7 0V3.4"/><path d="M8.5 11h7"/><circle cx="10.6" cy="7.7" r=".85" fill="currentColor" stroke="none"/></svg>',
    metal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.2 20.4 8v8L12 20.8 3.6 16V8z"/><path d="M3.6 8 12 12.8 20.4 8M12 12.8v8"/></svg>',
    acidbase: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M8.6 3.4h5.6"/><path d="M9.8 3.4v11.8a2.7 2.7 0 0 0 5.4 0V3.4"/><path d="M9.2 10.4h6.6"/><path d="M18.5 15.6c.9 1.1 1.4 1.9 1.4 2.6a1.4 1.4 0 0 1-2.8 0c0-.7.5-1.5 1.4-2.6z"/></svg>',
    experiment: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9.4 3.3h5.2"/><path d="M10.6 3.3v5.3L5.5 18.4a1.95 1.95 0 0 0 1.75 2.85h9.5a1.95 1.95 0 0 0 1.75-2.85L13.4 8.6V3.3"/><path d="M8.2 15.6h7.6"/></svg>'
  };
  var DIFFS = CHM.diffs || [];
  var CAUSES = CHM.CAUSES || {};
  var PROFILE_KEY = "zkcz_chm_profile_v1";
  var R_SUB = "element";

  var S = { sub: SUBS.length ? SUBS[0].id : "element", lv: 1, quiz: null, result: null, train: null, stageIdx: 0, trainCtx: null };
  var P = loadProfile();

  /* ---------------- 基础工具 ---------------- */
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function subById(id) { for (var i = 0; i < SUBS.length; i++) { if (SUBS[i].id === id) return SUBS[i]; } return SUBS[0]; }
  function diffByLv(lv) { for (var i = 0; i < DIFFS.length; i++) { if (DIFFS[i].lv === lv) return DIFFS[i]; } return DIFFS[0]; }
  function causeName(k) { return (CAUSES[k] && CAUSES[k].name) || "其他问题"; }
  function causeAdvice(k) { return (CAUSES[k] && CAUSES[k].advice) || ""; }
  function bySubLv(sub, lv) {
    if (CHM.pool) return CHM.pool(sub, lv);
    var out = [];
    for (var i = 0; i < QS.length; i++) { if (QS[i].sub === sub && QS[i].lv === lv) out.push(QS[i]); }
    return out;
  }
  function poolRange(sub, lvs) {
    var out = [];
    for (var i = 0; i < lvs.length; i++) out = out.concat(bySubLv(sub, lvs[i]));
    return out;
  }
  function lvList(from, to) {
    var a = [];
    for (var i = from; i <= to; i++) a.push(i);
    return a;
  }
  function totalQ() { return CHM.totalCount ? CHM.totalCount() : QS.length; }
  function subQ() { return CHM.countSub ? CHM.countSub() : QS.length; }
  function qById(id) { for (var i = 0; i < QS.length; i++) { if (QS[i].id === id) return QS[i]; } return null; }
  function fmtTime(ts) {
    if (!ts) return "";
    var d = new Date(ts);
    function p(n) { return n < 10 ? "0" + n : "" + n; }
    return (d.getMonth() + 1) + "月" + d.getDate() + "日 " + p(d.getHours()) + ":" + p(d.getMinutes());
  }
  function letter(i) { return "ABCD".charAt(i); }

  /* ---------------- 记录存储 ---------------- */
  function loadProfile() {
    var def = { total: 0, right: 0, kp: {}, mistakes: [], trains: [], seen: [] };
    try {
      var raw = localStorage.getItem(PROFILE_KEY);
      if (!raw) return def;
      var o = JSON.parse(raw);
      if (!o || typeof o !== "object") return def;
      def.total = o.total || 0;
      def.right = o.right || 0;
      def.kp = o.kp || {};
      def.mistakes = o.mistakes || [];
      def.trains = o.trains || [];
      def.seen = o.seen || [];
      return def;
    } catch (e) { return def; }
  }
  function saveProfile() {
    try { localStorage.setItem(PROFILE_KEY, JSON.stringify(P)); } catch (e) { }
  }
  function kpEntry(q) {
    var e = P.kp[q.kp];
    if (!e) { e = P.kp[q.kp] = { r: 0, w: 0, c: {}, name: q.kpName, sub: q.sub }; }
    e.name = q.kpName; e.sub = q.sub;
    return e;
  }
  function recordAnswer(q, ok, causeKey) {
    var e = kpEntry(q);
    if (ok) { e.r += 1; } else { e.w += 1; e.c[causeKey] = (e.c[causeKey] || 0) + 1; }
    P.total += 1;
    if (ok) P.right += 1;
  }
  function recordMistake(q, causeKey, causeText) {
    P.mistakes.push({ qid: q.id, sub: q.sub, kp: q.kp, kpName: q.kpName, lv: q.lv, cause: causeKey, causeText: causeText, ts: Date.now() });
    if (P.mistakes.length > 200) P.mistakes = P.mistakes.slice(P.mistakes.length - 200);
  }
  function zkczWho() {
    try { return localStorage.getItem("zkcz_who") || ""; } catch (e) { return ""; }
  }
  /* 与语数英子应用一致的记录上报范式：写 zkcz_oprecords + 通知父页面刷新 */
  function pushRecord(type, count) {
    var rec = { who: zkczWho(), sub: "中考化学专项练习", type: type, count: count, ts: Date.now() };
    try {
      var arr = [];
      var raw = localStorage.getItem("zkcz_oprecords");
      if (raw) { var tmp = JSON.parse(raw); if (Array.isArray(tmp)) arr = tmp; }
      var last = arr.length ? arr[arr.length - 1] : null;
      var dup = last && last.sub === rec.sub && last.type === rec.type && last.count === rec.count && Math.abs((last.ts || 0) - rec.ts) < 3000;
      if (!dup) {
        arr.push(rec);
        var s = JSON.stringify(arr);
        localStorage.setItem("zkcz_oprecords", s);
        localStorage.setItem("zkcz_oprecords_bak", s);
        localStorage.setItem("zkcz_oprecords_bak2", s);
      }
    } catch (e) {
      try {
        var bak = localStorage.getItem("zkcz_oprecords_bak");
        var a2 = bak ? JSON.parse(bak) : [];
        if (!Array.isArray(a2)) a2 = [];
        a2.push(rec);
        localStorage.setItem("zkcz_oprecords_bak", JSON.stringify(a2));
      } catch (e2) { }
    }
    try { window.parent.postMessage({ tag: "ZKCZ_REPORT", src: "chemistry", type: type, count: count, ts: rec.ts }, "*"); } catch (e3) { }
  }

  /* ---------------- 视图切换 ---------------- */
  var VIEWS = ["home", "quiz", "result", "train", "report", "about"];
  function show(view) {
    for (var i = 0; i < VIEWS.length; i++) {
      var el = $("view-" + VIEWS[i]);
      if (!el) continue;
      if (VIEWS[i] === view) { el.classList.remove("hidden"); el.classList.add("view-in"); }
      else { el.classList.add("hidden"); el.classList.remove("view-in"); }
    }
    window.scrollTo(0, 0);
  }

  /* ---------------- 首页 ---------------- */
  function renderHome() {
    var totalCount = totalQ();
    var weak = 0;
    for (var k in P.kp) {
      if (!P.kp.hasOwnProperty(k)) continue;
      var e = P.kp[k];
      var n = e.r + e.w;
      if (e.w > 0 && (n < 3 || e.r / n < 0.8)) weak += 1;
    }
    var acc = P.total ? Math.round(P.right / P.total * 100) : 0;

    var html = '';
    html += '<div class="eyebrow">化学 · 专项练习</div>';
    html += '<div class="hero phy-hero"><div class="hero-text"><h2>做题，然后弄清楚错在哪一步</h2>';
    html += '<p class="hero-desc">按知识点选专项、按 4 档难度选起点。提交后公布完整答案与解题过程，再根据你具体的错因安排不同路线：漏条件就练带干扰条件的变式题，概念混了就做概念对比，化学式或方程式写错就先补那一环，漏了安全规范就先补实验安全。</p></div></div>';

    html += '<div class="stat-strip">';
    html += '<div class="stat-card"><div class="stat-num">' + totalCount + '</div><div class="stat-label">题库题目</div></div>';
    html += '<div class="stat-card"><div class="stat-num">' + P.total + '</div><div class="stat-label">累计答题</div></div>';
    html += '<div class="stat-card"><div class="stat-num">' + (P.total ? acc + "%" : "—") + '</div><div class="stat-label">总正确率</div></div>';
    html += '<div class="stat-card"><div class="stat-num">' + weak + '</div><div class="stat-label">待补知识点</div></div>';
    html += '</div>';

    html += '<div class="section-block"><div class="section-head"><h3>1 · 选择专项</h3><p>先定知识范围，化学共 8 个专项</p></div>';
    html += '<div class="subject-grid">';
    for (var i = 0; i < SUBS.length; i++) {
      var sb = SUBS[i];
      var cnt = subQ();
      html += '<div class="subject-card' + (S.sub === sb.id ? ' selected' : '') + '" data-sub="' + sb.id + '">';
      html += '<div class="subject-icon" style="background:' + sb.color + '1f;color:' + sb.color + '"><span class="ic-txt">' + (SUB_ICONS[sb.id] || esc(sb.name.charAt(0))) + '</span></div>';
      html += '<h4>' + esc(sb.name) + '</h4>';
      html += '<p>' + esc(sb.desc) + '</p>';
      html += '<div class="subject-count">' + cnt + ' 道题 · 4 个难度</div>';
      html += '</div>';
    }
    html += '</div></div>';

    html += '<div class="section-block"><div class="section-head"><h3>2 · 选择难度</h3><p>共 4 档，难度只决定起点</p></div>';
    html += '<div class="diff-grid">';
    for (var d = 0; d < DIFFS.length; d++) {
      var df = DIFFS[d];
      var dots = '';
      for (var t = 1; t <= 4; t++) { dots += '<i class="' + (t <= df.lv ? "on" : "") + '"></i>'; }
      html += '<div class="diff-card' + (S.lv === df.lv ? ' selected' : '') + '" data-lv="' + df.lv + '" style="--diff-color:' + df.color + ';--diff-tint:' + df.tint + '">';
      html += '<div class="diff-tag">' + esc(df.tag) + '</div>';
      html += '<h4>' + esc(df.name) + '</h4>';
      html += '<p>' + esc(df.desc) + '</p>';
      html += '<div class="diff-dots">' + dots + '</div></div>';
    }
    html += '</div></div>';

    var pool = bySubLv(S.sub, S.lv);
    var sbSel = subById(S.sub), dfSel = diffByLv(S.lv);
    html += '<div class="start-bar"><div class="start-summary">';
    html += '<strong>' + esc(sbSel.name) + ' · ' + esc(dfSel.name) + '</strong>';
    html += '<span>每次 50 道题（该范围共 ' + pool.length + ' 道），做到只剩 5 道时自动续下一批，提交后公布完整答案与逐题错因</span>';
    html += '</div><button class="btn btn-primary btn-lg" id="btnStart">开始练习</button></div>';

    html += '<div class="section-block"><div class="section-head"><h3>学习记录</h3><p>只存在本机浏览器</p></div>';
    html += '<div class="report-tabs" style="margin-bottom:14px">';
    html += '<button class="report-tab active" id="tabToReport">查看学习报告 · 错因档案</button>';
    html += '</div>';
    html += '<p class="muted-note">每次答题的错因、涉及的知识点和后续训练情况都会记进学习报告。换设备或换浏览器不共享。</p>';
    html += '</div>';

    $("view-home").innerHTML = html;

    var cards = $("view-home").querySelectorAll(".subject-card");
    for (var c = 0; c < cards.length; c++) {
      cards[c].onclick = function () { S.sub = this.getAttribute("data-sub"); renderHome(); };
    }
    var dcards = $("view-home").querySelectorAll(".diff-card");
    for (var c2 = 0; c2 < dcards.length; c2++) {
      dcards[c2].onclick = function () { S.lv = parseInt(this.getAttribute("data-lv"), 10); renderHome(); };
    }
    $("btnStart").onclick = startQuiz;
    $("tabToReport").onclick = function () { renderReport(); };
    show("home");
  }

  /* 每批题量：一次进来先排 50 道；做到剩 5 道时自动续下一批，不再有 5 道 / 10 道的小分组 */
  var BATCH = 50;
  var REFILL_AT = 5;

  /* 组卷用池：先取所选难度；不足 50 道时依次补同专项其它难度，仍不足再补同难度其它专项 */
  function poolForQuiz(sub, lv) {
    var out = [], seen = {};
    function add(arr) {
      for (var i = 0; i < arr.length; i++) {
        if (seen[arr[i].id]) continue;
        seen[arr[i].id] = 1;
        out.push(arr[i]);
      }
    }
    add(bySubLv(sub, lv));
    if (out.length < BATCH) {
      var order = lvList(1, 4);
      order.sort(function (a, b) { return (Math.abs(a - lv) - Math.abs(b - lv)) || (a - b); });
      for (var i = 0; i < order.length && out.length < BATCH; i++) add(bySubLv(sub, order[i]));
    }
    if (out.length < BATCH) {
      for (var s = 0; s < SUBS.length && out.length < BATCH; s++) add(bySubLv(SUBS[s].id, lv));
    }
    return out;
  }

  /* 续题：从池里再取最多 50 道本轮尚未出现的题；池空了标记一下，避免反复计算 */
  function extendQuiz() {
    var Q = S.quiz;
    if (!Q || Q.exhausted) return false;
    var ids = [];
    for (var i = 0; i < Q.items.length; i++) ids.push(Q.items[i].id);
    var more = sampleQuiz(Q.pool, BATCH, ids);
    if (!more.length) { Q.exhausted = true; return false; }
    for (var k = 0; k < more.length; k++) Q.items.push(more[k]);
    return true;
  }

  /* ---------------- 答题 ---------------- */
  function startQuiz() {
    var pool = bySubLv(S.sub, S.lv);
    if (!pool.length) { alert("该组合暂无题目"); return; }
    var qpool = poolForQuiz(S.sub, S.lv);
    var items = sampleQuiz(qpool, BATCH, []);
    S.quiz = { sub: S.sub, lv: S.lv, pool: qpool, items: items, answers: {}, idx: 0, submitted: false };
    renderQuiz();
  }
  /* 从题库池里抽题：优先抽没做过的，做完一轮再回头抽 */
  function sampleQuiz(pool, n, exclude) {
    var seen = P.seen || [];
    var skip = exclude || [];
    var fresh = [], old = [];
    for (var i = 0; i < pool.length; i++) {
      if (skip.indexOf(pool[i].id) >= 0) continue;
      if (seen.indexOf(pool[i].id) >= 0) old.push(pool[i]); else fresh.push(pool[i]);
    }
    var out = [];
    function draw(arr, k) {
      var copy = arr.slice(0);
      while (copy.length && out.length < k) {
        var j = Math.floor(Math.random() * copy.length);
        out.push(copy.splice(j, 1)[0]);
      }
    }
    draw(fresh, n);
    if (out.length < n) draw(old, n);
    for (var k = 0; k < out.length; k++) {
      if (P.seen.indexOf(out[k].id) < 0) P.seen.push(out[k].id);
    }
    while (P.seen.length > 4000) P.seen.shift();
    saveProfile();
    return out;
  }

  function renderQuiz() {
    var Q = S.quiz;
    if (Q.items.length - Q.idx - 1 <= REFILL_AT) extendQuiz();
    var q = Q.items[Q.idx];
    var answered = 0;
    for (var i = 0; i < Q.items.length; i++) { if (Q.answers[Q.items[i].id] != null) answered += 1; }
    var sb = subById(Q.sub), df = diffByLv(Q.lv);

    var html = '';
    html += '<div class="quiz-head"><div class="quiz-meta">' + esc(sb.name) + ' · ' + esc(df.name) + '</div>';
    html += '<div class="quiz-actions"><button class="btn btn-ghost btn-sm" id="btnQuit">退出</button></div></div>';
    html += '<div class="quiz-progress-text">第 ' + (Q.idx + 1) + ' / ' + Q.items.length + ' 题 · 已答 ' + answered + ' 题</div>';
    html += '<div class="quiz-progressbar"><div class="quiz-progressbar-fill" style="width:' + Math.round(answered / Q.items.length * 100) + '%"></div></div>';

    html += '<div class="quiz-card">';
    html += '<div class="quiz-index">' + (Q.idx + 1) + '<span class="q-kp">' + esc(q.kpName) + '</span></div>';
    html += '<div class="q-text">' + esc(q.stem) + '</div>';
    html += '<div class="options">';
    for (var o = 0; o < q.opts.length; o++) {
      var sel = Q.answers[q.id] === o ? " selected" : "";
      html += '<button class="option' + sel + '" data-o="' + o + '"><span class="opt-letter">' + letter(o) + '</span><span class="opt-text">' + esc(q.opts[o]) + '</span></button>';
    }
    html += '</div></div>';

    html += '<div class="quiz-nav">';
    html += '<button class="pager-btn" id="btnPrev"' + (Q.idx === 0 ? " disabled" : "") + '>上一题</button>';
    var atEnd = Q.idx >= Q.items.length - 1;
    var atBatch = ((Q.idx + 1) % BATCH === 0) && !atEnd;
    html += '<span class="answer-status">' + (atEnd ? (answered === Q.items.length ? "已全部作答，可以提交" : "未答 " + (Q.items.length - answered) + " 题") : "已答 " + answered + " 题 · 本批第 " + ((Q.idx % BATCH) + 1) + " / " + BATCH + " 道") + '</span>';
    if (atBatch) {
      html += '<button class="pager-btn" id="btnNext">继续下一批</button>';
      html += '<button class="pager-btn primary" id="btnSubmit">提交并公布答案</button>';
    } else if (!atEnd) {
      html += '<button class="pager-btn primary" id="btnNext">下一题</button>';
    } else {
      html += '<button class="pager-btn primary" id="btnSubmit">提交并公布答案</button>';
    }
    html += '</div>';

    $("view-quiz").innerHTML = html;

    var opts = $("view-quiz").querySelectorAll(".option");
    for (var k = 0; k < opts.length; k++) {
      opts[k].onclick = function () {
        var val = parseInt(this.getAttribute("data-o"), 10);
        Q.answers[q.id] = val;
        renderQuiz();
      };
    }
    if ($("btnPrev")) $("btnPrev").onclick = function () { if (Q.idx > 0) { Q.idx -= 1; renderQuiz(); } };
    if ($("btnNext")) $("btnNext").onclick = function () { if (Q.idx < Q.items.length - 1) { Q.idx += 1; renderQuiz(); } };
    if ($("btnSubmit")) $("btnSubmit").onclick = function () {
      var miss = 0;
      for (var m = 0; m <= Q.idx; m++) { if (Q.answers[Q.items[m].id] == null) miss += 1; }
      if (miss > 0) { if (!confirm("还有 " + miss + " 道题没有作答，仍然提交？")) return; }
      submitQuiz();
    };
    $("btnQuit").onclick = function () { if (confirm("退出本次练习？已作答内容不会保存。")) renderHome(); };
    show("quiz");
  }

  function submitQuiz() {
    var Q = S.quiz;
    var rows = [], right = 0, causeCount = {}, kpWrong = {};
    for (var i = 0; i <= Q.idx; i++) {
      var q = Q.items[i];
      var chosen = Q.answers[q.id];
      var ok = chosen === q.ans;
      var causeKey = null, causeText = "";
      if (!ok) {
        if (chosen == null) {
          causeKey = "cond"; causeText = "这道题空着没做 —— 不是不会，是时间或取舍出了问题，先把能拿的分拿到。";
        } else if (q.mis && q.mis[chosen]) {
          causeKey = q.mis[chosen].k; causeText = q.mis[chosen].t;
        } else {
          causeKey = "kp"; causeText = "选项与正确结论不符，这个考点的判断依据还没掌握。";
        }
        causeCount[causeKey] = (causeCount[causeKey] || 0) + 1;
        kpWrong[q.kp] = (kpWrong[q.kp] || 0) + 1;
        recordMistake(q, causeKey, causeText);
      } else { right += 1; }
      recordAnswer(q, ok, causeKey);
      rows.push({ q: q, chosen: chosen, ok: ok, causeKey: causeKey, causeText: causeText });
    }
    saveProfile();

    var sb = subById(Q.sub), df = diffByLv(Q.lv);
    var topCause = null, topN = -1;
    for (var ck in causeCount) {
      if (!causeCount.hasOwnProperty(ck)) continue;
      if (causeCount[ck] > topN) { topN = causeCount[ck]; topCause = ck; }
    }
    S.result = { rows: rows, right: right, total: rows.length, causeCount: causeCount, topCause: topCause, sub: Q.sub, lv: Q.lv, kpWrong: kpWrong };

    var typeName = sb.name + " · " + df.name + (topCause ? "（" + causeName(topCause) + "）" : "（全对）");
    pushRecord(typeName, rows.length);
    renderResult();
  }

  /* ---------------- 结果页 ---------------- */
  function renderResult() {
    var R = S.result;
    var pct = Math.round(R.right / R.total * 100);
    var sb = subById(R.sub), df = diffByLv(R.lv);

    var html = '';
    var C = 2 * Math.PI * 54;
    html += '<div class="result-top"><div class="score-ring">';
    html += '<svg width="128" height="128" viewBox="0 0 128 128"><circle class="ring-bg" cx="64" cy="64" r="54"></circle>';
    html += '<circle class="ring-fg" cx="64" cy="64" r="54" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - pct / 100)).toFixed(1) + '"></circle></svg>';
    html += '<div class="score-num">' + pct + '<small>%</small></div></div>';
    html += '<div class="result-head"><div class="eyebrow">' + esc(sb.name) + ' · ' + esc(df.name) + '</div>';
    html += '<h3>答对 ' + R.right + ' / ' + R.total + ' 题</h3>';
    html += '<p>' + (R.total === R.right ? "全对。答案与解析在下方，可对照检查思路是否也一致。" : "下面是每道题的完整答案、解题过程和你的具体错因。") + '</p></div></div>';

    if (R.topCause) {
      html += '<div class="result-section"><h4>错因汇总</h4>';
      html += '<div class="cause-summary">';
      for (var ck in R.causeCount) {
        if (!R.causeCount.hasOwnProperty(ck)) continue;
        html += '<div class="cause-card"><div class="cause-name">' + esc(causeName(ck)) + '</div>';
        html += '<div class="cause-count">' + R.causeCount[ck] + ' 题</div>';
        html += '<div class="cause-detail">' + esc(causeAdvice(ck)) + '</div></div>';
      }
      html += '</div></div>';
    }

    html += '<div class="result-section"><h4>逐题答案与错因</h4><div class="detail-list">';
    for (var i = 0; i < R.rows.length; i++) {
      var r = R.rows[i], q = r.q;
      html += '<div class="detail-item ' + (r.ok ? "right" : "wrong") + '">';
      html += '<div class="detail-top"><span class="detail-tag ' + (r.ok ? "tag-right" : "tag-wrong") + '">' + (r.ok ? "答对" : "答错") + '</span>';
      html += '<span class="detail-kp">' + esc(q.kpName) + '</span></div>';
      html += '<div class="detail-q">' + (i + 1) + '. ' + esc(q.stem) + '</div>';
      html += '<div class="ans-row"><span class="lbl">你的答案</span><span class="your-ans">' + (r.chosen == null ? "未作答" : letter(r.chosen) + ". " + esc(q.opts[r.chosen])) + '</span></div>';
      html += '<div class="ans-row"><span class="lbl">正确答案</span><span class="right-ans">' + letter(q.ans) + ". " + esc(q.opts[q.ans]) + '</span></div>';
      html += '<div class="explain-box"><span class="ex-label">解题过程</span><p>' + esc(q.sol) + '</p></div>';
      if (!r.ok) {
        html += '<div class="cause-find"><span class="cf-label">错因定位 · ' + esc(causeName(r.causeKey)) + '</span><p>' + esc(r.causeText) + '</p></div>';
      }
      html += '</div>';
    }
    html += '</div></div>';

    var plan = buildPlan(R);
    if (plan.stages.length) {
      html += '<div class="result-section"><h4>下一步怎么练</h4>';
      html += '<p class="plan-why">' + esc(plan.why) + '</p>';
      html += '<div class="train-plan"><div class="train-stages">';
      for (var s = 0; s < plan.stages.length; s++) {
        html += '<div class="stage-row"><span class="stage-badge">' + (s + 1) + '</span>';
        html += '<div class="stage-main"><div class="stage-name">' + esc(plan.stages[s].name) + '</div>';
        html += '<div class="stage-desc">' + esc(plan.stages[s].guide) + ' · ' + plan.stages[s].items.length + ' 题</div></div></div>';
      }
      html += '</div></div></div>';
    }

    html += '<div class="result-actions">';
    if (plan.stages.length) html += '<button class="btn btn-primary btn-lg" id="btnTrain">按这个计划训练</button>';
    html += '<button class="btn btn-ghost btn-lg" id="btnAgain">同难度再来一组</button>';
    html += '<button class="btn btn-ghost btn-lg" id="btnReport">看学习报告</button>';
    html += '<button class="btn btn-ghost btn-lg" id="btnHome">回到首页</button>';
    html += '</div>';

    $("view-result").innerHTML = html;
    if ($("btnTrain")) $("btnTrain").onclick = function () { startTrain(plan); };
    $("btnAgain").onclick = function () { startQuiz(); };
    $("btnReport").onclick = function () { renderReport(); };
    $("btnHome").onclick = renderHome;
    show("result");
  }

  /* ---------------- 差异化训练计划 ---------------- */
  var RULES = {
    kp: { stages: ["micro", "basic", "same"], why: "错在考点规律本身，先把规律捋清楚，再从最基础的题校准，最后回到同难度。" },
    concept: { stages: ["contrast", "basic", "variant"], why: "两个概念混在一起，先做概念对比辨析，再用基础题固定区分，最后换情境检验。" },
    cond: { stages: ["variant", "same", "basic"], why: "思路不缺，缺的是把条件用全。先用带干扰条件的变式题逼自己圈条件，再回同类题巩固。" },
    calc: { stages: ["same", "basic", "variant"], why: "方法是对的，是代入和化简出的错。先在同类题上把计算步骤走稳，再提高一点情境复杂度。" },
    formula: { stages: ["formula", "basic", "same"], why: "化学式与化合价是后面所有计算的根。先把「正负化合价代数和为零」这条规则重新过一遍，再用基础题固定，最后回同难度。" },
    eqn: { stages: ["eqn", "basic", "same"], why: "方程式这一步有硬伤：物质写错、没配平或漏了反应条件。先按「写对物质→配平→补条件→标↑↓」四步专练，再回基础题巩固。" },
    ion: { stages: ["ion", "basic", "variant"], why: "离子符号与电荷数写错了。先弄清「得电子带负电、失电子带正电」，再专门练符号书写，最后换情境检验。" },
    safety: { stages: ["safety", "variant", "same"], why: "只顾着算，漏掉了安全与规范：浓硫酸稀释顺序、验满位置、加热安全这些。先专练带安全条件的题。" },
    exp: { stages: ["exp", "same", "variant"], why: "装置选择、量筒读数、操作顺序这类实验规范不熟，先补规范，再做同难度题。" },
    read: { stages: ["same", "variant"], why: "看漏了「不正确」「首先」这类限定词或问错对象，先用同类题练审题标记，再换情境。" }
  };

  var STAGE_NAME = {
    micro: "考点规律先过一遍",
    contrast: "概念对比辨析",
    basic: "退回基础题",
    same: "同类题巩固",
    variant: "换情境的变式题",
    safety: "带安全限制的题",
    formula: "化学式与化合价专项",
    eqn: "方程式书写与配平",
    ion: "离子符号与电荷",
    exp: "实验操作规范"
  };

  function pick(list, used, limit) {
    var out = [];
    for (var i = 0; i < list.length && out.length < limit; i++) {
      if (used.indexOf(list[i].id) >= 0) continue;
      out.push(list[i]); used.push(list[i].id);
    }
    return out;
  }
  function filterQ(fn, lvs, ws) {
    var src = poolRange(ws || R_SUB, lvs || [1, 2, 3, 4]);
    var out = [];
    for (var i = 0; i < src.length; i++) { if (fn(src[i])) out.push(src[i]); }
    return out;
  }

  function buildPlan(R) {
    var used = [];
    for (var i = 0; i < R.rows.length; i++) used.push(R.rows[i].q.id);

    var wrongs = [];
    for (var w = 0; w < R.rows.length; w++) { if (!R.rows[w].ok) wrongs.push(R.rows[w]); }
    if (!wrongs.length) return { stages: [], why: "" };

    /* 主要错因：数量最多者；并列时按「越具体越优先」的顺序取 */
    var prio = ["safety", "ion", "formula", "eqn", "exp", "cond", "concept", "calc", "read", "kp"];
    var top = null, topN = -1;
    for (var pk = 0; pk < prio.length; pk++) {
      var c = R.causeCount[prio[pk]] || 0;
      if (c > topN) { topN = c; top = prio[pk]; }
    }
    var rule = RULES[top] || RULES.kp;
    var firstWrong = wrongs[0];
    var kp = firstWrong.q.kp, kpName = firstWrong.q.kpName, lv = R.lv, sub = R.sub;
    R_SUB = sub;

    var stages = [];
    function addStage(kind, items, guide) {
      if (!items.length) return;
      stages.push({ kind: kind, name: STAGE_NAME[kind], guide: guide, items: items });
    }

    /* 历史薄弱：同一知识点累计错 2 次以上，强制先补基础 */
    var hist = P.kp[kp];
    var histWrong = hist ? hist.w : 0;
    if (histWrong >= 2) {
      addStage("basic", pick(filterQ(function (q) { return q.kp === kp && q.lv <= Math.max(1, lv - 1); }, lvList(1, Math.max(1, lv - 1))), used, 2),
        "这个知识点你之前已经错过 " + histWrong + " 次，先退回最基础的题重新夯实");
    }

    for (var si = 0; si < rule.stages.length; si++) {
      var kind = rule.stages[si];
      var items = [], guide = "";

      if (kind === "micro") {
        items = pick(filterQ(function (q) { return q.kp === kp && q.lv === 1; }, [1]), used, 1);
        if (!items.length) items = pick(filterQ(function (q) { return q.kp === kp; }), used, 1);
        guide = "「" + kpName + "」的规律先看明白：" + causeAdvice(top);
      } else if (kind === "basic") {
        items = pick(filterQ(function (q) { return q.kp === kp && q.lv <= Math.max(1, lv - 1); }, lvList(1, Math.max(1, lv - 1))), used, 2);
        if (!items.length) items = pick(filterQ(function (q) { return q.sub === sub && q.lv === 1; }, [1]), used, 2);
        guide = "退到低一档难度，先把「" + kpName + "」的基本判断练顺";
      } else if (kind === "same") {
        items = pick(filterQ(function (q) { return q.kp === kp && q.lv === lv; }, [lv]), used, 2);
        if (!items.length) items = pick(filterQ(function (q) { return q.sub === sub && q.lv === lv; }, [lv]), used, 2);
        guide = "同难度、同知识点再走一遍，检验是不是真的补上了";
      } else if (kind === "variant") {
        items = pick(filterQ(function (q) { return q.sub === sub && q.lv === lv && q.kp !== kp; }, [lv]), used, 2);
        if (!items.length) items = pick(filterQ(function (q) { return q.kp === kp && q.lv > lv; }, lvList(Math.min(4, lv + 1), 4)), used, 2);
        if (!items.length) items = pick(filterQ(function (q) { return q.sub === sub; }), used, 2);
        guide = "换成陌生情境，看你还能不能主动把题目条件圈全";
      } else if (kind === "contrast") {
        items = pick(filterQ(function (q) { return q.kp === kp && q.lv === lv; }, [lv]), used, 1);
        if (!items.length) items = pick(filterQ(function (q) { return q.kp === kp; }), used, 1);
        guide = "先分清「" + kpName + "」里容易混的两个概念，再做题";
      } else if (kind === "safety") {
        items = pick(filterQ(function (q) { return q.tags && q.tags.indexOf("safety") >= 0; }, [2, 3, 4], "safety"), used, 2);
        if (!items.length) items = pick(filterQ(function (q) { return q.sub === sub && q.lv >= 3; }, [3, 4]), used, 2);
        guide = "先写安全条件（稀释顺序、验满位置、加热方式），再动笔算";
      } else if (kind === "formula" || kind === "eqn" || kind === "ion") {
        var needKp = kind === "formula" ? ["e-val", "p-mass", "e-mass"] : (kind === "eqn" ? ["q-write", "q-calc", "q-mean", "q-conserve"] : ["e-ion", "e-val"]);
        items = pick(filterQ(function (q) { return needKp.indexOf(q.kp) >= 0; }, [2, 3, 4]), used, 2);
        if (!items.length) items = pick(filterQ(function (q) { return q.kp === kp; }, used), 2);
        if (!items.length) items = pick(filterQ(function (q) { return q.sub === sub; }), used, 2);
        guide = kind === "formula" ? "把「正负化合价代数和为零」代进化学式再反解一次" : (kind === "eqn" ? "按四步检查法重写一遍：物质、配平、条件、↑↓" : "先标元素符号，再看得失电子数确定电荷与符号位置");
      } else if (kind === "exp") {
        items = pick(filterQ(function (q) { return q.tags && q.tags.indexOf("exp") >= 0; }, [1, 2, 3, 4], "element"), used, 2);
        if (!items.length) items = pick(filterQ(function (q) { return q.sub === sub; }), used, 2);
        guide = "装置选择、读数视线、操作顺序这三件事逐条核对一遍";
      }
      addStage(kind, items, guide);
    }
    if (!stages.length) return { stages: [], why: "" };

    var why = "你的主要错因是「" + causeName(top) + "」" + (topN > 1 ? "（" + topN + " 题）" : "") + "，" + rule.why;
    return { stages: stages, why: why, top: top };
  }

  /* ---------------- 训练 ---------------- */
  function startTrain(plan) {
    S.train = { plan: plan, idx: 0, answers: {}, checked: false, right: 0, passed: false, retried: false, log: [] };
    renderTrain();
  }

  function renderTrain() {
    var T = S.train;
    var st = T.plan.stages[T.idx];
    var html = '';

    html += '<div class="quiz-head"><div class="quiz-meta">针对性训练 · 第 ' + (T.idx + 1) + ' / ' + T.plan.stages.length + ' 阶段</div>';
    html += '<div class="quiz-actions"><button class="btn btn-ghost btn-sm" id="btnTrainQuit">结束训练</button></div></div>';

    html += '<div class="train-plan"><div class="train-stages">';
    for (var i = 0; i < T.plan.stages.length; i++) {
      var cls = i < T.idx ? "done" : (i === T.idx ? "current" : "");
      html += '<span class="stage-badge ' + cls + '">' + (i + 1) + '</span>';
    }
    html += '</div></div>';

    html += '<div class="stage-result"><div class="stage-name">' + esc(st.name) + '</div>';
    html += '<p class="plan-why">' + esc(st.guide) + '</p></div>';

    for (var q = 0; q < st.items.length; q++) {
      var item = st.items[q];
      var chosen = T.answers[item.id];
      html += '<div class="quiz-card">';
      html += '<div class="quiz-index">' + (q + 1) + '<span class="q-kp">' + esc(item.kpName) + ' · ' + esc(diffByLv(item.lv).name) + '</span></div>';
      html += '<div class="q-text">' + esc(item.stem) + '</div><div class="options">';
      for (var o = 0; o < item.opts.length; o++) {
        var extra = "";
        if (chosen === o) extra = " selected";
        if (T.checked) {
          if (o === item.ans) extra = " answered";
          else if (chosen === o) extra = " selected";
        }
        html += '<button class="option' + extra + '" data-q="' + item.id + '" data-o="' + o + '"' + (T.checked ? " disabled" : "") + '><span class="opt-letter">' + letter(o) + '</span><span class="opt-text">' + esc(item.opts[o]) + '</span></button>';
      }
      html += '</div>';
      if (T.checked) {
        html += '<div class="explain-box"><span class="ex-label">正确答案 ' + letter(item.ans) + '</span>' + esc(item.sol) + '</div>';
      }
      html += '</div>';
    }

    if (T.checked) {
      var total = st.items.length;
      var rate = Math.round(T.right / total * 100);
      html += '<div class="stage-result"><strong>本阶段正确率 ' + rate + '%' + (T.passed ? " · 通过" : " · 未通过") + '</strong>';
      html += '<p>' + (T.passed ? "这一步补上了，继续下一阶段。" : (T.retried ? "重练仍未通过，先停下来看解析，回到学习报告里再练一次。" : "正确率不到 60%，把上面的解析看一遍，再重练本阶段一次。")) + '</p></div>';
      html += '<div class="quiz-nav">';
      if (T.passed) {
        if (T.idx < T.plan.stages.length - 1) html += '<button class="pager-btn primary" id="btnNextStage">进入下一阶段</button>';
        else html += '<button class="pager-btn primary" id="btnFinishTrain">完成训练</button>';
      } else if (!T.retried) {
        html += '<button class="pager-btn primary" id="btnRetry">重练本阶段</button>';
      } else {
        html += '<button class="pager-btn primary" id="btnFinishTrain">结束本次训练</button>';
      }
      html += '</div>';
    } else {
      html += '<div class="quiz-nav"><span class="answer-status">做完本阶段的题后提交</span>';
      html += '<button class="pager-btn primary" id="btnCheckStage">提交本阶段</button></div>';
    }

    $("view-train").innerHTML = html;

    var opts = $("view-train").querySelectorAll(".option");
    for (var k = 0; k < opts.length; k++) {
      opts[k].onclick = function () {
        if (T.checked) return;
        var qid = this.getAttribute("data-q");
        T.answers[qid] = parseInt(this.getAttribute("data-o"), 10);
        renderTrain();
      };
    }
    if ($("btnCheckStage")) $("btnCheckStage").onclick = function () {
      var miss = 0;
      for (var m = 0; m < st.items.length; m++) { if (T.answers[st.items[m].id] == null) miss += 1; }
      if (miss > 0 && !confirm("还有 " + miss + " 道题没选，仍然提交？")) return;
      T.right = 0;
      for (var n = 0; n < st.items.length; n++) {
        var it = st.items[n];
        var ok = T.answers[it.id] === it.ans;
        if (ok) T.right += 1;
        else {
          var ck = (T.answers[it.id] != null && it.mis && it.mis[T.answers[it.id]]) ? it.mis[T.answers[it.id]].k : "kp";
          recordMistake(it, ck, (T.answers[it.id] != null && it.mis && it.mis[T.answers[it.id]]) ? it.mis[T.answers[it.id]].t : "训练阶段仍未掌握该考点。");
        }
        recordAnswer(it, ok, (T.answers[it.id] != null && it.mis && it.mis[T.answers[it.id]]) ? it.mis[T.answers[it.id]].k : "kp");
      }
      T.passed = T.right / st.items.length >= 0.6;
      T.checked = true;
      T.log.push({ name: st.name, right: T.right, total: st.items.length, passed: T.passed });
      saveProfile();
      renderTrain();
    };
    if ($("btnRetry")) $("btnRetry").onclick = function () {
      T.checked = false; T.retried = true; T.right = 0; T.answers = {};
      renderTrain();
    };
    if ($("btnNextStage")) $("btnNextStage").onclick = function () {
      T.idx += 1; T.checked = false; T.retried = false; T.right = 0; T.answers = {};
      renderTrain();
    };
    if ($("btnFinishTrain")) $("btnFinishTrain").onclick = function () { finishTrain(); };
    if ($("btnTrainQuit")) $("btnTrainQuit").onclick = function () { if (confirm("结束本次训练？已完成的阶段会记录。")) finishTrain(true); };
    show("train");
  }

  function finishTrain(quit) {
    var T = S.train;
    var passed = 0, totalStages = T.log.length;
    for (var i = 0; i < T.log.length; i++) { if (T.log[i].passed) passed += 1; }
    var mastered = (!quit && passed === T.plan.stages.length);
    P.trains.push({
      ts: Date.now(), kp: T.plan.stages.length ? T.plan.stages[0].items[0].kp : "",
      cause: T.plan.top || "", stages: T.log, passed: passed, total: totalStages, mastered: mastered
    });
    if (P.trains.length > 60) P.trains = P.trains.slice(P.trains.length - 60);
    saveProfile();
    pushRecord("针对性训练（" + causeName(T.plan.top) + "）", passed);

    var html = '';
    html += '<div class="phy-finish"><div class="result-head"><div class="eyebrow">训练结束</div>';
    html += '<h3>' + (mastered ? "按计划全部通过" : "部分阶段已通过") + '</h3>';
    html += '<p>通过的阶段 ' + passed + ' / ' + totalStages + '。结果已记进学习报告的训练记录。</p></div></div>';
    html += '<div class="result-section"><h4>各阶段结果</h4><div class="detail-list">';
    for (var j = 0; j < T.log.length; j++) {
      var L = T.log[j];
      html += '<div class="detail-item ' + (L.passed ? "right" : "wrong") + '">';
      html += '<div class="detail-top"><span class="detail-tag ' + (L.passed ? "tag-right" : "tag-wrong") + '">' + (L.passed ? "通过" : "未通过") + '</span>';
      html += '<span class="detail-kp">' + esc(L.name) + '</span></div>';
      html += '<div class="detail-q">答对 ' + L.right + ' / ' + L.total + ' 题</div></div>';
    }
    html += '</div></div><div class="result-actions">';
    html += '<button class="btn btn-primary btn-lg" id="btnToReport">看学习报告</button>';
    html += '<button class="btn btn-ghost btn-lg" id="btnBackHome">回到首页</button></div>';
    $("view-train").innerHTML = html;
    $("btnToReport").onclick = function () { renderReport(); };
    $("btnBackHome").onclick = renderHome;
    show("train");
  }

  /* ---------------- 学习报告 ---------------- */
  function renderReport() {
    var acc = P.total ? Math.round(P.right / P.total * 100) : 0;
    var html = '';
    html += '<div class="quiz-head"><div class="quiz-meta">学习报告 · 错因档案</div>';
    html += '<div class="quiz-actions"><button class="btn btn-ghost btn-sm" id="btnRptHome">回到首页</button></div></div>';

    html += '<div class="stat-strip">';
    html += '<div class="stat-card"><div class="stat-num">' + P.total + '</div><div class="stat-label">累计答题</div></div>';
    html += '<div class="stat-card"><div class="stat-num">' + (P.total ? acc + "%" : "—") + '</div><div class="stat-label">总正确率</div></div>';
    html += '<div class="stat-card"><div class="stat-num">' + P.mistakes.length + '</div><div class="stat-label">累计错题</div></div>';
    html += '<div class="stat-card"><div class="stat-num">' + P.trains.length + '</div><div class="stat-label">训练次数</div></div>';
    html += '</div>';

    /* 知识点掌握 */
    var rows = [];
    for (var k in P.kp) {
      if (!P.kp.hasOwnProperty(k)) continue;
      var e = P.kp[k];
      var n = e.r + e.w;
      var rate = n ? e.r / n : 0;
      var state = "未接触", cls = "mastery-untrained";
      if (n >= 3 && rate >= 0.8) { state = "已掌握"; cls = "mastery-mastered"; }
      else if (n > 0) { state = "训练中"; cls = "mastery-training"; }
      rows.push({ name: e.name, sub: e.sub, r: e.r, w: e.w, n: n, rate: rate, state: state, cls: cls });
    }
    rows.sort(function (a, b) { return a.rate - b.rate; });

    html += '<div class="result-section"><h4>知识点掌握</h4>';
    if (!rows.length) html += '<div class="empty-state">还没有答题记录，先做一组题吧。</div>';
    else {
      html += '<div class="weak-list">';
      for (var i = 0; i < rows.length && i < 20; i++) {
        var r = rows[i];
        html += '<div class="weak-item"><div class="wk-name">' + esc(r.name) + ' <span class="mastery-chip ' + r.cls + '">' + r.state + '</span></div>';
        html += '<div class="wk-meta">答对 ' + r.r + ' · 答错 ' + r.w + ' · 正确率 ' + Math.round(r.rate * 100) + '%</div></div>';
      }
      html += '</div>';
    }
    html += '</div>';

    /* 错因分布 */
    var causeAll = {};
    for (var mi = 0; mi < P.mistakes.length; mi++) {
      var c = P.mistakes[mi].cause || "kp";
      causeAll[c] = (causeAll[c] || 0) + 1;
    }
    var maxN = 1;
    for (var ck in causeAll) { if (causeAll[ck] > maxN) maxN = causeAll[ck]; }
    html += '<div class="result-section"><h4>错因分布</h4>';
    if (!P.mistakes.length) html += '<div class="empty-state">还没有错因记录。</div>';
    else {
      for (var ck2 in causeAll) {
        if (!causeAll.hasOwnProperty(ck2)) continue;
        var w2 = Math.round(causeAll[ck2] / maxN * 100);
        html += '<div class="bar-row"><span class="bar-name">' + esc(causeName(ck2)) + '</span>';
        html += '<span class="bar-track"><span class="bar-fill" style="width:' + w2 + '%"></span></span>';
        html += '<span class="bar-val">' + causeAll[ck2] + '</span></div>';
      }
    }
    html += '</div>';

    /* 错因档案 */
    html += '<div class="result-section"><h4>错因档案（最近 20 条）</h4>';
    if (!P.mistakes.length) html += '<div class="empty-state">还没有记录。</div>';
    else {
      html += '<div class="mistake-list">';
      for (var m2 = P.mistakes.length - 1; m2 >= 0 && m2 >= P.mistakes.length - 20; m2--) {
        var mm = P.mistakes[m2];
        html += '<div class="mistake-item"><div class="mistake-top"><span class="mistake-time">' + fmtTime(mm.ts) + '</span>';
        html += '<span class="mistake-kp">' + esc(subById(mm.sub).name) + ' · ' + esc(mm.kpName) + '</span></div>';
        html += '<div class="mistake-causes"><span class="cause-chip">' + esc(causeName(mm.cause)) + '</span>' + esc(mm.causeText) + '</div></div>';
      }
      html += '</div>';
    }
    html += '</div>';

    /* 训练记录 */
    html += '<div class="result-section"><h4>训练记录（最近 10 次）</h4>';
    if (!P.trains.length) html += '<div class="empty-state">还没有训练记录。</div>';
    else {
      html += '<div class="mistake-list">';
      for (var t2 = P.trains.length - 1; t2 >= 0 && t2 >= P.trains.length - 10; t2--) {
        var tr = P.trains[t2];
        html += '<div class="mistake-item"><div class="mistake-top"><span class="mistake-time">' + fmtTime(tr.ts) + '</span>';
        html += '<span class="mistake-kp">' + (tr.mastered ? "全部通过" : "通过 " + tr.passed + "/" + tr.total + " 阶段") + '</span></div>';
        html += '<div class="mistake-causes">主要错因：' + esc(causeName(tr.cause)) + ' · 阶段：';
        var names = [];
        for (var s2 = 0; s2 < tr.stages.length; s2++) names.push(tr.stages[s2].name + (tr.stages[s2].passed ? "✓" : "✗"));
        html += esc(names.join(" → ")) + '</div></div>';
      }
      html += '</div>';
    }
    html += '</div>';

    $("view-report").innerHTML = html;
    $("btnRptHome").onclick = renderHome;
    show("report");
  }

  /* ---------------- 关于 ---------------- */
  function renderAbout() {
    var html = '';
    html += '<div class="quiz-head"><div class="quiz-meta">关于化学模块</div>';
    html += '<div class="quiz-actions"><button class="btn btn-ghost btn-sm" id="btnAboutHome">回到首页</button></div></div>';
    html += '<div class="about-card"><div class="about-logo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" style="width:30px;height:30px"><path d="M13.6 2.6 6 13.3h4.8l-1.3 8.1L18 10.7h-4.8z"/></svg></div>';
    html += '<div class="about-desc">中考化学专项练习：8 个专项 × 4 档难度，共 ' + totalQ() + ' 道题。提交后公布完整答案与解题过程，并按具体错因安排不同训练顺序。</div>';
    html += '<div class="about-version">题库规模 · ' + totalQ() + ' 题</div>';
    html += '<div class="about-note">记录只存在本机浏览器，换设备或换浏览器不共享。错因定位以「具体到哪一步出错」为准，不使用「这一科都不会」这类笼统结论。</div></div>';
    $("view-about").innerHTML = html;
    $("btnAboutHome").onclick = renderHome;
    show("about");
  }

  /* ---------------- 启动 ---------------- */
  function boot() {
    renderHome();
    var btn = $("btnSettings");
    var menu = $("settingsMenu");
    if (btn && menu) {
      btn.onclick = function (ev) {
        ev.stopPropagation();
        menu.hidden = !menu.hidden;
      };
      document.addEventListener("click", function () { menu.hidden = true; });
    }
    if ($("menuReport")) $("menuReport").onclick = function () { menu.hidden = true; renderReport(); };
    if ($("menuAbout")) $("menuAbout").onclick = function () { menu.hidden = true; renderAbout(); };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();