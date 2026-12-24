/* =========================================================
   《夜莺》· 配置文件
   nightingale.config.js
   ========================================================= */

window.NIGHTINGALE_CONFIG = {

  /* =========================================================
     基础信息
     ========================================================= */
  meta: {
    title: '夜莺',
    tagline: '第七夜 · 听雨',
    subtitle: '有 些 爱 只 能 记 住',
    hint: '不 完 美 才 是 常 态',
    titleChars: ['夜', '莺']
  },

  /* =========================================================
     记忆清单（v1.8：目录扫描已自动发现以下文件；此处只用于补充
     目录之外的位置，或清单文件缺失时的兜底）
     ---------------------------------------------------------
     标准做法：把文件放进 memory/，然后运行 python3 tools/scan.py
       生成 ./stories.list.js —— 引擎以清单为准，这份数组可以不管。
     引擎仍会读这里：清单不存在、或文件放在 memory/ 之外时，靠它加载。
     不存在的文件会被跳过（不会报错、也不会出牌）。
     ========================================================= */
  stories: [
    './nightingale.config.js',
    './memory/story1.js',
    './memory/story2.js',
    './memory/story3.js',
    './memory/story4.js',
    './memory/story5.js'
  ],

  /* =========================================================
     故事清单（写法与 stories 完全一致 · 目录：archive/）
     ---------------------------------------------------------
     新增一个故事（v1.8 起）：
       1) 把 storyN.js / stoyN.js 放进 memory/ / archive/
       2) 运行 python3 tools/scan.py 重新生成清单
       3) 在 index.html 的预加载区补一行 <script src="./archive/xxx.js">
          （打包 APK / file:// 打开时这一步最稳；漏了也能靠扫描兜底，
            只是会多花一点探测时间）
     ========================================================= */
  storyFiles: [
    './archive/stoy1.js',
    './archive/stoy2.js',
    './archive/stoy3.js',
    './archive/stoy6.js'
  ],

  /* =========================================================
     存档分类
     ---------------------------------------------------------
     记忆（memory）：stories 里所有已存在的文件会自动归入这里；
       还能手工追加「记忆卡」，只改卡面文案、不改进度。
       数组留空 = 只显示自动扫描出来的存档。
     故事（story） ：storyFiles 里所有已存在的文件会自动归入这里；
       同样能手工追加「故事卡」，只改卡面文案、不改进度。
     卡的字段与写法见 docs/story-spec.md §19。
     ========================================================= */
  archives: {
    memory: [
      // 手工「记忆卡」示例（默认注释掉，想用就取消注释并改字段）：
      // { slot: './memory/story3.js', title: '末班车', tagline: '第末班 · 青雾', symbol: '班',
      //   note: '深夜站台，末班车前的十一分钟' },
      // { title: '第八夜', symbol: '☾', note: '还没写完的一段记忆' }
    ],
    story: [
      // 手工「故事卡」示例（写法与上方 memory 完全一致，默认为空）
    ]
  },

  /* =========================================================
     默认主题
     ========================================================= */
  defaultTheme: 'night',

  /* =========================================================
     主题库
     ========================================================= */
  themes: {

    /* 夜 · 默认 */
    night: {
      name: '夜',
      colors: {
        bg:          '#101a24',
        ink:         '#c8c4d8',
        inkDim:      '#938da3',
        accent:      '#e8c99a',
        accentDeep:  '#b08d55',
        line:        'rgba(232,201,154,.14)'
      },
      titleGradient: ['#f2dcb3', '#e8c99a', '#b08d55'],
      typography: {
        fontFamily:    '"Noto Serif SC","Source Han Serif SC","Songti SC","STSong","SimSun",serif',
        fontSizeBase:  '17px',
        lineHeight:    2,
        letterSpacing: '.05em'
      },
      ui: { borderRadius: 10 },
      background: {
        /* 视差深度（0 = 关；只在有鼠标指针的设备上生效） */
        parallax: 0.7,
        stars: {
          enabled: true,
          count: 220,
          color: [232, 220, 192],
          speed: 1,
          shootingStars: true,
          shootingInterval: [9000, 15000]
        },
        fog: {
          enabled: true,
          animationDuration: 50,
          layers: [
            { x: '24%', y: '18%',  color: 'rgba(90,110,190,.14)',  size: '42%' },
            { x: '76%', y: '72%',  color: 'rgba(150,110,190,.10)', size: '48%' },
            { x: '50%', y: '110%', color: 'rgba(50,70,150,.14)',   size: '55%' }
          ]
        },
        /* 光影层（可选）。不写就不显示；玩家还能在「设置 › 光影」里逐层开关。 */
        aurora: {
          enabled: true, duration: 75, opacity: 0.42,
          colors: ['rgba(90,140,220,.16)', 'rgba(140,110,210,.13)', 'rgba(80,180,190,.11)']
        },
        /* 粒子层（v1.3）：preset 可选 snow / petals / embers / fireflies / motes / ash */
        particles: { enabled: true, preset: 'motes', count: 26 },
        /* v1.8 · B2 萤火（画在星空 Canvas 里，≤8 个，呼吸错峰）—— 默认不开，
           想给某个主题加萤火就打开下面这行（写法也接受 fireflies: true）：
        fireflies: { enabled: true, count: 6 },   // color: [r,g,b] 可覆盖，缺省取主题 accent
        */
        dust:   { enabled: true, count: 46, color: [232, 224, 200], size: 1.6, speed: 0.45 },
        glow:   { enabled: true, x: '50%', y: '106%', color: 'rgba(232,201,154,.20)', size: '62%' },
        grain:  { enabled: true, opacity: 0.04 },
        vignette: { enabled: true, strength: 0.52 }
      }
    },

    /* 血 · 暗红 */
    blood: {
      name: '血',
      colors: {
        bg:          '#1a0e15',
        ink:         '#d8c0c8',
        inkDim:      '#a17d8d',
        accent:      '#d88a8a',
        accentDeep:  '#8a4848',
        line:        'rgba(216,138,138,.16)'
      },
      titleGradient: ['#f0c0c0', '#d88a8a', '#8a4848'],
      typography: {
        fontFamily:    '"Noto Serif SC","Songti SC","SimSun",serif',
        fontSizeBase:  '17px',
        lineHeight:    2,
        letterSpacing: '.06em'
      },
      ui: { borderRadius: 9 },
      background: {
        parallax: 0.5,
        stars: {
          enabled: true,
          count: 140,
          color: [216, 180, 180],
          speed: 0.7,
          shootingStars: false
        },
        fog: {
          enabled: true,
          animationDuration: 70,
          layers: [
            { x: '30%', y: '20%', color: 'rgba(150,60,60,.16)', size: '50%' },
            { x: '70%', y: '80%', color: 'rgba(90,30,30,.14)',  size: '55%' }
          ]
        },
        particles: { enabled: true, preset: 'ash', count: 18 },
        vignette: { enabled: true, strength: 0.58 }
      }
    },

    /* 雾 · 青蓝 */
    mist: {
      name: '雾',
      colors: {
        bg:          '#0e1a22',
        ink:         '#b8ccd8',
        inkDim:      '#8299a8',
        accent:      '#9ac8e0',
        accentDeep:  '#4a7a94',
        line:        'rgba(154,200,224,.14)'
      },
      titleGradient: ['#d0e8f4', '#9ac8e0', '#4a7a94'],
      typography: {
        fontFamily:    '"Noto Serif SC","Songti SC",serif',
        fontSizeBase:  '17px',
        lineHeight:    2,
        letterSpacing: '.05em'
      },
      ui: { borderRadius: 11 },
      background: {
        parallax: 0.6,
        stars: {
          enabled: true,
          count: 260,
          color: [200, 220, 240],
          speed: 1.2,
          shootingStars: true,
          shootingInterval: [7000, 13000]
        },
        fog: {
          enabled: true,
          animationDuration: 40,
          layers: [
            { x: '20%', y: '30%', color: 'rgba(80,140,180,.14)', size: '45%' },
            { x: '80%', y: '60%', color: 'rgba(60,120,160,.12)', size: '50%' },
            { x: '50%', y: '100%', color: 'rgba(40,100,140,.14)', size: '58%' }
          ]
        },
        /* 雨夜微尘：慢速上浮的冷光点 */
        particles: { enabled: true, preset: 'motes', count: 22, color: ['#cfe6f5', '#9ac8e0'] },
        vignette: { enabled: true, strength: 0.5 }
      }
    },

    /* 雪 · 极简 */
    snow: {
      name: '雪',
      colors: {
        bg:          '#141821',
        ink:         '#e0e0e4',
        inkDim:      '#9a9aa6',
        accent:      '#c8c8d0',
        accentDeep:  '#808088',
        line:        'rgba(200,200,208,.14)'
      },
      titleGradient: ['#ffffff', '#c8c8d0', '#808088'],
      typography: {
        fontFamily:    '"Noto Serif SC","Songti SC",serif',
        fontSizeBase:  '17px',
        lineHeight:    2.1,
        letterSpacing: '.04em'
      },
      ui: { borderRadius: 9 },
      background: {
        parallax: 0.45,
        stars: {
          enabled: true,
          count: 180,
          color: [240, 240, 248],
          speed: 0.6,
          shootingStars: false
        },
        fog: { enabled: false },
        /* 真的在下雪：白色小点缓落（粒子层） */
        particles: { enabled: true, preset: 'snow', count: 44, size: [1, 3.2] },
        vignette: { enabled: true, strength: 0.46 }
      }
    },

    /* 沙 · 黄昏 */
    sand: {
      name: '沙',
      colors: {
        bg:          '#201a12',
        ink:         '#e0ccb0',
        inkDim:      '#a89078',
        accent:      '#e0b878',
        accentDeep:  '#a07040',
        line:        'rgba(224,184,120,.16)'
      },
      titleGradient: ['#f8e0b8', '#e0b878', '#a07040'],
      typography: {
        fontFamily:    '"Noto Serif SC","Songti SC",serif',
        fontSizeBase:  '17px',
        lineHeight:    2,
        letterSpacing: '.05em'
      },
      ui: { borderRadius: 10 },
      background: {
        parallax: 0.5,
        stars: {
          enabled: true,
          count: 100,
          color: [240, 200, 150],
          speed: 0.5,
          shootingStars: true,
          shootingInterval: [15000, 25000]
        },
        fog: {
          enabled: true,
          animationDuration: 80,
          layers: [
            { x: '30%', y: '30%', color: 'rgba(180,120,60,.14)', size: '55%' },
            { x: '70%', y: '80%', color: 'rgba(120,80,40,.12)',  size: '60%' }
          ]
        },
        /* 黄昏浮尘：暖色微粒 */
        particles: { enabled: true, preset: 'motes', count: 24, color: ['#e0b878', '#f0d8b0'] },
        vignette: { enabled: true, strength: 0.56 }
      }
    },

    /* 纸 · 暖白 */
    paper: {
      name: '纸',
      colors: {
        bg:          '#1e1a14',
        ink:         '#d8d0c0',
        inkDim:      '#9a9088',
        accent:      '#c8a888',
        accentDeep:  '#886848',
        line:        'rgba(200,168,136,.16)'
      },
      titleGradient: ['#e8d8c0', '#c8a888', '#886848'],
      typography: {
        fontFamily:    '"Noto Serif SC","Songti SC","STSong",serif',
        fontSizeBase:  '17px',
        lineHeight:    2,
        letterSpacing: '.06em'
      },
      ui: { borderRadius: 9 },
      background: {
        stars: { enabled: false },
        fog: { enabled: false },
        vignette: { enabled: true, strength: 0.48 }
      }
    }
  },

  /* =========================================================
     全局设置
     ========================================================= */
  settings: {
    typewriter: {
      baseDelay: 45,
      punctDelay: 380,
      commaDelay: 200,
      paraDelay: 280,
      endStartDelay: 1500
    },
    hotspotDuration: 3800,
    features: {
      clock: true,
      statsBar: true,
      hotspots: true,
      achievements: true
    }
  },

  /* =========================================================
     线索
     ========================================================= */
  clues: {
    rain:     { name: '雨声',       desc: '敲在窗上，像谁在敲门。又像谁在走远。' },
    screen:   { name: '亮着的屏',   desc: '她的名字。你没删。你说你忘了，其实没忘。' },
    ring:     { name: '指根的印',   desc: '戒圈摘了。皮肤上留了一圈淡痕。' },
    photo:    { name: '旧照片',     desc: '海边。她笑得很大声，你在看镜头。' },
    letter:   { name: '没寄出的信', desc: '写了十一遍。每一遍结尾都一样：对不起。' },
    pill:     { name: '半瓶药',     desc: '医生开的。吃两粒。剩下的没碰。' },
    voice:    { name: '她的语音',   desc: '「我在楼下。」三年前的。你一直没舍得删。' },
    neighbor: { name: '对面的窗',   desc: '她的窗。灯亮了，又灭了。' },
    goodbye:  { name: '告别',       desc: '你说过。她听见过。' },
    silence:  { name: '沉默',       desc: '你终于明白，有些话说出口，就已经是结局。' }
  },

  /* =========================================================
     回忆 / 结局
     ========================================================= */
  memories: [
    { id: 'end_wrong',   no: '01', name: '打错了',   symbol: '☎', color: '#9a97d0',
      epilogue: '「没事，打错了。」——你骗了她，也骗了自己。' },
    { id: 'end_silence', no: '02', name: '沉默',     symbol: '·', color: '#8898a8',
      epilogue: '你们之间只剩下沉默。沉默是最响的回答。' },
    { id: 'end_hold',    no: '03', name: '抱住你',   symbol: '⌒', color: '#c8a880',
      epilogue: '你以为抱住她就没事了。可她的肩在抖。你抱得越紧，她抖得越厉害。' },
    { id: 'end_letgo',   no: '04', name: '松手',     symbol: '⌇', color: '#7fb8d8',
      epilogue: '你先松的手。她没有回头。你没有追。' },
    { id: 'end_after',   no: '05', name: '后来',     symbol: '⌛', color: '#b898c8',
      epilogue: '后来你学会了独自吃饭。一个人的碗比两个人的难洗，因为没有人在旁边擦干。' },
    { id: 'end_night',   no: '06', name: '第八夜',   symbol: '☾', color: '#f0d8a0',
      epilogue: '你记得一切。她什么都不记得。这就是结局。' },
    { id: 'end_dawn',    no: '07', name: '破晓之前', symbol: '☀', color: '#e6be8a',
      epilogue: '信还是迟了一年。可天亮之前，她终于读完了。' }
  ],

  /* =========================================================
     成就
     ========================================================= */
  /* ---------------------------------------------------------
     v1.8：每条成就多了 4 个**可选**字段（不写就自动派生，旧配置零改动）：
       rarity  'common' | 'rare' | 'legend'  → 卡片角标 1/2/3 个菱形
               缺省：ending → rare、memoryAll → legend、其余 → common
       series  分组标题  缺省：ending/memoryAll → '结局'、
               cluesCount/allClues → '探索'、其余 → '旅程'
       hidden  true = 未解锁时显示剪影 + 谜面（防剧透）
       hint    hidden 成就未解锁时的谜面（替代 desc）
     禁剧透规则：未解锁条目绝不把 name / desc / symbol 写进 DOM。
     --------------------------------------------------------- */
  achievements: [
    { id: 'ach_first_call', name: '拨出去',   desc: '你终于按下那个号码。', symbol: '☎', color: '#a8b4d8',
      unlock: { type: 'flag', flag: 'called' } },

    /* v1.8：hidden + hint —— 未解锁时只给剪影与谜面，解锁后才露出真名真描述 */
    { id: 'ach_letter',     name: '十一遍',   desc: '你写了十一封信。一封都没寄。', symbol: '✎', color: '#d8c8a0',
      hidden: true, hint: '在 某 个 电 话 亭 前 站 很 久',
      unlock: { type: 'flag', flag: 'wroteLetter' } },

    { id: 'ach_rain',       name: '听雨的人', desc: '你听过整夜的雨。', symbol: '☂', color: '#9ac8e0',
      unlock: { type: 'cluesCount', count: 4 } },

    { id: 'ach_silence',    name: '沉默',     desc: '有些话，你终于学会了不说。', symbol: '·', color: '#8898a8',
      unlock: { type: 'ending', id: 'end_silence' } },

    { id: 'ach_letgo',      name: '松手',     desc: '你放手的那一刻，才是最用力的一刻。', symbol: '⌇', color: '#7fb8d8',
      unlock: { type: 'ending', id: 'end_letgo' } },

    { id: 'ach_hold',       name: '抱住',     desc: '你以为抱住就有用。', symbol: '⌒', color: '#c8a880',
      unlock: { type: 'ending', id: 'end_hold' } },

    { id: 'ach_unwritten',  name: '未落墨',   desc: '屏幕暗下前，你把那句话留给了自己。', symbol: '◌', color: '#a8b8c8',
      rarity: 'rare', hidden: true, hint: '在 午 后 的 抽 屉 前 停 住',
      unlock: { type: 'flag', flag: 'unwritten' } },

    { id: 'ach_dawn',       name: '天亮之前', desc: '迟了一年的信，还是交到了她手里。', symbol: '☀', color: '#e6be8a',
      rarity: 'legend', series: '结局', hidden: true, hint: '把 没 寄 出 的 话 递 过 去',
      unlock: { type: 'ending', id: 'end_dawn' } },

    /* v1.8：rarity / series 可显式指定（不写就按 unlock.type 派生） */
    { id: 'ach_all_end',    name: '都懂了',   desc: '你收集了所有的结局。可没有一个是好的。', symbol: '✦', color: '#b898c8',
      rarity: 'legend', series: '结局',
      unlock: { type: 'memoryAll', ids: [
        'end_wrong', 'end_silence', 'end_hold',
        'end_letgo', 'end_after', 'end_night'
      ] } },

    { id: 'ach_night8',     name: '第八夜',   desc: '黑狗把你按在床上，你动不了。', symbol: '☾', color: '#9a9ad8',
      unlock: { type: 'night', id: 'night8' } },

    { id: 'ach_night9',     name: '后来',     desc: '你在街上看见她。你没有走过去。', symbol: '⌛', color: '#f0d8a0',
      unlock: { type: 'night', id: 'night9' } }
  ],

  /* =========================================================
     夜晚
     ========================================================= */
  nights: [

    /* =======================================================
       第七夜 · 雨
       ======================================================= */
    {
      id: 'night7',
      order: 7,
      name: '第七夜 · 雨',
      desc: '分手的第七个夜晚。你还在等她打来。',
      startNode: 'wake',
      unlock: { type: 'always' },

      sceneTint: {
        wake:   'radial-gradient(circle at 50% 40%,rgba(60,60,120,.12),transparent 60%)',
        cry:    'radial-gradient(circle at 50% 45%,rgba(40,40,80,.16),transparent 60%)',
        call:   'radial-gradient(circle at 50% 45%,rgba(120,90,140,.14),transparent 60%)',
        window: 'radial-gradient(circle at 50% 40%,rgba(80,120,180,.14),transparent 60%)'
      },

      decor: {
        wake: `<g fill="none" stroke="currentColor" stroke-width=".7" stroke-linecap="round">
          <rect x="34" y="30" width="32" height="56" rx="4"/>
          <line x1="42" y1="36" x2="58" y2="36" opacity=".5"/>
          <circle cx="50" cy="72" r="2" fill="currentColor" opacity=".5"/>
          <path d="M18 24 L22 34 M82 30 L78 40" opacity=".4"/>
        </g>`,
        call: `<g fill="none" stroke="currentColor" stroke-width=".7" stroke-linecap="round">
          <circle cx="50" cy="50" r="14"/>
          <path d="M44 44 Q50 48 50 56 M56 44 Q50 48 50 56" opacity=".8"/>
          <path d="M26 34 A32 32 0 0 1 74 34" opacity=".4"/>
          <path d="M18 24 A42 42 0 0 1 82 24" opacity=".2"/>
        </g>`,
        window: `<g fill="none" stroke="currentColor" stroke-width=".7" stroke-linecap="round" stroke-linejoin="round">
          <rect x="30" y="26" width="40" height="50" rx="1"/>
          <line x1="50" y1="26" x2="50" y2="76"/>
          <line x1="30" y1="51" x2="70" y2="51"/>
          <path d="M16 34 Q24 40 20 50" opacity=".5"/>
          <path d="M84 44 Q76 52 82 62" opacity=".5"/>
        </g>`
      },

      hotspots: {
        wake: [
          { x: '50%', y: '34%', text: '屏幕亮着。她的名字在最上面。' },
          { x: '50%', y: '68%', text: '雨。已经下了第七天了。' }
        ],
        call: [
          { x: '50%', y: '50%', text: '拨号音。三声。她接了。她没有先开口。' }
        ],
        window: [
          { x: '50%', y: '40%', text: '对面的窗。灯亮着。' }
        ]
      },

      nodes: {

        wake: {
          clockTime: '21:14',
          text: [
            '你在雨声里醒来。',
            '房间是暗的。你不知道自己是什么时候睡着的，也不知道现在是几点。',
            '手机就在枕头边上。屏幕亮着。',
            '<span class="hl hl-warm">她的名字</span>。'
          ],
          choices: [
            { text: '拿起手机，打给她',       to: 'call',   setFlag: 'called' },
            { text: '放下手机，去看那扇窗',   to: 'window' },
            { text: '把脸埋进枕头里',         to: 'cry' }
          ]
        },

        cry: {
          gainClue: 'rain', gainMemory: 1,
          text: [
            '你没有哭。',
            '你只是躺着。雨打在窗上，一下，一下，像谁在外面敲门。',
            '你知道不是她。',
            '但你还是等了很久。'
          ],
          choices: [
            { text: '起身，拿手机',           to: 'call' },
            { text: '继续躺着，直到天亮',     to: 'end_wrong' }
          ]
        },

        window: {
          gainClue: 'neighbor',
          text: [
            '你走到窗边。',
            '对面的窗亮着灯。那是她搬走前的窗。',
            '你知道她已经不住那里了。可你还是看着。',
            '灯亮了很久。然后灭了。'
          ],
          choices: [
            { text: '回去拿手机',             to: 'call' },
            { text: '在窗边站到天亮',         to: 'end_wrong' }
          ]
        },

        call: {
          gainClue: 'screen', gainMemory: 1,
          text: [
            '你按下她的名字。',
            '拨号音。一声。两声。',
            '第三声的时候，她接了。',
            '她没有说话。你能听见她的呼吸。很轻。'
          ],
          choices: [
            { text: '「是我。」',             to: 'say_me' },
            { text: '「对不起。」',           to: 'say_sorry' },
            { text: '什么也不说',             to: 'say_silent' }
          ]
        },

        say_me: {
          gainMemory: 1, gainBond: 1,
          text: [
            '「是我。」',
            '对面沉默了两秒。',
            '「我知道，」她说。她的声音很轻，比记忆里轻。',
            '「有事吗？」'
          ],
          choices: [
            { text: '「我想你了。」',         to: 'miss_you', gainBond: 2 },
            { text: '「我……没事。」',       to: 'wrong',    gainMemory: 1 },
            { text: '「我们能见一面吗。」',   to: 'meet',     gainBond: 1 }
          ]
        },

        say_sorry: {
          gainMemory: 2,
          text: [
            '「对不起。」',
            '她没有立刻回答。',
            '过了很久，她说：「你已经说过了。」',
            '「很多次。」'
          ],
          choices: [
            { text: '「可我还是想说。」',     to: 'miss_you', gainBond: 1 },
            { text: '「那我还能说什么。」',   to: 'nothing_left' }
          ]
        },

        say_silent: {
          gainClue: 'silence', gainMemory: 1,
          text: [
            '你什么也没说。',
            '她也没说。',
            '电话里只有雨声。你的，和她的。',
            '其实你们的雨，是同一场。'
          ],
          choices: [
            { text: '「我想你了。」',         to: 'miss_you', gainBond: 1 },
            { text: '挂掉电话',               to: 'end_silence' }
          ]
        },

        miss_you: {
          gainMemory: 2, gainBond: 2,
          text: [
            '「我想你了。」',
            '她深吸了一口气。',
            '「别这样，」她说。',
            '「你这样说，我没办法挂电话。」'
          ],
          choices: [
            { text: '「那就别挂。」',         to: 'dont_hang', gainBond: 1 },
            { text: '「对不起。挂了。」',     to: 'end_letgo' }
          ]
        },

        dont_hang: {
          gainMemory: 1, gainBond: 1,
          text: [
            '「那就别挂。」',
            '她笑了。你知道那不是真的笑。',
            '「你知道吗，」她说，「你总是这样。」',
            '「你总是在我要走的时候，才挽留。」'
          ],
          choices: [
            { text: '「那你回来。」',         to: 'come_back', require: ['silence'] },
            { text: '「我知道我错了。」',     to: 'know_wrong' },
            { text: '「那你走吧。」',         to: 'end_letgo' }
          ]
        },

        come_back: {
          gainMemory: 2, gainBond: 2,
          text: [
            '「那你回来。」',
            '她沉默了很长时间。',
            '「我回不去了，」她说。',
            '「不是因为你。是因为我自己。」'
          ],
          choices: [
            { text: '「那我等你。」',         to: 'wait_for' },
            { text: '「我懂了。」',           to: 'end_letgo' }
          ]
        },

        wait_for: {
          gainMemory: 2,
          text: [
            '「那我等你。」',
            '「别等。」',
            '「为什么？」',
            '「因为你等的那个我，已经不在了。」',
            '她的声音里第一次有了哽咽。'
          ],
          choices: [
            { text: '「我不在乎。」',         to: 'end_hold' },
            { text: '「……好。」',            to: 'end_letgo' }
          ]
        },

        know_wrong: {
          gainMemory: 1,
          text: [
            '「我知道我错了。」',
            '「你没有错。」她说，「我们都没有错。」',
            '「只是不合适。只是时间不对。只是……」',
            '她没有说完。'
          ],
          choices: [
            { text: '「只是什么？」',         to: 'nothing_left' },
            { text: '「我知道了。」',         to: 'end_letgo' }
          ]
        },

        meet: {
          gainMemory: 1,
          text: [
            '「我们能见一面吗。」',
            '她想了很久。',
            '「见面又能怎么样呢。」',
            '「见了面，你还是你，我还是我。」'
          ],
          choices: [
            { text: '「就当是告别。」',       to: 'farewell' },
            { text: '「那算了。」',           to: 'end_silence' }
          ]
        },

        farewell: {
          gainClue: 'goodbye', gainMemory: 2, gainBond: 1,
          text: [
            '「就当是告别。」',
            '「……好。」',
            '「明天下午。老地方。」',
            '「好。」',
            '你们都没有挂电话。',
            '谁也没有先挂。',
            '最后还是她挂了。',
            '——你听见了那一声「嘟」。'
          ],
          choices: [
            { text: '把手机放回枕边',         to: 'end_silence' }
          ]
        },

        nothing_left: {
          gainMemory: 1,
          text: [
            '「那我们还有什么。」',
            '「没有了。」她说。',
            '「该说的都说过了。该做的都做过了。」',
            '「只剩下把对方记住这一件事。」'
          ],
          choices: [
            { text: '「那就记住吧。」',       to: 'remember' },
            { text: '挂掉电话',               to: 'end_silence' }
          ]
        },

        remember: {
          gainClue: 'silence', gainMemory: 2, gainBond: 1,
          text: [
            '「那就记住吧。」',
            '她没有说话。',
            '你也没有。',
            '这一次，是你们同时挂的。',
            '——像约好了一样。'
          ],
          choices: [
            { text: '握着手机，坐到天亮',     to: 'end_hold' }
          ]
        },

        wrong: {
          gainMemory: 1,
          text: [
            '「我……没事。」',
            '电话那头，她轻轻笑了一声。',
            '「那你打电话干嘛。」',
            '「没事，」你说，「打错了。」'
          ],
          choices: [
            { text: '挂掉电话',               to: 'end_wrong' }
          ]
        },

        end_wrong: {
          ending: 'end_wrong',
          text: [
            '你挂掉电话。',
            '雨还在下。',
            '你看着屏幕上的通话记录，看了很久。',
            '然后你长按，删除。',
            '删掉的那一刻，你才发现——',
            '这是你们最后一次通话。',
            '你甚至没有好好说再见。'
          ]
        },

        end_silence: {
          ending: 'end_silence',
          text: [
            '你没有说话。',
            '她也没有。',
            '雨声占据了整条线路。',
            '然后是一声「嘟」。',
            '你把手机贴在耳朵上，贴了很久。',
            '直到屏幕黑掉。',
            '这一夜，你终于听懂了雨。'
          ]
        },

        end_hold: {
          ending: 'end_hold',
          text: [
            '你抱着手机，像抱着她。',
            '你闭上眼睛，想象她还在。',
            '雨还在下。',
            '你知道她不会回来了。',
            '你也知道你明天醒来，还是会想她。',
            '后来的很多个夜里，你都这样抱着手机睡着。',
            '没有人知道。'
          ]
        },

        end_letgo: {
          ending: 'end_letgo',
          text: [
            '「那你走吧。」',
            '电话那头，她安静了很久。',
            '「好。」',
            '她先挂了。',
            '你听着那一声「嘟」，忽然发现——',
            '松手的那一刻，才是最用力的一刻。',
            '你终于明白，有些人，是留不住的。'
          ]
        }
      }
    },

    /* =======================================================
       第八夜 · 黑狗
       ======================================================= */
    {
      id: 'night8',
      order: 8,
      name: '第八夜 · 黑狗',
      desc: '它把你按在床上。你动不了。',
      startNode: 'morning',
      unlock: { type: 'ending', id: 'end_silence' },

      sceneTint: {
        morning: 'radial-gradient(circle at 50% 40%,rgba(30,30,60,.22),transparent 60%)',
        bed:     'radial-gradient(circle at 50% 45%,rgba(20,20,40,.30),transparent 60%)',
        write_letter: 'radial-gradient(circle at 50% 45%,rgba(120,100,80,.12),transparent 60%)'
      },

      decor: {
        morning: `<g fill="none" stroke="currentColor" stroke-width=".7" stroke-linecap="round">
          <rect x="30" y="40" width="40" height="26" rx="2"/>
          <line x1="30" y1="53" x2="70" y2="53"/>
          <circle cx="50" cy="76" r="1.5" fill="currentColor" opacity=".4"/>
        </g>`,
        bed: `<g fill="none" stroke="currentColor" stroke-width=".7" stroke-linecap="round" stroke-linejoin="round">
          <path d="M20 62 L80 62 L76 74 L24 74 Z"/>
          <path d="M24 62 L24 54 Q24 50 30 50 L70 50 Q76 50 76 54 L76 62"/>
          <path d="M30 50 Q36 40 50 42 Q64 40 70 50" opacity=".6"/>
        </g>`,
        write_letter: `<g fill="none" stroke="currentColor" stroke-width=".7" stroke-linecap="round" stroke-linejoin="round">
          <rect x="26" y="36" width="48" height="32" rx="1"/>
          <path d="M26 36 L50 56 L74 36"/>
          <path d="M40 56 L40 68 M60 56 L60 68" opacity=".5"/>
        </g>`,
        eleven: `<g fill="none" stroke="currentColor" stroke-width=".7" stroke-linecap="round" stroke-linejoin="round">
          <rect x="26" y="36" width="48" height="32" rx="1"/>
          <path d="M26 36 L50 56 L74 36"/>
          <path d="M40 56 L40 68 M60 56 L60 68" opacity=".5"/>
        </g>`
      },

      hotspots: {
        morning: [
          { x: '50%', y: '50%', text: '你睁开眼睛。天花板是白的。' },
          { x: '50%', y: '70%', text: '你想不起来昨晚做了什么梦。' }
        ],
        write_letter: [
          { x: '50%', y: '48%', text: '十一封信。没有一封寄出去。' }
        ]
      },

      nodes: {

        morning: {
          clockTime: '06:50',
          text: [
            '你睁开眼睛。',
            '天花板是白的。光是灰的。',
            '你想坐起来。',
            '你发现你坐不起来。',
            '<span class="hl hl-shatter">有什么东西坐在你胸口上。</span>',
            '它没有形状，没有名字。',
            '但你认识它。'
          ],
          choices: [
            { text: '试着推开它',             to: 'push' },
            { text: '不动，躺着',             to: 'bed' },
            { text: '叫它的名字',             to: 'name_it' }
          ]
        },

        push: {
          gainClue: 'pill', gainMemory: 1,
          text: [
            '你用力。',
            '你推开了它。你坐了起来。',
            '桌上有一瓶药，半瓶。医生开的。',
            '你吃了两粒。剩下的没动。',
            '你不知道自己在等什么。'
          ],
          choices: [
            { text: '去写一封信',             to: 'write_letter' },
            { text: '回到床上',               to: 'bed' }
          ]
        },

        name_it: {
          gainClue: 'pill', gainMemory: 2,
          text: [
            '你叫它的名字。',
            '它笑了。',
            '——它说，你可以叫我抑郁。',
            '——也可以叫我，你。'
          ],
          choices: [
            { text: '「我不是你。」',         to: 'refuse' },
            { text: '「那你留下来吧。」',     to: 'bed' }
          ]
        },

        refuse: {
          gainMemory: 1,
          text: [
            '「我不是你。」',
            '它不说话了。',
            '但它没有走。它只是坐得轻了一点。',
            '你知道，它今天不打算走。'
          ],
          choices: [
            { text: '去写一封信',             to: 'write_letter' },
            { text: '躺回去',                 to: 'bed' }
          ]
        },

        bed: {
          clockTime: '14:30',
          gainClue: 'pill', gainMemory: 1,
          text: [
            '你没有动。',
            '你躺了很久。',
            '久到光从灰变成白，又从白变成灰。',
            '你想起她的脸。',
            '你想不起她的声音了。'
          ],
          choices: [
            { text: '看一眼窗外的天色',       to: 'afternoon' },
            { text: '去写信',                 to: 'write_letter' },
            { text: '继续躺着',               to: 'end_after' }
          ]
        },

        afternoon: {
          clockTime: '14:40',
          gainMemory: 1,
          text: [
            '两点四十分。',
            '椅背上还挂着昨天那件外套。',
            '你忽然记起来——昨晚好像说过，明天下午，老地方。',
            '门就在四步之外。',
            '可黑狗的爪子按在你的胸口上。四步像隔着一整场雨。'
          ],
          choices: [
            { text: '拉开床头旧抽屉',         to: 'drawer' },
            { text: '把脸埋回枕头',           to: 'write_letter' }
          ]
        },

        drawer: {
          clockTime: '15:05',
          gainClue: 'ring', gainMemory: 1,
          text: [
            '抽屉拉得很慢。木头发出一点潮湿的响。',
            '角落里躺着一只旧铁盒，里面有一枚早就摘下来的银圈。',
            '你低头看自己的无名指。',
            '皮肤上还留着一圈很淡的印，像晒过太阳后没晒匀的地方。',
            '铁盒底下压着一张折了角的相纸。'
          ],
          choices: [
            { text: '翻开那张旧照片',         to: 'old_photo' },
            { text: '合上抽屉，不再看',       to: 'write_letter', setFlag: 'unwritten' }
          ]
        },

        old_photo: {
          clockTime: '15:20',
          gainClue: 'photo', gainMemory: 1, gainBond: 1,
          text: [
            '是海边。',
            '风把她的头发吹得很乱，她笑得很大声，眼睛弯成两道细缝。',
            '你站在她旁边，直直看着镜头，手背贴着她的手背。',
            '那时候你们都以为，风停了，手也不会松。',
            '床头的手机忽然暗下去之前，屏幕角落跳出一条很久以前的语音。'
          ],
          choices: [
            { text: '点开那条三年前的语音',   to: 'listen_voice' },
            { text: '等屏幕自己暗下去',       to: 'write_letter', setFlag: 'unwritten' }
          ]
        },

        listen_voice: {
          clockTime: '15:40',
          gainClue: 'voice', gainMemory: 2, gainBond: 1,
          text: [
            '只有三秒钟。',
            '<span class="hl">「我在楼下。」</span>',
            '背景里有一点很轻的风声，还有她忍住没笑出来的气音。',
            '三秒钟播完了。房间里重新安静下来。',
            '你终于又想起她的声音了。',
            '也终于知道，今天下午你是去不了了。'
          ],
          choices: [
            { text: '把旧物放进大衣口袋，去写信', to: 'write_letter', setFlag: 'keptMementos' },
            { text: '把铁盒放回原处，去写信',     to: 'write_letter' }
          ]
        },

        write_letter: {
          gainClue: 'letter', gainMemory: 2,
          text: [
            '你坐起来，拿出一张纸。',
            '你写下第一行：「对不起。」',
            '你撕掉。',
            '你写下第二行：「我想你。」',
            '你撕掉。',
            '你写了十一遍。',
            '你把十一张纸都放在桌上。',
            '你一封都没有寄。'
          ],
          choices: [
            { text: '看着那十一张纸',         to: 'eleven' }
          ]
        },

        eleven: {
          gainClue: 'letter', gainMemory: 1, setFlag: 'wroteLetter',
          text: [
            '十一张纸。每一张的开头都不一样。',
            '结尾都一样：',
            '<span class="hl hl-shatter">对不起。</span>',
            '你终于明白了——',
            '你要说的，从来不是那三句。',
            '你要说的是：我还在等。'
          ],
          choices: [
            { text: '把纸收起来',             to: 'end_after' },
            { text: '撕掉所有纸',             to: 'end_night' }
          ]
        },

        end_after: {
          ending: 'end_after',
          text: [
            '你躺回床上。',
            '黑狗还在。',
            '它已经成了你的一部分。',
            '后来的日子里，你学会了和它一起吃饭，一起走路，一起睡觉。',
            '没有人知道。',
            '你也没有告诉任何人。',
            '你活着。',
            '你只是活着。'
          ]
        },

        end_night: {
          ending: 'end_night',
          text: [
            '你把十一张纸撕得粉碎。',
            '你看着它们落在地板上。',
            '你忽然笑了。',
            '——你终于写完了那封信。',
            '你写了一夜。',
            '第二天醒来，你不记得昨晚写过什么。',
            '你只记得雨。',
            '你只记得她的名字。'
          ]
        }
      }
    },

    /* =======================================================
       第九夜 · 后来
       ======================================================= */
    {
      id: 'night9',
      order: 9,
      name: '第九夜 · 后来',
      desc: '一年后。你在街上看见她。',
      startNode: 'street',
      unlock: { type: 'memoryAll', ids: ['end_after', 'end_night'] },

      sceneTint: {
        street: 'radial-gradient(circle at 50% 45%,rgba(90,90,120,.14),transparent 60%)',
        cafe:   'radial-gradient(circle at 50% 45%,rgba(180,140,90,.12),transparent 60%)',
        home:   'radial-gradient(circle at 50% 45%,rgba(40,40,70,.20),transparent 60%)'
      },

      decor: {
        street: `<g fill="none" stroke="currentColor" stroke-width=".7" stroke-linecap="round">
          <circle cx="36" cy="34" r="4"/>
          <path d="M36 38 L36 62 M36 46 L28 52 M36 46 L44 52 M36 62 L30 76 M36 62 L42 76"/>
          <circle cx="64" cy="36" r="4" opacity=".5"/>
          <path d="M64 40 L64 62 M64 48 L58 54 M64 48 L70 54 M64 62 L60 76 M64 62 L68 76" opacity=".5"/>
        </g>`,
        cafe: `<g fill="none" stroke="currentColor" stroke-width=".7" stroke-linecap="round" stroke-linejoin="round">
          <path d="M34 46 L64 46 L60 68 Q58 72 50 72 Q42 72 40 68 Z"/>
          <path d="M64 52 Q70 52 70 58 Q70 64 64 64" opacity=".7"/>
          <path d="M46 36 Q48 30 46 26 M54 36 Q56 30 54 26" opacity=".5"/>
        </g>`,
        home: `<g fill="none" stroke="currentColor" stroke-width=".7" stroke-linecap="round" stroke-linejoin="round">
          <path d="M26 52 L50 30 L74 52"/>
          <path d="M34 52 L34 76 L66 76 L66 52"/>
          <path d="M44 76 L44 62 L56 62 L56 76" opacity=".7"/>
        </g>`
      },

      hotspots: {
        street: [
          { x: '50%', y: '46%', text: '她在马路对面。她瘦了。' },
          { x: '50%', y: '62%', text: '你手里拎着一袋菜。像是要回家做饭。' }
        ]
      },

      nodes: {

        street: {
          clockTime: '17:40',
          gainMemory: 1,
          text: [
            '一年后。',
            '你在街上看见她。',
            '她在马路对面，穿着一件你不认识的大衣。',
            '她瘦了。笑得比以前少。',
            '——或者是你太久没见了，已经不记得她笑起来什么样子。'
          ],
          choices: [
            { text: '走过去叫她',             to: 'call_out' },
            { text: '停在原地看她',           to: 'watch' },
            { text: '转身，绕另一条路回家',   to: 'home' }
          ]
        },

        call_out: {
          gainMemory: 1, gainBond: 1,
          text: [
            '你叫了她的名字。',
            '她转过身。',
            '她看见你。她愣了一下。',
            '然后她笑了。',
            '——很淡的一个笑。像很久以前的某一个下午。'
          ],
          choices: [
            { text: '「最近好吗？」',         to: 'how_are_you' },
            { text: '「好久不见。」',         to: 'long_time' }
          ]
        },

        how_are_you: {
          gainMemory: 1,
          text: [
            '「最近好吗？」',
            '「挺好的。」她说。',
            '「你呢？」',
            '「也挺好。」',
            '你们都知道自己在说假话。',
            '但你们都笑着说。'
          ],
          choices: [
            { text: '「要不要一起喝杯咖啡？」', to: 'cafe' },
            { text: '「那我先走了。」',         to: 'leave' }
          ]
        },

        long_time: {
          gainMemory: 1,
          text: [
            '「好久不见。」',
            '「嗯。」',
            '你们站在路边，谁也没动。',
            '车流从你们中间穿过去，一辆，又一辆。',
            '像是隔了一条河。'
          ],
          choices: [
            { text: '「我请你喝杯咖啡吧。」', to: 'cafe' },
            { text: '「那我就先走了。」',     to: 'leave' }
          ]
        },

        cafe: {
          gainMemory: 1, gainBond: 1,
          text: [
            '你们坐在咖啡馆里。',
            '她点了一杯美式。你记得她以前只喝拿铁。',
            '她低着头，用勺子搅着咖啡，搅了很久。',
            '你没有说话。',
            '她也没有。'
          ],
          choices: [
            { text: '「你换口味了。」',       to: 'taste_changed' },
            { text: '「我一直在想你。」',     to: 'still_think' }
          ]
        },

        taste_changed: {
          gainMemory: 1,
          text: [
            '「你换口味了。」',
            '「嗯，」她说，「人总是会变的。」',
            '你听出了这句话的另一半。',
            '——你没有说出口。'
          ],
          choices: [
            { text: '「那我呢。」',           to: 'still_think' },
            { text: '「是啊。」',             to: 'leave' }
          ]
        },

        still_think: {
          gainMemory: 2,
          text: [
            '「我一直在想你。」',
            '她停下勺子。',
            '她抬起头，看着你。',
            '「我知道，」她说。',
            '「我也想过你。很久。」',
            '「但后来就不想了。」'
          ],
          choices: [
            { text: '「为什么。」',           to: 'because' },
            { text: '「我懂了。」',           to: 'understand' }
          ]
        },

        because: {
          gainMemory: 2,
          text: [
            '「为什么。」',
            '「因为想一个人太累了。」她说。',
            '「我有一次坐在这个位置上，等了你两个小时。」',
            '「你没有来。」',
            '「那天之后，我就不想了。」',
            '你记得那天。你在家躺着，什么也没做。'
          ],
          choices: [
            { text: '「对不起。」',                     to: 'understand' },
            { text: '「那天我也在家。只是走不出门。」', to: 'confess' },
            { text: '「我可以再来一次吗。」',           to: 'one_more' }
          ]
        },

        confess: {
          gainClue: 'ring', gainMemory: 2, gainBond: 1,
          text: [
            '「那天我也在家。」你说，声音很轻。',
            '「外套就挂在椅背上。门就在四步之外。可我起不来。」',
            '她没有立刻说话。桌上的咖啡已经凉了，杯口不再冒热气。',
            '你低头看见自己无名指根那圈早就不明显的淡痕。',
            '大衣内袋里，还躺着那十一张折了很久的信纸。'
          ],
          choices: [
            { text: '把那叠没寄出的信推过桌面', to: 'hand_letter' },
            { text: '把手从口袋里抽回来',       to: 'understand' }
          ]
        },

        hand_letter: {
          gainClue: 'letter', gainMemory: 2, gainBond: 2,
          text: [
            '纸已经起毛边了。十一张，按顺序叠得很整齐。',
            '她看了看你，伸手接了过去。',
            '她没有当场拆开，只是把指腹按在最上面那页的雨渍上。',
            '「你那时候，原来有写过啊。」她说。',
            '她把信收进包里，抬眼看窗外渐亮的街灯。',
            '「我们回不去了。但这封信，我收下了。」'
          ],
          choices: [
            { text: '「嗯。这就够了。」', to: 'end_dawn' }
          ]
        },

        end_dawn: {
          ending: 'end_dawn',
          text: [
            '走出咖啡馆的时候，天边刚泛出一层很淡的灰白。',
            '雨停了很久，路面上还留着浅浅的水光。',
            '她往东，你往西。谁也没有再说「保重」。',
            '走过第二个路口时，你觉得胸口轻了一点。',
            '黑狗还是跟着你，但这一次，它走在你身后半步。',
            '有些爱只能记住。',
            '可那句卡在喉咙里一年的话，天亮之前，终于送到了。'
          ]
        },

        one_more: {
          gainMemory: 1,
          text: [
            '「我可以再来一次吗。」',
            '她看着你。很久。',
            '「不用了，」她说。',
            '「我们没有错过。我们只是走到了该走的地方。」'
          ],
          choices: [
            { text: '「好。」',               to: 'understand' }
          ]
        },

        understand: {
          gainMemory: 2, gainBond: 1,
          text: [
            '「我懂了。」',
            '她点点头。',
            '「你吃饭了吗。」她问。',
            '「还没。」',
            '「那早点回去吧。」',
            '她站起来。',
            '「我先走了。」'
          ],
          choices: [
            { text: '「好。路上小心。」',     to: 'final' },
            { text: '「我们……还能做朋友吗。」', to: 'friend' }
          ]
        },

        friend: {
          gainMemory: 1,
          text: [
            '「我们还能做朋友吗。」',
            '她想了想。',
            '「不能。」',
            '「——不是因为我恨你。」',
            '「是因为我不能再想你一次了。」'
          ],
          choices: [
            { text: '「好。」',               to: 'final' }
          ]
        },

        watch: {
          gainMemory: 1,
          text: [
            '你没有动。',
            '你看着她。',
            '她走过一盏路灯，又走过一盏。',
            '她没有往你这边看。',
            '她消失在拐角。',
            '你还在原地。'
          ],
          choices: [
            { text: '回家',                   to: 'home' },
            { text: '追过去',                 to: 'chase' }
          ]
        },

        chase: {
          gainMemory: 1, gainClue: 'screen',
          text: [
            '你追了过去。',
            '转过拐角的时候，你看见她站在路灯下，正在看手机。',
            '她抬起头，看见了你。',
            '她愣住了。'
          ],
          choices: [
            { text: '「好久不见。」',         to: 'long_time' },
            { text: '「对不起，认错人了。」', to: 'wrong_person' }
          ]
        },

        wrong_person: {
          gainMemory: 2,
          text: [
            '「对不起，认错人了。」',
            '你转身。',
            '你没有回头。',
            '她也没有叫你。',
            '这一转身，就是一辈子。'
          ],
          choices: [
            { text: '回家',                   to: 'home' }
          ]
        },

        leave: {
          gainMemory: 1,
          text: [
            '「那我先走了。」',
            '「嗯。」',
            '你走了几步，回头。',
            '她还站在原地。',
            '你挥了挥手。',
            '她也挥了挥手。',
            '然后你们都转身了。'
          ],
          choices: [
            { text: '回家',                   to: 'home' }
          ]
        },

        home: {
          gainMemory: 1,
          text: [
            '你回到家里。',
            '你脱掉鞋。',
            '你打开灯。灯亮了。',
            '你坐在沙发上，坐了很久。',
            '你没有哭。',
            '你只是坐着。'
          ],
          choices: [
            { text: '拿起手机，删掉她的号码', to: 'delete_number' },
            { text: '再听一遍三年前的语音',   to: 'night_voice' },
            { text: '给那个号码发一条消息',   to: 'send_message', require: ['screen'] },
            { text: '睡觉',                   to: 'final' }
          ]
        },

        night_voice: {
          gainClue: 'voice', gainMemory: 1,
          text: [
            '你翻到聊天记录最底下。',
            '那条三秒钟的语音还在。',
            '你按下播放，把手机贴在耳边。',
            '<span class="hl">「我在楼下。」</span>',
            '窗外没有雨，楼下也没有人。',
            '你听了两遍，然后把手机扣在茶几上。'
          ],
          choices: [
            { text: '睡吧',                   to: 'final' }
          ]
        },

        delete_number: {
          gainMemory: 2,
          text: [
            '你打开通讯录。',
            '她的名字还在最上面。',
            '你长按。删除。',
            '系统问你：确定吗？',
            '你按了确定。',
            '屏幕闪了一下。',
            '她的名字消失了。',
            '你看着空白的屏幕，忽然想哭。',
            '——但你没有。'
          ],
          choices: [
            { text: '睡吧',                   to: 'final' }
          ]
        },

        send_message: {
          gainMemory: 2, gainBond: 1,
          text: [
            '你打了一行字：「今天见到你，我很高兴。」',
            '你看着这行字，看了很久。',
            '你删掉。',
            '你又打了一行：「其实我一直在想你。」',
            '你删掉。',
            '你打了第三行：「保重。」',
            '你把「保重」发了出去。'
          ],
          choices: [
            { text: '等回复',                 to: 'wait_reply' },
            { text: '放下手机',               to: 'final' }
          ]
        },

        wait_reply: {
          gainMemory: 1,
          text: [
            '你等了很久。',
            '手机亮了一下。',
            '是她。',
            '「你也是。」',
            '三个字。',
            '你看了很久。',
            '然后你放下手机。'
          ],
          choices: [
            { text: '睡吧',                   to: 'final' }
          ]
        },

        final: {
          ending: 'end_after',
          text: [
            '后来。',
            '后来你学会了一个人吃饭。',
            '一个人看电影。',
            '一个人过生日。',
            '一个人看医生，一个人吃药。',
            '你没有再联系她。',
            '她也没有再联系你。',
            '你们像两条相交过的直线，',
            '在同一个点之后，越走越远。',
            '——这就是后来。'
          ]
        }
      }
    }
  ]
};