/* 程序化题库（B：家庭电路与安全用电 + 力与运动 + 压强与浮力） */
(function () {
  "use strict";

  var PHY = window.PHY = window.PHY || {};
  var GEN = window.PHY.GEN = window.PHY.GEN || {};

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
   * 家庭电路与安全用电
   * ===================================================================== */
  var SAFETY = [
    /* 1. 家庭电路总电流 */
    function (r, lv) {
      var app = [
        ["电热水壶", 800, 1800], ["空调", 800, 2000], ["电饭锅", 500, 1200], ["电视机", 80, 250], ["洗衣机", 300, 600],
        ["电冰箱", 80, 200], ["照明灯", 20, 100], ["电吹风", 600, 1200], ["微波炉", 700, 1500], ["电烤箱", 1000, 2200]
      ];
      var a1 = r.pick(app), a2 = r.pick(app), a3 = r.pick(app);
      var u = 220;
      var list = [], P = 0;
      var useN = lv <= 2 ? 1 : (lv >= 4 ? 3 : 2);
      var cand = [a1, a2, a3];
      for (var ai = 0; ai < useN; ai++) {
        var one = cand[ai];
        var ww = r.i(Math.round(one[1] / 10), Math.round(one[2] / 10)) * 10;
        list.push([one[0], ww]); P += ww;
      }
      var I = round(P / u, 2);
      var names = [];
      for (var i = 0; i < list.length; i++) names.push(list[i][0] + " " + list[i][1] + "W");
      var stem = "家庭电路中同时使用" + names.join("、") + "，它们并联接在 220V 电路上。此时干路电流约为多少？";
      return {
        kp: "s-cap", kpName: "总功率与干路电流",
        stem: stem, unit: "A", right: I,
        wrongs: [
          { v: round(P * u, 2), k: "unit", t: "把功率和电压相乘了；求电流要用 I=P/U" },
          { v: round(u / P, 4), k: "concept", t: "公式写反了；I=P/U，不是 U/P" },
          { v: round(list[0][1] / u, 2), k: "cond", t: "只算了其中一件电器的电流，并联电路干路电流要把所有用电器相加后再除电压" }
        ],
        sol: "各用电器并联，总功率相加：P总=" + P + "W；干路电流 I=P总/U=" + P + "W÷220V≈" + nf(I) + "A。这也说明大功率电器同时使用会让干路电流过大，容易跳闸。"
      };
    },
    /* 2. 保险丝 / 空气开关规格 */
    function (r, lv) {
      var P = r.i(11, 88) * 100;
      var u = 220;
      var I = round(P / u, 2);
      var specs = [5, 10, 15, 20, 25, 30, 40, 50, 60];
      var best = null, lower = null, higher = null;
      for (var i = 0; i < specs.length; i++) {
        if (specs[i] >= I) { best = specs[i]; lower = specs[i - 1] || null; higher = specs[i + 1] || null; break; }
      }
      var stem = "某家庭电路用电器总功率为 " + P + "W，电压 220V。若只用一个规格的空气开关控制总电路，应选下列哪一个？";
      var opts = [];
      if (lower) opts.push({ txt: lower + "A", k: "safety", t: "额定电流小于实际干路电流（" + nf(I) + "A），会频繁跳闸，用电器无法正常工作" });
      opts.push({ txt: (higher || best + 10) + "A", k: "safety", t: "额定电流明显偏大，线路过载时不能及时切断，起不到保护作用" });
      opts.push({ txt: Math.round(I) + "A（按计算值取整）", k: "safety", t: "选型要留余量，取刚好等于计算值的规格会长期满负荷工作；且规格是标准档位，不是任意数值" });
      return {
        kp: "s-cap", kpName: "总功率与安全取值",
        stem: stem, rightTxt: best + "A", wrongs: opts,
        textFB: ["3A", "100A", "无法确定"],
        sol: "先算干路电流 I=P/U=" + P + "÷220≈" + nf(I) + "A；再选额定电流略大于它的标准规格，即 " + best + "A。选小了会误跳闸，选大了失去保护作用。"
      };
    },
    /* 3. 人体电流与安全电压 */
    function (r, lv) {
      var Rbody = r.i(80, 500) * 10;
      var U = r.pick([220, 380, 36, 24, 12]);
      var I = round(U / Rbody * 1000, 1);
      var stem = "人体电阻约 " + Rbody + "Ω，若人体直接接触 " + U + "V 电压，通过人体的电流约为多少毫安（mA）？";
      return {
        kp: "s-shock", kpName: "触电与安全电压",
        stem: stem, unit: "mA", right: I,
        wrongs: [
          { v: round(U / Rbody, 3), k: "unit", t: "算出来是安培（A），题目要毫安，1A=1000mA，还要乘 1000" },
          { v: round(Rbody / U * 1000, 1), k: "concept", t: "公式写反了；I=U/R，不是 R/U" },
          { v: round(U * Rbody / 1000, 1), k: "unit", t: "把电压和电阻相乘了，量纲不是电流" }
        ],
        sol: "I=U/R=" + U + "V÷" + Rbody + "Ω=" + nf(round(U / Rbody, 4)) + "A=" + nf(I) + "mA。对人体而言，干燥时安全电压不高于 36V；" + (I >= 30 ? "本题电流已超过 30mA，属于危险电流。" : "本题电流较小，但仍不能直接接触带电体。")
      };
    },
    /* 4. 导线允许的最大功率 */
    function (r, lv) {
      var I = r.i(5, 40);
      var u = 220;
      var P = I * u;
      var stem = "某段导线允许通过的最大电流为 " + I + "A，接在 220V 家庭电路中，它最多能带多少功率的用电器？";
      return {
        kp: "s-cap", kpName: "导线载流量与功率",
        stem: stem, unit: "W", right: P,
        wrongs: [
          { v: round(I / u, 4), k: "concept", t: "公式用反了；P=UI，不是 I/U" },
          { v: round(P / 1000, 3), k: "unit", t: "算成了 kW，题目要 W，还要乘 1000" },
          { v: round(P * 2, 0), k: "calc", t: "多乘了一个 2，代公式时不要凭印象加系数" }
        ],
        sol: "P=UI=220V×" + I + "A=" + P + "W=" + nf(round(P / 1000, 2)) + "kW。超过这个功率，导线发热会明显加剧，绝缘层可能老化起火。"
      };
    },
    /* 5. 短路 */
    function (r, lv) {
      var Rl = r.i(1, 30) / 10;
      var u = 220;
      var I = round(u / Rl, 0);
      var stem = "家庭电路中火线与零线之间因绝缘破损直接相连（短路），短路处线路电阻约 " + nf(Rl) + "Ω。短路电流约为多少？";
      return {
        kp: "s-short", kpName: "短路与过载",
        stem: stem, unit: "A", right: I,
        wrongs: [
          { v: round(Rl / u, 4), k: "concept", t: "公式写反了；I=U/R，短路时电阻极小，电流极大" },
          { v: round(u * Rl, 1), k: "unit", t: "把电压和电阻相乘了，量纲不是电流" },
          { v: round(I / 1000, 3), k: "unit", t: "单位换算错了，算出来已经是安培，不需要再除 1000" }
        ],
        sol: "I=U/R=220V÷" + nf(Rl) + "Ω=" + nf(I) + "A。短路时电阻极小、电流极大，会瞬间产生大量热，必须先切断电源再检查，不能带电处理。"
      };
    },
    /* 6. 三孔插座与接地 */
    function (r, lv) {
      var items = [
        {
          s: "洗衣机、电冰箱等有金属外壳的用电器使用三孔插座，其中较长的那个孔接的是",
          a: "地线，使金属外壳与大地相连",
          w: [
            ["火线，为外壳提供电压", "外壳接火线会使人一碰就触电，恰恰是最危险的接法"],
            ["零线，使外壳与零线等电位", "接零线不能代替接地：零线一旦断开，外壳就会带上危险电压"],
            ["无所谓，三个孔接哪根都行", "三孔插座的三个孔功能固定，接错就失去了保护作用"]
          ],
          sol: "三孔插座中较长的孔接地线，与用电器金属外壳相连。一旦外壳带电，电流会经地线流入大地，同时使空气开关或漏电保护器动作，保护人体。"
        },
        {
          s: "家庭电路中，控制电灯的开关正确接法是",
          a: "开关接在火线与灯之间",
          w: [
            ["开关接在零线与灯之间", "接在零线上时，开关断开后灯座仍与火线相连，换灯泡时容易触电"],
            ["开关接在哪根线上都一样", "接零线虽然也能控制灯亮灭，但断开后灯座带电，存在触电隐患"],
            ["开关与灯并联", "开关与灯并联会造成短路，合上开关就跳闸"]
          ],
          sol: "开关必须接在火线上：断开开关后，灯与火线断开，灯座不带电，检修才安全。"
        }
      ];
      var it = items[r.i(0, 1)];
      var wrongs = [];
      for (var i = 0; i < it.w.length; i++) wrongs.push({ txt: it.w[i][0], k: "safety", t: it.w[i][1] });
      return {
        kp: "s-earth", kpName: "接地与开关接法",
        stem: it.s + "？", rightTxt: it.a, wrongs: wrongs,
        textFB: ["接在任意一根线上", "与用电器并联", "不需要连接"],
        sol: it.sol
      };
    },
    /* 7. 漏电保护器 */
    function (r, lv) {
      var I0 = r.i(5, 300);
      var u = 220;
      var P = round(I0 / 1000 * u, 2);
      var stem = "某漏电保护器的动作电流为 " + I0 + "mA。当漏电电流达到该值时，它会在 0.1s 内切断电路。这个动作电流对应的漏电功率约为多少？";
      return {
        kp: "s-shock", kpName: "漏电保护与触电防护",
        stem: stem, unit: "W", right: P,
        wrongs: [
          { v: round(I0 * u, 2), k: "unit", t: "电流没有换算成安培就乘电压了，1mA=0.001A，结果大了 1000 倍" },
          { v: round(u / (I0 / 1000), 2), k: "concept", t: "公式用反了；P=UI，不是 U/I" },
          { v: round(I0 / 1000, 3), k: "cond", t: "只写了电流的安培值，没有乘电压" }
        ],
        sol: "I=" + I0 + "mA=" + nf(round(I0 / 1000, 3)) + "A，P=UI=220V×" + nf(round(I0 / 1000, 3)) + "A=" + nf(P) + "W。漏电保护器检测的是火线与零线电流的差值，差值超过动作电流就跳闸。"
      };
    },
    /* 8. 家庭电路故障判断 */
    function (r, lv) {
      var items = [
        {
          s: "家庭电路中，某盏灯不亮，但其他用电器都正常工作，用测电笔接触该灯的两个接线柱氖管都发光",
          a: "该灯所在支路的零线断了",
          w: [
            ["火线断了", "火线断时测电笔接触该灯接线柱不会发光，与现象矛盾"],
            ["灯泡灯丝断了", "灯丝断时只有一端经开关与火线相连，另一端经灯丝与零线相连，不会两端都发光"],
            ["整个家庭电路停电", "其他用电器正常工作，说明并没有整体停电"]
          ],
          sol: "其他用电器正常说明火线和零线主干没问题；测电笔两端都发光，说明这两点都通过某条路径连到了火线，而零线一侧没有回到零线，因此是该支路零线断开。"
        },
        {
          s: "家庭电路中，闭合某盏灯的开关时，空气开关立即跳闸，断开该灯后其他用电器正常。最可能的原因是",
          a: "该灯所在支路发生短路",
          w: [
            ["该灯功率太大导致过载", "单独一盏灯功率有限，合闸瞬间就跳闸更像短路而不是过载"],
            ["该灯灯丝断了", "灯丝断属于断路，断路不会引起跳闸"],
            ["空气开关额定电流偏小", "若规格偏小，应该是多个大功率电器同时使用时跳闸，而不是固定某一盏灯"]
          ],
          sol: "合闸瞬间跳闸、且只与该支路有关，说明该支路电流瞬间极大，符合短路特征。应断电后检查灯座、接线处是否火零相碰。"
        }
      ];
      var it = items[r.i(0, 1)];
      var wrongs = [];
      for (var i = 0; i < it.w.length; i++) wrongs.push({ txt: it.w[i][0], k: "safety", t: it.w[i][1] });
      return {
        kp: "s-short", kpName: "家庭电路故障判断",
        stem: it.s + "。", rightTxt: it.a, wrongs: wrongs,
        textFB: ["进户火线断了", "电能表损坏", "用电器总功率过大"],
        sol: it.sol
      };
    }
  ];

  /* =====================================================================
   * 力与运动
   * ===================================================================== */
  var FORCE = [
    /* 1. G = mg */
    function (r, lv) {
      var m = r.pick([0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 8, 10, 20, 50]);
      var G = round(m * 10, 2);
      return {
        kp: "f-gravity", kpName: "重力",
        stem: "质量为 " + nf(m) + "kg 的物体受到的重力是多少？（g 取 10N/kg）",
        unit: "N", right: G,
        wrongs: [
          { v: round(m / 10, 3), k: "concept", t: "把 G=mg 用成了 m/g；重力应等于质量乘 g" },
          { v: m, k: "unit", t: "直接写了质量数值；质量和重力是两个物理量，单位分别是 kg 和 N" },
          { v: round(m * 9.8, 2), k: "cond", t: "g 取值与题目不符，题目明确 g 取 10N/kg" }
        ],
        sol: "G=mg=" + nf(m) + "kg×10N/kg=" + nf(G) + "N。重力方向竖直向下，作用点在重心。"
      };
    },
    /* 2. v = s/t */
    function (r, lv) {
      var v = r.pick([1, 2, 2.5, 3, 4, 5, 6, 8, 10, 12, 15, 20]);
      var t = r.pick([2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 30]);
      var s = round(v * t, 2);
      var askS = r.chance(0.5);
      if (askS) {
        return {
          kp: "f-image", kpName: "速度与路程",
          stem: "一辆汽车以 " + nf(v) + "m/s 的速度匀速行驶 " + t + "s，通过的路程是多少？",
          unit: "m", right: s,
          wrongs: [
            { v: round(v / t, 3), k: "concept", t: "把 v=s/t 用成了 s=v/t；求路程应乘时间" },
            { v: t, k: "cond", t: "只写时间，没有乘速度" },
            { v: round(s / 1000, 3), k: "unit", t: "换算成了 km，题目要 m；1km=1000m" }
          ],
          sol: "s=vt=" + nf(v) + "m/s×" + t + "s=" + nf(s) + "m。匀速直线运动中速度保持不变，路程与时间成正比。"
        };
      }
      return {
        kp: "f-image", kpName: "速度与路程",
        stem: "某同学 " + t + "s 内跑了 " + nf(s) + "m，他的平均速度是多少？",
        unit: "m/s", right: v,
        wrongs: [
          { v: round(s * t, 2), k: "concept", t: "把路程和时间相乘了；速度等于路程除以时间" },
          { v: round(t / s, 4), k: "concept", t: "公式写反了；v=s/t，不是 t/s" },
          { v: round(s / t * 3.6, 2), k: "unit", t: "乘 3.6 是换成 km/h，题目要 m/s" }
        ],
        sol: "v=s/t=" + nf(s) + "m÷" + t + "s=" + nf(v) + "m/s。若要换成 km/h 再乘 3.6。"
      };
    },
    /* 3. 平均速度（两段） */
    function (r, lv) {
      var s1 = r.pick([100, 200, 300, 400, 600]);
      var v1 = r.pick([2, 4, 5, 10, 20]);
      var t1 = round(s1 / v1, 2);
      var s2 = r.pick([100, 200, 300, 400, 600]);
      var v2 = r.pick([2, 4, 5, 10, 20]);
      var t2 = round(s2 / v2, 2);
      var vavg = round((s1 + s2) / (t1 + t2), 2);
      var vnaive = round((v1 + v2) / 2, 2);
      return {
        kp: "f-image", kpName: "平均速度",
        stem: "某物体前 " + s1 + "m 以 " + v1 + "m/s 运动，后 " + s2 + "m 以 " + v2 + "m/s 运动。全程的平均速度是多少？",
        unit: "m/s", right: vavg,
        wrongs: [
          { v: vnaive, k: "concept", t: "把两个速度直接取平均了；平均速度必须用总路程除以总时间，两段用时不同时不能简单平均" },
          { v: v1, k: "cond", t: "只取了其中一段的速度，没有用全程数据" },
          { v: round((s1 + s2) / (t1 + t2) * 3.6, 2), k: "unit", t: "换算成了 km/h，题目要 m/s" }
        ],
        sol: "t1=" + s1 + "÷" + v1 + "=" + nf(t1) + "s，t2=" + s2 + "÷" + v2 + "=" + nf(t2) + "s；v平均=(s1+s2)/(t1+t2)=" + (s1 + s2) + "÷(" + nf(t1) + "+" + nf(t2) + ")≈" + nf(vavg) + "m/s。"
      };
    },
    /* 4. 匀速时摩擦力等于拉力 */
    function (r, lv) {
      var f = r.pick([5, 8, 10, 12, 15, 20, 25, 30, 40, 50]);
      var mode = r.i(0, 1);
      if (mode === 0) {
        return {
          kp: "f-friction", kpName: "摩擦力与二力平衡",
          stem: "用 " + f + "N 的水平拉力拉着木块在水平桌面上做匀速直线运动，木块受到的摩擦力是多少？",
          unit: "N", right: f,
          wrongs: [
            { v: 0, k: "concept", t: "认为匀速运动就不受摩擦力；匀速时合力为零，摩擦力与拉力大小相等、方向相反" },
            { v: round(f * 2, 0), k: "calc", t: "多乘了一个 2，二力平衡时摩擦力与拉力等大" },
            { v: round(f / 2, 2), k: "concept", t: "把「一半」当成了摩擦力；匀速直线运动时水平方向二力平衡，大小相等" }
          ],
          sol: "木块做匀速直线运动，水平方向受力平衡：摩擦力与拉力大小相等、方向相反，所以 f=" + f + "N。若拉力增大到使物体加速，滑动摩擦力大小不变（压力和接触面粗糙程度没变）。"
        };
      }
      var m = r.pick([2, 4, 5, 10, 20]);
      var mu = r.pick([0.2, 0.25, 0.3, 0.4, 0.5]);
      var f2 = round(m * 10 * mu, 1);
      return {
        kp: "f-friction", kpName: "摩擦力与二力平衡",
        stem: "重 " + (m * 10) + "N 的木箱在水平地面上匀速滑动，木箱与地面间的摩擦系数为 " + nf(mu) + "。木箱受到的摩擦力是多少？",
        unit: "N", right: f2,
        wrongs: [
          { v: round(m * 10, 0), k: "concept", t: "把重力当成了摩擦力；摩擦力等于压力乘摩擦系数，压力虽等于重力，但还要乘系数" },
          { v: round(m * mu, 2), k: "cond", t: "压力用成了质量；压力应是重力（N），不是质量（kg）" },
          { v: round(f2 * 2, 1), k: "calc", t: "多乘了一个 2，f=μN 只有一次相乘" }
        ],
        sol: "水平面上压力 N=G=" + (m * 10) + "N，f=μN=" + nf(mu) + "×" + (m * 10) + "N=" + nf(f2) + "N。匀速滑动时拉力也等于这个值。"
      };
    },
    /* 5. 二力平衡判断 */
    function (r, lv) {
      var items = [
        {
          s: "下列情况中，物体受到的两个力属于平衡力的是",
          a: "静止在桌面上的书，受到的重力和桌面对它的支持力",
          w: [
            ["书对桌面的压力和桌面对书的支持力", "这是一对相互作用力，作用在两个不同物体上，不是平衡力"],
            ["书受到的重力和书对桌面的压力", "两个力方向都向下，不可能平衡"],
            ["推桌子没推动时，推力和桌子受到的摩擦力（作用在桌子上）", "这两个力作用在同一物体上且方向相反，但大小需相等才平衡，本题没有给出大小关系，不能判定"]
          ],
          sol: "二力平衡的条件：作用在同一物体上、大小相等、方向相反、作用在同一直线上。书的重力和支持力都作用在书上，满足四个条件。"
        },
        {
          s: "关于惯性的说法，正确的是",
          a: "一切物体在任何情况下都有惯性",
          w: [
            ["物体运动得越快，惯性越大", "惯性只由质量决定，与速度无关"],
            ["物体静止时没有惯性", "静止的物体同样有惯性，保持静止正是惯性的表现"],
            ["物体受力后惯性消失", "受力改变的是运动状态，惯性始终存在"]
          ],
          sol: "惯性是物体保持原来运动状态不变的性质，只与质量有关，与是否受力、速度大小、运动状态都无关。"
        },
        {
          s: "汽车突然刹车时，乘客身体会向前倾，原因是",
          a: "乘客由于惯性保持原来的运动状态",
          w: [
            ["乘客受到向前的推力", "刹车时并没有向前的力作用在乘客身上"],
            ["乘客受到惯性力的作用", "惯性不是力，不能说「受到惯性作用」"],
            ["汽车对乘客的作用力向前", "汽车减速，对乘客的作用是阻碍其前进的摩擦力"]
          ],
          sol: "刹车时车速减小，乘客上身由于惯性仍要保持原来的速度，所以向前倾。惯性是性质不是力。"
        }
      ];
      var it = items[r.i(0, 2)];
      var wrongs = [];
      for (var i = 0; i < it.w.length; i++) wrongs.push({ txt: it.w[i][0], k: "concept", t: it.w[i][1] });
      return {
        kp: "f-balance", kpName: "二力平衡与惯性",
        stem: it.s + "？", rightTxt: it.a, wrongs: wrongs,
        textFB: ["两个力大小相等就一定平衡", "平衡力作用在两个物体上", "惯性与速度有关"],
        sol: it.sol
      };
    },
    /* 6. 同一直线二力合成 */
    function (r, lv) {
      var F1 = r.i(5, 60), F2 = r.i(3, 40);
      if (F2 === F1) F2 = F1 + 5;
      var same = r.chance(0.5);
      var right = same ? F1 + F2 : Math.abs(F1 - F2);
      return {
        kp: "f-newton", kpName: "力的合成",
        stem: "一个物体同时受到两个力，大小分别为 " + F1 + "N 和 " + F2 + "N，方向" + (same ? "相同" : "相反") + "且在同一直线上。它们的合力是多少？",
        unit: "N", right: right,
        wrongs: [
          { v: same ? Math.abs(F1 - F2) : F1 + F2, k: "concept", t: "同向应相加、反向应相减，你把两种情况用反了" },
          { v: F1 + F2, k: "cond", t: "忽略了两个力的方向关系，直接把大小相加" },
          { v: Math.abs(F1 - F2), k: "cond", t: "忽略了两个力的方向关系，直接把大小相减" }
        ],
        sol: "同一直线上二力合成：方向相同时 F=F1+F2=" + F1 + "+" + F2 + "=" + (F1 + F2) + "N；方向相反时 F=|F1-F2|=|" + F1 + "-" + F2 + "|=" + Math.abs(F1 - F2) + "N。本题" + (same ? "同向，取 " + (F1 + F2) + "N" : "反向，取 " + Math.abs(F1 - F2) + "N") + "，合力方向与较大的力相同。"
      };
    },
    /* 7. 追及/相遇 */
    function (r, lv) {
      var v1 = r.pick([4, 5, 6, 8, 10, 12]);
      var v2 = r.pick([2, 3, 4, 5, 6]);
      if (v2 >= v1) v2 = v1 - 2;
      var d = r.pick([100, 200, 300, 400, 500, 600]);
      var t = round(d / (v1 - v2), 2);
      return {
        kp: "f-image", kpName: "追及问题",
        stem: "甲以 " + v1 + "m/s 追赶前方 " + d + "m 处同向行驶的乙，乙的速度为 " + v2 + "m/s。甲追上乙需要多少时间？",
        unit: "s", right: t,
        wrongs: [
          { v: round(d / v1, 2), k: "cond", t: "只用了甲的速度，忘了乙也在前进；追及要用速度差" },
          { v: round(d / (v1 + v2), 2), k: "concept", t: "追及用速度之差，相向而行才用速度之和" },
          { v: round(d / v2, 2), k: "cond", t: "用了乙的速度，方向搞反了，甲才是在后面追赶的一方" }
        ],
        sol: "相对速度 v=v甲-v乙=" + v1 + "-" + v2 + "=" + (v1 - v2) + "m/s；t=s/v=" + d + "÷" + (v1 - v2) + "≈" + nf(t) + "s。"
      };
    },
    /* 8. s-t 图读数 */
    function (r, lv) {
      var v = r.pick([2, 3, 4, 5, 6, 8, 10]);
      var t1 = r.i(1, 4), t2 = t1 + r.i(2, 6);
      var s1 = v * t1, s2 = v * t2;
      return {
        kp: "f-image", kpName: "运动图象",
        stem: "某物体的 s-t 图象是一条过原点的直线，t=" + t1 + "s 时路程为 " + s1 + "m，t=" + t2 + "s 时路程为 " + s2 + "m。该物体的速度是多少？",
        unit: "m/s", right: v,
        wrongs: [
          { v: round((s2 - s1) / t2, 2), k: "graph", t: "求速度要用对应的路程差除以时间差，你用总时间去除路程差" },
          { v: round(s2 / t1, 2), k: "graph", t: "路程与时间取错了对应点，图线上每个点必须成对读取" },
          { v: round(s2 - s1, 2), k: "cond", t: "只算了路程差，没有除以时间差" }
        ],
        sol: "s-t 图线是倾斜直线表示匀速运动，斜率即速度：v=Δs/Δt=(" + s2 + "-" + s1 + ")÷(" + t2 + "-" + t1 + ")=" + (s2 - s1) + "÷" + (t2 - t1) + "=" + nf(v) + "m/s。"
      };
    }
  ];

  /* =====================================================================
   * 压强与浮力
   * ===================================================================== */
  var PRESSURE = [
    /* 1. p = F/S（含面积单位换算） */
    function (r, lv) {
      var F = r.i(20, 600);
      var S = r.i(5, 500);
      var S2 = round(S / 10000, 6);
      var p = round(F / S2, 1);
      return {
        kp: "pr-solid", kpName: "固体压强",
        stem: "一个重 " + F + "N 的物体放在水平地面上，与地面的接触面积是 " + S + "cm²。它对地面的压强是多少？",
        unit: "Pa", right: p,
        wrongs: [
          { v: round(F / S, 3), k: "unit", t: "面积没有换算成 m²；1cm²=1×10⁻⁴m²，直接用 cm² 会让结果放大 10000 倍" },
          { v: round(F * S2, 4), k: "concept", t: "把 F 和 S 相乘了；压强等于压力除以受力面积" },
          { v: round(S2 / F, 6), k: "concept", t: "公式写反了；p=F/S，不是 S/F" }
        ],
        sol: "先统一单位：S=" + S + "cm²=" + nf(S2) + "m²；p=F/S=" + F + "N÷" + nf(S2) + "m²=" + nf(p) + "Pa。水平地面上压力大小等于物重。"
      };
    },
    /* 2. p = ρgh */
    function (r, lv) {
      var h = r.i(5, 200);
      var rho = r.pick([1000, 800, 1200, 13600]);
      var h2 = round(h / 100, 3);
      var p = round(rho * 10 * h2, 1);
      return {
        kp: "pr-liquid", kpName: "液体压强",
        stem: "某液体密度为 " + nf(rho) + "kg/m³，深度 " + h + "cm 处的压强是多少？（g 取 10N/kg）",
        unit: "Pa", right: p,
        wrongs: [
          { v: round(rho * 10 * h, 1), k: "unit", t: "深度没有换算成米；1cm=0.01m，直接用 cm 会让结果放大 100 倍" },
          { v: round(rho * h2, 1), k: "cond", t: "漏乘了 g；液体压强 p=ρgh 三个量都要代进去" },
          { v: round(h2 * 10, 3), k: "cond", t: "漏了液体密度；不同液体同样深度压强不同" }
        ],
        sol: "h=" + h + "cm=" + nf(h2) + "m；p=ρgh=" + nf(rho) + "kg/m³×10N/kg×" + nf(h2) + "m=" + nf(p) + "Pa。液体压强只与液体密度和深度有关，与容器形状无关。"
      };
    },
    /* 3. F = pS */
    function (r, lv) {
      var p = r.i(5, 200) * 100;
      var S = r.i(10, 500);
      var S2 = round(S / 10000, 6);
      var F = round(p * S2, 2);
      return {
        kp: "pr-liquid", kpName: "液体压力",
        stem: "容器底部受到的液体压强为 " + p + "Pa，容器底面积为 " + S + "cm²。液体对容器底部的压力是多少？",
        unit: "N", right: F,
        wrongs: [
          { v: round(p / S2, 1), k: "concept", t: "公式用反了；F=pS，不是 p/S" },
          { v: round(p * S, 2), k: "unit", t: "面积没有换算成 m²，直接用 cm² 会让结果放大 10000 倍" },
          { v: p, k: "cond", t: "只写了压强数值，没有乘受力面积" }
        ],
        sol: "S=" + S + "cm²=" + nf(S2) + "m²；F=pS=" + p + "Pa×" + nf(S2) + "m²=" + nf(F) + "N。注意液体对容器底的压力不一定等于液体重力（容器形状不规则时）。"
      };
    },
    /* 4. 阿基米德原理 */
    function (r, lv) {
      var V = r.i(50, 2000);
      var rho = r.pick([1000, 800, 1200]);
      var V2 = round(V / 1000000, 8);
      var F = round(rho * 10 * V2, 2);
      return {
        kp: "pr-float", kpName: "阿基米德原理",
        stem: "一个物体浸没在密度为 " + nf(rho) + "kg/m³ 的液体中，排开液体的体积是 " + V + "cm³。它受到的浮力是多少？",
        unit: "N", right: F,
        wrongs: [
          { v: round(rho * 10 * V, 1), k: "unit", t: "体积没有换算成 m³；1cm³=1×10⁻⁶m³，直接用 cm³ 会让结果放大 10⁶ 倍" },
          { v: round(rho * V2, 4), k: "cond", t: "漏乘了 g；F浮=ρ液gV排" },
          { v: round(V2 * 10, 3), k: "cond", t: "漏了液体密度，浮力必须用液体密度而不是物体密度" }
        ],
        sol: "V排=" + V + "cm³=" + nf(V2) + "m³；F浮=ρ液gV排=" + nf(rho) + "×10×" + nf(V2) + "≈" + nf(F) + "N。浮力大小只取决于液体密度和排开液体的体积。"
      };
    },
    /* 5. 称重法 */
    function (r, lv) {
      var G = r.i(5, 40);
      var F = r.i(1, Math.max(1, G - 1));
      var Ff = round(G - F, 2);
      return {
        kp: "pr-float", kpName: "称重法测浮力",
        stem: "一个物体在空气中称重为 " + G + "N，浸没在水中时弹簧测力计的示数为 " + F + "N。它受到的浮力是多少？",
        unit: "N", right: Ff,
        wrongs: [
          { v: G + F, k: "concept", t: "把两个力相加了；浮力等于空气中示数减去浸没后示数" },
          { v: F, k: "cond", t: "直接把浸没后的示数当成了浮力" },
          { v: G, k: "cond", t: "直接把物重当成了浮力；只有漂浮时浮力才等于物重" }
        ],
        sol: "称重法：F浮=G-F示=" + G + "N-" + F + "N=" + nf(Ff) + "N。若物体漂浮，则 F浮=G。"
      };
    },
    /* 6. 漂浮比例 */
    function (r, lv) {
      var ratio = r.i(20, 95) / 100;
      var pct = round(ratio * 100, 1);
      var rhoW = 1000;
      var rhoO = round(ratio * rhoW, 0);
      return {
        kp: "pr-float", kpName: "浮沉条件与密度",
        stem: "一个物体漂浮在水面上，有 " + nf(round((1 - ratio) * 100, 1)) + "% 的体积露出水面。该物体的密度是多少？（ρ水=1.0×10³kg/m³）",
        unit: "kg/m³", right: rhoO,
        wrongs: [
          { v: round((1 - ratio) * rhoW, 0), k: "cond", t: "用的是露出水面的比例；漂浮时 ρ物/ρ液=V排/V物，应该用浸入部分的比例" },
          { v: rhoW, k: "concept", t: "认为漂浮物体密度等于水；只有悬浮（完全浸没且不下沉）才等于液体密度" },
          { v: round(ratio * 10, 0), k: "unit", t: "量级不对，密度是 kg/m³，结果应在水的密度量级上" }
        ],
        sol: "漂浮时 F浮=G，即 ρ水gV排=ρ物gV物，得 ρ物=ρ水×V排/V物=" + nf(rhoW) + "×" + nf(ratio) + "=" + nf(rhoO) + "kg/m³。浸入部分占 " + nf(pct) + "%，露出 " + nf(round(100 - pct, 1)) + "%。"
      };
    },
    /* 7. 浮沉判断 */
    function (r, lv) {
      var rhoO = r.pick([400, 600, 800, 900, 1000, 1100, 1200, 1500, 2700, 7800]);
      var rhoL = r.pick([800, 1000, 1200, 13600]);
      var state = rhoO < rhoL ? "上浮，最终漂浮" : (rhoO === rhoL ? "悬浮" : "下沉");
      var stem = "一个密度为 " + rhoO + "kg/m³ 的实心物体，完全浸没在密度为 " + rhoL + "kg/m³ 的液体中后放开，它会";
      var wrongs = [];
      var all = ["上浮，最终漂浮", "悬浮", "下沉"];
      var why = {
        "上浮，最终漂浮": "物体密度小于液体密度，浮力大于重力，上浮直到漂浮",
        "悬浮": "物体密度等于液体密度，浮力等于重力，可以停在任意深度",
        "下沉": "物体密度大于液体密度，浮力小于重力，一直沉到底部"
      };
      for (var i = 0; i < all.length; i++) {
        if (all[i] === state) continue;
        wrongs.push({ txt: all[i], k: "concept", t: "比较密度就能判定：" + why[state] + "，因此不是「" + all[i] + "」" });
      }
      wrongs.push({ txt: "无法判断", k: "cond", t: "物体密度和液体密度都已给出，浮沉完全可判" });
      return {
        kp: "pr-float", kpName: "浮沉条件与密度",
        stem: stem + "？", rightTxt: state, wrongs: wrongs,
        textFB: ["先上浮后下沉", "静止在液面下某处并保持不动", "取决于物体体积"],
        sol: "比较密度：ρ物=" + rhoO + "kg/m³，ρ液=" + rhoL + "kg/m³，" + (rhoO < rhoL ? "ρ物<ρ液" : (rhoO === rhoL ? "ρ物=ρ液" : "ρ物>ρ液")) + "，所以" + state + "。也可以比较浮力与重力得出同样结论。"
      };
    },
    /* 8. 大气压 */
    function (r, lv) {
      var mm = r.i(700, 790);
      var p = round(mm / 760 * 101000, 0);
      return {
        kp: "pr-gas", kpName: "大气压强",
        stem: "托里拆利实验中，水银柱高度为 " + mm + "mm。当地大气压约为多少？（标准大气压 760mmHg 相当于 1.01×10⁵Pa）",
        unit: "Pa", right: p,
        wrongs: [
          { v: round(mm / 760 * 101000 * 100, 0), k: "unit", t: "多乘了 100，比例换算后不需要再放大" },
          { v: round(mm * 133, 0) / 100, k: "calc", t: "换算系数用错了，应按 760mmHg 对应 1.01×10⁵Pa 的比例折算" },
          { v: mm, k: "unit", t: "把水银柱高度直接当成了压强，还要换算成 Pa" }
        ],
        sol: "按比例折算：p=" + mm + "/760×1.01×10⁵Pa≈" + nf(p) + "Pa。也可用 p=ρ水银gh 计算，ρ水银=13.6×10³kg/m³。"
      };
    }
  ];

  GEN.safety = SAFETY;
  GEN.force = FORCE;
  GEN.pressure = PRESSURE;
})();