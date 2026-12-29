/* Memory Check / 记忆小测 v2 — UI. All data stays in localStorage on this device. No network calls. */
(function () {
  "use strict";
  var L = window.MemoryLogic;
  var HISTORY_KEY = "memoryCheck.history.v1";
  var LANG_KEY = "memoryCheck.lang";
  var FAST = /[?&]fast=1/.test(location.search); // used by automated checks to shorten timed displays

  var EDU = [
    { id: "e0", zh: "没有上过学", en: "No formal schooling" },
    { id: "e1", zh: "1–6 年", en: "1–6 years" },
    { id: "e2", zh: "7–9 年", en: "7–9 years" },
    { id: "e3", zh: "10–12 年", en: "10–12 years" },
    { id: "e4", zh: "13 年或以上", en: "13 years or more" },
    { id: "skip", zh: "不想回答", en: "Prefer not to say" }
  ];

  var T = {
    zh: {
      brand: "记忆小测", langBtn: "English", title: "记忆小测",
      subtitle: "适合成年人自己在手机上完成的认知小练习，大约 10–15 分钟。全部用手指点选，不用打字，也不用说话。",
            ageTitle: "请选择您的年龄段",
      ageNote: "题目难度会根据年龄段调整，并记住您这次的选择。",
      ageRequired: "请先选择年龄段，再开始测试。",
      ageShown: "年龄段",
      ageNone: "未记录年龄段",
      ageCompare: "不同年龄段的分数不能直接比较。年龄分级没有经过临床验证。",
      figureRotate: "把上面的图形顺时针转 90 度（向右转四分之一圈），会变成下面哪一个？",
      start: "开始测试", history: "查看以往记录",
      eduTitle: "您一共上过几年学？（可不填）",
      eduNote: "这一项只显示在结果里，不会改变分数。",
      howTitle: "怎么做",
      how: ["每次只做一道题，看清说明后作答。", "有些题要用数字键盘输入答案，有些题要把钟的指针拨到指定时间。", "请在安静的地方，戴上平时用的眼镜。", "中途可以随时切换中文 / English。"],
      discTitle: "重要说明",
      disclaimer: "这是一个简单的自我练习，不是医学检查，也不能诊断任何疾病。分数没有经过临床验证，可能会受到疲劳、心情、视力、教育程度和是否熟悉手机的影响。无论得分高低，如果您或家人对记忆或思维有担心，请咨询医生。",
      privacy: "所有记录只保存在这部手机上，不会上传。",
      progress: function (i, n) { return "第 " + i + " 题 / 共 " + n + " 题"; },
      next: "下一题", done: "完成", confirm: "确定", undo: "退一步", clear: "清空", restart: "重新开始",
      sec: { visuospatial: "图形与顺序", naming: "认物品", memory: "记忆", attention: "注意力", language: "语言", abstraction: "找共同点", recall: "回忆", orientation: "时间与日期" },
      trailTitle: "请按顺序交替点数字和天干",
      trailHint: "从 1 开始，数字和天干轮流点，两者都按由先到后的顺序进行，点完所有格子。点错了可以按“退一步”。",
      trailRule: ["1", "甲", "2", "乙"], trailExample: "例如：",
      trailProgress: function (k, n) { return "你已点选（" + k + " / " + n + "）"; }, trailNone: "还没有点选",
      figureTitle: "下面哪一个图形和上面的一样？注意方向。",
      clockTitle: function (h, m) { return "请把时钟拨到 " + h + " 点" + (m === 0 ? "整" : " " + m + " 分"); },
      clockHint: "先选要拨的指针，再用手指拖动它；也可以直接点钟面上的位置。短而粗的是时针，长而细的是分针。拨好后点“确定”。",
      ageLabel: function (a) { return ({ "18-39": "18–39 岁", "40-49": "40–49 岁", "50-59": "50–59 岁", "60+": "60 岁及以上" })[a] || ""; },
      clockShift: function (h, m, d) {
        var tm = function (x, y) { return x + " 点" + (y === 0 ? "整" : " " + y + " 分"); };
        var abs = Math.abs(d);
        var dur = abs < 60 ? abs + " 分钟" : "1 小时 " + (abs - 60) + " 分钟";
        return "现在是 " + tm(h, m) + "。请把时钟拨到 " + dur + (d > 0 ? "以后" : "以前") + "的时间";
      },
      hourHand: "拨时针（短）", minuteHand: "拨分针（长）",
      namingTitle: "这是什么？请在心里说出它的名字。",
      namingShow: "想好了，看答案",
      namingAnswer: function (n) { return "答案是：" + n; },
      namingAsk: "您刚才想到的是这个名字吗？",
      namingYes: "是，我想对了", namingNo: "不是，我没想对",
      studyTitle: "请记住下面这些东西", studyHint: "仔细看，最后还会问您。看完后点“我记住了”。", studyBtn: "我记住了",
      fwdTitle: "记住这些数字，然后按同样的顺序输入",
      bwdTitle: "记住这些数字，然后按相反的顺序输入",
      watch: "请看数字", ready: "准备好了，开始",
      enterSame: "请按刚才的顺序输入数字", enterRev: "请按相反的顺序输入数字（从最后一个开始）",
      vigTitle: function (s) { return "看到 " + s + " 出现时，马上点下面的大按钮"; },
      vigHint: "其他图形出现时不要点。", vigStart: "开始", vigTap: "点这里！", vigWait: "准备…",
      serialTitle: function (s, k, n) { return "从 " + s + " 开始，每次减 " + k + "，一共减 " + (n || 5) + " 次"; },
      serialHint: "每次把减出来的得数输入进去，再点“确定”。",
      serialStep: function (i) { return "第 " + i + " 次"; },
      sentShow: "请记住这个句子", sentReady: "记住了，继续",
      sentTitle: "请按原来的顺序点词语，把句子拼回来", sentHint: "有些词语不是句子里的，不要点。点错了可以按“退一步”。",
      catTitle: function (g) { return "请点出所有的" + g; }, catHint: "点一下选中，再点一下取消。选好后点“完成”。",
      absTitle: "这两样东西有什么共同点？",
      delTitle: "还记得刚才让您记住的那些东西吗？", delHint: "请从下面的图里点出那些东西。点一下选中，再点一下取消。",
      selected: function (k) { return "已选 " + k + " 样"; },
      cueAsk: "要不要看一点提示？提示后才找到的东西不算分。", cueYes: "看提示", cueNo: "不用提示，结束回忆",
      cueTitle: "提示：原来的那些东西属于这些类别", cueHint: "可以根据提示再点几样，然后点“完成”。",
      o_year: "今年是哪一年？请用数字键盘输入。", o_month: "现在是几月？请输入月份的数字。", o_day: "今天是几号？请输入日期。",
      o_weekday: "今天是星期几？", o_season: "现在是什么季节？", o_daypart: "现在是一天中的哪个时段？",
      resultsTitle: "测试结果", overall: "总分",
      band: { steady: "整体表现看起来比较平稳。", mixed: "有些方面可能值得留意。", discuss: "有些方面可能值得和医生聊一聊。" },
      breakdown: "各方面表现",
      level: { steady: "平稳", mixed: "可留意", discuss: "可与医生讨论" },
      doctor: "无论得分高低，如果您或家人对记忆或思维有担心，请咨询医生。",
      eduShown: "上学年限", cuedNote: function (k) { return "回忆时用提示找到 " + k + " 样（不计分）。"; },
      again: "再测一次", backHome: "回到首页",
      historyTitle: "以往记录", noHistory: "还没有记录。", clearHistory: "清除所有记录",
      clearConfirm: "确定要清除所有记录吗？", yes: "确定清除", no: "取消",
      oldVersion: "旧版",
      quit: "退出测试", quitConfirm: "确定退出吗？这次的答案不会保存。"
    },
    en: {
      brand: "Memory Check", langBtn: "中文", title: "Memory Check",
      subtitle: "A cognitive exercise adults can do on their own phone, about 10–15 minutes. Everything is tap-based — no typing and no speaking needed.",
            ageTitle: "Choose your age group",
      ageNote: "The difficulty changes with your age group. Your choice will be remembered.",
      ageRequired: "Choose an age group before starting.",
      ageShown: "Age group",
      ageNone: "Age group not recorded",
      ageCompare: "Scores from different age groups cannot be compared directly. The age levels are not clinically validated.",
      figureRotate: "If the figure above is turned 90 degrees clockwise (a quarter turn to the right), which one below would it become?",
      start: "Start", history: "Past results",
      eduTitle: "How many years of school did you complete? (optional)",
      eduNote: "This is only shown on your results. It does not change the score.",
      howTitle: "How it works",
      how: ["One task per screen. Read the instructions, then answer.", "Some tasks use a number pad, and one asks you to set the hands of a clock.", "Find a quiet place and wear your usual glasses.", "You can switch English / 中文 at any time."],
      discTitle: "Important",
      disclaimer: "This is a simple self-exercise. It is not a medical test and cannot diagnose any condition. Scores are not clinically validated and can be affected by tiredness, mood, vision, education, and how familiar you are with phones. Whatever the score, if you or your family are concerned about memory or thinking, please talk with a doctor.",
      privacy: "Results are saved only on this phone and are never uploaded.",
      progress: function (i, n) { return "Question " + i + " of " + n; },
      next: "Next", done: "Done", confirm: "Confirm", undo: "Undo", clear: "Clear", restart: "Start over",
      sec: { visuospatial: "Shapes & order", naming: "Naming", memory: "Memory", attention: "Attention", language: "Language", abstraction: "Common ideas", recall: "Recall", orientation: "Time & date" },
      trailTitle: "Tap the numbers and letters in alternating order",
      trailHint: "Start with 1 and alternate between numbers and letters, moving forward through both, until you have tapped every button. If you make a mistake, tap “Undo”.",
      trailRule: ["1", "A", "2", "B"], trailExample: "For example: ",
      trailProgress: function (k, n) { return "Your taps so far (" + k + " / " + n + ")"; }, trailNone: "Nothing tapped yet",
      figureTitle: "Which figure below is the same as the one above? Watch the direction.",
      clockTitle: function (h, m) { return "Set the clock to " + h + ":" + (m < 10 ? "0" + m : m); },
      clockHint: "Choose which hand to move, then drag it with your finger, or tap a spot on the clock face. The short, thick hand is the hour hand; the long, thin hand is the minute hand. Tap “Confirm” when done.",
      ageLabel: function (a) { return ({ "18-39": "18–39", "40-49": "40–49", "50-59": "50–59", "60+": "60 or older" })[a] || ""; },
      clockShift: function (h, m, d) {
        var abs = Math.abs(d);
        var dur = abs < 60 ? abs + " minutes" : "1 hour and " + (abs - 60) + " minutes";
        return "It is " + h + ":" + (m < 10 ? "0" + m : m) + ". Set the clock to " + dur + (d > 0 ? " later" : " earlier");
      },
      hourHand: "Move hour hand (short)", minuteHand: "Move minute hand (long)",
      namingTitle: "What is this? Think of its name.",
      namingShow: "I've thought of it — show the answer",
      namingAnswer: function (n) { return "The answer is: " + n; },
      namingAsk: "Is that the name you thought of?",
      namingYes: "Yes, I got it right", namingNo: "No, I didn't",
      studyTitle: "Please remember these things", studyHint: "Look carefully — you will be asked about them at the end. Then tap “I remember”.", studyBtn: "I remember",
      fwdTitle: "Remember these numbers, then enter them in the same order",
      bwdTitle: "Remember these numbers, then enter them in reverse order",
      watch: "Watch the numbers", ready: "I'm ready — start",
      enterSame: "Enter the numbers in the same order", enterRev: "Enter the numbers in reverse order (starting from the last one)",
      vigTitle: function (s) { return "Whenever " + s + " appears, tap the big button right away"; },
      vigHint: "Do not tap for any other shape.", vigStart: "Start", vigTap: "Tap here!", vigWait: "Get ready…",
      serialTitle: function (s, k, n) { return "Start at " + s + " and subtract " + k + " each time, " + (n || 5) + " times"; },
      serialHint: "Enter each answer on the number pad, then tap “Confirm”.",
      serialStep: function (i) { return "Subtraction " + i; },
      sentShow: "Please remember this sentence", sentReady: "I remember it — continue",
      sentTitle: "Put the sentence back together by tapping the words in order", sentHint: "Some words are not from the sentence — don't tap those. If you make a mistake, tap “Undo”.",
      catTitle: function (g) { return "Tap every picture that shows " + g; }, catHint: "Tap to select, tap again to unselect. Then tap “Done”.",
      absTitle: "What do these two things have in common?",
      delTitle: "Do you remember the things you were asked to remember?", delHint: "Tap those things in the pictures below. Tap to select, tap again to unselect.",
      selected: function (k) { return k + " selected"; },
      cueAsk: "Would you like a hint? Things found only after a hint don't earn points.", cueYes: "Show a hint", cueNo: "No hint — finish recall",
      cueTitle: "Hint: the original things belong to these categories", cueHint: "Use the hint to tap more things, then tap “Done”.",
      o_year: "What year is it now? Enter it on the number pad.", o_month: "What month is it now? Enter the month as a number.", o_day: "What is today's date (day of the month)? Enter the number.",
      o_weekday: "What day of the week is it today?", o_season: "What season is it now?", o_daypart: "What part of the day is it now?",
      resultsTitle: "Your results", overall: "Overall score",
      band: { steady: "Overall, things look steady.", mixed: "Some areas may be worth keeping an eye on.", discuss: "Some areas may be worth discussing with a doctor." },
      breakdown: "By area",
      level: { steady: "Steady", mixed: "Keep an eye on", discuss: "Worth discussing" },
      doctor: "Whatever the score, if you or your family are concerned about memory or thinking, please talk with a doctor.",
      eduShown: "Years of school", cuedNote: function (k) { return k + " item(s) were found with a hint during recall (not scored)."; },
      again: "Try again", backHome: "Home",
      historyTitle: "Past results", noHistory: "No results yet.", clearHistory: "Clear all results",
      clearConfirm: "Clear all saved results?", yes: "Yes, clear", no: "Cancel",
      oldVersion: "earlier version",
      quit: "Leave test", quitConfirm: "Leave the test? Answers from this try will not be saved."
    }
  };

  var lang = loadLang();
  var state = { ageGroup: null, screen: "home", session: null, answers: [], pos: 0, result: null, confirmClear: false, confirmQuit: false, education: null, ui: {} };
  var timers = [];

  function loadLang() {
    try { var s = localStorage.getItem(LANG_KEY); if (s === "zh" || s === "en") return s; } catch (e) {}
    var nav = (navigator.languages && navigator.languages[0]) || navigator.language || "";
    return L.detectLang(nav);
  }
  function t() { return T[lang]; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function nameOf(o) { return lang === "zh" ? o.zh : o.en; }
  function clearTimers() { timers.forEach(function (id) { clearTimeout(id); clearInterval(id); }); timers = []; }
  function later(fn, ms) { var id = setTimeout(fn, FAST ? Math.min(ms, 60) : ms); timers.push(id); return id; }

  function readHistory() {
    try { var v = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }
  function writeHistory(h) { try { localStorage.setItem(HISTORY_KEY, JSON.stringify(h)); } catch (e) {} }

  // ---------- drawing ----------
  function partSvg(p) {
    var type = p[0], cx = p[1], cy = p[2], size = p[3], rot = p[4] || 0;
    var h = size / 2, body;
    switch (type) {
      case "square": body = '<rect x="' + (cx - h) + '" y="' + (cy - h) + '" width="' + size + '" height="' + size + '"/>'; break;
      case "rect": body = '<rect x="' + (cx - size / 2) + '" y="' + (cy - size * 1.4) + '" width="' + size + '" height="' + (size * 2.8) + '"/>'; break;
      case "circle": body = '<circle cx="' + cx + '" cy="' + cy + '" r="' + h + '"/>'; break;
      case "triangle": body = '<polygon points="' + cx + "," + (cy - h) + " " + (cx + h) + "," + (cy + h) + " " + (cx - h) + "," + (cy + h) + '"/>'; break;
      case "trapezoid": body = '<polygon points="' + (cx - h * 0.7) + "," + (cy - h * 0.5) + " " + (cx + h * 0.7) + "," + (cy - h * 0.5) + " " + (cx + h) + "," + (cy + h * 0.5) + " " + (cx - h) + "," + (cy + h * 0.5) + '"/>'; break;
      case "arrow": body = '<polygon points="' + cx + "," + (cy - h) + " " + (cx + h) + "," + (cy + h * 0.1) + " " + (cx + h * 0.4) + "," + (cy + h * 0.1) + " " + (cx + h * 0.4) + "," + (cy + h) + " " + (cx - h * 0.4) + "," + (cy + h) + " " + (cx - h * 0.4) + "," + (cy + h * 0.1) + " " + (cx - h) + "," + (cy + h * 0.1) + '"/>'; break;
      default: body = "";
    }
    return rot ? '<g transform="rotate(' + rot + " " + cx + " " + cy + ')">' + body + "</g>" : body;
  }
  function figureSvg(id, mirror) {
    var f = L.FIGURES.filter(function (x) { return x.id === id; })[0];
    if (!f) return "";
    var inner = f.parts.map(partSvg).join("");
    var tr = mirror ? ' transform="translate(100 0) scale(-1 1)"' : "";
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="#1d4ed8" stroke="#1e3a8a" stroke-width="2.5" stroke-linejoin="round"' + tr + ">" + inner + "</g></svg>";
  }

  function gridSvg(cells, n) {
    var size = 84 / n;
    var out = '<svg viewBox="0 0 100 100" class="grid-pattern" aria-hidden="true">';
    for (var i = 0; i < n * n; i++) {
      var on = cells.indexOf(i) !== -1;
      out += '<rect x="' + (8 + (i % n) * size).toFixed(2) + '" y="' + (8 + Math.floor(i / n) * size).toFixed(2) + '" width="' + size.toFixed(2) + '" height="' + size.toFixed(2) + '" fill="' + (on ? "#1d4ed8" : "#ffffff") + '" stroke="#374151" stroke-width="1.5"/>';
    }
    return out + "</svg>";
  }

  function clockSvg(hourPos, minutePos, active) {
    // hourPos: 0..23 in 15-degree steps; minutePos: 0..11 in 30-degree steps (0 = 12 o'clock)
    var s = '<svg viewBox="0 0 200 200" class="clock-svg" id="clockSvg" role="img" aria-label="clock" style="touch-action:none">';
    s += '<circle cx="100" cy="100" r="94" fill="#fff" stroke="#111827" stroke-width="6"/>';
    for (var k = 0; k < 60; k++) {
      var ta = (k * 6 - 90) * Math.PI / 180;
      var r1 = k % 5 === 0 ? 80 : 84;
      s += '<line x1="' + (100 + r1 * Math.cos(ta)).toFixed(1) + '" y1="' + (100 + r1 * Math.sin(ta)).toFixed(1) + '" x2="' + (100 + 88 * Math.cos(ta)).toFixed(1) + '" y2="' + (100 + 88 * Math.sin(ta)).toFixed(1) + '" stroke="#374151" stroke-width="' + (k % 5 === 0 ? 3 : 1.5) + '"/>';
    }
    for (var i = 1; i <= 12; i++) {
      var a = (i * 30 - 90) * Math.PI / 180;
      s += '<text x="' + (100 + 66 * Math.cos(a)).toFixed(1) + '" y="' + (100 + 66 * Math.sin(a) + 8).toFixed(1) + '" text-anchor="middle" font-size="24" font-weight="700" fill="#111827">' + i + "</text>";
    }
    function hand(pos, step, len, width, color, isActive) {
      if (pos == null) return "";
      var ang = (pos * step - 90) * Math.PI / 180;
      var x = 100 + len * Math.cos(ang), y = 100 + len * Math.sin(ang);
      return (isActive ? '<line x1="100" y1="100" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="#fbbf24" stroke-width="' + (width + 10) + '" stroke-linecap="round"/>' : "") +
        '<line x1="100" y1="100" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="' + color + '" stroke-width="' + width + '" stroke-linecap="round"/>';
    }
    // draw inactive first
    if (active === "hour") {
      s += hand(minutePos, 30, 62, 5, "#1d4ed8", false) + hand(hourPos, 15, 40, 10, "#111827", true);
    } else {
      s += hand(hourPos, 15, 40, 10, "#111827", false) + hand(minutePos, 30, 62, 5, "#1d4ed8", true);
    }
    s += '<circle cx="100" cy="100" r="6" fill="#111827"/></svg>';
    return s;
  }

  function padHtml(value, maxLen) {
    var h = '<div class="pad-display" aria-live="polite">' + (value ? esc(value) : "&nbsp;") + '</div><div class="pad">';
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "del", "0", "ok"].forEach(function (k) {
      if (k === "del") h += '<button type="button" class="pad-key fn" data-key="del" aria-label="delete">⌫</button>';
      else if (k === "ok") h += '<button type="button" class="pad-key ok" data-key="ok"' + (value ? "" : " disabled") + ">" + esc(t().confirm) + "</button>";
      else h += '<button type="button" class="pad-key" data-key="' + k + '">' + k + "</button>";
    });
    return h + "</div>";
  }

  // ---------- rendering ----------
  var app = document.getElementById("app");
  var langBtn = document.getElementById("langBtn");
  var brand = document.getElementById("brand");

  function disclaimerHtml() {
    return '<div class="disclaimer"><strong>' + esc(t().discTitle) + "</strong>" + esc(t().disclaimer) + "</div>";
  }
  function eduLabel(id) {
    var e = EDU.filter(function (x) { return x.id === id; })[0];
    return e ? (lang === "zh" ? e.zh : e.en) : "";
  }

  function renderHome() {
    var s = t();
    var h = "<h1>" + esc(s.title) + '</h1><p class="lead">' + esc(s.subtitle) + "</p>";
    h += '<div class="card age-card"><strong>' + esc(s.ageTitle) + '</strong><div class="choices two age-choices">';
    L.AGE_GROUPS.forEach(function (a) {
      h += '<button type="button" class="choice' + (state.ageGroup === a ? " selected" : "") + '" data-age="' + a + '" aria-pressed="' + (state.ageGroup === a) + '">' + esc(s.ageLabel(a)) + "</button>";
    });
    h += '</div><p class="note">' + esc(s.ageNote) + "</p></div>";
    h += '<div class="card"><strong>' + esc(s.howTitle) + "</strong><ul>" + s.how.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div>";
    h += '<div class="card"><strong>' + esc(s.eduTitle) + '</strong><div class="choices two edu">';
    EDU.forEach(function (e) {
      h += '<button type="button" class="choice' + (state.education === e.id ? " selected" : "") + '" data-edu="' + e.id + '" aria-pressed="' + (state.education === e.id) + '">' + esc(lang === "zh" ? e.zh : e.en) + "</button>";
    });
    h += '</div><p class="note">' + esc(s.eduNote) + "</p></div>";
    h += disclaimerHtml();
    h += '<p class="note">' + esc(s.privacy) + "</p>";
    if (!state.ageGroup) h += '<p class="note age-required">' + esc(s.ageRequired) + "</p>";
    h += '<button type="button" class="btn" data-act="start"' + (state.ageGroup ? "" : " disabled") + '>' + esc(s.start) + "</button>";
    h += '<button type="button" class="btn secondary" data-act="history">' + esc(s.history) + "</button>";
    app.innerHTML = h;
  }

  function progressHtml(i, n) {
    var pct = Math.round((i / n) * 100);
    return '<div class="progress-wrap"><div class="progress-label"><span>' + esc(t().progress(i + 1, n)) + "</span></div>" +
      '<div class="progress" aria-hidden="true"><span style="width:' + pct + '%"></span></div></div>';
  }
  function choiceBtn(value, inner, selected, attr) {
    return '<button type="button" class="choice' + (selected ? " selected" : "") + '" ' + (attr || "data-choice") + '="' + esc(value) + '" aria-pressed="' + (selected ? "true" : "false") + '">' + inner + "</button>";
  }
  function objTile(id, selected) {
    var o = L.objById(id);
    return choiceBtn(id, '<span class="emoji">' + o.e + '</span><span class="small">' + esc(nameOf(o)) + "</span>", selected);
  }

  function renderStep() {
    var s = t();
    var steps = state.session.steps;
    var st = steps[state.pos];
    var a = state.answers[state.pos];
    var ui = state.ui;
    var h = progressHtml(state.pos, steps.length);
    var secKey = st.kind === "study" ? "memory" : st.domain;
    h += '<span class="section-tag">' + esc(s.sec[secKey]) + "</span>";

    if (st.kind === "trail") {
      var tapped = a || [];
      h += '<p class="prompt">' + esc(s.trailTitle) + "</p><p>" + esc(s.trailHint) + "</p>";
      h += '<div class="rule">' + esc(s.trailExample) + s.trailRule.map(esc).join(" → ") + " …</div>";
      var trailTaps = tapped.map(function (i) { var n = st.nodes[i]; return n.num != null ? String(n.num) : st.letters[lang][n.li]; });
      h += '<div class="trail-progress"><div>' + esc(s.trailProgress(tapped.length, st.order.length)) + '</div><div class="trail-taps">' + (trailTaps.length ? trailTaps.map(esc).join(" → ") : esc(s.trailNone)) + "</div></div>";
      h += '<div class="trail-grid">';
      st.nodes.forEach(function (n, i) {
        var k = tapped.indexOf(i);
        var label = n.num != null ? String(n.num) : st.letters[lang][n.li];
        h += '<button type="button" data-node="' + i + '" class="' + (k !== -1 ? "selected" : "") + '">' + esc(label) + (k !== -1 ? '<span class="order">' + (k + 1) + "</span>" : "") + "</button>";
      });
      h += "</div>";
      h += '<button type="button" class="btn secondary" data-act="undo"' + (tapped.length ? "" : " disabled") + ">" + esc(s.undo) + "</button>";
      h += '<button type="button" class="btn" data-act="next"' + (tapped.length >= st.order.length ? "" : " disabled") + ">" + esc(s.done) + "</button>";
    } else if (st.kind === "figure") {
      if (st.patterns) {
        h += '<p class="prompt">' + esc(st.turn ? s.figureRotate : s.figureTitle) + '</p><div class="shape-box">' + gridSvg(st.shown, st.gridSize) + '</div><div class="choices two">';
        st.options.forEach(function (o) { h += choiceBtn(o, gridSvg(st.patterns[o], st.gridSize), false); });
      } else {
      h += '<p class="prompt">' + esc(s.figureTitle) + '</p><div class="shape-box">' + figureSvg(st.target, st.mirror) + '</div><div class="choices two">';
      st.options.forEach(function (o) { h += choiceBtn(o, figureSvg(o, st.mirror), false); });
      }
      h += "</div>";
    } else if (st.kind === "clockset") {
      var c = a || { hourPos: null, minutePos: null };
      var active = ui.hand || "hour";
      h += '<p class="prompt">' + esc(st.delta ? s.clockShift(st.fromHour, st.fromMinute, st.delta) : s.clockTitle(st.hour, st.minute)) + "</p>";
      h += '<div class="choices two hands"><button type="button" class="choice' + (active === "hour" ? " selected" : "") + '" data-hand="hour">' + esc(s.hourHand) + '</button><button type="button" class="choice' + (active === "minute" ? " selected" : "") + '" data-hand="minute">' + esc(s.minuteHand) + "</button></div>";
      h += '<div class="clock-box">' + clockSvg(c.hourPos, c.minutePos, active) + "</div>";
      h += '<p class="note">' + esc(s.clockHint) + "</p>";
      h += '<button type="button" class="btn" data-act="next"' + (c.hourPos == null || c.minutePos == null ? " disabled" : "") + ">" + esc(s.confirm) + "</button>";
    } else if (st.kind === "naming") {
      var o = L.objById(st.target);
      h += '<p class="prompt">' + esc(s.namingTitle) + '</p><div class="big-emoji" role="img" aria-label="picture">' + o.e + "</div>";
      if (!ui.revealed) {
        h += '<button type="button" class="btn" data-act="reveal">' + esc(s.namingShow) + "</button>";
      } else {
        h += '<div class="card answer-card">' + esc(s.namingAnswer(nameOf(o))) + "</div><p class=\"prompt small-prompt\">" + esc(s.namingAsk) + "</p>";
        h += '<button type="button" class="btn" data-act="name-yes">' + esc(s.namingYes) + '</button><button type="button" class="btn secondary" data-act="name-no">' + esc(s.namingNo) + "</button>";
      }
    } else if (st.kind === "study") {
      h += '<p class="prompt">' + esc(s.studyTitle) + '</p><p>' + esc(s.studyHint) + '</p><div class="study">';
      st.targets.forEach(function (id, k) {
        var ob = L.objById(id);
        h += '<div class="item' + (k === st.targets.length - 1 && st.targets.length % 2 === 1 ? " wide" : "") + '"><div class="emoji">' + ob.e + '</div><div class="name">' + esc(nameOf(ob)) + "</div></div>";
      });
      h += '</div><button type="button" class="btn" data-act="next">' + esc(s.studyBtn) + "</button>";
    } else if (st.kind === "digitspan") {
      var fwd = st.mode === "forward";
      h += '<p class="prompt">' + esc(fwd ? s.fwdTitle : s.bwdTitle) + "</p>";
      if (ui.phase !== "enter") {
        h += '<div class="digit-stage">' + (ui.phase === "show" ? esc(ui.digit) : (ui.phase === "blank" ? "" : esc(s.watch))) + "</div>";
        if (!ui.phase || ui.phase === "ready") h += '<button type="button" class="btn" data-act="digit-start">' + esc(s.ready) + "</button>";
      } else {
        h += "<p>" + esc(fwd ? s.enterSame : s.enterRev) + "</p>";
        h += padHtml(ui.entry || "");
      }
    } else if (st.kind === "vigilance") {
      h += '<p class="prompt">' + esc(s.vigTitle(st.target)) + "</p><p>" + esc(s.vigHint) + "</p>";
      if (!ui.phase || ui.phase === "ready") {
        h += '<div class="digit-stage">' + esc(st.target) + '</div><button type="button" class="btn" data-act="vig-start">' + esc(s.vigStart) + "</button>";
      } else {
        var sym = ui.phase === "run" && ui.idx >= 0 ? st.stream[ui.idx] : "";
        h += '<div class="digit-stage">' + esc(sym) + "</div>";
        h += '<button type="button" class="vig-btn' + (ui.flash ? " flash" : "") + '" data-act="vig-tap"' + (ui.phase === "run" ? "" : " disabled") + ">" + esc(s.vigTap) + "</button>";
        h += '<div class="counter">' + (ui.phase === "run" ? (ui.idx + 1) + " / " + st.stream.length : esc(s.vigWait)) + "</div>";
      }
    } else if (st.kind === "serial") {
      var ent = a || [];
      h += '<p class="prompt">' + esc(s.serialTitle(st.start, st.step, st.count)) + "</p><p>" + esc(s.serialHint) + "</p>";
      h += '<div class="serial-row"><span class="start-num">' + st.start + "</span>" + ent.map(function (v) { return '<span class="arrow">→</span><span class="entered">' + esc(v) + "</span>"; }).join("") + (ent.length < st.count ? '<span class="arrow">→</span><span class="entered pending">' + esc(ui.entry || "?") + "</span>" : "") + "</div>";
      h += '<div class="counter">' + esc(s.serialStep(Math.min(ent.length + 1, st.count))) + "</div>";
      h += padHtml(ui.entry || "");
    } else if (st.kind === "sentence") {
      var words = st.words[lang];
      if (ui.phase !== "arrange") {
        h += '<p class="prompt">' + esc(s.sentShow) + '</p><div class="sentence-show">' + esc(words.join(lang === "zh" ? "" : " ")) + "</div>";
        h += '<button type="button" class="btn" data-act="sent-ready">' + esc(s.sentReady) + "</button>";
      } else {
        var placed = (a && a[lang]) || [];
        h += '<p class="prompt">' + esc(s.sentTitle) + "</p><p>" + esc(s.sentHint) + "</p>";
        h += '<div class="sentence-build">' + (placed.length ? placed.map(function (id) { var tl = st.tiles[lang].filter(function (x) { return x.id === id; })[0]; return '<span class="tile-placed">' + esc(tl.text) + "</span>"; }).join("") : "&nbsp;") + "</div>";
        h += '<div class="tiles">';
        st.tiles[lang].forEach(function (tl) {
          var used = placed.indexOf(tl.id) !== -1;
          h += '<button type="button" class="tile' + (used ? " used" : "") + '" data-tile="' + tl.id + '"' + (used ? " disabled" : "") + ">" + esc(tl.text) + "</button>";
        });
        h += "</div>";
        h += '<button type="button" class="btn secondary" data-act="undo"' + (placed.length ? "" : " disabled") + ">" + esc(s.undo) + "</button>";
        h += '<button type="button" class="btn" data-act="next"' + (placed.length ? "" : " disabled") + ">" + esc(s.done) + "</button>";
      }
    } else if (st.kind === "category") {
      var sel = a || [];
      h += '<p class="prompt">' + esc(s.catTitle(L.GROUPS[st.group][lang])) + "</p><p>" + esc(s.catHint) + "</p>";
      h += '<div class="counter">' + esc(s.selected(sel.length)) + '</div><div class="grid-obj three">';
      st.options.forEach(function (id) { h += objTile(id, sel.indexOf(id) !== -1); });
      h += '</div><button type="button" class="btn" data-act="next">' + esc(s.done) + "</button>";
    } else if (st.kind === "abstraction") {
      h += '<p class="prompt">' + esc(s.absTitle) + '</p><div class="pair">';
      st.pair.forEach(function (id) { var ob = L.objById(id); h += '<div class="pair-item"><div class="emoji">' + ob.e + '</div><div class="name">' + esc(nameOf(ob)) + "</div></div>"; });
      h += '</div><div class="choices ' + (st.custom ? "abstract-custom" : "two") + '">';
      st.options.forEach(function (g) { var lab = st.custom ? L.CONCEPTS[g] : L.GROUPS[g]; h += choiceBtn(g, esc(lab[lang]), false, null); });
      h += "</div>";
    } else if (st.kind === "delayed") {
      var d = a || { picked: [], cued: [] };
      var phase = ui.phase || "pick";
      if (phase === "pick") {
        h += '<p class="prompt">' + esc(s.delTitle) + "</p><p>" + esc(s.delHint) + "</p>";
        h += '<div class="counter">' + esc(s.selected(d.picked.length)) + '</div><div class="grid-obj three">';
        st.options.forEach(function (id) { h += objTile(id, d.picked.indexOf(id) !== -1); });
        h += '</div><button type="button" class="btn" data-act="del-done">' + esc(s.done) + "</button>";
      } else if (phase === "cueask") {
        h += '<p class="prompt">' + esc(s.cueAsk) + "</p>";
        h += '<button type="button" class="btn" data-act="cue-yes">' + esc(s.cueYes) + '</button><button type="button" class="btn secondary" data-act="cue-no">' + esc(s.cueNo) + "</button>";
      } else {
        var cats = st.targets.map(function (id) { var g = L.groupOf(id); return g ? L.GROUPS[g][lang] : ""; }).filter(Boolean);
        h += '<p class="prompt">' + esc(s.cueTitle) + '</p><div class="card cue-list">' + cats.map(function (c) { return "<div>• " + esc(c) + "</div>"; }).join("") + "</div><p>" + esc(s.cueHint) + "</p>";
        h += '<div class="grid-obj three">';
        st.options.forEach(function (id) {
          var inPicked = d.picked.indexOf(id) !== -1;
          var o = L.objById(id);
          h += '<button type="button" class="choice' + (inPicked ? " locked" : "") + (d.cued.indexOf(id) !== -1 ? " selected" : "") + '" data-choice="' + esc(id) + '"' + (inPicked ? " disabled" : "") + '><span class="emoji">' + o.e + '</span><span class="small">' + esc(nameOf(o)) + "</span></button>";
        });
        h += '</div><button type="button" class="btn" data-act="next">' + esc(s.done) + "</button>";
      }
    } else if (st.kind === "orient") {
      h += '<p class="prompt">' + esc(s["o_" + st.field]) + "</p>";
      if (st.input === "pad") {
        h += padHtml(ui.entry || "");
      } else {
        var labels = st.field === "weekday" ? L.WEEKDAYS[lang] : st.field === "season" ? L.SEASONS[lang] : L.DAYPARTS[lang];
        h += '<div class="choices two">';
        labels.forEach(function (lb, i) { h += choiceBtn(i, esc(lb), false); });
        h += "</div>";
      }
    }

    if (state.confirmQuit) {
      h += '<div class="card"><p>' + esc(s.quitConfirm) + '</p><button type="button" class="btn danger" data-act="quit-yes">' + esc(s.quit) + '</button><button type="button" class="btn secondary" data-act="quit-no">' + esc(s.no) + "</button></div>";
    } else {
      h += '<button type="button" class="btn secondary quit" data-act="quit">' + esc(s.quit) + "</button>";
    }
    app.innerHTML = h;
    if (st.kind === "clockset") bindClock();
  }

  function fmtDate(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "";
    if (lang === "zh") return d.getFullYear() + "年" + (d.getMonth() + 1) + "月" + d.getDate() + "日 " + pad(d.getHours()) + ":" + pad(d.getMinutes());
    return d.toLocaleString("en-US", { year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function domainRows(domains) {
    var s = t();
    return L.DOMAINS.filter(function (d) { return domains && domains[d]; }).map(function (d) {
      var x = domains[d];
      var ratio = x.ratio != null ? x.ratio : (x.max ? x.earned / x.max : 0);
      var level = x.level || (ratio >= 0.8 ? "steady" : ratio >= 0.5 ? "mixed" : "discuss");
      var pct = Math.round(ratio * 100);
      return '<div class="domain-row"><div class="domain-head"><span>' + esc(s.sec[d] || d) + '</span><span>' + x.earned + " / " + x.max + '</span></div>' +
        '<div class="bar"><span style="width:' + pct + '%"></span></div><div class="lvl ' + level + '">' + esc(s.level[level]) + "</div></div>";
    }).join("");
  }

  function renderResults() {
    var s = t(), r = state.result;
    var h = "<h1>" + esc(s.resultsTitle) + "</h1>";
    h += '<div class="card"><div class="muted" style="text-align:center;font-weight:700">' + esc(s.overall) + '</div>';
    h += '<div class="score-big">' + r.total + " <small>/ " + r.max + "</small></div>";
    h += '<div class="band ' + r.band + '">' + esc(s.band[r.band]) + "</div>";
    if (state.session && state.session.ageGroup) h += '<p class="age-result">' + esc(s.ageShown) + (lang === "zh" ? "：" : ": ") + esc(s.ageLabel(state.session.ageGroup)) + '</p><p class="note" style="text-align:center">' + esc(s.ageCompare) + "</p>";
    if (state.education && state.education !== "skip") h += '<p class="note" style="text-align:center">' + esc(s.eduShown) + ": " + esc(eduLabel(state.education)) + "</p>";
    if (r.cued) h += '<p class="note" style="text-align:center">' + esc(s.cuedNote(r.cued)) + "</p>";
    h += "</div>";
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
        var max = e.max != null ? e.max : 29;
        var old = e.version !== 2;
        return '<li><div class="when">' + esc(fmtDate(e.date)) + (old ? ' <span class="tag-old">' + esc(s.oldVersion) + "</span>" : "") + "</div><div>" + esc(s.overall) + ": " + esc(e.total) + " / " + esc(max) + '</div><div class="lvl ' + esc(e.band || "") + '">' + esc(s.band[e.band] || "") + "</div>" +
          (e.ageGroup && s.ageLabel(e.ageGroup) ? '<div class="note">' + esc(s.ageShown) + (lang === "zh" ? "：" : ": ") + esc(s.ageLabel(e.ageGroup)) + "</div>" : '<div class="note">' + esc(s.ageNone) + "</div>") +
          (e.education && e.education !== "skip" ? '<div class="note">' + esc(s.eduShown) + ": " + esc(eduLabel(e.education)) + "</div>" : "") + "</li>";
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

  // ---------- clock interaction ----------
  function bindClock() {
    var svg = document.getElementById("clockSvg");
    if (!svg || svg.dataset.bound) return;
    svg.dataset.bound = "1";
    var active = false, pid = null;
    function apply(ev) {
      var rect = svg.getBoundingClientRect();
      var x = ev.clientX - rect.left - rect.width / 2, y = ev.clientY - rect.top - rect.height / 2;
      if (Math.abs(x) < 4 && Math.abs(y) < 4) return;
      var deg = Math.atan2(y, x) * 180 / Math.PI + 90;
      if (deg < 0) deg += 360;
      var st = state.session && state.session.steps[state.pos];
      if (!st || st.kind !== "clockset") return;
      var prev = state.answers[state.pos] || { hourPos: null, minutePos: null };
      var c = { hourPos: prev.hourPos, minutePos: prev.minutePos };
      var hand = state.ui.hand || "hour";
      if (hand === "hour") c.hourPos = Math.round(deg / 15) % 24;
      else c.minutePos = Math.round(deg / 30) % 12;
      state.answers[state.pos] = c;
      // redraw in place so an ongoing drag keeps working
      var tmp = document.createElement("div");
      tmp.innerHTML = clockSvg(c.hourPos, c.minutePos, hand);
      var fresh = tmp.firstChild;
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      while (fresh.firstChild) svg.appendChild(fresh.firstChild);
      var btn = app.querySelector('[data-act="next"]');
      if (btn) btn.disabled = c.hourPos == null || c.minutePos == null;
    }
    svg.addEventListener("pointerdown", function (ev) {
      active = true; pid = ev.pointerId;
      try { svg.setPointerCapture(pid); } catch (e) {}
      ev.preventDefault();
      apply(ev);
    });
    svg.addEventListener("pointermove", function (ev) { if (active) { ev.preventDefault(); apply(ev); } });
    function stop() { active = false; }
    svg.addEventListener("pointerup", stop);
    svg.addEventListener("pointercancel", stop);
  }

  // ---------- flow ----------
  function startTest() {
    if (!state.ageGroup || L.AGE_GROUPS.indexOf(state.ageGroup) === -1) { state.screen = "home"; render(); return; }
    clearTimers();
    state.session = L.generateSession({ ageGroup: state.ageGroup });
    state.answers = state.session.steps.map(function () { return undefined; });
    state.pos = 0;
    state.result = null;
    state.confirmQuit = false;
    state.ui = {};
    state.screen = "step";
    render();
  }

  function finishTest() {
    clearTimers();
    var r = L.scoreSession(state.session, state.answers, lang);
    var del = state.answers[15];
    r.cued = del && del.cued ? del.cued.filter(function (id) { return state.session.targets.indexOf(id) !== -1; }).length : 0;
    state.result = r;
    var hist = readHistory();
    var doms = {};
    L.DOMAINS.forEach(function (d) { doms[d] = { earned: r.domains[d].earned, max: r.domains[d].max }; });
    hist.push({ version: 2, date: new Date().toISOString(), total: r.total, max: r.max, band: r.band, domains: doms, seed: state.session.seed, education: state.education || null, ageGroup: state.session.ageGroup, lang: lang });
    if (hist.length > 100) hist = hist.slice(hist.length - 100);
    writeHistory(hist);
    state.screen = "results";
    render();
  }

  function goNext() {
    clearTimers();
    state.ui = {};
    if (state.pos < state.session.steps.length - 1) { state.pos++; render(); }
    else finishTest();
  }

  function runDigits(st) {
    var i = 0;
    state.ui.phase = "show";
    function showOne() {
      if (i >= st.digits.length) { state.ui.phase = "enter"; state.ui.entry = ""; render(); return; }
      state.ui.phase = "show"; state.ui.digit = st.digits[i]; render();
      later(function () {
        state.ui.phase = "blank"; render();
        i++;
        later(showOne, 300);
      }, st.displayMs || 1000);
    }
    showOne();
  }

  function runVigilance(st) {
    state.ui.phase = "wait"; state.ui.idx = -1; state.answers[state.pos] = [];
    render();
    later(function () {
      var i = 0;
      function tick() {
        if (i >= st.stream.length) { goNext(); return; }
        state.ui.phase = "run"; state.ui.idx = i; state.ui.flash = false; render();
        i++;
        later(tick, st.intervalMs);
      }
      tick();
    }, 1200);
  }

  function padKey(k) {
    var st = state.session.steps[state.pos];
    var entry = state.ui.entry || "";
    var maxLen = st.kind === "orient" && st.field === "year" ? 4 : st.kind === "digitspan" ? st.digits.length : 3;
    if (k === "del") { state.ui.entry = entry.slice(0, -1); return render(); }
    if (k === "ok") {
      if (!entry) return;
      if (st.kind === "digitspan") { state.answers[state.pos] = entry.split("").map(Number); return goNext(); }
      if (st.kind === "orient") { state.answers[state.pos] = Number(entry); return goNext(); }
      if (st.kind === "serial") {
        var ent = (state.answers[state.pos] || []).concat([Number(entry)]);
        state.answers[state.pos] = ent;
        state.ui.entry = "";
        if (ent.length >= st.count) return goNext();
        return render();
      }
      return;
    }
    if (entry.length < maxLen) state.ui.entry = entry + k;
    render();
  }

  app.addEventListener("click", function (ev) {
    var el = ev.target.closest("button");
    if (!el || !app.contains(el) || el.disabled) return;
    var act = el.getAttribute("data-act");
    if (el.hasAttribute("data-age")) {
      var chosenAge = el.getAttribute("data-age");
      if (L.AGE_GROUPS.indexOf(chosenAge) !== -1) {
        state.ageGroup = chosenAge;
        try { localStorage.setItem("memoryCheck.ageGroup", chosenAge); } catch (e) {}
      }
      var y = window.scrollY;
      render();
      window.scrollTo(0, y);
      return;
    }
    if (el.hasAttribute("data-edu")) { var e = el.getAttribute("data-edu"); state.education = state.education === e ? null : e; return render(); }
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
    if (act === "quit-yes") { clearTimers(); state.confirmQuit = false; state.session = null; state.screen = "home"; return render(); }
    if (act === "next") return goNext();

    if (act === "undo") {
      if (st.kind === "trail") { state.answers[state.pos] = (state.answers[state.pos] || []).slice(0, -1); return render(); }
      if (st.kind === "sentence") {
        var cur = state.answers[state.pos] || { en: [], zh: [] };
        var cp = { en: cur.en.slice(0, -1), zh: cur.zh.slice(0, -1) };
        state.answers[state.pos] = cp; return render();
      }
    }
    if (act === "reveal") { state.ui.revealed = true; return render(); }
    if (act === "name-yes" || act === "name-no") { state.answers[state.pos] = { correct: act === "name-yes" }; return goNext(); }
    if (act === "digit-start") return runDigits(st);
    if (act === "vig-start") return runVigilance(st);
    if (act === "vig-tap") {
      if (state.ui.phase !== "run") return;
      var taps = (state.answers[state.pos] || []).slice();
      if (taps.indexOf(state.ui.idx) === -1) taps.push(state.ui.idx);
      state.answers[state.pos] = taps;
      state.ui.flash = true;
      el.classList.add("flash");
      return;
    }
    if (act === "sent-ready") { state.ui.phase = "arrange"; return render(); }
    if (act === "del-done") {
      var d = state.answers[state.pos] || { picked: [], cued: [] };
      state.answers[state.pos] = d;
            state.ui.phase = "cueask"; return render();
    }
    if (act === "cue-no") return goNext();
    if (act === "cue-yes") { state.ui.phase = "cue"; return render(); }

    if (el.hasAttribute("data-key")) return padKey(el.getAttribute("data-key"));
    if (el.hasAttribute("data-hand")) { state.ui.hand = el.getAttribute("data-hand"); return render(); }
    if (el.hasAttribute("data-node")) {
      var ni = Number(el.getAttribute("data-node"));
      var tp = (state.answers[state.pos] || []).slice();
      if (tp.indexOf(ni) === -1 && tp.length < st.order.length) tp.push(ni);
      state.answers[state.pos] = tp;
      return render();
    }
    if (el.hasAttribute("data-tile")) {
      var tid = el.getAttribute("data-tile");
      var ans = state.answers[state.pos] || { en: [], zh: [] };
      ans = { en: ans.en.slice(), zh: ans.zh.slice() };
      // place tile in both languages by matching position index
      var tile = st.tiles[lang].filter(function (x) { return x.id === tid; })[0];
      ans[lang].push(tid);
      state.answers[state.pos] = ans;
      return render();
    }
    if (el.hasAttribute("data-choice")) {
      var raw = el.getAttribute("data-choice");
      if (st.kind === "category") {
        var sel = (state.answers[state.pos] || []).slice();
        var k = sel.indexOf(raw);
        if (k === -1) sel.push(raw); else sel.splice(k, 1);
        state.answers[state.pos] = sel;
        return render();
      }
      if (st.kind === "delayed") {
        var dd = state.answers[state.pos] || { picked: [], cued: [] };
        dd = { picked: dd.picked.slice(), cued: dd.cued.slice() };
        var key = state.ui.phase === "cue" ? "cued" : "picked";
        var j = dd[key].indexOf(raw);
        if (j === -1) dd[key].push(raw); else dd[key].splice(j, 1);
        state.answers[state.pos] = dd;
        return render();
      }
      if (st.kind === "orient") { state.answers[state.pos] = Number(raw); return goNext(); }
      state.answers[state.pos] = raw;
      return goNext();
    }
  });

  langBtn.addEventListener("click", function () {
    lang = lang === "zh" ? "en" : "zh";
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
    render();
  });

  try {
    var savedAge = localStorage.getItem("memoryCheck.ageGroup");
    if (L.AGE_GROUPS.indexOf(savedAge) !== -1) state.ageGroup = savedAge;
  } catch (e) {}
  render();

  window.MemoryCheckApp = {
    getState: function () { return state; },
    getLang: function () { return lang; }
  };
})();
