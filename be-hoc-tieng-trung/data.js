/* Dữ liệu từ vựng – "Bé học tiếng Trung"
 *
 * Thêm chủ đề / từ mới chỉ cần sửa file này.
 *
 * Mỗi từ:
 *   id   mã duy nhất (không dấu)          zh  chữ Hán (giản thể)     py  pinyin có dấu thanh
 *   vi   nghĩa tiếng Việt hiện trên thẻ   vb  dạng ngắn dùng trong câu (mặc định = vi)
 *   en   tiếng Anh                         ep  số nhiều / dạng dùng trong câu (mặc định = en + "s")
 *   m    1 = danh từ không đếm được (rice, milk…)
 *   ea   mạo từ tiếng Anh thay cho a/an (vd "an ear of")
 *   img  mã hình Twemoji (xem images.js)
 *   t    loại từ: n danh từ · a tính từ · v động từ · d trạng từ · o từ khác (mặc định n)
 *   cl   lượng từ (xem CLS)               a   tính từ ghép cấp 1 (vd 白 → 白猫)
 *   h    tính từ cho câu "… 很 …"          v   động từ cho câu "… 在 …" (con vật, gia đình) hoặc "我 … …" (món ăn)
 *   p    cụm từ tự viết  [["token token", "nghĩa Việt", "English"], …]   (W = chính từ đang học)
 *   s    câu tự viết, cùng dạng với p
 *   pl   1 = danh từ số nhiều (eyes, shoes…)   ex  màu: từ ví dụ (苹果) · số: [từ, lượng từ]   vc  tên màu ngắn (đỏ)
 *   ask  (chủ đề) câu hỏi trong bài kiểm tra nghe-chọn-hình
 */
window.GAME_DATA = {
  /* Từ phụ dùng để ghép: chữ: [pinyin, loại, nghĩa Việt, English, English -ing] */
  TOK: {
    "小": ["xiǎo", "a", "nhỏ", "small"],
    "大": ["dà", "a", "to", "big"],
    "白": ["bái", "a", "trắng", "white"],
    "黑": ["hēi", "a", "đen", "black"],
    "红": ["hóng", "a", "đỏ", "red"],
    "黄": ["huáng", "a", "vàng", "yellow"],
    "绿": ["lǜ", "a", "xanh lá", "green"],
    "可爱": ["kě'ài", "a", "đáng yêu", "cute"],
    "漂亮": ["piàoliang", "a", "đẹp", "pretty"],
    "聪明": ["cōngming", "a", "thông minh", "smart"],
    "高": ["gāo", "a", "cao", "tall"],
    "胖": ["pàng", "a", "mũm mĩm", "chubby"],
    "快": ["kuài", "a", "nhanh", "fast"],
    "慢": ["màn", "a", "chậm", "slow"],
    "长": ["cháng", "a", "dài", "long"],
    "忙": ["máng", "a", "chăm chỉ", "busy"],
    "好": ["hǎo", "a", "tốt", "kind"],
    "好吃": ["hǎochī", "a", "ngon", "yummy"],
    "好喝": ["hǎohē", "a", "ngon", "tasty"],
    "甜": ["tián", "a", "ngọt", "sweet"],
    "热": ["rè", "a", "nóng", "hot"],
    "凉": ["liáng", "a", "mát", "cool"],
    "很": ["hěn", "d", "rất", "very"],
    "在": ["zài", "d", "đang", ""],
    "我": ["wǒ", "o", "con", "I"],
    "我的": ["wǒ de", "o", "của con", "my"],
    "的": ["de", "o", "của", "'s"],
    "这": ["zhè", "o", "đây", "this"],
    "是": ["shì", "v", "là", "is"],
    "喜欢": ["xǐhuan", "v", "thích", "like"],
    "爱": ["ài", "v", "yêu", "love"],
    "用": ["yòng", "v", "dùng", "use", "using"],
    "吃": ["chī", "v", "ăn", "eat", "eating"],
    "喝": ["hē", "v", "uống", "drink", "drinking"],
    "睡觉": ["shuìjiào", "v", "ngủ", "sleep", "sleeping"],
    "跑": ["pǎo", "v", "chạy", "run", "running"],
    "飞": ["fēi", "v", "bay", "fly", "flying"],
    "跳": ["tiào", "v", "nhảy", "jump", "jumping"],
    "游泳": ["yóuyǒng", "v", "bơi", "swim", "swimming"],
    "爬": ["pá", "v", "bò", "crawl", "crawling"],
    "吃草": ["chī cǎo", "v", "ăn cỏ", "eat grass", "eating grass"],
    "玩": ["wán", "v", "chơi", "play", "playing"],
    "唱歌": ["chànggē", "v", "hát", "sing", "singing"],
    "画画": ["huàhuà", "v", "vẽ tranh", "draw", "drawing"],
    "看书": ["kàn shū", "v", "đọc sách", "read", "reading"],
    "工作": ["gōngzuò", "v", "làm việc", "work", "working"],
    "做饭": ["zuòfàn", "v", "nấu cơm", "cook", "cooking"],
    "喝茶": ["hē chá", "v", "uống trà", "drink tea", "drinking tea"],
    "哭": ["kū", "v", "khóc", "cry", "crying"],
    "新": ["xīn", "a", "mới", "new"],
    "亮": ["liàng", "a", "sáng", "bright"],
    "舒服": ["shūfu", "a", "êm", "comfy"],
    "好听": ["hǎotīng", "a", "hay", "nice"],
    "看": ["kàn", "v", "nhìn", "see", "seeing"],
    "听": ["tīng", "v", "nghe", "hear", "hearing"],
    "闻": ["wén", "v", "ngửi", "smell", "smelling"],
    "有": ["yǒu", "v", "có", "have"],
    "两": ["liǎng", "o", "hai", "two"],
    "个": ["gè", "o", "cái", ""],
    "只": ["zhī", "o", "con", ""],
    "条": ["tiáo", "o", "con", ""],
    "根": ["gēn", "o", "quả", ""],
    "颗": ["kē", "o", "viên", ""]
  },

  /* Lượng từ: chữ: [một + lượng từ, pinyin, nghĩa Việt (null = "một " + vi), English (null = a/an), dùng dạng số nhiều ep?] */
  CLS: {
    "只": ["一只", "yì zhī", null, null],
    "条": ["一条", "yì tiáo", null, null],
    "头": ["一头", "yì tóu", null, null],
    "匹": ["一匹", "yì pǐ", null, null],
    "个": ["一个", "yí gè", null, null],
    "根": ["一根", "yì gēn", null, null],
    "颗": ["一颗", "yì kē", null, null],
    "把": ["一把", "yì bǎ", null, null],
    "碗": ["一碗", "yì wǎn", "một bát", "a bowl of", true],
    "杯": ["一杯", "yì bēi", "một cốc", "a cup of", false],
    "块": ["一块", "yí kuài", "một miếng", "a piece of", false],
    "串": ["一串", "yí chuàn", "một chùm", "a bunch of", true],
    "双": ["一双", "yì shuāng", "một đôi", "a pair of", true],
    "张": ["一张", "yì zhāng", null, null],
    "扇": ["一扇", "yí shàn", null, null],
    "盏": ["一盏", "yì zhǎn", null, null],
    "部": ["一部", "yí bù", null, null],
    "台": ["一台", "yì tái", null, null],
    "副": ["一副", "yí fù", null, null],
    "件": ["一件", "yí jiàn", "một chiếc", "a piece of", false],
    "顶": ["一顶", "yì dǐng", null, null],
    "辆": ["一辆", "yí liàng", null, null],
    "架": ["一架", "yí jià", null, null],
    "列": ["一列", "yí liè", null, null],
    "本": ["一本", "yì běn", null, null],
    "支": ["一支", "yì zhī", null, null]
  },

  TOPICS: [
    {
      id: "animals", zh: "动物", py: "dòngwù", vi: "Con vật", en: "Animals",
      kind: "animal", bg: "#FFF1DE", line: "#F5D9B5", ink: "#B04E0B", icon: "paw",
      stages: [
        [
          { id: "mao", zh: "猫", py: "māo", vi: "con mèo", vb: "mèo", en: "cat", img: "1f431", cl: "只", a: "白", h: "可爱", v: "睡觉" },
          { id: "gou", zh: "狗", py: "gǒu", vi: "con chó", vb: "chó", en: "dog", img: "1f436", cl: "只", a: "黑", h: "聪明", v: "跑" },
          { id: "yu", zh: "鱼", py: "yú", vi: "con cá", vb: "cá", en: "fish", ep: "fish", img: "1f41f", cl: "条", a: "红", h: "漂亮", v: "游泳" },
          { id: "niao", zh: "鸟", py: "niǎo", vi: "con chim", vb: "chim", en: "bird", img: "1f426", cl: "只", a: "小", h: "可爱", v: "飞" },
          { id: "tuzi", zh: "兔子", py: "tùzi", vi: "con thỏ", vb: "thỏ", en: "rabbit", img: "1f430", cl: "只", a: "白", h: "可爱", v: "跳" },
          { id: "zhu", zh: "猪", py: "zhū", vi: "con lợn", vb: "lợn", en: "pig", img: "1f437", cl: "头", a: "小", h: "胖", v: "睡觉" },
          { id: "yazi", zh: "鸭子", py: "yāzi", vi: "con vịt", vb: "vịt", en: "duck", img: "1f986", cl: "只", a: "黄", h: "可爱", v: "游泳" },
          { id: "xiongmao", zh: "熊猫", py: "xióngmāo", vi: "con gấu trúc", vb: "gấu trúc", en: "panda", img: "1f43c", cl: "只", a: "大", h: "可爱", v: "吃" },
          { id: "niu", zh: "牛", py: "niú", vi: "con bò", vb: "bò", en: "cow", img: "1f42e", cl: "头", a: "黑", h: "大", v: "吃草" },
          { id: "ma", zh: "马", py: "mǎ", vi: "con ngựa", vb: "ngựa", en: "horse", img: "1f434", cl: "匹", a: "白", h: "快", v: "跑" }
        ],
        [
          { id: "ji", zh: "鸡", py: "jī", vi: "con gà", vb: "gà", en: "chicken", img: "1f414", cl: "只", a: "小", h: "可爱", v: "吃" },
          { id: "yang", zh: "羊", py: "yáng", vi: "con cừu", vb: "cừu", en: "sheep", ep: "sheep", img: "1f411", cl: "只", a: "白", h: "可爱", v: "吃草" },
          { id: "laohu", zh: "老虎", py: "lǎohǔ", vi: "con hổ", vb: "hổ", en: "tiger", img: "1f42f", cl: "只", a: "大", h: "快", v: "跑" },
          { id: "shizi", zh: "狮子", py: "shīzi", vi: "con sư tử", vb: "sư tử", en: "lion", img: "1f981", cl: "只", a: "小", h: "大", v: "睡觉" },
          { id: "daxiang", zh: "大象", py: "dàxiàng", vi: "con voi", vb: "voi", en: "elephant", img: "1f418", cl: "头", h: "大", v: "喝" },
          { id: "houzi", zh: "猴子", py: "hóuzi", vi: "con khỉ", vb: "khỉ", en: "monkey", img: "1f435", cl: "只", a: "小", h: "聪明", v: "玩" },
          { id: "xiong", zh: "熊", py: "xióng", vi: "con gấu", vb: "gấu", en: "bear", img: "1f43b", cl: "只", a: "黑", h: "大", v: "睡觉" },
          { id: "laoshu", zh: "老鼠", py: "lǎoshǔ", vi: "con chuột", vb: "chuột", en: "mouse", ep: "mice", img: "1f42d", cl: "只", a: "小", h: "快", v: "吃" },
          { id: "qingwa", zh: "青蛙", py: "qīngwā", vi: "con ếch", vb: "ếch", en: "frog", img: "1f438", cl: "只", a: "绿", h: "可爱", v: "跳" },
          { id: "wugui", zh: "乌龟", py: "wūguī", vi: "con rùa", vb: "rùa", en: "turtle", img: "1f422", cl: "只", a: "小", h: "慢", v: "爬" }
        ],
        [
          { id: "she", zh: "蛇", py: "shé", vi: "con rắn", vb: "rắn", en: "snake", img: "1f40d", cl: "条", a: "绿", h: "长", v: "爬" },
          { id: "changjinglu", zh: "长颈鹿", py: "chángjǐnglù", vi: "con hươu cao cổ", vb: "hươu cao cổ", en: "giraffe", img: "1f992", cl: "只", a: "小", h: "高", v: "吃" },
          { id: "banma", zh: "斑马", py: "bānmǎ", vi: "con ngựa vằn", vb: "ngựa vằn", en: "zebra", img: "1f993", cl: "匹", a: "小", h: "漂亮", v: "跑" },
          { id: "qie", zh: "企鹅", py: "qǐ'é", vi: "chim cánh cụt", vb: "chim cánh cụt", en: "penguin", img: "1f427", cl: "只", a: "小", h: "可爱", v: "游泳" },
          { id: "hudie", zh: "蝴蝶", py: "húdié", vi: "con bướm", vb: "bướm", en: "butterfly", ep: "butterflies", img: "1f98b", cl: "只", a: "黄", h: "漂亮", v: "飞" },
          { id: "mifeng", zh: "蜜蜂", py: "mìfēng", vi: "con ong", vb: "ong", en: "bee", img: "1f41d", cl: "只", a: "小", h: "忙", v: "飞" },
          { id: "huli", zh: "狐狸", py: "húli", vi: "con cáo", vb: "cáo", en: "fox", ep: "foxes", img: "1f98a", cl: "只", a: "红", h: "聪明", v: "跑" },
          { id: "haitun", zh: "海豚", py: "hǎitún", vi: "con cá heo", vb: "cá heo", en: "dolphin", img: "1f42c", cl: "只", a: "小", h: "聪明", v: "游泳" },
          { id: "jingyu", zh: "鲸鱼", py: "jīngyú", vi: "con cá voi", vb: "cá voi", en: "whale", img: "1f433", cl: "头", a: "小", h: "大", v: "游泳" },
          { id: "konglong", zh: "恐龙", py: "kǒnglóng", vi: "con khủng long", vb: "khủng long", en: "dinosaur", img: "1f995", cl: "只", a: "绿", h: "大", v: "跑" }
        ]
      ]
    },
    {
      id: "family", zh: "家人", py: "jiārén", vi: "Gia đình", en: "Family",
      kind: "family", bg: "#FFE8EC", line: "#F7C9D2", ink: "#B3264A", icon: "house",
      stages: [
        [
          { id: "baba", zh: "爸爸", py: "bàba", vi: "bố", en: "dad", img: "1f468", h: "高", v: "工作" },
          { id: "mama", zh: "妈妈", py: "māma", vi: "mẹ", en: "mom", img: "1f469", h: "漂亮", v: "做饭" },
          { id: "yeye", zh: "爷爷", py: "yéye", vi: "ông nội", en: "grandpa", img: "1f474", h: "好", v: "看书" },
          { id: "nainai", zh: "奶奶", py: "nǎinai", vi: "bà nội", en: "grandma", img: "1f475", h: "好", v: "喝茶" },
          { id: "gege", zh: "哥哥", py: "gēge", vi: "anh trai", en: "big brother", img: "1f9d1", h: "高", v: "玩" },
          { id: "jiejie", zh: "姐姐", py: "jiějie", vi: "chị gái", en: "big sister", img: "1f471-200d-2640-fe0f", h: "漂亮", v: "唱歌" },
          { id: "didi", zh: "弟弟", py: "dìdi", vi: "em trai", en: "little brother", img: "1f466", h: "可爱", v: "玩" },
          { id: "meimei", zh: "妹妹", py: "mèimei", vi: "em gái", en: "little sister", img: "1f467", h: "可爱", v: "画画" }
        ],
        [
          { id: "baobao", zh: "宝宝", py: "bǎobao", vi: "em bé", en: "baby", img: "1f476",
            p: [["小 W", "em bé nhỏ", "little baby"]],
            s: [["这 是 W", "Đây là em bé.", "This is a baby."], ["W 在 睡觉", "Em bé đang ngủ.", "The baby is sleeping."], ["W 很 可爱", "Em bé rất đáng yêu.", "The baby is very cute."]] },
          { id: "wo", zh: "我", py: "wǒ", vi: "con / tớ / mình", en: "I / me", img: "1f64b", t: "o",
            p: [["W 的", "của con", "my / mine"]],
            s: [["W 爱 妈妈", "Con yêu mẹ.", "I love Mom."], ["W 喜欢 猫", "Con thích mèo.", "I like cats."], ["W 吃 苹果", "Con ăn táo.", "I eat apples."]] },
          { id: "jia", zh: "家", py: "jiā", vi: "nhà", en: "home", img: "1f3e0",
            p: [["我的 W", "nhà của con", "my home"]],
            s: [["这 是 我的 W", "Đây là nhà của con.", "This is my home."], ["我 爱 我的 W", "Con yêu nhà của con.", "I love my home."]] },
          { id: "jiaren", zh: "家人", py: "jiārén", vi: "gia đình", en: "family", img: "1f46a",
            p: [["我的 W", "gia đình của con", "my family"]],
            s: [["我 爱 我的 W", "Con yêu gia đình của con.", "I love my family."], ["这 是 我的 W", "Đây là gia đình của con.", "This is my family."]] },
          { id: "waigong", zh: "外公", py: "wàigōng", vi: "ông ngoại", en: "grandpa", img: "1f468-200d-1f9b3", h: "好", v: "看书" },
          { id: "waipo", zh: "外婆", py: "wàipó", vi: "bà ngoại", en: "grandma", img: "1f469-200d-1f9b3", h: "好", v: "做饭" },
          { id: "shushu", zh: "叔叔", py: "shūshu", vi: "chú", en: "uncle", img: "1f9d4", h: "高", v: "工作" },
          { id: "ayi", zh: "阿姨", py: "āyí", vi: "cô / dì", en: "aunt", img: "1f469-200d-1f9b1", h: "漂亮", v: "唱歌" }
        ]
      ]
    },
    {
      id: "food", zh: "食物", py: "shíwù", vi: "Món ăn", en: "Food",
      kind: "food", bg: "#FFF6D6", line: "#F2E2A0", ink: "#7A5600", icon: "bowl",
      stages: [
        [
          { id: "mifan", zh: "米饭", py: "mǐfàn", vi: "cơm", en: "rice", m: 1, img: "1f35a", cl: "碗", a: "白", h: "好吃", v: "吃" },
          { id: "miantiao", zh: "面条", py: "miàntiáo", vi: "mì", en: "noodles", ep: "noodles", img: "1f35c", cl: "碗", h: "好吃", v: "吃" },
          { id: "pingguo", zh: "苹果", py: "píngguǒ", vi: "quả táo", vb: "táo", en: "apple", img: "1f34e", cl: "个", a: "红", h: "甜", v: "吃" },
          { id: "xiangjiao", zh: "香蕉", py: "xiāngjiāo", vi: "quả chuối", vb: "chuối", en: "banana", img: "1f34c", cl: "根", a: "黄", h: "甜", v: "吃" },
          { id: "niunai", zh: "牛奶", py: "niúnǎi", vi: "sữa", en: "milk", m: 1, img: "1f95b", cl: "杯", a: "热", h: "好喝", v: "喝" },
          { id: "shui", zh: "水", py: "shuǐ", vi: "nước", en: "water", m: 1, img: "1f4a7", cl: "杯", a: "凉", h: "凉", v: "喝" },
          { id: "jidan", zh: "鸡蛋", py: "jīdàn", vi: "quả trứng", vb: "trứng", en: "egg", img: "1f95a", cl: "个", a: "大", h: "好吃", v: "吃" },
          { id: "mianbao", zh: "面包", py: "miànbāo", vi: "bánh mì", en: "bread", m: 1, img: "1f35e", cl: "块", h: "好吃", v: "吃" },
          { id: "xigua", zh: "西瓜", py: "xīguā", vi: "quả dưa hấu", vb: "dưa hấu", en: "watermelon", img: "1f349", cl: "个", a: "大", h: "甜", v: "吃" },
          { id: "dangao", zh: "蛋糕", py: "dàngāo", vi: "bánh ngọt", en: "cake", img: "1f370", cl: "块", a: "小", h: "甜", v: "吃" }
        ],
        [
          { id: "putao", zh: "葡萄", py: "pútao", vi: "quả nho", vb: "nho", en: "grape", img: "1f347", cl: "串", a: "绿", h: "甜", v: "吃" },
          { id: "chengzi", zh: "橙子", py: "chéngzi", vi: "quả cam", vb: "cam", en: "orange", img: "1f34a", cl: "个", a: "大", h: "甜", v: "吃" },
          { id: "caomei", zh: "草莓", py: "cǎoméi", vi: "quả dâu tây", vb: "dâu tây", en: "strawberry", ep: "strawberries", img: "1f353", cl: "个", a: "红", h: "甜", v: "吃" },
          { id: "jiaozi", zh: "饺子", py: "jiǎozi", vi: "sủi cảo", en: "dumpling", img: "1f95f", cl: "碗", h: "好吃", v: "吃" },
          { id: "bingqilin", zh: "冰淇淋", py: "bīngqílín", vi: "cây kem", vb: "kem", en: "ice cream", m: 1, img: "1f366", cl: "个", a: "小", h: "甜", v: "吃" },
          { id: "tangguo", zh: "糖果", py: "tángguǒ", vi: "viên kẹo", vb: "kẹo", en: "candy", ep: "candies", img: "1f36c", cl: "颗", a: "红", h: "甜", v: "吃" },
          { id: "binggan", zh: "饼干", py: "bǐnggān", vi: "bánh quy", en: "cookie", img: "1f36a", cl: "块", a: "小", h: "好吃", v: "吃" },
          { id: "guozhi", zh: "果汁", py: "guǒzhī", vi: "nước ép", en: "juice", m: 1, img: "1f9c3", cl: "杯", a: "凉", h: "甜", v: "喝" },
          { id: "tang", zh: "汤", py: "tāng", vi: "canh", en: "soup", m: 1, img: "1f372", cl: "碗", a: "热", h: "好喝", v: "喝" },
          { id: "rou", zh: "肉", py: "ròu", vi: "thịt", en: "meat", m: 1, img: "1f356", cl: "块", h: "好吃", v: "吃" }
        ],
        [
          { id: "huluobo", zh: "胡萝卜", py: "húluóbo", vi: "củ cà rốt", vb: "cà rốt", en: "carrot", img: "1f955", cl: "根", a: "小", h: "好吃", v: "吃" },
          { id: "xihongshi", zh: "西红柿", py: "xīhóngshì", vi: "quả cà chua", vb: "cà chua", en: "tomato", ep: "tomatoes", img: "1f345", cl: "个", a: "红", h: "好吃", v: "吃" },
          { id: "yumi", zh: "玉米", py: "yùmǐ", vi: "bắp ngô", vb: "ngô", en: "corn", m: 1, ea: "an ear of", img: "1f33d", cl: "根", a: "黄", h: "甜", v: "吃" },
          { id: "tudou", zh: "土豆", py: "tǔdòu", vi: "củ khoai tây", vb: "khoai tây", en: "potato", ep: "potatoes", img: "1f954", cl: "个", a: "大", h: "好吃", v: "吃" },
          { id: "taozi", zh: "桃子", py: "táozi", vi: "quả đào", vb: "đào", en: "peach", ep: "peaches", img: "1f351", cl: "个", a: "大", h: "甜", v: "吃" },
          { id: "li", zh: "梨", py: "lí", vi: "quả lê", vb: "lê", en: "pear", img: "1f350", cl: "个", a: "大", h: "甜", v: "吃" },
          { id: "boluo", zh: "菠萝", py: "bōluó", vi: "quả dứa", vb: "dứa", en: "pineapple", img: "1f34d", cl: "个", a: "大", h: "甜", v: "吃" },
          { id: "cha", zh: "茶", py: "chá", vi: "trà", en: "tea", m: 1, img: "1f375", cl: "杯", a: "热", h: "好喝", v: "喝" },
          { id: "kuaizi", zh: "筷子", py: "kuàizi", vi: "đôi đũa", vb: "đũa", en: "chopsticks", ep: "chopsticks", img: "1f962", cl: "双", a: "长", h: "漂亮", v: "用" },
          { id: "shaozi", zh: "勺子", py: "sháozi", vi: "cái thìa", vb: "thìa", en: "spoon", img: "1f944", cl: "把", a: "小", h: "漂亮", v: "用" }
        ]
      ]
    },
    {
      id: "school", zh: "学校", py: "xuéxiào", vi: "Bạn bè & thầy cô", en: "School",
      kind: "school", ask: "Từ nào vừa được đọc?", bg: "#E6EEFF", line: "#C3D4F7", ink: "#1F4FA8", icon: "people",
      stages: [
        [
          { id: "laoshi", zh: "老师", py: "lǎoshī", vi: "thầy cô giáo", en: "teacher", img: "1f9d1-200d-1f3eb", h: "好", v: "工作" },
          { id: "tongxue", zh: "同学", py: "tóngxué", vi: "bạn cùng lớp", en: "classmate", img: "1f46c", h: "可爱", v: "玩" },
          { id: "pengyou", zh: "朋友", py: "péngyou", vi: "bạn", en: "friend", img: "1f46b", h: "好", v: "玩" },
          { id: "xuesheng", zh: "学生", py: "xuésheng", vi: "học sinh", en: "student", img: "1f9d1-200d-1f393", h: "聪明", v: "看书" },
          { id: "xuexiao", zh: "学校", py: "xuéxiào", vi: "trường học", en: "school", img: "1f3eb", h: "大" },
          { id: "shu", zh: "书", py: "shū", vi: "quyển sách", vb: "sách", en: "book", img: "1f4d6", cl: "本", a: "新", h: "漂亮" },
          { id: "qianbi", zh: "铅笔", py: "qiānbǐ", vi: "cái bút chì", vb: "bút chì", en: "pencil", img: "270f", cl: "支", a: "新", h: "长" },
          { id: "shubao", zh: "书包", py: "shūbāo", vi: "cái cặp sách", vb: "cặp sách", en: "schoolbag", img: "1f392", cl: "个", a: "大", h: "漂亮" },
          { id: "chizi", zh: "尺子", py: "chǐzi", vi: "cái thước", vb: "thước", en: "ruler", img: "1f4cf", cl: "把", a: "新", h: "长" },
          { id: "jiandao", zh: "剪刀", py: "jiǎndāo", vi: "cái kéo", vb: "kéo", en: "scissors", ep: "scissors", ea: "a pair of", pl: 1, img: "2702", cl: "把", a: "小" }
        ],
        [
          { id: "xiaopengyou", zh: "小朋友", py: "xiǎopéngyou", vi: "bạn nhỏ", en: "child", ep: "children", img: "1f9d2", h: "可爱", v: "玩" },
          { id: "xiaoche", zh: "校车", py: "xiàochē", vi: "chiếc xe buýt trường", vb: "xe buýt trường", en: "school bus", ep: "school buses", img: "1f68c", cl: "辆", a: "黄", h: "快" },
          { id: "wanju", zh: "玩具", py: "wánjù", vi: "món đồ chơi", vb: "đồ chơi", en: "toy", img: "1f9f8", cl: "个", a: "新", h: "可爱" },
          { id: "qiu", zh: "球", py: "qiú", vi: "quả bóng", vb: "bóng", en: "ball", img: "26bd", cl: "个", a: "大", h: "漂亮" },
          { id: "jimu", zh: "积木", py: "jīmù", vi: "khối xếp hình", vb: "xếp hình", en: "building blocks", ep: "building blocks", pl: 1, img: "1f9f1", h: "漂亮" },
          { id: "hua", zh: "画", py: "huà", vi: "bức tranh", vb: "tranh", en: "picture", img: "1f5bc", cl: "张", a: "新", h: "漂亮" },
          { id: "yinyue", zh: "音乐", py: "yīnyuè", vi: "âm nhạc", en: "music", m: 1, img: "1f3b5", h: "好听" },
          { id: "diannao", zh: "电脑", py: "diànnǎo", vi: "chiếc máy tính", vb: "máy tính", en: "computer", img: "1f4bb", cl: "台", a: "新", h: "快" },
          { id: "zhong", zh: "钟", py: "zhōng", vi: "cái đồng hồ", vb: "đồng hồ", en: "clock", img: "23f0", cl: "个", a: "大", h: "漂亮" },
          { id: "ditu", zh: "地图", py: "dìtú", vi: "tấm bản đồ", vb: "bản đồ", en: "map", img: "1f5fa", cl: "张", a: "新", h: "大" }
        ]
      ]
    },
    {
      id: "things", zh: "东西", py: "dōngxi", vi: "Đồ vật", en: "Things",
      kind: "thing", ask: "Đồ vật nào vừa được đọc?", bg: "#EFEAFB", line: "#D6CCF1", ink: "#5B34A8", icon: "box",
      stages: [
        [
          { id: "yizi", zh: "椅子", py: "yǐzi", vi: "cái ghế", vb: "ghế", en: "chair", img: "1fa91", cl: "把", a: "小", h: "漂亮" },
          { id: "chuang", zh: "床", py: "chuáng", vi: "cái giường", vb: "giường", en: "bed", img: "1f6cf", cl: "张", a: "大", h: "舒服" },
          { id: "men", zh: "门", py: "mén", vi: "cánh cửa", vb: "cửa", en: "door", img: "1f6aa", cl: "扇", a: "新", h: "大" },
          { id: "deng", zh: "灯", py: "dēng", vi: "cái đèn", vb: "đèn", en: "lamp", img: "1f4a1", cl: "盏", a: "小", h: "亮" },
          { id: "beizi", zh: "杯子", py: "bēizi", vi: "cái cốc", vb: "cốc", en: "cup", img: "1f964", cl: "个", a: "小", h: "漂亮" },
          { id: "san", zh: "伞", py: "sǎn", vi: "cái ô", vb: "ô", en: "umbrella", img: "2602", cl: "把", a: "红", h: "漂亮" },
          { id: "yaoshi", zh: "钥匙", py: "yàoshi", vi: "chiếc chìa khóa", vb: "chìa khóa", en: "key", img: "1f511", cl: "把", a: "新", h: "小" },
          { id: "shouji", zh: "手机", py: "shǒujī", vi: "chiếc điện thoại", vb: "điện thoại", en: "phone", img: "1f4f1", cl: "部", a: "新", h: "快" },
          { id: "dianshi", zh: "电视", py: "diànshì", vi: "cái ti vi", vb: "ti vi", en: "TV", ep: "TVs", ea: "a", img: "1f4fa", cl: "台", a: "大", h: "亮" },
          { id: "yanjing", zh: "眼镜", py: "yǎnjìng", vi: "cái kính", vb: "kính", en: "glasses", ep: "glasses", ea: "a pair of", img: "1f453", cl: "副", a: "新", h: "漂亮" }
        ],
        [
          { id: "yifu", zh: "衣服", py: "yīfu", vi: "quần áo", vb: "áo", en: "clothes", ep: "clothes", ea: "a piece of", pl: 1, img: "1f455", cl: "件", a: "新", h: "漂亮" },
          { id: "xiezi", zh: "鞋子", py: "xiézi", vi: "đôi giày", vb: "giày", en: "shoe", ep: "shoes", pl: 1, img: "1f45f", cl: "双", a: "红", h: "漂亮" },
          { id: "maozi", zh: "帽子", py: "màozi", vi: "cái mũ", vb: "mũ", en: "hat", img: "1f9e2", cl: "顶", a: "红", h: "可爱" },
          { id: "shoubiao", zh: "手表", py: "shǒubiǎo", vi: "chiếc đồng hồ đeo tay", vb: "đồng hồ đeo tay", en: "watch", ep: "watches", img: "231a", cl: "只", a: "新", h: "漂亮" },
          { id: "che", zh: "车", py: "chē", vi: "chiếc xe", vb: "xe", en: "car", img: "1f697", cl: "辆", a: "红", h: "快" },
          { id: "feiji", zh: "飞机", py: "fēijī", vi: "chiếc máy bay", vb: "máy bay", en: "airplane", img: "2708", cl: "架", a: "大", h: "快" },
          { id: "zixingche", zh: "自行车", py: "zìxíngchē", vi: "chiếc xe đạp", vb: "xe đạp", en: "bicycle", img: "1f6b2", cl: "辆", a: "红", h: "漂亮" },
          { id: "chuan", zh: "船", py: "chuán", vi: "chiếc thuyền", vb: "thuyền", en: "boat", img: "1f6a2", cl: "条", a: "小", h: "大" },
          { id: "huoche", zh: "火车", py: "huǒchē", vi: "đoàn tàu hỏa", vb: "tàu hỏa", en: "train", img: "1f686", cl: "列", a: "长", h: "快" },
          { id: "qiqiu", zh: "气球", py: "qìqiú", vi: "quả bóng bay", vb: "bóng bay", en: "balloon", img: "1f388", cl: "个", a: "红", h: "漂亮" }
        ]
      ]
    },
    {
      id: "colors", zh: "颜色", py: "yánsè", vi: "Màu sắc", en: "Colors",
      kind: "color", ask: "Màu nào vừa được đọc?", bg: "#FDEAF4", line: "#F6C9E1", ink: "#A3246B", icon: "drop",
      stages: [
        [
          { id: "hongse", zh: "红色", py: "hóngsè", vi: "màu đỏ", vc: "đỏ", en: "red", m: 1, img: "1f534", ex: "苹果" },
          { id: "huangse", zh: "黄色", py: "huángsè", vi: "màu vàng", vc: "vàng", en: "yellow", m: 1, img: "1f7e1", ex: "香蕉" },
          { id: "lanse", zh: "蓝色", py: "lánsè", vi: "màu xanh dương", vc: "xanh dương", en: "blue", m: 1, img: "1f535", ex: "鲸鱼" },
          { id: "lvse", zh: "绿色", py: "lǜsè", vi: "màu xanh lá", vc: "xanh lá", en: "green", m: 1, img: "1f7e2", ex: "青蛙" },
          { id: "baise", zh: "白色", py: "báisè", vi: "màu trắng", vc: "trắng", en: "white", m: 1, img: "26aa", ex: "兔子" },
          { id: "heise", zh: "黑色", py: "hēisè", vi: "màu đen", vc: "đen", en: "black", m: 1, img: "26ab", ex: "猫" },
          { id: "zise", zh: "紫色", py: "zǐsè", vi: "màu tím", vc: "tím", en: "purple", m: 1, img: "1f7e3", ex: "葡萄" },
          { id: "chengse", zh: "橙色", py: "chéngsè", vi: "màu cam", vc: "cam", en: "orange", m: 1, img: "1f7e0", ex: "胡萝卜" },
          { id: "zongse", zh: "棕色", py: "zōngsè", vi: "màu nâu", vc: "nâu", en: "brown", m: 1, img: "1f7e4", ex: "熊" },
          { id: "fenhongse", zh: "粉红色", py: "fěnhóngsè", vi: "màu hồng", vc: "hồng", en: "pink", m: 1, img: "1fa77", ex: "猪" }
        ],
        [
          { id: "huise", zh: "灰色", py: "huīsè", vi: "màu xám", vc: "xám", en: "gray", m: 1, img: "1fa76", ex: "大象" },
          { id: "jinse", zh: "金色", py: "jīnsè", vi: "màu vàng kim", vc: "vàng kim", en: "gold", m: 1, img: "1f947", ex: "狮子" },
          { id: "yinse", zh: "银色", py: "yínsè", vi: "màu bạc", vc: "bạc", en: "silver", m: 1, img: "1f948", ex: "勺子" },
          { id: "caihong", zh: "彩虹", py: "cǎihóng", vi: "cầu vồng", en: "rainbow", img: "1f308",
            p: [["大 W", "cầu vồng lớn", "big rainbow"]],
            s: [["这 是 W", "Đây là cầu vồng.", "This is a rainbow."], ["W 很 漂亮", "Cầu vồng rất đẹp.", "The rainbow is very pretty."]] },
          { id: "taiyang", zh: "太阳", py: "tàiyáng", vi: "mặt trời", en: "sun", img: "2600",
            p: [["黄色 的 W", "mặt trời màu vàng", "yellow sun"]],
            s: [["这 是 W", "Đây là mặt trời.", "This is the sun."], ["W 是 黄色 的", "Mặt trời màu vàng.", "The sun is yellow."], ["W 很 大", "Mặt trời rất to.", "The sun is very big."]] },
          { id: "yueliang", zh: "月亮", py: "yuèliang", vi: "mặt trăng", en: "moon", img: "1f319",
            p: [["白色 的 W", "mặt trăng màu trắng", "white moon"]],
            s: [["这 是 W", "Đây là mặt trăng.", "This is the moon."], ["W 是 白色 的", "Mặt trăng màu trắng.", "The moon is white."], ["W 很 漂亮", "Mặt trăng rất đẹp.", "The moon is very pretty."]] },
          { id: "xingxing", zh: "星星", py: "xīngxing", vi: "ngôi sao", en: "star", img: "2b50",
            p: [["小 W", "ngôi sao nhỏ", "small star"]],
            s: [["这 是 W", "Đây là ngôi sao.", "This is a star."], ["W 是 黄色 的", "Ngôi sao màu vàng.", "The star is yellow."], ["W 很 小", "Ngôi sao rất nhỏ.", "The star is very small."]] },
          { id: "yun", zh: "云", py: "yún", vi: "đám mây", en: "cloud", img: "2601",
            p: [["白色 的 W", "đám mây trắng", "white cloud"]],
            s: [["这 是 W", "Đây là đám mây.", "This is a cloud."], ["W 是 白色 的", "Đám mây màu trắng.", "The cloud is white."], ["W 很 大", "Đám mây rất to.", "The cloud is very big."]] },
          { id: "huaduo", zh: "花", py: "huā", vi: "bông hoa", en: "flower", img: "1f338",
            p: [["红色 的 W", "bông hoa đỏ", "red flower"]],
            s: [["这 是 W", "Đây là bông hoa.", "This is a flower."], ["W 是 红色 的", "Bông hoa màu đỏ.", "The flower is red."], ["W 很 漂亮", "Bông hoa rất đẹp.", "The flower is very pretty."]] },
          { id: "aixin", zh: "爱心", py: "àixīn", vi: "trái tim", en: "heart", img: "2764",
            p: [["红色 的 W", "trái tim đỏ", "red heart"]],
            s: [["这 是 W", "Đây là trái tim.", "This is a heart."], ["W 是 红色 的", "Trái tim màu đỏ.", "The heart is red."], ["我 喜欢 W", "Con thích trái tim.", "I like hearts."]] }
        ]
      ]
    },
    {
      id: "numbers", zh: "数字", py: "shùzì", vi: "Số đếm", en: "Numbers",
      kind: "num", ask: "Số nào vừa được đọc?", bg: "#E3F6F2", line: "#BFE6DE", ink: "#0E6B5C", icon: "hash",
      stages: [
        [
          { id: "n1", zh: "一", py: "yī", vi: "một", en: "one", t: "o", img: "num-1", ex: ["猫", "只"] },
          { id: "n2", zh: "二", py: "èr", vi: "hai", en: "two", t: "o", img: "num-2", ex: ["狗", "只"] },
          { id: "n3", zh: "三", py: "sān", vi: "ba", en: "three", t: "o", img: "num-3", ex: ["鱼", "条"] },
          { id: "n4", zh: "四", py: "sì", vi: "bốn", en: "four", t: "o", img: "num-4", ex: ["兔子", "只"] },
          { id: "n5", zh: "五", py: "wǔ", vi: "năm", en: "five", t: "o", img: "num-5", ex: ["苹果", "个"] },
          { id: "n6", zh: "六", py: "liù", vi: "sáu", en: "six", t: "o", img: "num-6", ex: ["香蕉", "根"] },
          { id: "n7", zh: "七", py: "qī", vi: "bảy", en: "seven", t: "o", img: "num-7", ex: ["鸡蛋", "个"] },
          { id: "n8", zh: "八", py: "bā", vi: "tám", en: "eight", t: "o", img: "num-8", ex: ["糖果", "颗"] },
          { id: "n9", zh: "九", py: "jiǔ", vi: "chín", en: "nine", t: "o", img: "num-9", ex: ["熊猫", "只"] },
          { id: "n10", zh: "十", py: "shí", vi: "mười", en: "ten", t: "o", img: "num-10", ex: ["草莓", "个"] }
        ],
        [
          { id: "n11", zh: "十一", py: "shíyī", vi: "mười một", en: "eleven", t: "o", img: "num-11", ex: ["苹果", "个"] },
          { id: "n12", zh: "十二", py: "shí'èr", vi: "mười hai", en: "twelve", t: "o", img: "num-12", ex: ["鸡蛋", "个"] },
          { id: "n13", zh: "十三", py: "shísān", vi: "mười ba", en: "thirteen", t: "o", img: "num-13", ex: ["糖果", "颗"] },
          { id: "n14", zh: "十四", py: "shísì", vi: "mười bốn", en: "fourteen", t: "o", img: "num-14", ex: ["香蕉", "根"] },
          { id: "n15", zh: "十五", py: "shíwǔ", vi: "mười lăm", en: "fifteen", t: "o", img: "num-15", ex: ["饺子", "个"] },
          { id: "n16", zh: "十六", py: "shíliù", vi: "mười sáu", en: "sixteen", t: "o", img: "num-16", ex: ["草莓", "个"] },
          { id: "n17", zh: "十七", py: "shíqī", vi: "mười bảy", en: "seventeen", t: "o", img: "num-17", ex: ["鱼", "条"] },
          { id: "n18", zh: "十八", py: "shíbā", vi: "mười tám", en: "eighteen", t: "o", img: "num-18", ex: ["猫", "只"] },
          { id: "n19", zh: "十九", py: "shíjiǔ", vi: "mười chín", en: "nineteen", t: "o", img: "num-19", ex: ["狗", "只"] },
          { id: "n20", zh: "二十", py: "èrshí", vi: "hai mươi", en: "twenty", t: "o", img: "num-20", ex: ["鸭子", "只"] }
        ]
      ]
    },
    {
      id: "body", zh: "身体", py: "shēntǐ", vi: "Cơ thể", en: "Body",
      kind: "body", ask: "Bộ phận nào vừa được đọc?", bg: "#FFE9E3", line: "#F7C6BA", ink: "#B23A1E", icon: "body",
      stages: [
        [
          { id: "yanjing2", zh: "眼睛", py: "yǎnjing", vi: "đôi mắt", vb: "mắt", en: "eyes", pl: 1, img: "1f440", h: "大", v: "看" },
          { id: "bizi", zh: "鼻子", py: "bízi", vi: "cái mũi", vb: "mũi", en: "nose", img: "1f443", h: "小", v: "闻" },
          { id: "zuiba", zh: "嘴巴", py: "zuǐba", vi: "cái miệng", vb: "miệng", en: "mouth", img: "1f444", h: "小", v: "吃" },
          { id: "erduo", zh: "耳朵", py: "ěrduo", vi: "đôi tai", vb: "tai", en: "ears", pl: 1, img: "1f442", h: "大", v: "听" },
          { id: "lian", zh: "脸", py: "liǎn", vi: "khuôn mặt", vb: "mặt", en: "face", img: "1f642", h: "可爱" },
          { id: "shou", zh: "手", py: "shǒu", vi: "bàn tay", vb: "tay", en: "hand", img: "270b", h: "小", v: "画画" },
          { id: "jiao", zh: "脚", py: "jiǎo", vi: "bàn chân", vb: "chân", en: "foot", img: "1f9b6", h: "大", v: "跑" },
          { id: "tui", zh: "腿", py: "tuǐ", vi: "cẳng chân", vb: "chân", en: "leg", img: "1f9b5", h: "长", v: "跳" },
          { id: "yachi", zh: "牙齿", py: "yáchǐ", vi: "những chiếc răng", vb: "răng", en: "teeth", pl: 1, img: "1f9b7", h: "白", v: "吃" },
          { id: "toufa", zh: "头发", py: "tóufa", vi: "mái tóc", vb: "tóc", en: "hair", m: 1, img: "1f487", h: "长" }
        ],
        [
          { id: "shouzhi", zh: "手指", py: "shǒuzhǐ", vi: "ngón tay", en: "finger", img: "261d", h: "长" },
          { id: "damuzhi", zh: "大拇指", py: "dàmǔzhǐ", vi: "ngón tay cái", en: "thumb", img: "1f44d", h: "大" },
          { id: "zhijia", zh: "指甲", py: "zhǐjia", vi: "móng tay", en: "fingernail", img: "1f485", h: "长" },
          { id: "shetou", zh: "舌头", py: "shétou", vi: "cái lưỡi", vb: "lưỡi", en: "tongue", img: "1f445", h: "红" },
          { id: "shoubi", zh: "手臂", py: "shǒubì", vi: "cánh tay", en: "arm", img: "1f4aa", h: "长" },
          { id: "xin", zh: "心", py: "xīn", vi: "trái tim", en: "heart", img: "2764", h: "好" },
          { id: "danao", zh: "大脑", py: "dànǎo", vi: "bộ não", en: "brain", img: "1f9e0", h: "聪明" },
          { id: "gutou", zh: "骨头", py: "gǔtou", vi: "cái xương", vb: "xương", en: "bone", img: "1f9b4", h: "白" },
          { id: "tou", zh: "头", py: "tóu", vi: "cái đầu", vb: "đầu", en: "head", img: "1f464", h: "大" },
          { id: "zuichun", zh: "嘴唇", py: "zuǐchún", vi: "đôi môi", vb: "môi", en: "lips", pl: 1, img: "1f48b", h: "红" }
        ]
      ]
    }
  ],

  /* Chủ đề sẽ có ở bản sau (hiện mờ trên trang chủ) */
  SOON: []
};
