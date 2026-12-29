/* Memory Check / 记忆小测 — pure logic (no DOM). Original tasks; not based on any clinical instrument. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.MemoryLogic = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var DOMAINS = ["orientation", "memory", "attention", "calculation", "executive", "language", "visuospatial", "recall"];

  // ---------- helpers ----------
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

  // ---------- item banks (original) ----------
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

  var CATEGORIES = [
    { id: "fruit", items: [
      { e: "🍎", zh: "苹果", en: "Apple" }, { e: "🍌", zh: "香蕉", en: "Banana" }, { e: "🍇", zh: "葡萄", en: "Grapes" },
      { e: "🍐", zh: "梨", en: "Pear" }, { e: "🍊", zh: "橙子", en: "Orange" }, { e: "🍓", zh: "草莓", en: "Strawberry" },
      { e: "🍉", zh: "西瓜", en: "Watermelon" }, { e: "🍑", zh: "桃子", en: "Peach" }
    ]},
    { id: "animal", items: [
      { e: "🐶", zh: "狗", en: "Dog" }, { e: "🐱", zh: "猫", en: "Cat" }, { e: "🐰", zh: "兔子", en: "Rabbit" },
      { e: "🐴", zh: "马", en: "Horse" }, { e: "🐮", zh: "牛", en: "Cow" }, { e: "🐷", zh: "猪", en: "Pig" },
      { e: "🐑", zh: "羊", en: "Sheep" }, { e: "🐻", zh: "熊", en: "Bear" }
    ]},
    { id: "vehicle", items: [
      { e: "🚗", zh: "汽车", en: "Car" }, { e: "🚌", zh: "公交车", en: "Bus" }, { e: "🚲", zh: "自行车", en: "Bicycle" },
      { e: "🚂", zh: "火车", en: "Train" }, { e: "✈️", zh: "飞机", en: "Airplane" }, { e: "🚕", zh: "出租车", en: "Taxi" },
      { e: "🚜", zh: "拖拉机", en: "Tractor" }, { e: "🛵", zh: "摩托车", en: "Scooter" }
    ]},
    { id: "clothing", items: [
      { e: "👕", zh: "上衣", en: "Shirt" }, { e: "👖", zh: "裤子", en: "Pants" }, { e: "🧦", zh: "袜子", en: "Sock" },
      { e: "👟", zh: "鞋子", en: "Shoe" }, { e: "🎩", zh: "帽子", en: "Hat" }, { e: "🧤", zh: "手套", en: "Gloves" },
      { e: "🧣", zh: "围巾", en: "Scarf" }, { e: "👗", zh: "连衣裙", en: "Dress" }
    ]},
    { id: "vegetable", items: [
      { e: "🥕", zh: "胡萝卜", en: "Carrot" }, { e: "🌽", zh: "玉米", en: "Corn" }, { e: "🥔", zh: "土豆", en: "Potato" },
      { e: "🧅", zh: "洋葱", en: "Onion" }, { e: "🥦", zh: "西兰花", en: "Broccoli" }, { e: "🍅", zh: "番茄", en: "Tomato" },
      { e: "🍆", zh: "茄子", en: "Eggplant" }, { e: "🥒", zh: "黄瓜", en: "Cucumber" }
    ]},
    { id: "tool", items: [
      { e: "🔨", zh: "锤子", en: "Hammer" }, { e: "🔧", zh: "扳手", en: "Wrench" }, { e: "🪚", zh: "锯子", en: "Saw" },
      { e: "🪓", zh: "斧头", en: "Axe" }, { e: "🪛", zh: "螺丝刀", en: "Screwdriver" }, { e: "✂️", zh: "剪刀", en: "Scissors" }
    ]},
    { id: "music", items: [
      { e: "🎸", zh: "吉他", en: "Guitar" }, { e: "🎻", zh: "小提琴", en: "Violin" }, { e: "🥁", zh: "鼓", en: "Drum" },
      { e: "🎺", zh: "喇叭", en: "Trumpet" }, { e: "🎹", zh: "钢琴", en: "Piano" }, { e: "🎷", zh: "萨克斯", en: "Saxophone" }
    ]},
    { id: "weather", items: [
      { e: "☀️", zh: "太阳", en: "Sun" }, { e: "☁️", zh: "云", en: "Cloud" }, { e: "🌧️", zh: "雨", en: "Rain" },
      { e: "❄️", zh: "雪花", en: "Snowflake" }, { e: "🌈", zh: "彩虹", en: "Rainbow" }, { e: "🌙", zh: "月亮", en: "Moon" }
    ]}
  ];

  var SHAPES = ["circle", "square", "triangle", "star", "heart", "diamond", "pentagon", "hexagon", "cross", "arrow"];

  var WEEKDAYS = {
    zh: ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"],
    en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
  };
  var MONTHS = {
    zh: ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"],
    en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
  };
  var SEASONS = {
    zh: ["春天", "夏天", "秋天", "冬天"],
    en: ["Spring", "Summer", "Autumn", "Winter"]
  };

  function seasonOfMonth(m) { // m: 1-12, meteorological seasons (Northern Hemisphere convention)
    if (m >= 3 && m <= 5) return 0;
    if (m >= 6 && m <= 8) return 1;
    if (m >= 9 && m <= 11) return 2;
    return 3;
  }

  function objById(id) {
    for (var i = 0; i < OBJECTS.length; i++) if (OBJECTS[i].id === id) return OBJECTS[i];
    return null;
  }

  // ---------- session generation ----------
  function makeOrientation(date, rng) {
    var y = date.getFullYear(), m = date.getMonth() + 1, wd = date.getDay(), s = seasonOfMonth(m);
    function opts(correct, pool, n) {
      var others = shuffle(pool.filter(function (v) { return v !== correct; }), rng).slice(0, n - 1);
      return shuffle([correct].concat(others), rng);
    }
    var years = [];
    for (var d = -4; d <= 4; d++) if (d !== 0) years.push(y + d);
    var yearOpts = shuffle([y].concat(sample(years, 3, rng)), rng);
    var monthOpts = opts(m, range(12).map(function (i) { return i + 1; }), 4);
    var wdOpts = opts(wd, range(7), 4);
    var seasonOpts = shuffle([0, 1, 2, 3], rng);
    return [
      { kind: "orientation", field: "year", domain: "orientation", answer: y, options: yearOpts },
      { kind: "orientation", field: "month", domain: "orientation", answer: m, options: monthOpts },
      { kind: "orientation", field: "weekday", domain: "orientation", answer: wd, options: wdOpts },
      { kind: "orientation", field: "season", domain: "orientation", answer: s, options: seasonOpts }
    ];
  }

  function makeCalculation(rng) {
    var items = [];
    // 1) subtraction with money
    var a = 20 + Math.floor(rng() * 30), b = 3 + Math.floor(rng() * 12);
    items.push({ kind: "calc", domain: "calculation", op: "sub", a: a, b: b, answer: a - b, unit: "money" });
    // 2) addition
    var c = 6 + Math.floor(rng() * 20), d = 4 + Math.floor(rng() * 15);
    items.push({ kind: "calc", domain: "calculation", op: "add", a: c, b: d, answer: c + d, unit: "fruit" });
    // 3) multiplication / sharing
    var e = 2 + Math.floor(rng() * 4), f = 3 + Math.floor(rng() * 5);
    items.push({ kind: "calc", domain: "calculation", op: "mul", a: e, b: f, answer: e * f, unit: "eggs" });
    // 4) change / two-step
    var price = 2 + Math.floor(rng() * 6), count = 2 + Math.floor(rng() * 3), paid = 50;
    items.push({ kind: "calc", domain: "calculation", op: "change", a: price, b: count, paid: paid, answer: paid - price * count, unit: "money" });
    return items.map(function (it) {
      var ans = it.answer;
      var deltas = shuffle([-10, -3, -2, -1, 1, 2, 3, 10, 5, -5], rng);
      var opts = [ans];
      for (var i = 0; i < deltas.length && opts.length < 4; i++) {
        var v = ans + deltas[i];
        if (v >= 0 && opts.indexOf(v) === -1) opts.push(v);
      }
      it.options = shuffle(opts, rng);
      return it;
    });
  }

  function makeExecutive(rng) {
    // odd one out: 3 from one category + 1 from another
    var cats = sample(CATEGORIES, 2, rng);
    var same = sample(cats[0].items, 3, rng);
    var odd = pick(cats[1].items, rng);
    var oddItems = shuffle(same.map(function (x) { return { e: x.e, zh: x.zh, en: x.en, odd: false }; })
      .concat([{ e: odd.e, zh: odd.zh, en: odd.en, odd: true }]), rng);
    var oddIndex = oddItems.findIndex(function (x) { return x.odd; });

    // pattern continuation: simple repeating or arithmetic patterns of shapes / numbers
    var patterns = [];
    var s2 = sample(SHAPES, 3, rng);
    patterns.push({ type: "shape", seq: [s2[0], s2[1], s2[0], s2[1], s2[0]], answer: s2[1], pool: s2 });
    patterns.push({ type: "shape", seq: [s2[0], s2[0], s2[1], s2[0], s2[0]], answer: s2[1], pool: s2 });
    patterns.push({ type: "shape", seq: [s2[0], s2[1], s2[2], s2[0], s2[1]], answer: s2[2], pool: s2 });
    var start = 1 + Math.floor(rng() * 4), step = 1 + Math.floor(rng() * 3);
    patterns.push({ type: "number", seq: [start, start + step, start + 2 * step, start + 3 * step, start + 4 * step], answer: start + 5 * step, step: step });
    var p = pick(patterns, rng);
    var popts;
    if (p.type === "shape") {
      var others = shuffle(SHAPES.filter(function (s) { return s !== p.answer; }), rng).slice(0, 3);
      popts = shuffle([p.answer].concat(others), rng);
    } else {
      var cand = shuffle([p.answer + 1, p.answer - 1, p.answer + p.step, p.answer - p.step, p.answer + 2, p.answer + 3, p.answer - 2], rng);
      var no = [];
      cand.forEach(function (v) { if (v > 0 && v !== p.answer && no.indexOf(v) === -1 && no.length < 3) no.push(v); });
      popts = shuffle([p.answer].concat(no), rng);
    }
    return [
      { kind: "odd", domain: "executive", items: oddItems, answer: oddIndex },
      { kind: "pattern", domain: "executive", ptype: p.type, seq: p.seq, answer: p.answer, options: popts }
    ];
  }

  function makeLanguage(rng, excludeIds) {
    var pool = OBJECTS.filter(function (o) { return excludeIds.indexOf(o.id) === -1; });
    var chosen = sample(pool, 3, rng);
    return chosen.map(function (o) {
      var distract = sample(pool.filter(function (x) { return x.id !== o.id && chosen.indexOf(x) === -1; }), 3, rng);
      var options = shuffle([o].concat(distract), rng).map(function (x) { return x.id; });
      return { kind: "naming", domain: "language", target: o.id, options: options, answer: o.id };
    });
  }

  function makeVisuospatial(rng) {
    // shape match: target shape, choose identical among 4 (distractors are other shapes)
    var shapes = sample(SHAPES, 4, rng);
    var target = shapes[0];
    var rot = Math.floor(rng() * 4) * 15;
    // clock reading
    var hour = 1 + Math.floor(rng() * 12);
    var minute = pick([0, 0, 15, 30, 30, 45], rng);
    function fmt(h, m) { return h + ":" + (m < 10 ? "0" + m : m); }
    var correct = fmt(hour, minute);
    var wrong = [];
    var cands = [
      fmt(hour % 12 + 1, minute),
      fmt((hour + 10) % 12 + 1, minute),
      fmt(hour, (minute + 30) % 60),
      fmt(hour, (minute + 15) % 60),
      fmt(minute === 0 ? hour : (hour % 12 + 1), minute === 0 ? 30 : 0),
      // swapped hands: minute hand points to hour, hour hand roughly to minute
      minute % 5 === 0 && minute / 5 >= 1 ? fmt(minute / 5, (hour % 12) * 5) : null
    ];
    shuffle(cands.filter(Boolean), rng).forEach(function (c) { if (c !== correct && wrong.indexOf(c) === -1 && wrong.length < 3) wrong.push(c); });
    var extra = 1;
    while (wrong.length < 3) { var c2 = fmt(extra, (extra * 10) % 60); if (c2 !== correct && wrong.indexOf(c2) === -1) wrong.push(c2); extra++; }
    return [
      { kind: "shape", domain: "visuospatial", target: target, rotation: rot, options: shuffle(shapes, rng), answer: target },
      { kind: "clock", domain: "visuospatial", hour: hour, minute: minute, options: shuffle([correct].concat(wrong), rng), answer: correct }
    ];
  }

  function makeAttention(rng) {
    // 1) tap targets: 4x5 grid with a target symbol
    var symbols = [
      { t: "★", d: ["●", "▲", "■"] },
      { t: "●", d: ["○", "◆", "▲"] },
      { t: "♥", d: ["♦", "♣", "♠"] },
      { t: "▲", d: ["▼", "◆", "●"] }
    ];
    var sym = pick(symbols, rng);
    var cells = [];
    var nTargets = 6;
    var idx = shuffle(range(20), rng);
    var targetIdx = idx.slice(0, nTargets);
    for (var i = 0; i < 20; i++) {
      cells.push(targetIdx.indexOf(i) !== -1 ? sym.t : pick(sym.d, rng));
    }
    // 2) sequence: tap numbers in order (1..6) placed randomly — like a trail
    var nums = shuffle([1, 2, 3, 4, 5, 6], rng);
    return [
      { kind: "targets", domain: "attention", cells: cells, target: sym.t, targetIdx: targetIdx.slice().sort(function (a, b) { return a - b; }) },
      { kind: "sequence", domain: "attention", nums: nums }
    ];
  }

  function makeMemory(rng) {
    var chosen = sample(OBJECTS, 5, rng);
    var ids = chosen.map(function (o) { return o.id; });
    var rest = OBJECTS.filter(function (o) { return ids.indexOf(o.id) === -1; });
    var immDistr = sample(rest, 5, rng).map(function (o) { return o.id; });
    var rest2 = rest.filter(function (o) { return immDistr.indexOf(o.id) === -1; });
    var delDistr = sample(rest2, 7, rng).map(function (o) { return o.id; });
    return {
      targets: ids,
      immediate: { kind: "recall", domain: "memory", mode: "immediate", targets: ids, options: shuffle(ids.concat(immDistr), rng) },
      delayed: { kind: "recall", domain: "recall", mode: "delayed", targets: ids, options: shuffle(ids.concat(delDistr), rng) },
      study: { kind: "study", domain: null, targets: ids }
    };
  }

  function generateSession(opts) {
    opts = opts || {};
    var seed = opts.seed != null ? opts.seed : Math.floor(Math.random() * 4294967296);
    var date = opts.date ? new Date(opts.date) : new Date();
    var rng = mulberry32(seed);
    var mem = makeMemory(rng);
    var steps = [];
    steps = steps.concat(makeOrientation(date, rng));
    steps.push(mem.study);
    steps.push(mem.immediate);
    steps = steps.concat(makeAttention(rng));
    steps = steps.concat(makeCalculation(rng));
    steps = steps.concat(makeExecutive(rng));
    var langItems = makeLanguage(rng, mem.targets);
    steps = steps.concat(langItems);
    steps = steps.concat(makeVisuospatial(rng));
    steps.push(mem.delayed);
    steps.forEach(function (s, i) { s.index = i; });
    return { seed: seed, createdAt: date.toISOString(), targets: mem.targets, steps: steps };
  }

  // ---------- scoring ----------
  // answers: array parallel to session.steps
  //  - single choice kinds: the chosen option value (or index for "odd")
  //  - recall: array of selected ids
  //  - targets: array of tapped cell indexes
  //  - sequence: array of numbers in the order tapped
  //  - study: ignored
  function scoreTargets(step, tapped) {
    tapped = tapped || [];
    var uniq = [];
    tapped.forEach(function (i) { if (uniq.indexOf(i) === -1) uniq.push(i); });
    var hits = 0, wrong = 0;
    uniq.forEach(function (i) { if (step.targetIdx.indexOf(i) !== -1) hits++; else wrong++; });
    var n = step.targetIdx.length;
    return Math.max(0, Math.min(n, hits - wrong)) / n;
  }
  function scoreSequence(step, order) {
    order = order || [];
    // count positions that follow ascending order correctly: longest correct prefix + credit for correct pairs
    var expected = [1, 2, 3, 4, 5, 6];
    var correct = 0;
    for (var i = 0; i < expected.length; i++) if (order[i] === expected[i]) correct++;
    return correct / expected.length;
  }
  function scoreRecall(step, selected) {
    selected = selected || [];
    var hits = 0, wrong = 0;
    selected.forEach(function (id) { if (step.targets.indexOf(id) !== -1) hits++; else wrong++; });
    return { hits: hits, wrong: wrong, points: Math.max(0, hits - wrong) };
  }

  function scoreSession(session, answers) {
    var domains = {};
    DOMAINS.forEach(function (d) { domains[d] = { earned: 0, max: 0 }; });
    var detail = [];
    session.steps.forEach(function (step, i) {
      var a = answers[i];
      var earned = 0, max = 0;
      switch (step.kind) {
        case "study": return;
        case "orientation":
        case "calc":
        case "naming":
        case "shape":
        case "clock":
        case "pattern":
          max = 1; earned = a === step.answer ? 1 : 0; break;
        case "odd":
          max = 1; earned = a === step.answer ? 1 : 0; break;
        case "recall":
          max = step.targets.length; earned = scoreRecall(step, a).points; break;
        case "targets":
          max = 2; earned = 2 * scoreTargets(step, a); break;
        case "sequence":
          max = 2; earned = 2 * scoreSequence(step, a); break;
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
    return { total: total, max: totalMax, ratio: ratio, band: bandFor(ratio), domains: domains, detail: detail };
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

  function detectLang(navLang) {
    return /^zh/i.test(String(navLang || "")) ? "zh" : "en";
  }

  return {
    DOMAINS: DOMAINS,
    OBJECTS: OBJECTS,
    WEEKDAYS: WEEKDAYS,
    MONTHS: MONTHS,
    SEASONS: SEASONS,
    SHAPES: SHAPES,
    seasonOfMonth: seasonOfMonth,
    objById: objById,
    generateSession: generateSession,
    scoreSession: scoreSession,
    detectLang: detectLang,
    mulberry32: mulberry32
  };
});
