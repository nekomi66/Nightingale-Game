/* =========================================================
   《月夜归人》· 故事文件
   story6.js —— 第六天，他送你回家，一路都是证据
   ========================================================= */

(window.NIGHTINGALE_STORIES = window.NIGHTINGALE_STORIES || {})['./memory/story6.js'] = {

  /* ===== 基础信息 ===== */
  meta: {
    title: '月夜归人',
    tagline: '第六天 · 月',
    subtitle: '他 送 你 回 家 第 六 天',
    hint: '你 数 了 一 路 的 证 据',
    titleChars: ['月', '归']
  },

  defaultTheme: 'moon',

  /* v11.3 · 这一篇的字：月亮是窄的、冷的、带一点霜 */
  styleTokens: {
    colors: { moon: '#cfd6e6', silver: '#a8b4c8', lamp: '#e0c9a4', cold: '#8fa8c8' },
    fonts:  { song: 'NG song', kai: 'NG kai', fang: 'NG fang' },
    presets: {
      'moon-dust':   { animation: 'dissolve', font: '$kai', color: '$silver',
                       letterSpacing: '.14em', duration: 900 },
      'street-lamp': { animation: 'lantern', font: '$kai', color: '$lamp',
                       duration: 1300, glow: 'soft' },
      'airless':     { animation: 'dissolve', color: '$moon',
                       letterSpacing: '.3em', duration: 1600 }
    }
  },

  /* ===== 主题库 ===== */
  themes: {

    /* 月 · 默认：冷银蓝，月亮当头 */
    moon: {
      name: '月',
      colors: {
        bg:          '#080a11',
        ink:         '#cfd5e2',
        inkDim:      '#6e7686',
        accent:      '#cdd8ee',
        accentDeep:  '#8a97b2',
        line:        'rgba(205,216,238,.13)'
      },
      titleGradient: ['#f0f4fc', '#cdd8ee', '#8a97b2'],
      typography: {
        fontFamily:    '"Noto Serif SC","Source Han Serif SC","Songti SC","STSong","SimSun",serif',
        fontSizeBase:  '17px',
        lineHeight:    2.05,
        letterSpacing: '.05em'
      },
      ui: { borderRadius: 3 },
      background: {
        stars: {
          enabled: true,
          count: 150,
          color: [210, 220, 242],
          speed: 0.45,
          shootingStars: true,
          shootingInterval: [11000, 19000]
        },
        fog: {
          enabled: true,
          animationDuration: 80,
          layers: [
            { x: '34%', y: '20%', color: 'rgba(120,140,190,.10)', size: '48%' },
            { x: '70%', y: '76%', color: 'rgba(90,105,150,.09)',  size: '54%' }
          ]
        },
        glow: {
          enabled: true,
          x: '52%',
          y: '12%',
          color: 'rgba(206,220,248,.14)',
          size: '40%'
        },
        dust: { enabled: true, count: 26, color: [212, 222, 244], size: 1.3, speed: 0.35 },
        vignette: { enabled: true, strength: 0.82 }
      }
    },

    /* 夜 · 深蓝：还没有月亮的那一段 */
    night: {
      name: '夜',
      colors: {
        bg:          '#05060b',
        ink:         '#c3c8d6',
        inkDim:      '#666c7c',
        accent:      '#9fb0d8',
        accentDeep:  '#6b7aa0',
        line:        'rgba(159,176,216,.12)'
      },
      titleGradient: ['#dfe6f6', '#9fb0d8', '#6b7aa0'],
      typography: {
        fontFamily:    '"Noto Serif SC","Songti SC","SimSun",serif',
        fontSizeBase:  '17px',
        lineHeight:    2.05,
        letterSpacing: '.05em'
      },
      ui: { borderRadius: 2 },
      background: {
        stars: {
          enabled: true,
          count: 90,
          color: [190, 200, 226],
          speed: 0.3,
          shootingStars: false
        },
        fog: {
          enabled: true,
          animationDuration: 110,
          layers: [
            { x: '28%', y: '28%', color: 'rgba(70,84,130,.11)', size: '52%' },
            { x: '72%', y: '74%', color: 'rgba(52,64,104,.10)', size: '56%' }
          ]
        },
        vignette: { enabled: true, strength: 0.9 }
      }
    },

    /* 暖 · 便利店与最后那盏路灯 */
    warm: {
      name: '暖',
      colors: {
        bg:          '#0b0907',
        ink:         '#ded2c2',
        inkDim:      '#7b7064',
        accent:      '#e2b988',
        accentDeep:  '#a37f52',
        line:        'rgba(226,185,136,.15)'
      },
      titleGradient: ['#f6e4c6', '#e2b988', '#a37f52'],
      typography: {
        fontFamily:    '"Noto Serif SC","Songti SC",serif',
        fontSizeBase:  '17px',
        lineHeight:    2,
        letterSpacing: '.05em'
      },
      ui: { borderRadius: 3 },
      background: {
        stars: {
          enabled: true,
          count: 60,
          color: [240, 214, 176],
          speed: 0.35,
          shootingStars: false
        },
        fog: {
          enabled: true,
          animationDuration: 95,
          layers: [
            { x: '50%', y: '24%', color: 'rgba(200,150,90,.10)', size: '50%' },
            { x: '50%', y: '100%', color: 'rgba(140,96,54,.11)', size: '56%' }
          ]
        },
        glow: {
          enabled: true,
          x: '50%',
          y: '104%',
          color: 'rgba(224,180,120,.16)',
          size: '58%'
        },
        vignette: { enabled: true, strength: 0.8 }
      }
    }
  },

  /* ===== 设置：从 21:10 开始，一路走到夜里 ===== */
  settings: {
    typewriter: { baseDelay: 54, punctDelay: 420, commaDelay: 220, paraDelay: 320, endStartDelay: 1500 },
    hotspotDuration: 3600,
    features: { clock: true, clockTime: '21:10', statsBar: true, hotspots: true, achievements: true }
  },

  /* ===== 线索：八行诗，八样东西 ===== */
  clues: {
    head_low:  { name: '「要不要走」', desc: '他在人前说得硬。转过身，低下头，声音压得很低。' },
    unread:    { name: '二十七条未读', desc: '他一条一条回完。到路口，手机收进兜里。' },
    cold_hand: { name: '一罐热的',     desc: '他喝冰的。热的推过来，你碰到他的手。' },
    rabbit:    { name: '歪耳朵的兔子', desc: '他夹不到。后来从外套口袋里掏出一只一样的。' },
    calls:     { name: '四通未接',     desc: '四十秒一个。他说：我知道这样很蠢。' },
    smile:     { name: '收起来的笑',   desc: '他笑了一晚上。你问了一句，他就不笑了。' },
    keys:      { name: '转着的钥匙',   desc: '金属碰在一起，一声，一声。没有催你。' },
    next_year: { name: '明年三月',     desc: '他把一个日子说出口。里面有你。' }
  },

  /* ===== 结局 ===== */
  memories: [
    { id: 'end_stay',  no: '01', name: '停在原地', symbol: '○', color: '#8a8f9a',
      epilogue: '那份例外一直在。你只是没有伸手。' },

    { id: 'end_go',    no: '02', name: '去奔赴',   symbol: '→', color: '#e0cfa0',
      epilogue: '你答应了。三月之前，你们还有一整个冬天。' },

    { id: 'end_apart', no: '03', name: '各自月明', symbol: '⋯', color: '#a89ac0',
      epilogue: '你们都很好。只是没有走到一起。' },

    { id: 'end_moon',  no: '04', name: '月夜归人', symbol: '☾', color: '#b9c6e8',
      epilogue: '你没有问他要不要留下。他也没有走。' }
  ],

  /* ===== 成就 ===== */
  achievements: [
    { id: 'ach_clues', name: '看得见',   desc: '这一夜，你看见了七样东西。', symbol: '✦', color: '#cdd8ee',
      unlock: { type: 'cluesCount', count: 7 } },

    { id: 'ach_moon',  name: '月夜归人', desc: '你没有松手。他也没有走。', symbol: '☾', color: '#b9c6e8',
      hidden: true, hint: '把 自 己 交 出 去 一 次',
      unlock: { type: 'ending', id: 'end_moon' } },

    { id: 'ach_all',   name: '六天',     desc: '四种月色，你都见过了。', symbol: '◇', color: '#f0d8a0',
      unlock: { type: 'memoryAll', ids: [
        'end_stay', 'end_go', 'end_apart', 'end_moon'
      ] } }
  ],

  /* ===== 这一夜 ===== */
  nights: [{
    id: 'day6',
    order: 1,
    name: '第六天 · 月',
    desc: '他送你回家。第六天。',
    startNode: 'open',
    unlock: { type: 'always' },

    sceneTint: {
      open:       'radial-gradient(circle at 50% 42%,rgba(120,112,150,.13),transparent 62%)',
      street:     'radial-gradient(circle at 62% 24%,rgba(150,168,205,.11),transparent 60%)',
      store:      'radial-gradient(circle at 50% 40%,rgba(200,176,132,.13),transparent 62%)',
      arcade:     'radial-gradient(circle at 50% 46%,rgba(116,138,196,.16),transparent 60%)',
      corridor:   'radial-gradient(circle at 50% 38%,rgba(96,104,132,.17),transparent 60%)',
      alley:      'radial-gradient(circle at 50% 34%,rgba(70,74,94,.19),transparent 60%)',
      bridge:     'radial-gradient(circle at 50% 28%,rgba(152,170,212,.15),transparent 62%)',
      underpass:  'radial-gradient(circle at 50% 46%,rgba(104,116,150,.16),transparent 60%)',
      crossing:   'radial-gradient(circle at 50% 24%,rgba(172,188,222,.14),transparent 64%)',
      downstairs: 'radial-gradient(circle at 50% 34%,rgba(112,122,152,.14),transparent 62%)',
      end_go:     'radial-gradient(circle at 50% 34%,rgba(224,200,150,.15),transparent 66%)',
      end_moon:   'radial-gradient(circle at 50% 30%,rgba(190,205,235,.18),transparent 66%)'
    },

    decor: {
      open: `<g fill="none" stroke="currentColor" stroke-width=".7" stroke-linecap="round">
          <path d="M16 68 h68" opacity=".4"/>
          <path d="M28 68 v-20 h10 v20" opacity=".8"/>
          <path d="M28 57 h10" opacity=".35"/>
          <path d="M56 68 v-14 h10 v14" opacity=".65"/>
          <path d="M56 61 h10" opacity=".3"/>
          <circle cx="47" cy="74" r="3" opacity=".3"/>
        </g>`,
      street: `<g fill="none" stroke="currentColor" stroke-width=".7" stroke-linecap="round">
          <path d="M64 22 v56" opacity=".7"/>
          <path d="M64 22 q0 -6 -8 -6" opacity=".7"/>
          <circle cx="52" cy="16" r="4" opacity=".85"/>
          <path d="M52 22 l6 18" opacity=".18"/>
          <path d="M18 78 h64" opacity=".3"/>
        </g>`,
      arcade: `<g fill="none" stroke="currentColor" stroke-width=".7" stroke-linecap="round">
          <rect x="26" y="20" width="48" height="56" rx="3" opacity=".8"/>
          <path d="M26 34 h48" opacity=".4"/>
          <path d="M50 34 v10" opacity=".65"/>
          <path d="M45 44 l5 6 5 -6" opacity=".65"/>
          <circle cx="50" cy="62" r="5" opacity=".5"/>
          <path d="M46 56 l-2 -4" opacity=".4"/>
          <path d="M54 56 l2 -4" opacity=".4"/>
        </g>`,
      bridge: `<g fill="none" stroke="currentColor" stroke-width=".7" stroke-linecap="round">
          <path d="M12 58 h76" opacity=".8"/>
          <path d="M18 58 v-16" opacity=".55"/>
          <path d="M82 58 v-16" opacity=".55"/>
          <path d="M18 44 q32 -14 64 0" opacity=".55"/>
          <path d="M12 66 h76" opacity=".28"/>
          <path d="M40 66 l-3 6" opacity=".28"/>
          <path d="M60 66 l3 6" opacity=".28"/>
        </g>`,
      downstairs: `<g fill="none" stroke="currentColor" stroke-width=".7" stroke-linecap="round">
          <rect x="38" y="26" width="26" height="52" rx="2" opacity=".7"/>
          <path d="M38 48 h26" opacity=".3"/>
          <path d="M64 30 q10 -6 12 6" opacity=".38"/>
          <path d="M76 40 v38" opacity=".38"/>
          <path d="M86 24 v54" opacity=".22"/>
          <circle cx="50" cy="72" r="1.4" fill="currentColor" opacity=".5"/>
        </g>`
    },

    hotspots: {
      open: [
        { x: '50%', y: '38%', text: '你的杯子还是满的。' },
        { x: '50%', y: '70%', text: '骨碟边上堆着一小座山。' }
      ],
      store: [
        { x: '50%', y: '44%', text: '热柜里最后一罐玉米浓汤。' },
        { x: '50%', y: '72%', text: '地垫上的字掉了一半。' }
      ],
      arcade: [
        { x: '50%', y: '54%', text: '玻璃里那只兔子，一只耳朵是歪的。' }
      ],
      bridge: [
        { x: '50%', y: '24%', text: '月亮在两根电线中间。' },
        { x: '50%', y: '76%', text: '桥下的车灯，一辆接一辆。' }
      ],
      downstairs: [
        { x: '50%', y: '28%', text: '三楼的灯亮着。不是你家。' }
      ]
    },

    nodes: {

      /* ---------- 饭桌上 · 很拽的那一面 ---------- */

      open: {
        clockTime: '21:10',
        text: [
          '九点十分。',
          '桌上的鱼还剩半条。骨碟边上堆着一小座山。',
          '你已经喝了两杯。脸有点热，耳朵也是。',
          '老周喝到第三瓶，开始挨个敬。',
          '轮到你。',
          '他把瓶子拎过来，先倒了半杯，又倒满。'
        ],
        choices: [
          { text: '把杯子端起来',       to: 'drink' },
          { text: '「我不太会喝。」',   to: 'refuse' },
          { text: '看他',               to: 'look_him' }
        ]
      },

      drink: {
        setFlag: 'drankMore', gainMemory: 1,
        text: [
          '你把杯子端起来。',
          '杯壁上有一圈水。你的手比杯子凉。',
          '你喝完了。酒是甜的，下去以后，从胃里往上烧。',
          '你不太能喝。这一点你知道，他也知道。'
        ],
        choices: [
          { text: '放下杯子', to: 'cut_in' }
        ]
      },

      refuse: {
        text: [
          '「我不太会喝。」',
          '你说得不响，桌上有一半人没听见。',
          '老周还举着杯子，笑着，等。',
          '你听见旁边有人把杯子放回桌上。'
        ],
        choices: [
          { text: '低下头', to: 'cut_in' }
        ]
      },

      look_him: {
        text: [
          '你没有说话。',
          '你去看他。',
          '他正低头剥一只虾。手指干净，动作很慢。',
          '像这一桌的动静都跟他没有关系。',
          '剥完，他把虾放进你面前的小碟里。'
        ],
        choices: [
          { text: '把碟子往自己这边挪一点', to: 'cut_in' }
        ]
      },

      cut_in: {
        text: [
          '「明天有事。」他说。',
          '没有看老周，也没有解释是什么事。',
          '老周愣了一下，把杯子转开了。',
          '桌上重新热闹起来。',
          '他把你面前的杯子挪到自己那边，没有再推回来。'
        ],
        choices: [
          { text: '看着那个杯子', to: 'lao_zhou' }
        ]
      },

      lao_zhou: {
        text: [
          '「老岚这人。」老周笑着摇头，「谁的面子都不给。」',
          '「上回甲方来了三个，他就说一句：这个方案不行。」',
          '桌上有人笑。',
          '他给自己倒了半杯茶，没有接话。',
          '手指在杯口上敲了一下。'
        ],
        choices: [
          { text: '把茶推到他手边', to: 'head_low' }
        ]
      },

      head_low: {
        gainClue: 'head_low', gainMemory: 2, gainBond: 1,
        text: [
          '他低下头。',
          '你看见他头顶有一撮头发翘着。',
          '凑近一点，声音压得很低，只有你听得见。',
          '<span class="hl hl-warm">「要不要走？」</span>',
          '你闻到他身上有一点酒，和很淡的冷空气。',
          '这六天，他每天都问这一句。今天问得比平时早。'
        ],
        choices: [
          { text: '「走。」', to: 'coat' }
        ]
      },

      coat: {
        text: [
          '「我去拿外套。」',
          '他站起来，椅子在地板上响了一声。',
          '你留在座位上，捧着那杯没动的茶。',
          '老周凑过来，小声说：「他今天有点不一样。」',
          '「哪里不一样。」',
          '「说不上来。」'
        ],
        choices: [
          { text: '等他回来', to: 'door_out' }
        ]
      },

      door_out: {
        text: [
          '他回来的时候，外套搭在手臂上。',
          '「走了。」他说。',
          '没有跟谁一一告别。',
          '门一开，冷气从外面进来，把你脸上那点热吹散了。'
        ],
        choices: [
          { text: '下台阶', to: 'street' }
        ]
      },

      /* ---------- 街上 · 很忙的那一面 ---------- */

      street: {
        clockTime: '21:26',
        text: [
          '外面比里面冷。',
          '他不急着走，站在台阶下等你。',
          '你出来的时候，他已经走到靠马路的那一边。',
          '——这六天，他一直走那边。'
        ],
        choices: [
          { text: '走过去，站到他右边', to: 'phone_ring' }
        ]
      },

      phone_ring: {
        text: [
          '他的手机在口袋里响。',
          '不是电话，是消息，一条接一条。',
          '他掏出来看一眼，屏幕的光照在下巴上。',
          '「二十七条。」他说，像在报一个跟自己无关的数字。'
        ],
        choices: [
          { text: '把手插进口袋', to: 'unread' }
        ]
      },

      unread: {
        gainClue: 'unread', gainMemory: 1,
        text: [
          '他一边走一边回。',
          '拇指动得很快，路都不用看。',
          '走到路口，他把最后一条发出去，按了锁屏。',
          '屏幕黑下去。',
          '——他没有再看第二眼。'
        ],
        choices: [
          { text: '「你先忙。」', to: 'busy_reply' }
        ]
      },

      busy_reply: {
        text: [
          '「你先忙。」你说。',
          '<span class="hl hl-warm">「不忙。」</span>',
          '他答得很快，像早就准备好了这两个字。',
          '前面是红灯。你们停下来。',
          '口袋里手机又震了一下。他没有拿出来。'
        ],
        choices: [
          { text: '看红灯上的数字', to: 'street2' }
        ]
      },

      street2: {
        text: [
          '「你每天都这么晚？」你问。',
          '「今天算早。」',
          '「那你还送我。」',
          '他没有回答。',
          '路边的树没有叶子，枝子横在天上，很细。'
        ],
        choices: [
          { text: '继续走', to: 'corner' }
        ]
      },

      /* ---------- 便利店 · 冰雪与热的那一罐 ---------- */

      corner: {
        clockTime: '21:40',
        text: [
          '路口的便利店亮得像一块冰。',
          '「进去一下。」他说。',
          '门上的风铃响了一声。',
          '暖气扑在脸上。你才发现自己的脸有点热。'
        ],
        choices: [
          { text: '跟着进去', to: 'shelf' }
        ]
      },

      shelf: {
        text: [
          '店里只有一个店员，正在补货。',
          '关东煮的锅在冒气，萝卜煮得太久，颜色发深。',
          '你在货架前站着。其实什么也不缺。',
          '——他已经在冷柜前站了一会儿。'
        ],
        choices: [
          { text: '走过去', to: 'store' }
        ]
      },

      store: {
        text: [
          '他拿了两罐，都是冰的。',
          '走到收银台前又折回去，把其中一罐放回冷柜，换了一罐热的。',
          '「你喝这个。」',
          '热的推到你面前。他自己拉开那罐冰的。'
        ],
        choices: [
          { text: '「你手怎么这么凉。」',     to: 'hands' },
          { text: '「谢谢。」',               to: 'thanks' },
          { text: '接过来，什么也没说',       to: 'silent', silent: true }
        ]
      },

      hands: {
        gainClue: 'cold_hand', gainBond: 1, gainMemory: 1,
        text: [
          '「你手怎么这么凉。」',
          '「一直这样。」',
          '他把热的那罐递过来。你没有接。',
          '你伸手，碰了碰他的手背。',
          '<span class="hl hl-loud">他没有躲。</span>',
          '罐子被两只手夹在中间，慢慢热起来。'
        ],
        choices: [
          { text: '把手收回来', to: 'pay' }
        ]
      },

      thanks: {
        gainBond: 1,
        text: [
          '「谢谢。」',
          '「嗯。」',
          '你接过那罐热的，手心一下就暖了。',
          '他那罐还没有开，罐身很快蒙了一层水。',
          '你忽然想：一个人为什么要给自己买冰的。'
        ],
        choices: [
          { text: '把罐子换到另一只手', to: 'pay' }
        ]
      },

      silent: {
        gainMemory: 1,
        text: [
          '你什么也没说，接过来。',
          '罐子很烫，你换了一只手。',
          '他看了一眼，没有说什么。',
          '收银员问要不要袋子。他说不用。'
        ],
        choices: [
          { text: '跟他出去', to: 'pay' }
        ]
      },

      pay: {
        text: [
          '你掏手机。',
          '「付过了。」他说。',
          '「多少。」',
          '「下次你请。」',
          '——「下次」这两个字，他说得很顺。'
        ],
        choices: [
          { text: '把手机收回去', to: 'first_can' }
        ]
      },

      first_can: {
        gainMemory: 2,
        text: [
          '你想起来第一天。',
          '那天也在这家店。你加班到十点，在门口遇见他。',
          '他说顺路，问你要不要一起走。',
          '走到这个路口，他进店买了两罐水，一罐塞给你。',
          { type: 'echo', content: '——那时候你以为，他只是客气。' }
        ],
        choices: [
          { text: '推门出去', to: 'store_out' }
        ]
      },

      store_out: {
        clockTime: '21:56',
        text: [
          '出门，风从领口进去。',
          '你把手里的罐子换到另一只手。',
          '「前面有个游戏厅。」他说。',
          '「你还玩那个？」',
          '「不玩。」他说，「看看。」'
        ],
        choices: [
          { text: '往前走', to: 'arcade_walk' }
        ]
      },

      /* ---------- 游戏厅 · 成熟的人蹲在娃娃机前 ---------- */

      arcade_walk: {
        clockTime: '22:05',
        text: [
          '再往前是一排小店，只有一家还开着。',
          '游戏厅。门口的地垫上写着「欢迎光临」，字掉了一半。',
          '里面的灯是蓝的。',
          '你往里看了一眼。'
        ],
        choices: [
          { text: '推门', to: 'arcade' }
        ]
      },

      arcade: {
        text: [
          '里面没什么人。一排机器亮着，声音开得很小。',
          '最里面那台是夹娃娃的。玻璃里堆着一堆兔子。',
          '有一只耳朵是歪的。',
          '「想要？」他说。',
          '他已经在换零钱了。',
          '爪子下去，抓空。'
        ],
        choices: [
          { text: '「再试一次。」', to: 'again' },
          { text: '「够了。」',     to: 'enough' },
          { text: '「我来。」',     to: 'my_turn' }
        ]
      },

      again: {
        gainBond: 1,
        text: [
          '「再试一次。」',
          '他看了你一眼，把币投进去。',
          '爪子晃了一下，抓空。',
          '「它故意的。」他说。',
          '说这句话的时候，他表情很认真。'
        ],
        choices: [
          { text: '看他又投了一个币', to: 'work_call' }
        ]
      },

      enough: {
        text: [
          '「够了。」',
          '「嗯。」',
          '他把手里最后两个币放在机器边上。',
          '走了两步，又回去，把币拿走了。',
          '「不能留给它。」他说。'
        ],
        choices: [
          { text: '跟他出去', to: 'work_call' }
        ]
      },

      my_turn: {
        gainBond: 1,
        text: [
          '「我来。」',
          '你把币投进去。爪子晃了晃，什么也没有夹到。',
          '「这机器有问题。」你说。',
          '「嗯。」他居然点了头，「左边那只爪子松。」',
          '——他说得像在说一台真的机器。'
        ],
        choices: [
          { text: '把最后两个币递给他', to: 'work_call' }
        ]
      },

      work_call: {
        gainMemory: 1,
        text: [
          '他的电话响了。',
          '「喂。」',
          '「明天上午给你。」',
          '「不改。就按这个做。」',
          '他站在机器的蓝光里，脸是冷的。',
          '挂了电话，他转过头：「还玩吗。」'
        ],
        choices: [
          { text: '摇头', to: 'rabbit' }
        ]
      },

      rabbit: {
        gainClue: 'rabbit', gainMemory: 2,
        text: [
          '出门的时候，他从外套口袋里掏出一个东西。',
          '一只兔子。耳朵也是歪的。',
          '「什么时候买的。」',
          '「下午。」',
          '<span class="hl hl-warm">——他下午就买了。</span>然后陪你投了二十分钟的币。',
          '「拿着。」'
        ],
        choices: [
          { text: '接过来', to: 'rabbit2' }
        ]
      },

      rabbit2: {
        carry: { id: 'rabbit', name: '一只毛绒兔子', from: '月夜归人' },
        text: [
          '兔子在你手里，一只耳朵朝下。',
          '你捏了捏。里面是棉花，很软。',
          '「你多大了。」你说。',
          '「二十六。」',
          '「不是问这个。」',
          '他笑了一下，没有回答。'
        ],
        choices: [
          { text: '把兔子塞进包里', to: 'arcade_out' }
        ]
      },

      arcade_out: {
        text: [
          '兔子露出半个头。',
          '他看了一眼，伸手把它按下去。',
          '「会脏。」',
          '「脏了洗。」',
          '他没有再说什么。'
        ],
        choices: [
          { text: '「洗手间在哪儿。」', to: 'wash' }
        ]
      },

      /* ---------- 走廊 · 四个未接 ---------- */

      wash: {
        clockTime: '22:30',
        text: [
          '「里面有个洗手间。」他说，「走廊尽头。」',
          '你去了。',
          '里面有人，你站在最后。',
          '镜子里你的脸很红。不是冷的那种红。',
          '你低头洗手。水是凉的。'
        ],
        choices: [
          { text: '抬头', to: 'mirror' }
        ]
      },

      mirror: {
        gainMemory: 1,
        text: [
          '你抬头，看镜子里的自己。',
          '头发被风吹乱了一半。你没有整理。',
          '手机在口袋里亮了一下。',
          '你拿出来：四个未接。',
          '——都是他。四十秒一个。'
        ],
        choices: [
          { text: '把手机握在手里，出去', to: 'corridor' }
        ]
      },

      corridor: {
        text: [
          '你出来的时候，他站在走廊尽头。',
          '手里还拿着手机，屏幕亮着。',
          '他额头上有一点汗。',
          '走廊的灯是惨白的，照得人不好看。',
          '「你在这儿站多久了。」',
          '「没多久。」'
        ],
        choices: [
          { text: '「你打了四个。」', to: 'four_calls' },
          { text: '「对不起。」',     to: 'sorry' },
          { text: '「你急什么。」',   to: 'why_rush' }
        ]
      },

      four_calls: {
        gainClue: 'calls', gainBond: 1, gainMemory: 1,
        text: [
          '「你打了四个。」',
          '「嗯。」',
          '他把手机递给你看。四个未接，时间挨得很近。',
          '「我以为你先走了。」',
          '「我说了等你。」',
          '<span class="hl hl-warm">「我知道。」他说，「我知道，所以更蠢。」</span>'
        ],
        choices: [
          { text: '把手机还给他', to: 'day_three' }
        ]
      },

      sorry: {
        gainBond: 1,
        text: [
          '「对不起。」',
          '「对不起什么。」',
          '「让你等。」',
          '他看了你一会儿。',
          '「我等得起。」',
          '说这话的时候，他没有笑。'
        ],
        choices: [
          { text: '低下头', to: 'day_three' }
        ]
      },

      why_rush: {
        text: [
          '「你急什么。」',
          '「没急。」',
          '他把手机收起来，收得有点快。',
          '屏幕还亮着，从指缝里漏出一点光。',
          '「走吧。」'
        ],
        choices: [
          { text: '跟他走', to: 'day_three' }
        ]
      },

      day_three: {
        gainMemory: 2,
        text: [
          '你想起来第三天。',
          '你在加班。从窗口往下看，他站在路灯底下。',
          '没有打电话，也没有发消息。',
          '你下楼的时候，他说：「刚到。」',
          { type: 'echo', content: '——后来你才知道，他到了二十分钟。' }
        ],
        choices: [
          { text: '往后门走', to: 'corridor_out' }
        ]
      },

      corridor_out: {
        text: [
          '回去的路上，他走在你前面半步。',
          '半步。以前他不会走在你前面。',
          '走到后门，他停下来等你。',
          '「外面风大。」他说。'
        ],
        choices: [
          { text: '推开门', to: 'alley' }
        ]
      },

      /* ---------- 巷子 · 一根烟 ---------- */

      alley: {
        clockTime: '22:44',
        text: [
          '后门是一条巷子。',
          '「这边近。」',
          '巷子很窄，两边是饭店的后门，地上有水。',
          '走到一半，他停下来。',
          '「我抽一根。」'
        ],
        choices: [
          { text: '站在墙边等他', to: 'cigarette' }
        ]
      },

      cigarette: {
        gainMemory: 1,
        text: [
          '他背对着你，把手拢起来点火。',
          '火亮了一下，照出他半张脸。',
          '「你抽这个？」',
          '「偶尔。」',
          '他吸了一口，很快按在墙上按灭。',
          '「你不喜欢烟味。」'
        ],
        choices: [
          { text: '「我没说。」', to: 'alley_out' }
        ]
      },

      alley_out: {
        text: [
          '「你刚才往后退了半步。」',
          { type: 'whisper', content: '——他连这个都看见。' },
          '他把手插回口袋，走到你前面，替你挡了一下风口。',
          '巷子尽头是天桥的楼梯。'
        ],
        choices: [
          { text: '跟上他', to: 'back_street' }
        ]
      },

      /* ---------- 天桥 · 收起来的笑 ---------- */

      back_street: {
        clockTime: '22:52',
        text: [
          '楼梯的灯是声控的，亮一下，暗一下。',
          '你在后面。他走两级，回头一次。',
          '走到一半，他伸手在上面的墙上拍了一下。',
          '灯全亮了。',
          '「看得见了吗。」',
          '「看得见。」'
        ],
        choices: [
          { text: '上到最后一级', to: 'bridge' }
        ]
      },

      bridge: {
        clockTime: '22:58',
        text: [
          '天桥上没有人。',
          '桥下的车灯一辆接一辆，往两个方向去。',
          '月亮在两根电线中间。',
          '他站在栏杆边，还在笑。',
          '那种笑你在饭桌上见过一晚上：很轻，很好看，眼睛不动。'
        ],
        choices: [
          { text: '「你刚才是不是不高兴。」', to: 'smile_truth' },
          { text: '不问，站着看车',           to: 'smile_noask' },
          { text: '「你笑什么。」',           to: 'smile_what' }
        ]
      },

      smile_truth: {
        gainClue: 'smile', gainBond: 1, gainMemory: 2,
        text: [
          '「你刚才是不是不高兴。」',
          '他没有马上回答。',
          '桥上有车过，栏杆轻轻震了一下。',
          '「有一点。」他说。',
          '笑意从他脸上退下去，退得很慢。',
          '<span class="hl hl-loud">——你这才看见他的脸。</span>'
        ],
        choices: [
          { text: '「你家在东边。」', to: 'east' }
        ]
      },

      smile_noask: {
        text: [
          '你没有问。',
          '你们并排站着，看车。',
          '过了一会儿，他笑了一下，那种很轻的笑。',
          '「走吧。」他说。',
          '——你其实有话想问。你没有问。'
        ],
        choices: [
          { text: '下桥', to: 'bridge_out' }
        ]
      },

      smile_what: {
        text: [
          '「你笑什么。」',
          '「没什么。」',
          '他笑得更明显了一点。',
          '「今天挺好。」',
          '你顺着他的眼睛看过去。什么也没有。'
        ],
        choices: [
          { text: '不再问', to: 'bridge_out' }
        ]
      },

      east: {
        gainBond: 1, gainMemory: 1,
        text: [
          '「你家在东边。」你说。',
          '他没有说话。',
          '「这边往西。」',
          '「顺路。」',
          '<span class="hl hl-soft">「不顺路。」</span>',
          '风把他后面的话吹散了。他没有再说一遍。'
        ],
        choices: [
          { text: '走过去', to: 'hug' }
        ]
      },

      hug: {
        text: [
          '你走过去，抱了他一下。',
          '很短。短到你自己都来不及后悔。',
          '他整个人僵了一下。',
          '手从口袋里出来，放在你背上。',
          '<span class="hl hl-cold">——只放了三秒。</span>'
        ],
        choices: [
          { text: '松开', to: 'hug2' }
        ]
      },

      hug2: {
        gainMemory: 1,
        text: [
          '松开的时候，你们都没有看对方。',
          '「走吧。」他说。',
          '声音有点哑。',
          '你没有问为什么。'
        ],
        choices: [
          { text: '下桥', to: 'bridge_out' }
        ]
      },

      bridge_out: {
        text: [
          '下桥的时候，谁都没有说话。',
          '你的耳朵很热。',
          '他走在你右边了。',
          '月亮在你们后面，跟着。'
        ],
        /* 第二遍走这条路：月亮换了边 */
        again: {
          2: [
            '下桥的时候，谁都没有说话。',
            '你的耳朵很热。',
            '他走在你右边了。',
            '月亮在你们后面，跟着。',
            '（第七天，月亮在你前面。）'
          ]
        },
        choices: [
          { text: '往地下通道走', to: 'underpass' }
        ]
      },

      /* ---------- 地下通道 · 名字的回声 ---------- */

      underpass: {
        clockTime: '23:10',
        text: [
          '桥下是地下通道。',
          '灯管坏了一根，一闪一闪。',
          '里面没有人。脚步声很响。',
          '「这儿说话有回声。」你说。'
        ],
        choices: [
          { text: '停下来', to: 'echo_name' }
        ]
      },

      echo_name: {
        gainMemory: 2,
        text: [
          '「岚。」你喊了一声。',
          '通道把这两个字送出去，又送回来。',
          '他停下来。',
          '「再喊一次。」',
          '「岚。」',
          '回声比刚才短。灯管又闪了一下。',
          '——他站在那截光里，回头看你。'
        ],
        choices: [
          { text: '走过去', to: 'underpass_out' }
        ]
      },

      underpass_out: {
        text: [
          '「你很少叫我名字。」他说。',
          '「是吗。」',
          '「嗯。」',
          '「那以后多叫。」',
          '他没有接话。走出通道的时候，他先上去，回头伸手。'
        ],
        choices: [
          { text: '把手给他', to: 'crossing' }
        ]
      },

      /* ---------- 路口 · 转着的钥匙 ---------- */

      crossing: {
        clockTime: '23:16',
        text: [
          '最后一个路口。',
          '过了这个路口，再走两百米就到你家。',
          '红灯。九十九秒。',
          '你抬头。月亮被楼切掉一半。'
        ],
        choices: [
          { text: '没有说话', to: 'moon_wait' }
        ]
      },

      moon_wait: {
        gainClue: 'keys', gainMemory: 2,
        text: [
          '「今天月亮挺圆。」你说。',
          '「嗯。」',
          '你没有动。他也没有。',
          '他手里转着钥匙。金属碰在一起，很轻的一声，一声。',
          '——他走路一向很快。红灯三秒他都嫌久。',
          '<span class="hl hl-warm">现在他站着，等你把月亮看完。</span>',
          { type: 'whisper',
            content: '——这个点，整条街只剩你们两个。',
            when: { hourIn: [[23, 4]] },
            style: { preset: 'moon-dust' } }
        ],
        choices: [
          { text: '「六天了。」', to: 'six_days' }
        ]
      },

      six_days: {
        text: [
          '「六天了。」你说。',
          '「嗯。」',
          '「你每天都送。」',
          '「嗯。」',
          '「为什么不嫌远。」'
        ],
        choices: [
          { text: '等他说', to: 'six_days2' }
        ]
      },

      six_days2: {
        gainMemory: 1,
        text: [
          '他停了一下。',
          '「不远。」',
          '「东边到西边。」',
          '「晚上没什么事。」他说。',
          { type: 'whisper', content: '——你听出来这是假话。你没有拆穿。' }
        ],
        choices: [
          { text: '绿灯亮了', to: 'walk_last' }
        ]
      },

      walk_last: {
        text: [
          '你们过马路。',
          '他的手在你旁边晃了一下，又收回去。',
          '还差两百米。',
          '这条路你走了很多年。今晚走得特别短。'
        ],
        choices: [
          { text: '走到楼下', to: 'downstairs' }
        ]
      },

      /* ---------- 楼下 · 要不要一起 ---------- */

      downstairs: {
        clockTime: '23:24',
        text: [
          '到了。',
          '楼下的树把路灯挡住一半。',
          '三楼的灯亮着。不是你家。',
          '你摸钥匙。',
          '「我有话跟你说。」他说。'
        ],
        choices: [
          { text: '停下摸钥匙的手', to: 'key_hole' }
        ]
      },

      key_hole: {
        gainMemory: 1,
        text: [
          '你没有摸到钥匙。',
          '他打开手机手电，替你照。',
          '光很小，只照得亮一个抽屉那么大的地方。',
          '钥匙在最底下，压着一张超市小票。',
          '三天前的。那天他在楼下等了你二十分钟。',
          { type: 'whisper', content: '——你一直没有扔。' },
          { type: 'whisper',
            content: '口袋里那串[[keys]]，硌手。',
            style: { preset: 'street-lamp' } }
        ],
        choices: [
          { text: '「你说。」', to: 'future_talk' }
        ]
      },

      future_talk: {
        gainClue: 'next_year', gainMemory: 2,
        text: [
          '「南边有个项目。」',
          '「要去一年。」',
          '他说得很慢，一句一句，像怕你听漏。',
          '「才第六天。」他说，「我知道这听着像玩笑。」',
          '「三月走。」',
          '<span class="hl hl-warm">「我想问你，要不要一起。」</span>',
          '——风停了一下。树上有什么东西落下来，掉在你们中间。'
        ],
        choices: [
          { text: '低头看手机', to: 'memo1' }
        ]
      },

      /* ---------- 备忘录 · 八行 ---------- */

      memo1: {
        text: [
          '你没有马上回答。',
          '你低头，看见手机屏幕亮着。',
          '备忘录还开着。下午你在上面改过两行，没改完。',
          '再往上翻，是三行字。',
          '如果能够醉倒在你身边',
          '伴你归，月夜夜',
          '看着爱我的那个人的容颜',
          '下面还有八行，是很久以前写的。'
        ],
        choices: [
          { text: '往下翻', to: 'memo2' }
        ]
      },

      memo2: {
        text: [
          '去喜欢那个很拽却为你低头的人。',
          { when: { hasClues: ['head_low'] },
            content: '——他低头的时候，你看见他头顶有一撮头发翘着。' },
          '去珍惜那个很忙却对你有空的人。',
          { when: { hasClues: ['unread'] },
            content: '——二十七条未读，他一条一条回完。' },
          '去拥抱那个冰雪却对你温柔的人。',
          { when: { hasClues: ['cold_hand'] },
            content: '——他喝冰的。你碰了碰他的手背，他没有躲。' },
          '去回应那个成熟却陪你幼稚的人。',
          { when: { hasClues: ['rabbit'] },
            content: '——他下午就买好了兔子，还陪你投了二十分钟的币。' }
        ],
        choices: [
          { text: '往下翻', to: 'memo3' }
        ]
      },

      memo3: {
        text: [
          '去心疼那个爱笑却对你真诚的人。',
          { when: { hasClues: ['smile'] },
            content: '——他笑了一晚上。你问了一句，他就不笑了。' },
          '去陪陪那个理性却为你失控的人。',
          { when: { hasClues: ['calls'] },
            content: '——四个未接，四十秒一个。他说，我知道这样很蠢。' },
          '去依赖那个急躁却对你耐心的人。',
          { when: { hasClues: ['keys'] },
            content: '——他手里转着钥匙。没有催你。' },
          '去奔赴那个余生皆是你的人。',
          { when: { hasClues: ['next_year'] },
            content: '——「三月走。要不要一起。」' }
        ],
        choices: [
          { text: '把手机锁上', to: 'memo4' }
        ]
      },

      memo4: {
        text: [
          '你把手机锁了。',
          '这八行不是今晚写的。',
          '是更早的时候，你替自己写的。',
          '<span class="hl hl-fade">——写的时候，你还不知道会不会有这么一天。</span>',
          '你抬起头。',
          '他还在等。',
          '路灯从他背后照过来，他的脸在暗处。',
          '你忽然很想看清楚他的脸。'
        ],
        choices: [
          { text: '看着他', to: 'door' }
        ]
      },

      door: {
        clockTime: '23:28',
        text: [
          '「你看着我干什么。」他说。',
          '「没什么。」',
          '风把你的头发吹到脸上。',
          '他伸手，替你拨开。手指碰到耳朵，很快就收回去。',
          '——你可以现在说。',
          '也可以不说。'
        ],
        choices: [
          { text: '「要。」',                 to: 'end_go',    require: ['calls', 'smile'] },
          { text: '「你先去。」',             to: 'end_apart' },
          { text: '「我再想想。」',           to: 'end_stay' },
          { text: '「我有点站不稳。」',       to: 'moon_carry',
            when: { flags: ['drankMore'], bondMin: 3 } }
        ]
      },

      /* ---------- 结局 ---------- */

      moon_carry: {
        clockTime: '23:41',
        text: [
          '他蹲下来，把你背起来。',
          '「你比看上去轻。」',
          '楼梯很窄。声控灯一层一层亮起来。',
          '他从你手里拿过钥匙，试了两次才对准。',
          '门开了。他把你放在沙发上，蹲下来给你脱鞋。',
          '你抓着他的袖子不放。',
          '「我在。」他说。',
          '你闻到他外套上的味道：冷的，干净的，有一点烟。'
        ],
        choices: [
          { text: '闭上眼睛', to: 'end_moon' }
        ]
      },

      end_stay: {
        ending: 'end_stay',
        clockTime: '23:29',
        text: [
          '「我再想想。」',
          '「好。」',
          '他答得很快。这两个字，他好像早就准备好了。',
          '他等你把钥匙插进锁孔，才转身。',
          '「岚。」你喊了一声。',
          '他停下来。',
          '「……没事。」你说，「路上小心。」',
          '<span class="hl hl-soft">你站在门口，看他走进夜里。</span>'
        ]
      },

      end_go: {
        ending: 'end_go',
        clockTime: '23:34',
        text: [
          '「要。」',
          '你说得很轻。他没有让你再说一遍。',
          '「我可能要去很久。」',
          '「我知道。」',
          '「中间只能回来两次。」',
          '「我知道。」',
          '他低下头，额头抵在你肩上，很久没有动。',
          '<span class="hl hl-loud">——原来「以后」是可以被说出口的。</span>'
        ]
      },

      end_apart: {
        ending: 'end_apart',
        clockTime: '23:36',
        text: [
          '「你先去。」',
          '「然后呢。」',
          '「然后再说。」',
          '他看了你一会儿，说好。没有争。',
          '他伸手，把你领子上的一根线头摘掉。',
          '「那我走了。」',
          '他转过路口。路灯把他照了一下，就不见了。',
          '<span class="hl hl-warm">月亮照着两条路。</span>'
        ]
      },

      end_moon: {
        ending: 'end_moon',
        clockTime: '05:40',
        text: [
          '你没有松手。',
          '他就那么坐在地板上，背靠着沙发。',
          '半夜你醒过一次。灯还亮着，他低着头，呼吸很轻。',
          '你伸手，停在离他的脸一寸的地方。',
          '——你没有碰到他。你只是看了看。',
          '再醒来的时候天快亮了。',
          '他还在。',
          '<span class="hl hl-fade">窗户外面的天，一点一点白起来。</span>',
          { type: 'echo',
            content: '——你吸了一口气。这里没有风，可你还是呼吸了。',
            style: { preset: 'airless', duration: 1500, align: 'center' } }
        ]
      }
    }
  }]
};
