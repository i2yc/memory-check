/* Memory Check / 记忆小测 v2 — pure logic (no DOM).
   Original tasks covering general cognitive areas. Not a clinical instrument and not copied from one. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.MemoryLogic = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var VERSION = 2;
  var DOMAINS = ["visuospatial", "naming", "attention", "language", "abstraction", "recall", "orientation"];

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, rng) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function pick(arr, rng) { return arr[Math.floor(rng() * arr.length)]; }
  function sample(arr, n, rng) { return shuffle(arr, rng).slice(0, n); }
  function range(n) { var r = []; for (var i = 0; i < n; i++) r.push(i); return r; }
  function ri(rng, lo, hi) { return lo + Math.floor(rng() * (hi - lo + 1)); }

  // Everyday objects shown as emoji.
  var OBJECTS = [
    { id: "apple", e: "🍎", zh: "苹果", en: "Apple" },
    { id: "key", e: "🔑", zh: "钥匙", en: "Key" },
    { id: "umbrella", e: "☂️", zh: "雨伞", en: "Umbrella" },
    { id: "bicycle", e: "🚲", zh: "自行车", en: "Bicycle" },
    { id: "clock", e: "⏰", zh: "闹钟", en: "Alarm clock" },
    { id: "glasses", e: "👓", zh: "眼镜", en: "Glasses" },
    { id: "shoe", e: "👟", zh: "鞋子", en: "Shoe" },
    { id: "book", e: "📖", zh: "书", en: "Book" },
    { id: "banana", e: "🍌", zh: "香蕉", en: "Banana" },
    { id: "scissors", e: "✂️", zh: "剪刀", en: "Scissors" },
    { id: "hat", e: "🎩", zh: "帽子", en: "Hat" },
    { id: "fish", e: "🐟", zh: "鱼", en: "Fish" },
    { id: "flower", e: "🌻", zh: "向日葵", en: "Sunflower" },
    { id: "cup", e: "☕", zh: "杯子", en: "Cup" },
    { id: "phone", e: "📱", zh: "手机", en: "Phone" },
    { id: "chair", e: "🪑", zh: "椅子", en: "Chair" },
    { id: "carrot", e: "🥕", zh: "胡萝卜", en: "Carrot" },
    { id: "guitar", e: "🎸", zh: "吉他", en: "Guitar" },
    { id: "candle", e: "🕯️", zh: "蜡烛", en: "Candle" },
    { id: "sock", e: "🧦", zh: "袜子", en: "Sock" },
    { id: "spoon", e: "🥄", zh: "勺子", en: "Spoon" },
    { id: "pencil", e: "✏️", zh: "铅笔", en: "Pencil" },
    { id: "cat", e: "🐱", zh: "猫", en: "Cat" },
    { id: "dog", e: "🐶", zh: "狗", en: "Dog" },
    { id: "car", e: "🚗", zh: "汽车", en: "Car" },
    { id: "house", e: "🏠", zh: "房子", en: "House" },
    { id: "tree", e: "🌳", zh: "树", en: "Tree" },
    { id: "moon", e: "🌙", zh: "月亮", en: "Moon" },
    { id: "star", e: "⭐", zh: "星星", en: "Star" },
    { id: "cake", e: "🎂", zh: "蛋糕", en: "Cake" },
    { id: "bread", e: "🍞", zh: "面包", en: "Bread" },
    { id: "egg", e: "🥚", zh: "鸡蛋", en: "Egg" },
    { id: "grapes", e: "🍇", zh: "葡萄", en: "Grapes" },
    { id: "watermelon", e: "🍉", zh: "西瓜", en: "Watermelon" },
    { id: "strawberry", e: "🍓", zh: "草莓", en: "Strawberry" },
    { id: "corn", e: "🌽", zh: "玉米", en: "Corn" },
    { id: "mushroom", e: "🍄", zh: "蘑菇", en: "Mushroom" },
    { id: "butterfly", e: "🦋", zh: "蝴蝶", en: "Butterfly" },
    { id: "bird", e: "🐦", zh: "鸟", en: "Bird" },
    { id: "rabbit", e: "🐰", zh: "兔子", en: "Rabbit" },
    { id: "turtle", e: "🐢", zh: "乌龟", en: "Turtle" },
    { id: "elephant", e: "🐘", zh: "大象", en: "Elephant" },
    { id: "train", e: "🚂", zh: "火车", en: "Train" },
    { id: "airplane", e: "✈️", zh: "飞机", en: "Airplane" },
    { id: "boat", e: "⛵", zh: "帆船", en: "Sailboat" },
    { id: "bus", e: "🚌", zh: "公交车", en: "Bus" },
    { id: "hammer", e: "🔨", zh: "锤子", en: "Hammer" },
    { id: "lock", e: "🔒", zh: "锁", en: "Lock" },
    { id: "bell", e: "🔔", zh: "铃铛", en: "Bell" },
    { id: "lamp", e: "💡", zh: "灯泡", en: "Light bulb" },
    { id: "camera", e: "📷", zh: "照相机", en: "Camera" },
    { id: "envelope", e: "✉️", zh: "信封", en: "Envelope" },
    { id: "gift", e: "🎁", zh: "礼物", en: "Gift" },
    { id: "balloon", e: "🎈", zh: "气球", en: "Balloon" },
    { id: "leaf", e: "🍃", zh: "叶子", en: "Leaf" },
    { id: "snowman", e: "⛄", zh: "雪人", en: "Snowman" },
    { id: "sun", e: "☀️", zh: "太阳", en: "Sun" },
    { id: "cloud", e: "☁️", zh: "云", en: "Cloud" },
    { id: "rainbow", e: "🌈", zh: "彩虹", en: "Rainbow" },
    { id: "bed", e: "🛏️", zh: "床", en: "Bed" },
    { id: "toothbrush", e: "🪥", zh: "牙刷", en: "Toothbrush" },
    { id: "comb", e: "🪮", zh: "梳子", en: "Comb" },
    { id: "mirror", e: "🪞", zh: "镜子", en: "Mirror" },
    { id: "teapot", e: "🫖", zh: "茶壶", en: "Teapot" },
    { id: "bowl", e: "🥣", zh: "碗", en: "Bowl" },
    { id: "chopsticks", e: "🥢", zh: "筷子", en: "Chopsticks" },
    { id: "fork", e: "🍴", zh: "叉子", en: "Fork" },
    { id: "pot", e: "🍲", zh: "锅", en: "Pot" },
    { id: "broom", e: "🧹", zh: "扫帚", en: "Broom" },
    { id: "bucket", e: "🪣", zh: "水桶", en: "Bucket" },
    { id: "ladder", e: "🪜", zh: "梯子", en: "Ladder" },
    { id: "magnet", e: "🧲", zh: "磁铁", en: "Magnet" },
    { id: "drum", e: "🥁", zh: "鼓", en: "Drum" },
    { id: "violin", e: "🎻", zh: "小提琴", en: "Violin" },
    { id: "trumpet", e: "🎺", zh: "喇叭", en: "Trumpet" },
    { id: "kite", e: "🪁", zh: "风筝", en: "Kite" },
    { id: "soccer", e: "⚽", zh: "足球", en: "Soccer ball" },
    { id: "basketball", e: "🏀", zh: "篮球", en: "Basketball" },
    { id: "ring", e: "💍", zh: "戒指", en: "Ring" },
    { id: "crown", e: "👑", zh: "皇冠", en: "Crown" },
    { id: "glove", e: "🧤", zh: "手套", en: "Gloves" },
    { id: "scarf", e: "🧣", zh: "围巾", en: "Scarf" },
    { id: "shirt", e: "👕", zh: "上衣", en: "Shirt" },
    { id: "pants", e: "👖", zh: "裤子", en: "Pants" },
    { id: "dress", e: "👗", zh: "连衣裙", en: "Dress" },
    { id: "boot", e: "👢", zh: "靴子", en: "Boot" },
    { id: "bag", e: "👜", zh: "手提包", en: "Handbag" },
    { id: "backpack", e: "🎒", zh: "背包", en: "Backpack" },
    { id: "suitcase", e: "🧳", zh: "行李箱", en: "Suitcase" },
    { id: "map", e: "🗺️", zh: "地图", en: "Map" },
    { id: "newspaper", e: "📰", zh: "报纸", en: "Newspaper" },
    { id: "calendar", e: "📅", zh: "日历", en: "Calendar" },
    { id: "hourglass", e: "⌛", zh: "沙漏", en: "Hourglass" },
    { id: "watch", e: "⌚", zh: "手表", en: "Watch" },
    { id: "tv", e: "📺", zh: "电视", en: "Television" },
    { id: "radio", e: "📻", zh: "收音机", en: "Radio" },
    { id: "computer", e: "💻", zh: "电脑", en: "Computer" },
    { id: "battery", e: "🔋", zh: "电池", en: "Battery" },
    { id: "flashlight", e: "🔦", zh: "手电筒", en: "Flashlight" },
    { id: "fire", e: "🔥", zh: "火", en: "Fire" },
    { id: "snowflake", e: "❄️", zh: "雪花", en: "Snowflake" },
    { id: "mountain", e: "⛰️", zh: "山", en: "Mountain" },
    { id: "cactus", e: "🌵", zh: "仙人掌", en: "Cactus" },
    { id: "rose", e: "🌹", zh: "玫瑰", en: "Rose" },
    { id: "tulip", e: "🌷", zh: "郁金香", en: "Tulip" },
    { id: "pear", e: "🍐", zh: "梨", en: "Pear" },
    { id: "peach", e: "🍑", zh: "桃子", en: "Peach" },
    { id: "cherry", e: "🍒", zh: "樱桃", en: "Cherries" },
    { id: "lemon", e: "🍋", zh: "柠檬", en: "Lemon" },
    { id: "orange", e: "🍊", zh: "橙子", en: "Orange" },
    { id: "pineapple", e: "🍍", zh: "菠萝", en: "Pineapple" },
    { id: "tomato", e: "🍅", zh: "番茄", en: "Tomato" },
    { id: "potato", e: "🥔", zh: "土豆", en: "Potato" },
    { id: "onion", e: "🧅", zh: "洋葱", en: "Onion" },
    { id: "pepper", e: "🌶️", zh: "辣椒", en: "Chili pepper" },
    { id: "cheese", e: "🧀", zh: "奶酪", en: "Cheese" },
    { id: "cookie", e: "🍪", zh: "饼干", en: "Cookie" },
    { id: "icecream", e: "🍦", zh: "冰淇淋", en: "Ice cream" },
    { id: "donut", e: "🍩", zh: "甜甜圈", en: "Donut" },
    { id: "pizza", e: "🍕", zh: "披萨", en: "Pizza" },
    { id: "noodles", e: "🍜", zh: "面条", en: "Noodles" },
    { id: "rice", e: "🍚", zh: "米饭", en: "Rice" },
    { id: "dumpling", e: "🥟", zh: "饺子", en: "Dumpling" },
    { id: "milk", e: "🥛", zh: "牛奶", en: "Milk" },
    { id: "tea", e: "🍵", zh: "茶", en: "Tea" },
    { id: "honey", e: "🍯", zh: "蜂蜜", en: "Honey" },
    { id: "salt", e: "🧂", zh: "盐", en: "Salt" },
    { id: "frog", e: "🐸", zh: "青蛙", en: "Frog" },
    { id: "monkey", e: "🐵", zh: "猴子", en: "Monkey" },
    { id: "panda", e: "🐼", zh: "熊猫", en: "Panda" },
    { id: "lion", e: "🦁", zh: "狮子", en: "Lion" },
    { id: "tiger", e: "🐯", zh: "老虎", en: "Tiger" },
    { id: "bear", e: "🐻", zh: "熊", en: "Bear" },
    { id: "horse", e: "🐴", zh: "马", en: "Horse" },
    { id: "cow", e: "🐮", zh: "牛", en: "Cow" },
    { id: "pig", e: "🐷", zh: "猪", en: "Pig" },
    { id: "sheep", e: "🐑", zh: "羊", en: "Sheep" },
    { id: "chicken", e: "🐔", zh: "鸡", en: "Chicken" },
    { id: "duck", e: "🦆", zh: "鸭子", en: "Duck" },
    { id: "owl", e: "🦉", zh: "猫头鹰", en: "Owl" },
    { id: "penguin", e: "🐧", zh: "企鹅", en: "Penguin" },
    { id: "snake", e: "🐍", zh: "蛇", en: "Snake" },
    { id: "snail", e: "🐌", zh: "蜗牛", en: "Snail" },
    { id: "bee", e: "🐝", zh: "蜜蜂", en: "Bee" },
    { id: "ant", e: "🐜", zh: "蚂蚁", en: "Ant" },
    { id: "spider", e: "🕷️", zh: "蜘蛛", en: "Spider" },
    { id: "crab", e: "🦀", zh: "螃蟹", en: "Crab" },
    { id: "whale", e: "🐳", zh: "鲸鱼", en: "Whale" },
    { id: "dolphin", e: "🐬", zh: "海豚", en: "Dolphin" },
    { id: "octopus", e: "🐙", zh: "章鱼", en: "Octopus" },
    { id: "rocket", e: "🚀", zh: "火箭", en: "Rocket" },
    { id: "helicopter", e: "🚁", zh: "直升机", en: "Helicopter" },
    { id: "tractor", e: "🚜", zh: "拖拉机", en: "Tractor" },
    { id: "ambulance", e: "🚑", zh: "救护车", en: "Ambulance" },
    { id: "trafficlight", e: "🚦", zh: "红绿灯", en: "Traffic light" },
    { id: "anchor", e: "⚓", zh: "锚", en: "Anchor" },
    { id: "tent", e: "⛺", zh: "帐篷", en: "Tent" },
    { id: "bridge", e: "🌉", zh: "桥", en: "Bridge" },
    { id: "hospital", e: "🏥", zh: "医院", en: "Hospital" },
    { id: "school", e: "🏫", zh: "学校", en: "School" },
    { id: "church", e: "⛪", zh: "教堂", en: "Church" },
    { id: "castle", e: "🏰", zh: "城堡", en: "Castle" },
    { id: "flag", e: "🚩", zh: "旗子", en: "Flag" },
    { id: "trophy", e: "🏆", zh: "奖杯", en: "Trophy" },
    { id: "medal", e: "🏅", zh: "奖牌", en: "Medal" },
    { id: "dice", e: "🎲", zh: "骰子", en: "Dice" },
    { id: "puzzle", e: "🧩", zh: "拼图", en: "Puzzle piece" },
    { id: "teddy", e: "🧸", zh: "泰迪熊", en: "Teddy bear" },
    { id: "paint", e: "🎨", zh: "调色板", en: "Paint palette" },
    { id: "microphone", e: "🎤", zh: "麦克风", en: "Microphone" },
    { id: "headphones", e: "🎧", zh: "耳机", en: "Headphones" },
    { id: "piano", e: "🎹", zh: "钢琴", en: "Piano" },
    { id: "saw", e: "🪚", zh: "锯子", en: "Saw" },
    { id: "wrench", e: "🔧", zh: "扳手", en: "Wrench" },
    { id: "screwdriver", e: "🪛", zh: "螺丝刀", en: "Screwdriver" },
    { id: "axe", e: "🪓", zh: "斧头", en: "Axe" },
    { id: "needle", e: "🪡", zh: "针", en: "Needle" },
    { id: "thread", e: "🧵", zh: "线", en: "Thread" },
    { id: "basket", e: "🧺", zh: "篮子", en: "Basket" },
    { id: "soap", e: "🧼", zh: "肥皂", en: "Soap" },
    { id: "toilet", e: "🚽", zh: "马桶", en: "Toilet" },
    { id: "bathtub", e: "🛁", zh: "浴缸", en: "Bathtub" },
    { id: "door", e: "🚪", zh: "门", en: "Door" },
    { id: "window", e: "🪟", zh: "窗户", en: "Window" },
    { id: "couch", e: "🛋️", zh: "沙发", en: "Sofa" },
    { id: "fan", e: "🪭", zh: "扇子", en: "Fan" },
    { id: "umbrella2", e: "🌂", zh: "收起的伞", en: "Closed umbrella" }
  ];
  // Drop near-duplicate umbrella so memory sets never contain two umbrellas.
  OBJECTS = OBJECTS.filter(function (o) { return o.id !== "umbrella2"; });

  function objById(id) {
    for (var i = 0; i < OBJECTS.length; i++) if (OBJECTS[i].id === id) return OBJECTS[i];
    return null;
  }

  var WEEKDAYS = {
    zh: ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"],
    en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
  };
  var SEASONS = { zh: ["春天", "夏天", "秋天", "冬天"], en: ["Spring", "Summer", "Autumn", "Winter"] };
  var DAYPARTS = { zh: ["早上", "下午", "晚上", "深夜"], en: ["Morning", "Afternoon", "Evening", "Night"] };
  function seasonOfMonth(m) {
    if (m >= 3 && m <= 5) return 0;
    if (m >= 6 && m <= 8) return 1;
    if (m >= 9 && m <= 11) return 2;
    return 3;
  }
  // 5-11 morning, 12-17 afternoon, 18-22 evening, 23-4 night
  function dayPartOfHour(h) {
    if (h >= 5 && h <= 11) return 0;
    if (h >= 12 && h <= 17) return 1;
    if (h >= 18 && h <= 22) return 2;
    return 3;
  }

  // Category groups used for memory items (so cue categories are meaningful), category tapping and abstraction.
  var GROUPS = {
    fruit: { zh: "水果", en: "fruit", ids: ["apple", "banana", "grapes", "pear", "peach", "cherry", "lemon", "orange", "pineapple", "strawberry", "watermelon"] },
    animal: { zh: "动物", en: "animals", ids: ["cat", "dog", "rabbit", "turtle", "elephant", "frog", "monkey", "panda", "lion", "tiger", "bear", "horse", "cow", "pig", "sheep", "chicken", "duck", "owl", "penguin"] },
    vehicle: { zh: "交通工具", en: "vehicles", ids: ["car", "train", "airplane", "boat", "bus", "bicycle", "rocket", "helicopter", "tractor", "ambulance"] },
    clothing: { zh: "穿戴的衣物", en: "clothing", ids: ["hat", "sock", "glove", "scarf", "shirt", "pants", "dress", "boot", "shoe"] },
    music: { zh: "乐器", en: "musical instruments", ids: ["guitar", "drum", "violin", "trumpet", "piano"] },
    tool: { zh: "工具", en: "tools", ids: ["hammer", "scissors", "saw", "wrench", "screwdriver", "axe"] },
    vegetable: { zh: "蔬菜", en: "vegetables", ids: ["carrot", "corn", "potato", "onion", "pepper", "tomato", "mushroom"] },
    kitchen: { zh: "餐具或厨具", en: "kitchen items", ids: ["spoon", "cup", "teapot", "bowl", "chopsticks", "fork", "pot"] },
    furniture: { zh: "家具", en: "furniture", ids: ["chair", "bed", "couch"] },
    sky: { zh: "天上的东西", en: "things in the sky", ids: ["moon", "star", "sun", "cloud", "rainbow", "snowflake"] },
    flower: { zh: "花", en: "flowers", ids: ["flower", "rose", "tulip"] },
    bag: { zh: "包", en: "bags", ids: ["bag", "backpack", "suitcase"] }
  };
  function groupOf(id) {
    for (var g in GROUPS) if (GROUPS[g].ids.indexOf(id) !== -1) return g;
    return null;
  }

  // ---------- 1. visuospatial / executive ----------
  function makeTrail(rng) {
    // Alternate numbers and letters: 1 - A - 2 - B - 3 - C - 4 - D (Chinese: 1 - 甲 - 2 - 乙 - 3 - 丙 - 4 - 丁)
    var nodes = [];
    var letters = { en: ["A", "B", "C", "D"], zh: ["甲", "乙", "丙", "丁"] };
    for (var i = 0; i < 4; i++) {
      nodes.push({ id: "n" + (i + 1), num: i + 1 });
      nodes.push({ id: "l" + i, li: i });
    }
    return { kind: "trail", domain: "visuospatial", nodes: shuffle(nodes, rng), order: nodes.map(function (n) { return n.id; }), letters: letters };
  }

  var FIGURES = [
    { id: "house", parts: [["square", 50, 66, 44, 0], ["triangle", 50, 28, 50, 0]] },
    { id: "lolly", parts: [["circle", 50, 34, 40, 0], ["rect", 50, 74, 10, 0]] },
    { id: "boat", parts: [["trapezoid", 50, 66, 70, 0], ["triangle", 56, 34, 40, 0]] },
    { id: "arrowsign", parts: [["rect", 50, 74, 10, 0], ["arrow", 50, 36, 56, 0]] },
    { id: "icecream", parts: [["triangle", 50, 68, 44, 180], ["circle", 50, 32, 40, 0]] },
    { id: "flag", parts: [["rect", 30, 50, 8, 0], ["triangle", 58, 30, 44, 90]] },
    { id: "snowman", parts: [["circle", 50, 68, 46, 0], ["circle", 50, 30, 30, 0]] },
    { id: "tree", parts: [["rect", 50, 80, 12, 0], ["triangle", 50, 42, 64, 0]] }
  ];
  function makeFigure(rng) {
    var chosen = sample(FIGURES, 4, rng);
    var target = chosen[0];
    var mirror = rng() < 0.5;
    return { kind: "figure", domain: "visuospatial", target: target.id, mirror: mirror, options: shuffle(chosen.map(function (f) { return f.id; }), rng), answer: target.id };
  }

  function makeClockSet(rng) {
    var hour = ri(rng, 1, 12);
    var minute = pick([0, 10, 15, 20, 30, 40, 45, 50], rng);
    return { kind: "clockset", domain: "visuospatial", hour: hour, minute: minute };
  }

  // ---------- 2. naming ----------
  // Less common, clearly drawn objects.
  var NAMING_POOL = ["elephant", "guitar", "umbrella", "scissors", "turtle", "butterfly", "candle", "anchor", "ladder", "camel_skip", "kangaroo_skip", "octopus", "snail", "helicopter", "hourglass", "magnet", "telescope_skip", "crown", "drum", "penguin", "cactus", "violin", "broom", "bucket", "saw", "axe", "kite", "trophy", "suitcase", "teapot", "mushroom", "pineapple", "owl", "crab", "whale", "tractor", "castle", "puzzle", "flashlight", "compass_skip"];
  function makeNaming(rng, exclude) {
    var pool = NAMING_POOL.filter(function (id) { return objById(id) && exclude.indexOf(id) === -1; });
    return sample(pool, 3, rng).map(function (id) { return { kind: "naming", domain: "naming", target: id }; });
  }

  // ---------- 3. memory ----------
  function makeMemory(rng) {
    // one item from each of 5 different groups so category cues are distinct
    var gkeys = sample(Object.keys(GROUPS).filter(function (g) { return GROUPS[g].ids.filter(objById).length >= 1; }), 5, rng);
    var targets = gkeys.map(function (g) { return pick(GROUPS[g].ids.filter(objById), rng); });
    targets = shuffle(targets, rng);
    return targets;
  }

  // ---------- 4. attention ----------
  function digits(rng, n) {
    var d = [];
    while (d.length < n) {
      var x = ri(rng, 1, 9);
      if (d.length && d[d.length - 1] === x) continue;
      d.push(x);
    }
    return d;
  }
  function makeAttention(rng) {
    var fwd = { kind: "digitspan", domain: "attention", mode: "forward", digits: digits(rng, 5) };
    fwd.answer = fwd.digits.slice();
    var bwd = { kind: "digitspan", domain: "attention", mode: "backward", digits: digits(rng, 4) };
    bwd.answer = bwd.digits.slice().reverse();

    // vigilance: stream of symbols; tap the big button whenever the target appears
    var symbols = shuffle(["★", "●", "▲", "■", "♥", "◆", "✚", "☾"], rng);
    var target = symbols[0];
    var others = symbols.slice(1);
    var len = 20, nT = 7;
    var pos = sample(range(len).filter(function (i) { return i > 0; }), nT, rng);
    var stream = [];
    for (var i = 0; i < len; i++) stream.push(pos.indexOf(i) !== -1 ? target : pick(others, rng));
    var vig = { kind: "vigilance", domain: "attention", stream: stream, target: target, targetPos: pos.slice().sort(function (a, b) { return a - b; }), intervalMs: 1100 };

    var start = ri(rng, 60, 100);
    var step = pick([3, 4, 6, 7], rng);
    var seq = [];
    for (var k = 1; k <= 5; k++) seq.push(start - k * step);
    var serial = { kind: "serial", domain: "attention", start: start, step: step, count: 5, answer: seq };
    return [fwd, bwd, vig, serial];
  }

  // ---------- 5. language ----------
  var SENTENCES = [
    { en: ["The", "little", "dog", "ran", "across", "the", "garden"], zh: ["小狗", "跑过", "花园"], den: ["cat", "quickly"], dzh: ["小猫", "慢慢"] },
    { en: ["Grandma", "baked", "a", "sweet", "cake", "on", "Sunday"], zh: ["奶奶", "星期天", "烤了", "蛋糕"], den: ["bread", "Monday"], dzh: ["爷爷", "面包"] },
    { en: ["We", "took", "the", "early", "train", "to", "the", "city"], zh: ["我们", "坐", "早班", "火车", "进城"], den: ["bus", "late"], dzh: ["汽车", "晚上"] },
    { en: ["The", "children", "played", "by", "the", "river", "after", "lunch"], zh: ["午饭后", "孩子们", "在", "河边", "玩耍"], den: ["dinner", "lake"], dzh: ["晚饭后", "湖边"] },
    { en: ["My", "neighbor", "grows", "red", "tomatoes", "every", "summer"], zh: ["邻居", "每年", "夏天", "种", "番茄"], den: ["winter", "potatoes"], dzh: ["冬天", "土豆"] }
  ];
  function makeSentence(rng) {
    var idx = ri(rng, 0, SENTENCES.length - 1);
    var s = SENTENCES[idx];
    function tiles(words, distract) {
      var all = words.map(function (w, i) { return { id: "w" + i, text: w, pos: i }; })
        .concat(distract.map(function (w, i) { return { id: "d" + i, text: w, pos: -1 }; }));
      // avoid duplicate tile texts
      return all;
    }
    var en = tiles(s.en, s.den), zh = tiles(s.zh, s.dzh);
    return { kind: "sentence", domain: "language", idx: idx, tiles: { en: shuffle(en, rng), zh: shuffle(zh, rng) }, words: { en: s.en, zh: s.zh } };
  }

  function makeCategory(rng, exclude) {
    // tap every picture that belongs to a category, from 16 pictures (5 targets)
    var g = pick(["animal", "fruit", "vehicle", "clothing"], rng);
    var tIds = sample(GROUPS[g].ids.filter(function (id) { return objById(id) && exclude.indexOf(id) === -1; }), 5, rng);
    var others = OBJECTS.map(function (o) { return o.id; }).filter(function (id) {
      return tIds.indexOf(id) === -1 && exclude.indexOf(id) === -1 && GROUPS[g].ids.indexOf(id) === -1;
    });
    var d = sample(others, 11, rng);
    return { kind: "category", domain: "language", group: g, targets: tIds, options: shuffle(tIds.concat(d), rng) };
  }

  // ---------- 6. abstraction ----------
  var ABSTRACT_CATS = ["fruit", "animal", "vehicle", "clothing", "music", "tool", "vegetable", "kitchen", "furniture", "sky", "flower", "bag"];
  function makeAbstraction(rng, exclude) {
    exclude = exclude || [];
    var gs = sample(ABSTRACT_CATS, 2, rng);
    return gs.map(function (g) {
      var pair = sample(GROUPS[g].ids.filter(function (id) { return objById(id) && exclude.indexOf(id) === -1; }), 2, rng);
      var distract = sample(ABSTRACT_CATS.filter(function (x) { return x !== g; }), 5, rng);
      return { kind: "abstraction", domain: "abstraction", group: g, pair: pair, options: shuffle([g].concat(distract), rng), answer: g };
    });
  }

  // ---------- 7. delayed recall ----------
  function makeDelayed(rng, targets) {
    var rest = OBJECTS.map(function (o) { return o.id; }).filter(function (id) { return targets.indexOf(id) === -1; });
    var d = sample(rest, 19, rng);
    return { kind: "delayed", domain: "recall", targets: targets, options: shuffle(targets.concat(d), rng) };
  }

  // ---------- 8. orientation ----------
  function makeOrientation(date) {
    var base = { domain: "orientation" };
    return [
      Object.assign({ kind: "orient", field: "year", input: "pad", answer: date.getFullYear() }, base),
      Object.assign({ kind: "orient", field: "month", input: "pad", answer: date.getMonth() + 1 }, base),
      Object.assign({ kind: "orient", field: "day", input: "pad", answer: date.getDate() }, base),
      Object.assign({ kind: "orient", field: "weekday", input: "choice", answer: date.getDay() }, base),
      Object.assign({ kind: "orient", field: "season", input: "choice", answer: seasonOfMonth(date.getMonth() + 1) }, base),
      Object.assign({ kind: "orient", field: "daypart", input: "choice", answer: dayPartOfHour(date.getHours()) }, base)
    ];
  }


  // ---------- age levels ----------
  // Level 0 (60+) keeps the original tasks unchanged. Higher levels are progressively harder.
  var AGE_GROUPS = ["18-39", "40-49", "50-59", "60+"];
  var AGE_LEVEL = { "60+": 0, "50-59": 1, "40-49": 2, "18-39": 3 };
  var AGE_CONFIG = [
    { trail: 4, memory: 5, recallDistractors: 19, relatedDistractors: 0, forward: 5, backward: 4, digitMs: 1000, vigLen: 20, vigTargets: 7, vigMs: 1100, serialCount: 5 },
    { trail: 5, memory: 6, recallDistractors: 21, relatedDistractors: 6, forward: 6, backward: 5, digitMs: 950, vigLen: 24, vigTargets: 8, vigMs: 950, serialCount: 5 },
    { trail: 6, memory: 7, recallDistractors: 23, relatedDistractors: 10, forward: 7, backward: 6, digitMs: 900, vigLen: 28, vigTargets: 9, vigMs: 800, serialCount: 6 },
    { trail: 7, memory: 8, recallDistractors: 25, relatedDistractors: 14, forward: 8, backward: 7, digitMs: 850, vigLen: 32, vigTargets: 10, vigMs: 650, serialCount: 7 }
  ];

  var HARD_SENTENCES = [
    null,
    [
      {"en": "Our uncle planted three yellow flowers beside the old fence", "zh": "叔叔/在/旧篱笆/旁边/种了/三朵/黄花", "den": "aunt/red/purple", "dzh": "阿姨/红色/大树"},
      {"en": "Grandfather carried a basket of fresh pears into the kitchen", "zh": "爷爷/把/一篮/新鲜的/梨/拿进了/厨房", "den": "sister/apples/bedroom", "dzh": "妹妹/苹果/卧室"},
      {"en": "The little white bird rested quietly on a tall branch", "zh": "日落前/那只/白色的/小鸟/停在/高高的/树枝上", "den": "black/morning/window", "dzh": "黑色/清晨/窗户"},
    ],
    [
      {"en": "After the rain stopped my cousin walked slowly toward the village market", "zh": "雨停以后/我的/表哥/一个人/慢慢地/走向/村口的/市场", "den": "quickly/sister/city/snow", "dzh": "飞快地/姐姐/城市/下雪"},
      {"en": "The librarian placed two very heavy books on the wooden shelf upstairs", "zh": "昨天下午/图书馆员/把/两本/厚厚的/书/放在/楼上的/木架上", "den": "three/teacher/downstairs/glass", "dzh": "三本/老师/楼下/玻璃"},
      {"en": "Every Saturday morning the farmers bring fresh vegetables to our small town", "zh": "每个/星期六/早上/农民们/给/小镇/送来/新鲜/蔬菜", "den": "Sunday/evening/fish/city", "dzh": "星期天/晚上/鱼/城市"},
    ],
    [
      {"en": "Although the morning fog was thick the sailors guided their small boat safely across the bay", "zh": "虽然/清晨的/雾/很浓/水手们/还是/把/小船/平安地/驶过了/海湾", "den": "afternoon/storm/drivers/mountain/quickly", "dzh": "下午/暴风雨/司机/高山/匆忙地"},
      {"en": "Before inviting her close friends to dinner Maria wrote a short list and visited the grocery store", "zh": "在/邀请/朋友们/来/吃晚饭/之前/小敏/写了/一张/清单/然后/去了/杂货店", "den": "lunch/after/brother/park/long", "dzh": "午饭/之后/哥哥/公园/很长"},
      {"en": "The young painter carefully cleaned his brushes while the museum visitors admired his latest landscape", "zh": "当/博物馆的/游客/欣赏/那幅/新画的/风景画/时/年轻的/画家/仔细地/清洗/画笔", "den": "old/quickly/sculptor/station/dropped", "dzh": "年老的/匆忙/雕刻家/车站/弄丢"},
    ],
  ];

  var CONCEPTS = {
    light:   { zh: "都能提供照明", en: "Both provide light" },
    shelter: { zh: "都能遮风挡雨", en: "Both shelter from weather" },
    time:    { zh: "都能测量时间", en: "Both measure time" },
    glass:   { zh: "通常都带有玻璃", en: "Usually made with glass" },
    secure:  { zh: "都用于保护门窗或物品", en: "Both help keep things secure" },
    cut:     { zh: "都能剪断或切开东西", en: "Both cut things" },
    contain: { zh: "都能装东西并带走", en: "Both can carry belongings" },
    record:  { zh: "都能记录或保存信息", en: "Both record or store information" },
    news:    { zh: "都能向远处传递信息", en: "Both send information over a distance" },
    power:   { zh: "都能提供能源", en: "Both provide energy" },
    clean:   { zh: "都用于清洁", en: "Both are used for cleaning" },
    grow:    { zh: "都会从土壤中生长", en: "Both grow from soil" },
    fly:     { zh: "都能飞离地面", en: "Both can rise into the air" },
    bond:    { zh: "都用来连接其他物品", en: "Both join other things together" },
    honor:   { zh: "都用来表彰成就", en: "Both recognize achievement" },
    feast:   { zh: "都常用于庆祝场合", en: "Both are common at celebrations" },
    chance:  { zh: "都常用于游戏或休闲", en: "Both are used for games or leisure" },
    water:   { zh: "都靠水或与水有关", en: "Both depend on or involve water" },
    sound:   { zh: "都用来传递或播放声音", en: "Both carry or play sound" },
    rotate:  { zh: "都有转动的轮子", en: "Both have turning wheels" },
    guide:   { zh: "都帮助人们辨别方向或通行", en: "Both help people navigate or travel" },
    preserve:{ zh: "都能保存一段时间的物品", en: "Both preserve things for later" },
    warmth:  { zh: "都能让人保暖", en: "Both keep people warm" },
    connect: { zh: "都能让两处分隔的地方相连", en: "Both connect separated places" },
    limit:   { zh: "都提醒人们停止或等待", en: "Both signal people to stop or wait" },
    float:   { zh: "都能在空中或水面漂浮", en: "Both float on water or in air" },
    hide:    { zh: "都有保护身体的外壳", en: "Both have protective outer shells" }
  };
  // pair, correct concept, five distractors
  var HARD_ABSTRACTIONS = [
    null,
    [
      [["candle", "flashlight"], "light", ["time","cut","contain","clean","honor"]],
      [["umbrella", "tent"], "shelter", ["light","record","cut","time","honor"]],
      [["clock", "hourglass"], "time", ["light","clean","contain","cut","warmth"]],
      [["mirror", "window"], "glass", ["time","honor","power","sound","grow"]],
      [["scissors", "saw"], "cut", ["light","time","shelter","news","honor"]],
      [["broom", "soap"], "clean", ["time","record","fly","light","warmth"]],
      [["watch", "calendar"], "time", ["shelter","cut","clean","power","grow"]]
    ],
    [
      [["camera", "book"], "record", ["shelter","cut","clean","warmth","fly"]],
      [["phone", "envelope"], "news", ["cut","clean","grow","warmth","shelter"]],
      [["battery", "fire"], "power", ["glass","record","clean","honor","guide"]],
      [["trophy", "medal"], "honor", ["clean","power","shelter","cut","time"]],
      [["scarf", "glove"], "warmth", ["record","cut","light","time","fly"]],
      [["needle", "magnet"], "bond", ["time","clean","grow","shelter","sound"]],
      [["pencil", "computer"], "record", ["warmth","clean","shelter","cut","grow"]]
    ],
    [
      [["bridge", "phone"], "connect", ["grow","clean","time","warmth","hide"]],
      [["key", "lock"], "secure", ["grow","sound","warmth","fly","time"]],
      [["map", "trafficlight"], "guide", ["clean","grow","warmth","hide","cut"]],
      [["turtle", "crab"], "hide", ["power","record","time","light","honor"]],
      [["boat", "balloon"], "float", ["record","cut","clean","warmth","time"]],
      [["gift", "cake"], "feast", ["cut","guide","power","clean","secure"]],
      [["hourglass", "snowman"], "limit", []],
      [["radio", "microphone"], "sound", ["grow","shelter","clean","hide","time"]]
    ]
  ];
  HARD_ABSTRACTIONS[3] = HARD_ABSTRACTIONS[3].filter(function (x) { return x[2].length === 5; });

  function gridTransform(cells, n, mode) {
    return cells.map(function (i) {
      var r = Math.floor(i / n), c = i % n, t;
      if (mode === 0) return i;
      if (mode === 1) { t = r; r = c; c = n - 1 - t; }
      else if (mode === 2) { r = n - 1 - r; c = n - 1 - c; }
      else if (mode === 3) { t = r; r = n - 1 - c; c = t; }
      else if (mode === 4) { c = n - 1 - c; }
      else if (mode === 5) { r = n - 1 - r; }
      return r * n + c;
    }).sort(function (a, b) { return a - b; });
  }
  function gridKey(cells) { return cells.slice().sort(function (a, b) { return a - b; }).join("-"); }

  function hardFigure(rng, level) {
    var n = level === 3 ? 4 : 3;
    var count = level === 1 ? 3 : level === 2 ? 5 : 6;
    var wanted = level === 1 ? 4 : 6;
    for (var attempt = 0; attempt < 100; attempt++) {
      var base = sample(range(n * n), count, rng).sort(function (a, b) { return a - b; });
      var turn = level === 3 ? 1 : 0;
      var correct = gridTransform(base, n, turn);
      var variants = [correct];
      var seen = {}; seen[gridKey(correct)] = true;
      function add(v) {
        var key = gridKey(v);
        if (!seen[key] && variants.length < wanted) { seen[key] = true; variants.push(v); }
      }
      if (level >= 2) {
        shuffle([0, 2, 3, 4, 5, 1], rng).slice(0, level === 3 ? 3 : 2).forEach(function (m) {
          add(gridTransform(m === 1 ? base : correct, n, m === 1 ? 0 : m));
        });
      }
      var guard = 0;
      while (variants.length < wanted && guard++ < 500) {
        var v = correct.slice();
        var empty = range(n * n).filter(function (i) { return v.indexOf(i) === -1; });
        v.splice(Math.floor(rng() * v.length), 1);
        v.push(pick(empty, rng));
        add(v.sort(function (a, b) { return a - b; }));
      }
      if (variants.length === wanted) {
        var patterns = {};
        variants.forEach(function (v, i) { patterns["p" + (i + 1) + "_" + gridKey(v)] = v; });
        var ids = Object.keys(patterns);
        return { kind: "figure", domain: "visuospatial", gridSize: n, patterns: patterns, shown: base, turn: turn, target: ids[0], mirror: false, options: shuffle(ids, rng), answer: ids[0] };
      }
    }
    throw new Error("Could not create figure");
  }

  function shiftClock(hour, minute, delta) {
    var total = ((hour % 12) * 60 + minute + delta) % 720;
    if (total < 0) total += 720;
    var h = Math.floor(total / 60);
    return { hour: h === 0 ? 12 : h, minute: total % 60 };
  }

  function adaptToAge(session, age) {
    var level = AGE_LEVEL[age] || 0;
    if (!level) return session;
    var cfg = AGE_CONFIG[level];
    var rng = mulberry32((session.seed ^ (0x9E3779B9 + level * 7919)) >>> 0);
    var targets = shuffle(sample(Object.keys(GROUPS), cfg.memory, rng), rng).map(function (g) { return pick(GROUPS[g].ids.filter(objById), rng); });

    // abstraction: choose two pairs that do not reuse memorized items
    var absBank = shuffle(HARD_ABSTRACTIONS[level].filter(function (x) {
      return targets.indexOf(x[0][0]) === -1 && targets.indexOf(x[0][1]) === -1;
    }), rng);
    var abs = [];
    absBank.forEach(function (x) {
      if (abs.length < 2 && !abs.some(function (a) { return a.answer === x[1]; })) {
        abs.push({ kind: "abstraction", domain: "abstraction", group: x[1], pair: x[0].slice(), options: shuffle([x[1]].concat(x[2]), rng), answer: x[1], custom: true });
      }
    });

    var absIndex = 0;
    session.steps = session.steps.map(function (st) {
      switch (st.kind) {
        case "trail": {
          var nodes = [];
          for (var i = 0; i < cfg.trail; i++) { nodes.push({ id: "n" + (i + 1), num: i + 1 }); nodes.push({ id: "l" + i, li: i }); }
          return { kind: "trail", domain: "visuospatial", nodes: shuffle(nodes, rng), order: nodes.map(function (n) { return n.id; }),
            letters: { en: ["A","B","C","D","E","F","G"].slice(0, cfg.trail), zh: ["甲","乙","丙","丁","戊","己","庚"].slice(0, cfg.trail) } };
        }
        case "figure": return hardFigure(rng, level);
        case "clockset": {
          var h = ri(rng, 1, 12);
          if (level === 1) return { kind: "clockset", domain: "visuospatial", hour: h, minute: pick([5, 25, 35, 55], rng) };
          var m = pick([5, 10, 15, 20, 25, 35, 40, 45, 50, 55], rng);
          var delta = level === 2 ? pick([25, 35, 40, 50], rng) : pick([-65, -55, -45, -35, 65, 75, 85], rng);
          var end = shiftClock(h, m, delta);
          return { kind: "clockset", domain: "visuospatial", hour: end.hour, minute: end.minute, fromHour: h, fromMinute: m, delta: delta };
        }
        case "study": return { kind: "study", domain: null, targets: targets };
        case "digitspan": {
          var d = digits(rng, st.mode === "forward" ? cfg.forward : cfg.backward);
          return { kind: "digitspan", domain: "attention", mode: st.mode, digits: d, answer: st.mode === "forward" ? d.slice() : d.slice().reverse(), displayMs: cfg.digitMs };
        }
        case "vigilance": {
          var symbols = shuffle(["★", "●", "▲", "■", "♥", "◆", "✚", "☾"], rng);
          var target = symbols[0];
          var pos = sample(range(cfg.vigLen).filter(function (i) { return i > 0; }), cfg.vigTargets, rng).sort(function (a, b) { return a - b; });
          var stream = [];
          for (var j = 0; j < cfg.vigLen; j++) stream.push(pos.indexOf(j) !== -1 ? target : pick(symbols.slice(1), rng));
          return { kind: "vigilance", domain: "attention", stream: stream, target: target, targetPos: pos, intervalMs: cfg.vigMs };
        }
        case "serial": {
          var start = level === 1 ? ri(rng, 100, 150) : level === 2 ? ri(rng, 150, 200) : ri(rng, 250, 300);
          var sub = pick(level === 1 ? [8, 9] : level === 2 ? [11, 12, 13] : [17, 18, 19, 23], rng);
          var seq = [];
          for (var k = 1; k <= cfg.serialCount; k++) seq.push(start - k * sub);
          return { kind: "serial", domain: "attention", start: start, step: sub, count: cfg.serialCount, answer: seq };
        }
        case "sentence": {
          var idx = ri(rng, 0, HARD_SENTENCES[level].length - 1);
          var x = HARD_SENTENCES[level][idx];
          var words = { en: x.en.split(" "), zh: x.zh.split("/") };
          function make(ws, ds) {
            return shuffle(ws.map(function (w, i) { return { id: "w" + i, text: w, pos: i }; })
              .concat(ds.map(function (w, i) { return { id: "d" + i, text: w, pos: -1 }; })), rng);
          }
          return { kind: "sentence", domain: "language", idx: idx, tiles: { en: make(words.en, x.den.split("/")), zh: make(words.zh, x.dzh.split("/")) }, words: words };
        }
        case "category": return makeCategory(rng, targets);
        case "abstraction": return abs[absIndex++];
        case "delayed": {
          var related = [];
          targets.forEach(function (id) {
            var g = groupOf(id);
            if (g) GROUPS[g].ids.forEach(function (o) { if (objById(o) && targets.indexOf(o) === -1 && related.indexOf(o) === -1) related.push(o); });
          });
          var chosen = sample(related, Math.min(cfg.relatedDistractors, related.length), rng);
          var rest = OBJECTS.map(function (o) { return o.id; }).filter(function (id) { return targets.indexOf(id) === -1 && chosen.indexOf(id) === -1; });
          chosen = chosen.concat(sample(rest, cfg.recallDistractors - chosen.length, rng));
          return { kind: "delayed", domain: "recall", targets: targets, options: shuffle(targets.concat(chosen), rng) };
        }
        case "naming": return st; // replaced together below
        default: return st;
      }
    });
    var naming = makeNaming(rng, targets);
    var ni = 0;
    session.steps = session.steps.map(function (st) { return st.kind === "naming" ? naming[ni++] : st; });
    session.targets = targets;
    session.steps.forEach(function (st, i) { st.index = i; });
    return session;
  }

  function generateSession(opts) {
    opts = opts || {};
    var seed = opts.seed != null ? opts.seed : Math.floor(Math.random() * 4294967296);
    var date = opts.date ? new Date(opts.date) : new Date();
    var rng = mulberry32(seed);
    var targets = makeMemory(rng);
    var steps = [];
    steps.push(makeTrail(rng), makeFigure(rng), makeClockSet(rng));
    steps = steps.concat(makeNaming(rng, targets));
    steps.push({ kind: "study", domain: null, targets: targets });
    steps = steps.concat(makeAttention(rng));
    steps.push(makeSentence(rng));
    steps.push(makeCategory(rng, targets));
    steps = steps.concat(makeAbstraction(rng, targets));
    steps.push(makeDelayed(rng, targets));
    steps = steps.concat(makeOrientation(date));
    steps.forEach(function (s, i) { s.index = i; });
    var session = { version: VERSION, seed: seed, createdAt: date.toISOString(), targets: targets, steps: steps };
    if (opts.ageGroup != null) {
      var age = AGE_GROUPS.indexOf(opts.ageGroup) !== -1 ? opts.ageGroup : "60+";
      session = adaptToAge(session, age);
      session.ageGroup = age;
    }
    return session;
  }

  // ---------- scoring ----------
  function arrEq(a, b) {
    if (!Array.isArray(a) || a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
    return true;
  }
  function scoreTrail(step, tapped) {
    tapped = (tapped || []).map(function (x) { return typeof x === "number" ? (step.nodes[x] ? step.nodes[x].id : null) : x; });
    var n = step.order.length;
    var correct = 0;
    for (var i = 0; i < n; i++) if (tapped[i] === step.order[i]) correct++;
    if (arrEq(tapped, step.order)) return 2;
    // count correct transitions as well
    var trans = 0;
    for (var j = 1; j < tapped.length; j++) {
      var p = step.order.indexOf(tapped[j - 1]);
      if (p !== -1 && step.order[p + 1] === tapped[j]) trans++;
    }
    if (correct >= n - 2 || trans >= n - 3) return 1;
    return 0;
  }
  function angDiff(a, b) { var d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; }
  function scoreClock(step, a) {
    if (!a || a.hourPos == null || a.minutePos == null) return 0;
    var pts = 0;
    var targetMinAngle = step.minute * 6;
    var targetHourAngle = ((step.hour % 12) + step.minute / 60) * 30;
    if (angDiff(a.minutePos * 30, targetMinAngle) <= 0.01) pts++;
    if (angDiff(a.hourPos * 15, targetHourAngle) <= 15.01) pts++;
    return pts;
  }
  function lev(a, b) {
    var dp = [];
    for (var i = 0; i <= a.length; i++) { dp.push([i]); }
    for (var j = 1; j <= b.length; j++) dp[0][j] = j;
    for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    return dp[a.length][b.length];
  }
  function scoreDigits(step, entered) {
    entered = (entered || []).map(Number);
    var ans = step.answer;
    var full = step.mode === "forward" ? 1 : 2;
    if (arrEq(entered, ans)) return full;
    if (step.mode === "backward" && entered.length && lev(entered, ans) === 1) return 1;
    return 0;
  }
  function scoreVigilance(step, taps) {
    taps = taps || [];
    var hits = 0, fa = 0;
    step.stream.forEach(function (s, i) {
      var tapped = taps.indexOf(i) !== -1;
      if (s === step.target && tapped) hits++;
      if (s !== step.target && tapped) fa++;
    });
    var n = step.targetPos.length;
    if (hits >= n - 1 && fa <= 1) return 1;
    return 0;
  }
  function scoreSerial(step, entered) {
    entered = entered || [];
    var correct = 0;
    for (var i = 0; i < step.count; i++) {
      var v = Number(entered[i]);
      if (entered[i] == null || entered[i] === "" || isNaN(v)) continue;
      var prev = i === 0 ? step.start : Number(entered[i - 1]);
      if (isNaN(prev)) prev = step.answer[i - 1];
      if (v === step.answer[i] || v === prev - step.step) correct++;
    }
    if (step.count > 5) {
      if (correct >= step.count - 1) return 2;
      if (correct >= Math.ceil(step.count / 2)) return 1;
      return 0;
    }
    if (correct >= 4) return 2;
    if (correct >= 2) return 1;
    return 0;
  }
  function scoreSentence(step, a, lang) {
    // a: { en: [tileIds], zh: [tileIds] } or array (legacy for current lang)
    lang = lang === "zh" ? "zh" : "en";
    var ids = a && !Array.isArray(a) ? (a[lang] || []) : (a || []);
    var tiles = step.tiles[lang];
    var words = ids.map(function (id) { var t = tiles.filter(function (x) { return x.id === id; })[0]; return t ? t.text : ""; });
    var target = step.words[lang];
    if (arrEq(words, target)) return 2;
    var d = lev(words, target);
    if (d <= 2 && words.length) return 1;
    return 0;
  }
  function scoreCategory(step, sel) {
    sel = sel || [];
    var hits = 0, wrong = 0;
    sel.forEach(function (id) { if (step.targets.indexOf(id) !== -1) hits++; else wrong++; });
    var net = hits - wrong;
    if (net >= step.targets.length) return 1;
    if (net >= step.targets.length - 2) return 0.5;
    return 0;
  }
  // delayed: a = { picked: [ids], cued: [ids] }
  function scoreDelayed(step, a) {
    a = a || {};
    var picked = a.picked || [];
    var hits = 0, wrong = 0;
    picked.forEach(function (id) { if (step.targets.indexOf(id) !== -1) hits++; else wrong++; });
    return { hits: hits, wrong: wrong, cued: (a.cued || []).length, points: Math.round(Math.max(0, Math.min(step.targets.length, hits - wrong)) * 5 / step.targets.length * 10) / 10 };
  }
  function scoreNaming(step, a) {
    if (!a) return 0;
    if (a.correct === true) return 1;
    return 0;
  }

  function scoreSession(session, answers, lang) {
    var domains = {};
    DOMAINS.forEach(function (d) { domains[d] = { earned: 0, max: 0 }; });
    var detail = [];
    session.steps.forEach(function (step, i) {
      var a = answers[i];
      var earned = 0, max = 0;
      switch (step.kind) {
        case "study": return;
        case "trail": max = 2; earned = scoreTrail(step, a); break;
        case "figure": max = 1; earned = a === step.answer ? 1 : 0; break;
        case "clockset": max = 2; earned = scoreClock(step, a); break;
        case "naming": max = 1; earned = scoreNaming(step, a); break;
        case "digitspan": max = step.mode === "forward" ? 1 : 2; earned = scoreDigits(step, a); break;
        case "vigilance": max = 1; earned = scoreVigilance(step, a); break;
        case "serial": max = 2; earned = scoreSerial(step, a); break;
        case "sentence": max = 2; earned = scoreSentence(step, a, lang); break;
        case "category": max = 1; earned = scoreCategory(step, a); break;
        case "abstraction": max = 1; earned = a === step.answer ? 1 : 0; break;
        case "delayed": max = 5; earned = scoreDelayed(step, a).points; break;
        case "orient": max = 1; earned = (a !== undefined && a !== null && a !== "" && Number(a) === step.answer) ? 1 : 0; break;
      }
      domains[step.domain].earned += earned;
      domains[step.domain].max += max;
      detail.push({ index: i, kind: step.kind, domain: step.domain, earned: earned, max: max });
    });
    var total = 0, totalMax = 0;
    DOMAINS.forEach(function (d) {
      domains[d].earned = Math.round(domains[d].earned * 10) / 10;
      total += domains[d].earned; totalMax += domains[d].max;
      domains[d].ratio = domains[d].max ? domains[d].earned / domains[d].max : 0;
      domains[d].level = levelFor(domains[d].ratio);
    });
    total = Math.round(total * 10) / 10;
    var ratio = totalMax ? total / totalMax : 0;
    return { ageGroup: session.ageGroup, version: VERSION, total: total, max: totalMax, ratio: ratio, band: bandFor(ratio), domains: domains, detail: detail };
  }

  function levelFor(r) {
    if (r >= 0.8) return "steady";
    if (r >= 0.5) return "mixed";
    return "discuss";
  }
  function bandFor(r) {
    if (r >= 0.8) return "steady";
    if (r >= 0.6) return "mixed";
    return "discuss";
  }
  function detectLang(navLang) { return /^zh/i.test(String(navLang || "")) ? "zh" : "en"; }

  // Loose self-check for naming: normalize typed/tapped answer. Here naming is self-marked by the user
  // after seeing the correct name, so no string matching is needed.

  return {
    VERSION: VERSION,
    DOMAINS: DOMAINS,
    AGE_GROUPS: AGE_GROUPS,
    AGE_CONFIG: AGE_CONFIG,
    AGE_LEVEL: AGE_LEVEL,
    CONCEPTS: CONCEPTS,
    OBJECTS: OBJECTS,
    GROUPS: GROUPS,
    FIGURES: FIGURES,
    WEEKDAYS: WEEKDAYS,
    SEASONS: SEASONS,
    DAYPARTS: DAYPARTS,
    seasonOfMonth: seasonOfMonth,
    dayPartOfHour: dayPartOfHour,
    groupOf: groupOf,
    objById: objById,
    generateSession: generateSession,
    scoreSession: scoreSession,
    detectLang: detectLang,
    mulberry32: mulberry32
  };
});
