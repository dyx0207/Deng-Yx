/* 中考化学专项练习 · 题库装配（每个「专项 × 难度」500 题，全部由生成器产出并去重） */
(function () {
  "use strict";

  var CHM = window.CHM = window.CHM || { questions: [] };
  var PER = 500;
  var GEN = window.CHM.GEN || {};
  var U = CHM._u;

  CHM.PER = PER;

  CHM.totalCount = function () {
    var subs = CHM.subjects || [];
    return subs.length ? subs.length * PER * 4 : PER * 4 * 8;
  };
  CHM.countSub = function () { return PER * 4; };

  var CACHE = {};
  var TAGMAP = {
    "e-atom": ["concept"], "e-ion": ["concept"], "e-val": ["formula"], "e-mass": ["calc"],
    "e-ratio": ["calc"], "p-kind": ["concept"], "p-pure": ["concept"], "q-type": ["concept"],
    "q-write": ["eqn"], "q-cat": ["concept"], "o-cond": ["concept"], "o-pheno": ["concept"],
    "a-ph": ["concept"], "a-double": ["concept"], "a-fert": ["concept"], "m-order": ["concept"],
    "m-alloy": ["concept"], "m-rust": ["concept"], "x-safe": ["safety"], "x-gas": ["exp"],
    "x-test": ["exp"], "x-read": ["exp"], "x-error": ["exp"]
  };

  CHM.pool = function (sub, lv) {
    var key = sub + "|" + lv;
    if (CACHE[key]) return CACHE[key];
    var seeds = [], qs = CHM.questions || [];
    for (var i = 0; i < qs.length; i++) { if (qs[i].sub === sub && qs[i].lv === lv) seeds.push(qs[i]); }
    var out = seeds.slice(0);
    var gens = GEN[sub] || [];
    var seenStem = {};
    for (var s = 0; s < out.length; s++) seenStem[out[s].stem] = 1;

    var dead = [], miss = [], attempt = 0, made = 0;
    while (out.length < PER && attempt < PER * 160) {
      attempt += 1;
      if (!gens.length) break;
      var gi = attempt % gens.length;
      if (dead[gi]) continue;
      var seed = (U.hashStr(sub + "|" + lv + "|" + gi + "|" + attempt) ^ Math.imul(attempt + 1, 2654435761)) >>> 0;
      var rr = U.R(seed);
      var cfg = null;
      try { cfg = gens[gi](rr, lv); } catch (e) { cfg = null; }
      if (!cfg) {
        miss[gi] = (miss[gi] || 0) + 1;
        if (miss[gi] >= 40) dead[gi] = true;
        continue;
      }
      var q = CHM._mk(cfg, sub, lv, made);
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