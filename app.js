/* Memory Check / 记忆小测 — UI. All data stays in localStorage on this device. */
(function () {
  "use strict";
  var L = window.MemoryLogic;
  var HISTORY_KEY = "memoryCheck.history.v1";
  var LANG_KEY = "memoryCheck.lang";

  var T = {
    zh: {
      brand: "记忆小测", langBtn: "English", title: "记忆小测",
      subtitle: "给长辈自己在手机上完成的认知小练习，大约 8–12 分钟。全部用手指点选，不用打字。",
      start: "开始测试", history: "查看以往记录",
      howTitle: "怎么做",
      how: ["每次只做一道题，看清题目后点选答案。", "请在安静的地方，戴上平时用的眼镜。", "中途可以随时切换中文 / English。"],
      discTitle: "重要说明",
      disclaimer: "这是一个简单的自我练习，不是医学检查，也不能诊断任何疾病。分数没有经过临床验证，可能会受到疲劳、心情、视力、教育程度和是否熟悉手机的影响。无论得分高低，如果您或家人对记忆或思维有担心，请咨询医生。",
      privacy: "所有记录只保存在这部手机上，不会上传。",
      progress: function (i, n) { return "第 " + i + " 题 / 共 " + n + " 题"; },
      next: "下一题", done: "完成", confirm: "确定",
      sec: { orientation: "时间和日期", memory: "记忆", attention: "注意力", calculation: "计算", executive: "找规律", language: "认物品", visuospatial: "图形和时钟", recall: "回忆" },
      q_year: "今年是哪一年？", q_month: "现在是几月？", q_weekday: "今天是星期几？", q_season: "现在是什么季节？",
      studyTitle: "请记住下面这些东西", studyHint: "仔细看一看，等一会儿还会问您。看完后点“我记住了”。", studyBtn: "我记住了",
      immTitle: "刚才看到了哪些东西？", immHint: "请点出刚才出现的 5 样东西，可以再点一下取消。",
      delTitle: "还记得一开始看到的东西吗？", delHint: "请点出一开始让您记住的 5 样东西，可以再点一下取消。",
      selected: function (k) { return "已选 " + k + " 样"; },
      targetsTitle: function (s) { return "请点出所有的 " + s; }, targetsHint: "点一下选中，再点一下取消。选好后点“完成”。",
      seqTitle: "请按从小到大的顺序点数字", seqHint: "先点 1，再点 2，一直点到 6。点错了可以点“重新开始”。", restart: "重新开始",
      calc_sub: function (a, b) { return "您有 " + a + " 元，买东西花了 " + b + " 元，还剩多少元？"; },
      calc_add: function (a, b) { return "篮子里有 " + a + " 个苹果，又放进 " + b + " 个，现在一共有多少个？"; },
      calc_mul: function (a, b) { return "每盒有 " + b + " 个鸡蛋，" + a + " 盒一共有多少个鸡蛋？"; },
      calc_change: function (p, c, paid) { return "每个面包 " + p + " 元，买 " + c + " 个，付了 " + paid + " 元，应找回多少元？"; },
      oddTitle: "哪一个和其他的不一样？",
      patternTitle: "接下来应该是哪一个？",
      namingTitle: "这是什么？",
      shapeTitle: "下面哪一个和上面的图形一样？",
      clockTitle: "这个钟显示的是几点？",
      resultsTitle: "测试结果", overall: "总分",
      band: { steady: "整体表现看起来比较平稳。", mixed: "有些方面可能值得留意。", discuss: "有些方面可能值得和医生聊一聊。" },
      breakdown: "各方面表现",
      level: { steady: "平稳", mixed: "可留意", discuss: "可与医生讨论" },
      doctor: "无论得分高低，如果您或家人对记忆或思维有担心，请咨询医生。",
      again: "再测一次", backHome: "回到首页",
      historyTitle: "以往记录", noHistory: "还没有记录。", clearHistory: "清除所有记录",
      clearConfirm: "确定要清除所有记录吗？", yes: "确定清除", no: "取消",
      quit: "退出测试", quitConfirm: "确定退出吗？这次的答案不会保存。",
      points: "分"
    },
    en: {
      brand: "Memory Check", langBtn: "中文", title: "Memory Check",
      subtitle: "A short cognitive exercise older adults can do alone on a phone, about 8–12 minutes. Everything is tap-based — no typing.",
      start: "Start", history: "Past results",
      howTitle: "How it works",
      how: ["One question per screen. Read it, then tap your answer.", "Find a quiet place and wear your usual glasses.", "You can switch English / 中文 at any time."],
      discTitle: "Important",
      disclaimer: "This is a simple self-exercise. It is not a medical test and cannot diagnose any condition. Scores are not clinically validated and can be affected by tiredness, mood, vision, education, and how familiar you are with phones. Whatever the score, if you or your family are concerned about memory or thinking, please talk with a doctor.",
      privacy: "Results are saved only on this phone and are never uploaded.",
      progress: function (i, n) { return "Question " + i + " of " + n; },
      next: "Next", done: "Done", confirm: "Confirm",
      sec: { orientation: "Time & date", memory: "Memory", attention: "Attention", calculation: "Calculation", executive: "Patterns", language: "Naming", visuospatial: "Shapes & clock", recall: "Recall" },
      q_year: "What year is it now?", q_month: "What month is it now?", q_weekday: "What day of the week is it today?", q_season: "What season is it now?",
      studyTitle: "Please remember these things", studyHint: "Take a good look — you will be asked about them later. When you are ready, tap “I remember”.", studyBtn: "I remember",
      immTitle: "Which things did you just see?", immHint: "Tap the 5 things you just saw. Tap again to unselect.",
      delTitle: "Do you remember the things from the beginning?", delHint: "Tap the 5 things you were asked to remember at the beginning. Tap again to unselect.",
      selected: function (k) { return k + " selected"; },
      targetsTitle: function (s) { return "Tap every " + s; }, targetsHint: "Tap to select, tap again to unselect. Then tap “Done”.",
      seqTitle: "Tap the numbers from smallest to largest", seqHint: "Tap 1 first, then 2, and so on up to 6. If you make a mistake, tap “Start over”.", restart: "Start over",
      calc_sub: function (a, b) { return "You have $" + a + ". You spend $" + b + ". How many dollars are left?"; },
      calc_add: function (a, b) { return "There are " + a + " apples in a basket. You add " + b + " more. How many apples are there now?"; },
      calc_mul: function (a, b) { return "Each box has " + b + " eggs. How many eggs are in " + a + " boxes?"; },
      calc_change: function (p, c, paid) { return "Bread costs $" + p + " a loaf. You buy " + c + " loaves and pay $" + paid + ". How many dollars change do you get?"; },
      oddTitle: "Which one is different from the others?",
      patternTitle: "What comes next?",
      namingTitle: "What is this?",
      shapeTitle: "Which shape below is the same as the one above?",
      clockTitle: "What time does this clock show?",
      resultsTitle: "Your results", overall: "Overall score",
      band: { steady: "Overall, things look steady.", mixed: "Some areas may be worth keeping an eye on.", discuss: "Some areas may be worth discussing with a doctor." },
      breakdown: "By area",
      level: { steady: "Steady", mixed: "Keep an eye on", discuss: "Worth discussing" },
      doctor: "Whatever the score, if you or your family are concerned about memory or thinking, please talk with a doctor.",
      again: "Try again", backHome: "Home",
      historyTitle: "Past results", noHistory: "No results yet.", clearHistory: "Clear all results",
      clearConfirm: "Clear all saved results?", yes: "Yes, clear", no: "Cancel",
      quit: "Leave test", quitConfirm: "Leave the test? Answers from this try will not be saved.",
      points: "pts"
    }
  };

  var SYMBOL_NAMES = {
    "★": { zh: "星星 ★", en: "star ★" }, "●": { zh: "实心圆 ●", en: "filled circle ●" },
    "♥": { zh: "红心 ♥", en: "heart ♥" }, "▲": { zh: "三角形 ▲", en: "triangle ▲" }
  };

  var lang = loadLang();
  var state = { screen: "home", session: null, answers: [], pos: 0, result: null, confirmClear: false, confirmQuit: false };

  function loadLang() {
    try { var s = localStorage.getItem(LANG_KEY); if (s === "zh" || s === "en") return s; } catch (e) {}
    var nav = (navigator.languages && navigator.languages[0]) || navigator.language || "";
    return L.detectLang(nav);
  }
  function t() { return T[lang]; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function nameOf(o) { return lang === "zh" ? o.zh : o.en; }

  function readHistory() {
    try { var v = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }
  function writeHistory(h) { try { localStorage.setItem(HISTORY_KEY, JSON.stringify(h)); } catch (e) {} }

  // ---------- shapes ----------
  function shapeSvg(name, rot) {
    var fill = "#1d4ed8", stroke = "#1e3a8a";
    var body;
    switch (name) {
      case "circle": body = '<circle cx="50" cy="50" r="38"/>'; break;
      case "square": body = '<rect x="14" y="14" width="72" height="72" rx="4"/>'; break;
      case "triangle": body = '<polygon points="50,10 90,84 10,84"/>'; break;
      case "star": body = '<polygon points="50,6 61,38 95,38 68,58 78,91 50,71 22,91 32,58 5,38 39,38"/>'; break;
      case "heart": body = '<path d="M50 88 C20 66 8 48 14 32 C20 16 40 16 50 32 C60 16 80 16 86 32 C92 48 80 66 50 88 Z"/>'; break;
      case "diamond": body = '<polygon points="50,6 90,50 50,94 10,50"/>'; break;
      case "pentagon": body = '<polygon points="50,8 92,39 76,89 24,89 8,39"/>'; break;
      case "hexagon": body = '<polygon points="50,6 90,28 90,72 50,94 10,72 10,28"/>'; break;
      case "cross": body = '<polygon points="36,8 64,8 64,36 92,36 92,64 64,64 64,92 36,92 36,64 8,64 8,36 36,36"/>'; break;
      case "arrow": body = '<polygon points="50,6 90,46 68,46 68,94 32,94 32,46 10,46"/>'; break;
      default: body = '<circle cx="50" cy="50" r="38"/>';
    }
    var tr = rot ? ' transform="rotate(' + rot + ' 50 50)"' : "";
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="' + fill + '" stroke="' + stroke + '" stroke-width="3" stroke-linejoin="round"' + tr + ">" + body + "</g></svg>";
  }

  function clockSvg(hour, minute) {
    var s = '<svg viewBox="0 0 200 200" role="img" aria-label="clock">';
    s += '<circle cx="100" cy="100" r="94" fill="#fff" stroke="#111827" stroke-width="6"/>';
    for (var i = 1; i <= 12; i++) {
      var a = (i * 30 - 90) * Math.PI / 180;
      var x = 100 + 72 * Math.cos(a), y = 100 + 72 * Math.sin(a);
      s += '<text x="' + x.toFixed(1) + '" y="' + (y + 8).toFixed(1) + '" text-anchor="middle" font-size="24" font-weight="700" fill="#111827">' + i + "</text>";
    }
    var ma = (minute * 6 - 90) * Math.PI / 180;
    var ha = (((hour % 12) + minute / 60) * 30 - 90) * Math.PI / 180;
    s += '<line x1="100" y1="100" x2="' + (100 + 60 * Math.cos(ma)).toFixed(1) + '" y2="' + (100 + 60 * Math.sin(ma)).toFixed(1) + '" stroke="#1d4ed8" stroke-width="5" stroke-linecap="round"/>';
    s += '<line x1="100" y1="100" x2="' + (100 + 40 * Math.cos(ha)).toFixed(1) + '" y2="' + (100 + 40 * Math.sin(ha)).toFixed(1) + '" stroke="#111827" stroke-width="9" stroke-linecap="round"/>';
    s += '<circle cx="100" cy="100" r="6" fill="#111827"/></svg>';
    return s;
  }

  // ---------- rendering ----------
  var app = document.getElementById("app");
  var langBtn = document.getElementById("langBtn");
  var brand = document.getElementById("brand");

  function disclaimerHtml() {
    return '<div class="disclaimer"><strong>' + esc(t().discTitle) + "</strong>" + esc(t().disclaimer) + "</div>";
  }

  function renderHome() {
    var s = t();
    var h = "<h1>" + esc(s.title) + '</h1><p class="lead">' + esc(s.subtitle) + "</p>";
    h += '<div class="card"><strong>' + esc(s.howTitle) + "</strong><ul>" + s.how.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div>";
    h += disclaimerHtml();
    h += '<p class="note">' + esc(s.privacy) + "</p>";
    h += '<button type="button" class="btn" data-act="start">' + esc(s.start) + "</button>";
    h += '<button type="button" class="btn secondary" data-act="history">' + esc(s.history) + "</button>";
    app.innerHTML = h;
  }

  function progressHtml(i, n) {
    var pct = Math.round((i / n) * 100);
    return '<div class="progress-wrap"><div class="progress-label"><span>' + esc(t().progress(i + 1, n)) + "</span></div>" +
      '<div class="progress" aria-hidden="true"><span style="width:' + pct + '%"></span></div></div>';
  }

  function choiceBtn(value, inner, selected, cls) {
    return '<button type="button" class="choice' + (cls ? " " + cls : "") + (selected ? " selected" : "") + '" data-choice="' + esc(value) + '" aria-pressed="' + (selected ? "true" : "false") + '">' + inner + "</button>";
  }

  function renderStep() {
    var s = t();
    var steps = state.session.steps;
    var st = steps[state.pos];
    var a = state.answers[state.pos];
    var h = progressHtml(state.pos, steps.length);
    var secKey = st.kind === "study" ? "memory" : st.domain;
    h += '<span class="section-tag">' + esc(s.sec[secKey]) + "</span>";

    if (st.kind === "orientation") {
      h += '<p class="prompt">' + esc(s["q_" + st.field]) + '</p><div class="choices two">';
      st.options.forEach(function (o) {
        var label = o;
        if (st.field === "month") label = L.MONTHS[lang][o - 1];
        if (st.field === "weekday") label = L.WEEKDAYS[lang][o];
        if (st.field === "season") label = L.SEASONS[lang][o];
        h += choiceBtn(o, esc(label), false);
      });
      h += "</div>";
    } else if (st.kind === "study") {
      h += '<p class="prompt">' + esc(s.studyTitle) + '</p><p>' + esc(s.studyHint) + '</p><div class="study">';
      st.targets.forEach(function (id, k) {
        var o = L.objById(id);
        h += '<div class="item' + (k === 4 ? " wide" : "") + '"><div class="emoji">' + o.e + '</div><div class="name">' + esc(nameOf(o)) + "</div></div>";
      });
      h += '</div><button type="button" class="btn" data-act="next">' + esc(s.studyBtn) + "</button>";
    } else if (st.kind === "recall") {
      var sel = a || [];
      h += '<p class="prompt">' + esc(st.mode === "immediate" ? s.immTitle : s.delTitle) + "</p><p>" + esc(st.mode === "immediate" ? s.immHint : s.delHint) + "</p>";
      h += '<div class="counter">' + esc(s.selected(sel.length)) + '</div><div class="grid-obj">';
      st.options.forEach(function (id) {
        var o = L.objById(id);
        h += choiceBtn(id, '<span class="emoji">' + o.e + '</span><span class="small">' + esc(nameOf(o)) + "</span>", sel.indexOf(id) !== -1);
      });
      h += '</div><button type="button" class="btn" data-act="next">' + esc(s.next) + "</button>";
    } else if (st.kind === "targets") {
      var tapped = a || [];
      var symName = SYMBOL_NAMES[st.target] ? SYMBOL_NAMES[st.target][lang] : st.target;
      h += '<p class="prompt">' + esc(s.targetsTitle(symName)) + "</p><p>" + esc(s.targetsHint) + '</p><div class="target-grid">';
      st.cells.forEach(function (c, i) {
        h += '<button type="button" data-cell="' + i + '" class="' + (tapped.indexOf(i) !== -1 ? "selected" : "") + '" aria-pressed="' + (tapped.indexOf(i) !== -1) + '" aria-label="' + esc(c) + '">' + c + "</button>";
      });
      h += '</div><button type="button" class="btn" data-act="next">' + esc(s.done) + "</button>";
    } else if (st.kind === "sequence") {
      var order = a || [];
      h += '<p class="prompt">' + esc(s.seqTitle) + "</p><p>" + esc(s.seqHint) + '</p><div class="seq-grid">';
      st.nums.forEach(function (n) {
        var k = order.indexOf(n);
        h += '<button type="button" data-num="' + n + '" class="' + (k !== -1 ? "selected" : "") + '"' + (k !== -1 ? " disabled" : "") + ">" + n + (k !== -1 ? '<span class="order">' + (k + 1) + "</span>" : "") + "</button>";
      });
      h += '</div><button type="button" class="btn secondary" data-act="seqreset">' + esc(s.restart) + "</button>";
      h += '<button type="button" class="btn" data-act="next"' + (order.length < 6 ? " disabled" : "") + ">" + esc(s.done) + "</button>";
    } else if (st.kind === "calc") {
      var q = st.op === "sub" ? s.calc_sub(st.a, st.b) : st.op === "add" ? s.calc_add(st.a, st.b) : st.op === "mul" ? s.calc_mul(st.a, st.b) : s.calc_change(st.a, st.b, st.paid);
      h += '<p class="prompt">' + esc(q) + '</p><div class="choices two">';
      st.options.forEach(function (o) { h += choiceBtn(o, esc(o), false); });
      h += "</div>";
    } else if (st.kind === "odd") {
      h += '<p class="prompt">' + esc(s.oddTitle) + '</p><div class="choices two">';
      st.items.forEach(function (o, i) { h += choiceBtn(i, '<span class="emoji">' + o.e + '</span><span class="small">' + esc(nameOf(o)) + "</span>", false); });
      h += "</div>";
    } else if (st.kind === "pattern") {
      h += '<p class="prompt">' + esc(s.patternTitle) + '</p><div class="pattern">';
      st.seq.forEach(function (v) { h += '<div class="p">' + (st.ptype === "shape" ? shapeSvg(v) : esc(v)) + "</div>"; });
      h += '<div class="p q">?</div></div><div class="choices two">';
      st.options.forEach(function (o) { h += choiceBtn(o, st.ptype === "shape" ? shapeSvg(o) : esc(o), false); });
      h += "</div>";
    } else if (st.kind === "naming") {
      var tg = L.objById(st.target);
      h += '<p class="prompt">' + esc(s.namingTitle) + '</p><div class="big-emoji" role="img" aria-label="picture">' + tg.e + '</div><div class="choices two">';
      st.options.forEach(function (id) { h += choiceBtn(id, esc(nameOf(L.objById(id))), false); });
      h += "</div>";
    } else if (st.kind === "shape") {
      h += '<p class="prompt">' + esc(s.shapeTitle) + '</p><div class="shape-box">' + shapeSvg(st.target, st.rotation) + '</div><div class="choices two">';
      st.options.forEach(function (o) { h += choiceBtn(o, shapeSvg(o), false); });
      h += "</div>";
    } else if (st.kind === "clock") {
      h += '<p class="prompt">' + esc(s.clockTitle) + '</p><div class="clock-box">' + clockSvg(st.hour, st.minute) + '</div><div class="choices two">';
      st.options.forEach(function (o) { h += choiceBtn(o, esc(o), false); });
      h += "</div>";
    }
    if (state.confirmQuit) {
      h += '<div class="card"><p>' + esc(s.quitConfirm) + '</p><button type="button" class="btn danger" data-act="quit-yes">' + esc(s.quit) + '</button><button type="button" class="btn secondary" data-act="quit-no">' + esc(s.no) + "</button></div>";
    } else {
      h += '<button type="button" class="btn secondary" data-act="quit" style="font-size:20px;min-height:52px">' + esc(s.quit) + "</button>";
    }
    app.innerHTML = h;
  }

  function fmtDate(iso) {
    var d = new Date(iso);
    if (lang === "zh") return d.getFullYear() + "年" + (d.getMonth() + 1) + "月" + d.getDate() + "日 " + pad(d.getHours()) + ":" + pad(d.getMinutes());
    return d.toLocaleString("en-US", { year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function domainRows(domains) {
    var s = t();
    return L.DOMAINS.map(function (d) {
      var x = domains[d];
      var pct = Math.round(x.ratio * 100);
      return '<div class="domain-row"><div class="domain-head"><span>' + esc(s.sec[d]) + '</span><span>' + x.earned + " / " + x.max + '</span></div>' +
        '<div class="bar"><span style="width:' + pct + '%"></span></div><div class="lvl ' + x.level + '">' + esc(s.level[x.level]) + "</div></div>";
    }).join("");
  }

  function renderResults() {
    var s = t(), r = state.result;
    var h = "<h1>" + esc(s.resultsTitle) + "</h1>";
    h += '<div class="card"><div class="muted" style="text-align:center;font-weight:700">' + esc(s.overall) + '</div>';
    h += '<div class="score-big">' + r.total + " <small>/ " + r.max + "</small></div>";
    h += '<div class="band ' + r.band + '">' + esc(s.band[r.band]) + "</div></div>";
    h += '<div class="card"><h2>' + esc(s.breakdown) + "</h2>" + domainRows(r.domains) + "</div>";
    h += '<div class="disclaimer"><strong>' + esc(s.discTitle) + "</strong>" + esc(s.doctor) + "<br><br>" + esc(s.disclaimer) + "</div>";
    h += '<button type="button" class="btn" data-act="start">' + esc(s.again) + "</button>";
    h += '<button type="button" class="btn secondary" data-act="history">' + esc(s.history) + "</button>";
    h += '<button type="button" class="btn secondary" data-act="home">' + esc(s.backHome) + "</button>";
    app.innerHTML = h;
  }

  function renderHistory() {
    var s = t(), hist = readHistory();
    var h = "<h1>" + esc(s.historyTitle) + "</h1>";
    if (!hist.length) h += '<p class="lead">' + esc(s.noHistory) + "</p>";
    else {
      h += '<ul class="hist">' + hist.slice().reverse().map(function (e) {
        return '<li><div class="when">' + esc(fmtDate(e.date)) + "</div><div>" + esc(s.overall) + ": " + e.total + " / " + e.max + '</div><div class="lvl ' + esc(e.band) + '">' + esc(s.band[e.band] || "") + "</div></li>";
      }).join("") + "</ul>";
    }
    if (hist.length) {
      if (state.confirmClear) {
        h += '<div class="card"><p>' + esc(s.clearConfirm) + '</p><button type="button" class="btn danger" data-act="clear-yes">' + esc(s.yes) + '</button><button type="button" class="btn secondary" data-act="clear-no">' + esc(s.no) + "</button></div>";
      } else {
        h += '<button type="button" class="btn danger" data-act="clear">' + esc(s.clearHistory) + "</button>";
      }
    }
    h += '<button type="button" class="btn secondary" data-act="home">' + esc(s.backHome) + "</button>";
    app.innerHTML = h;
  }

  function render() {
    var s = t();
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    document.title = lang === "zh" ? "记忆小测 · Memory Check" : "Memory Check · 记忆小测";
    brand.textContent = s.brand;
    langBtn.textContent = s.langBtn;
    if (state.screen === "home") renderHome();
    else if (state.screen === "step") renderStep();
    else if (state.screen === "results") renderResults();
    else if (state.screen === "history") renderHistory();
    window.scrollTo(0, 0);
  }

  // ---------- flow ----------
  function startTest() {
    state.session = L.generateSession({});
    state.answers = state.session.steps.map(function () { return undefined; });
    state.pos = 0;
    state.result = null;
    state.confirmQuit = false;
    state.screen = "step";
    render();
  }

  function finishTest() {
    var r = L.scoreSession(state.session, state.answers);
    state.result = r;
    var hist = readHistory();
    var doms = {};
    L.DOMAINS.forEach(function (d) { doms[d] = { earned: r.domains[d].earned, max: r.domains[d].max }; });
    hist.push({ date: new Date().toISOString(), total: r.total, max: r.max, band: r.band, domains: doms, seed: state.session.seed });
    if (hist.length > 100) hist = hist.slice(hist.length - 100);
    writeHistory(hist);
    state.screen = "results";
    render();
  }

  function goNext() {
    if (state.pos < state.session.steps.length - 1) { state.pos++; render(); }
    else finishTest();
  }

  function parseChoice(step, raw) {
    if (step.kind === "orientation" || step.kind === "calc" || step.kind === "odd") return Number(raw);
    if (step.kind === "pattern" && step.ptype === "number") return Number(raw);
    return raw;
  }

  app.addEventListener("click", function (ev) {
    var el = ev.target.closest("button");
    if (!el || !app.contains(el)) return;
    var act = el.getAttribute("data-act");
    if (act === "start") return startTest();
    if (act === "history") { state.confirmClear = false; state.screen = "history"; return render(); }
    if (act === "home") { state.screen = "home"; return render(); }
    if (act === "clear") { state.confirmClear = true; return render(); }
    if (act === "clear-no") { state.confirmClear = false; return render(); }
    if (act === "clear-yes") { writeHistory([]); state.confirmClear = false; return render(); }
    if (state.screen !== "step") return;
    var st = state.session.steps[state.pos];
    if (act === "quit") { state.confirmQuit = true; return render(); }
    if (act === "quit-no") { state.confirmQuit = false; return render(); }
    if (act === "quit-yes") { state.confirmQuit = false; state.session = null; state.screen = "home"; return render(); }
    if (act === "next") return goNext();
    if (act === "seqreset") { state.answers[state.pos] = []; return render(); }

    if (el.hasAttribute("data-choice")) {
      var raw = el.getAttribute("data-choice");
      if (st.kind === "recall") {
        var sel = (state.answers[state.pos] || []).slice();
        var k = sel.indexOf(raw);
        if (k === -1) sel.push(raw); else sel.splice(k, 1);
        state.answers[state.pos] = sel;
        return render();
      }
      state.answers[state.pos] = parseChoice(st, raw);
      return goNext();
    }
    if (el.hasAttribute("data-cell")) {
      var idx = Number(el.getAttribute("data-cell"));
      var tp = (state.answers[state.pos] || []).slice();
      var j = tp.indexOf(idx);
      if (j === -1) tp.push(idx); else tp.splice(j, 1);
      state.answers[state.pos] = tp;
      return render();
    }
    if (el.hasAttribute("data-num")) {
      var n = Number(el.getAttribute("data-num"));
      var ord = (state.answers[state.pos] || []).slice();
      if (ord.indexOf(n) === -1) ord.push(n);
      state.answers[state.pos] = ord;
      return render();
    }
  });

  langBtn.addEventListener("click", function () {
    lang = lang === "zh" ? "en" : "zh";
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
    render();
  });

  render();

  // For automated checks only.
  window.MemoryCheckApp = {
    getState: function () { return state; },
    getLang: function () { return lang; }
  };
})();
