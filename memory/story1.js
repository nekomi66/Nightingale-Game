/* =========================================================
   《抑郁生活的一天》· 故事文件
   ========================================================= */

(window.NIGHTINGALE_STORIES = window.NIGHTINGALE_STORIES || {})['./memory/story1.js'] = {

  /* =========================================================
     基础信息
     ========================================================= */
  meta: {
    title: '抑郁生活的一天',
    tagline: '第一天 · 灰',
    subtitle: '今 天 也 只 是 一 天',
    hint: '起 床 是 一 天 里 最 难 的 事',
    titleChars: ['一', '天']
  },

  /* =========================================================
     默认主题
     ========================================================= */
  defaultTheme: 'dawn',

  /* =========================================================
     v11.0 · 逐句演出变量（可选，不写就是引擎默认）
     ---------------------------------------------------------
     句子里写 color:'$rain' / font:'$brush' 就从这里取；
     也可以定义 preset，一句话写 style:{ preset:'first-light' } 全带上。
     ========================================================= */
  styleTokens: {
    colors: {
      rain:  '#91c7d4',
      amber: '#e0b070',
      dust:  '#c0b8a8'
    },
    fonts: {
      kai:   'NG kai',
      song:  'NG song',
      brush: 'NG brush'
    },
    presets: {
      'first-light': {
        animation: 'blur-in',
        font: '$kai',
        color: '$dust',
        duration: 1200,
        glow: 'soft'
      }
    }
  },

  /* =========================================================
     主题库
     ========================================================= */
  themes: {

    /* 灰 · 默认 */
    gray: {
      name: '灰',
      colors: {
        bg:          '#0b0b0d',
        ink:         '#c4c4c8',
        inkDim:      '#6c6c72',
        accent:      '#a8a8b0',
        accentDeep:  '#74747c',
        line:        'rgba(168,168,176,.14)'
      },
      titleGradient: ['#dcdce2', '#a8a8b0', '#74747c'],
      typography: {
        fontFamily:    '"Noto Serif SC","Source Han Serif SC","Songti SC","STSong","SimSun",serif',
        fontSizeBase:  '17px',
        lineHeight:    2.05,
        letterSpacing: '.05em'
      },
      ui: { borderRadius: 2 },
      background: {
        stars: {
          enabled: true,
          count: 90,
          color: [198, 198, 208],
          speed: 0.5,
          shootingStars: false
        },
        fog: {
          enabled: true,
          animationDuration: 90,
          layers: [
            { x: '30%', y: '24%', color: 'rgba(110,115,135,.12)', size: '50%' },
            { x: '72%', y: '78%', color: 'rgba(80,85,105,.12)',  size: '55%' }
          ]
        },
        vignette: { enabled: true, strength: 0.86 }
      }
    },

    /* 天光 · 暖 */
    dawn: {
      name: '天光',
      colors: {
        bg:          '#0c0b09',
        ink:         '#d4cec2',
        inkDim:      '#7a7268',
        accent:      '#d8c294',
        accentDeep:  '#9a8258',
        line:        'rgba(216,194,148,.15)'
      },
      titleGradient: ['#f0e2c4', '#d8c294', '#9a8258'],
      typography: {
        fontFamily:    '"Noto Serif SC","Songti SC","SimSun",serif',
        fontSizeBase:  '17px',
        lineHeight:    2,
        letterSpacing: '.05em'
      },
      ui: { borderRadius: 3 },
      background: {
        stars: {
          enabled: true,
          count: 60,
          color: [240, 220, 190],
          speed: 0.35,
          shootingStars: false
        },
        fog: {
          enabled: true,
          animationDuration: 100,
          layers: [
            { x: '50%', y: '18%',  color: 'rgba(200,160,100,.12)', size: '52%' },
            { x: '50%', y: '105%', color: 'rgba(120,90,60,.12)',   size: '58%' }
          ]
        },
        vignette: { enabled: true, strength: 0.8 }
      }
    }
  },

  /* =========================================================
     全局设置（引擎必需，勿删）
     ========================================================= */
  settings: {
    typewriter: {
      baseDelay: 54,
      punctDelay: 420,
      commaDelay: 220,
      paraDelay: 320,
      endStartDelay: 1500
    },
    hotspotDuration: 3600,
    features: {
      clock: false,   // 不显示时钟挂件
      statsBar: true,
      hotspots: true,
      achievements: true
    }
  },

  /* =========================================================
     线索
     ========================================================= */
  clues: {
    alarm:   { name: '响着的闹钟',   desc: '七点零五。你没有接第二次。' },
    curtain: { name: '没拉开的窗帘', desc: '光从缝里进来。你不想要，也没有拒绝。' },
    phone:   { name: '三条未读',     desc: '有人问你今天怎么样。你还没有回答。' },
    pill:    { name: '白色药片',     desc: '医生说要按时吃。你说好。' },
    mirror:  { name: '镜子里的人',   desc: '你不太想看他。他也不太想看你。' },
    window2: { name: '一整天',       desc: '你发现今天和昨天没有任何区别。' },
    light:   { name: '楼下的灯',     desc: '有人在做饭。有人在等谁回家。' }
  },

  /* =========================================================
     回忆 / 结局
     ========================================================= */
  memories: [
    { id: 'end_bed',      no: '01', name: '一整天', symbol: '—',  color: '#8a8a92',
      epilogue: '你请了假。你在床上待了一整天。没有人问你为什么，你也没有解释。' },

    { id: 'end_loop',     no: '02', name: '又一天', symbol: '↻',  color: '#7f8aa0',
      epilogue: '你刷到天亮。第二天早上，闹钟还是七点零五。' },

    { id: 'end_sleep',    no: '03', name: '睡着',   symbol: '☾',  color: '#b0a8c8',
      epilogue: '你关灯的那一刻，觉得今天也不算太糟。' },

    { id: 'end_talk',     no: '04', name: '一句话', symbol: '「', color: '#c8b088',
      epilogue: '你对自己说了一句实话。房间安静了一会儿，然后天就亮了。' },

    { id: 'end_tomorrow', no: '05', name: '明天',   symbol: '☀',  color: '#e0cfa0',
      epilogue: '你设了明天的闹钟。你不确定能不能起来。但你还是设了。' }
  ],

  /* =========================================================
     成就
     ========================================================= */
  achievements: [
    { id: 'ach_pill',   name: '按时吃药', desc: '今天你做的第一件事。', symbol: '◦', color: '#9fd3c7',
      unlock: { type: 'flag', flag: 'tookPill' } },

    { id: 'ach_out',    name: '出门',     desc: '没有理由，但你还是出去了。', symbol: '☂', color: '#8ab4d8',
      unlock: { type: 'flag', flag: 'wentOut' } },

    { id: 'ach_shower', name: '洗澡',     desc: '热水让你想起自己是有身体的。', symbol: '≋', color: '#7fc8d8',
      unlock: { type: 'flag', flag: 'showered' } },

    { id: 'ach_clues',  name: '看得见',   desc: '你看见了今天里的四样东西。', symbol: '✦', color: '#e0cfa0',
      unlock: { type: 'cluesCount', count: 4 } },

    { id: 'ach_talk',   name: '说出来',   desc: '你终于对自己说了一句真话。', symbol: '「', color: '#d8a8c0',
      unlock: { type: 'ending', id: 'end_talk' } },

    { id: 'ach_all',    name: '一天',     desc: '你过完了所有的今天。', symbol: '☀', color: '#f0d8a0',
      unlock: { type: 'memoryAll', ids: [
        'end_bed', 'end_loop', 'end_sleep', 'end_talk', 'end_tomorrow'
      ] } }
  ],

  /* =========================================================
     夜 / 章节
     ========================================================= */
  nights: [
    {
      id: 'day1',
      order: 1,
      name: '第一天 · 灰',
      desc: '昨天也是这样过去的。',
      startNode: 'wake',
      unlock: { type: 'always' },

      sceneTint: {
        wake:      'radial-gradient(circle at 50% 34%,rgba(62,64,74,.18),transparent 60%)',
        lie:       'radial-gradient(circle at 50% 44%,rgba(52,54,64,.20),transparent 60%)',
        phone:     'radial-gradient(circle at 50% 44%,rgba(70,82,112,.18),transparent 60%)',
        out_choice:'radial-gradient(circle at 50% 40%,rgba(92,100,118,.14),transparent 62%)',
        home:      'radial-gradient(circle at 50% 46%,rgba(74,68,92,.16),transparent 62%)',
        evening:   'radial-gradient(circle at 50% 44%,rgba(84,74,102,.16),transparent 62%)',
        bed:       'radial-gradient(circle at 50% 44%,rgba(44,44,72,.24),transparent 62%)'
      },

      decor: {
        wake: `<g fill="none" stroke="currentColor" stroke-width=".7" stroke-linecap="round">
          <rect x="26" y="32" width="26" height="44" rx="3"/>
          <line x1="26" y1="50" x2="52" y2="50" opacity=".5"/>
          <rect x="62" y="26" width="22" height="34" rx="1" opacity=".7"/>
          <line x1="73" y1="26" x2="73" y2="60" opacity=".5"/>
          <path d="M62 74 q11 -8 22 0" opacity=".4"/>
        </g>`,
        wash: `<g fill="none" stroke="currentColor" stroke-width=".7" stroke-linecap="round">
          <rect x="34" y="22" width="32" height="42" rx="2"/>
          <circle cx="50" cy="38" r="6"/>
          <path d="M42 56 q8 -8 16 0" opacity=".6"/>
          <line x1="50" y1="64" x2="50" y2="74"/>
          <line x1="42" y1="78" x2="58" y2="78" opacity=".5"/>
        </g>`,
        home: `<g fill="none" stroke="currentColor" stroke-width=".7" stroke-linecap="round">
          <rect x="36" y="24" width="28" height="52" rx="2"/>
          <circle cx="58" cy="50" r="1.6" fill="currentColor" opacity=".6"/>
          <path d="M22 76 h56" opacity=".4"/>
        </g>`,
        bed: `<g fill="none" stroke="currentColor" stroke-width=".7" stroke-linecap="round">
          <path d="M64 24 a14 14 0 1 0 12 22 a16 16 0 0 1 -12 -22z" opacity=".7"/>
          <rect x="24" y="56" width="52" height="18" rx="3"/>
          <path d="M24 66 h52" opacity=".4"/>
        </g>`
      },

      hotspots: {
        wake: [
          { x: '50%', y: '32%', text: '窗帘缝里有一条光。' },
          { x: '50%', y: '70%', text: '被子还是热的。' }
        ],
        phone: [
          { x: '50%', y: '40%', text: '三条未读。没有一条是急事。' },
          { x: '50%', y: '66%', text: '屏幕的亮照在天花板上。' }
        ],
        evening: [
          { x: '50%', y: '42%', text: '冰箱里有昨天剩下的半个面包。' },
          { x: '50%', y: '72%', text: '楼下有人在收衣服。' }
        ]
      },

      nodes: {

        /* ---------- 早上 ---------- */

        wake: {
          text: [
            '闹钟响了。',
            '<span class="hl hl-loud">七点零五。</span>',
            '你躺着没动，听它响完一整分钟。',
            { type: 'whisper', content: '——你昨晚是打算早起的。' }
          ],
          choices: [
            { text: '按掉，再躺五分钟', to: 'snooze' },
            { text: '翻个身，面朝墙',   to: 'lie' },
            { text: '坐起来',           to: 'sit' }
          ]
        },

        snooze: {
          gainClue: 'alarm', gainMemory: 1,
          text: [
            '你伸手，把它按掉。',
            '房间安静下来。',
            '安静里有一个声音说：起来。',
            '你没有动。'
          ],
          choices: [
            { text: '五分钟后，它又响了', to: 'snooze2' },
            { text: '还是起来吧',         to: 'sit' }
          ]
        },

        snooze2: {
          gainMemory: 1,
          text: [
            '你又按掉一次。',
            '这次你没看时间。',
            '你知道已经过了很久。',
            '「很久」是一个很舒服的词——它不用说出具体是多久。'
          ],
          choices: [
            { text: '再睡一会儿',   to: 'oversleep' },
            { text: '撑着坐起来',   to: 'sit' }
          ]
        },

        oversleep: {
          gainClue: 'window2', gainMemory: 1,
          text: [
            '你再醒来的时候，',
            '窗帘缝里的光已经挪到了地板上。',
            '<span class="hl hl-cold">中午了。</span>',
            '手机上有一条消息：「今天还来吗？」'
          ],
          choices: [
            { text: '「今天不去了。」', to: 'end_bed' },
            { text: '「我马上到。」',   to: 'sit' }
          ]
        },

        lie: {
          gainClue: 'curtain', gainMemory: 1,
          text: [
            '你翻了个身，面朝墙。',
            '墙是白的。白得很安静。',
            '你看着它，什么也没想。',
            '或者说想了很多，但那些念头都没有形状。'
          ],
          choices: [
            { text: '看窗外',   to: 'window' },
            { text: '摸到手机', to: 'phone' }
          ]
        },

        window: {
          gainMemory: 1,
          text: [
            '你拉开一条缝。',
            '天是灰的。',
            '不是阴天，也不是晴天。',
            '就是灰的。'
          ],
          choices: [
            { text: '索性拉开整幅',       to: 'window_open' },
            { text: '拉回去，只留那条缝', to: 'phone' }
          ]
        },

        window_open: {
          gainClue: 'light', gainMemory: 1,
          text: [
            '光进来了。',
            '你眯着眼睛往楼下看。',
            '有人在晒被子。有小孩在骑车。',
            '有人拎着菜回来。',
            '<span class="hl hl-soft">他们都在过他们的一天。</span>'
          ],
          choices: [
            { text: '把窗帘拉回一半',   to: 'phone' },
            { text: '就这样，去洗脸',   to: 'wash' }
          ]
        },

        phone: {
          gainClue: 'phone', gainMemory: 1,
          text: [
            '你摸到手机。',
            '屏幕亮起来，有点刺眼。',
            '三条未读。',
            '一条是工作群。一条是外卖通知。',
            '还有一条——朋友问的：「你今天怎么样？」'
          ],
          choices: [
            { text: '点开',             to: 'read_msg' },
            { text: '锁屏，放回枕边',   to: 'lock' }
          ]
        },

        read_msg: {
          gainMemory: 1,
          text: [
            '「你今天怎么样？」',
            '光标在输入框里跳。',
            '你打了四个字：「还行，你呢。」',
            '删掉。',
            '你又打了三个字：「挺好的。」',
            '也删掉。'
          ],
          choices: [
            { text: '「今天不太好。」', to: 'reply' },
            { text: '「还行。」',       to: 'reply_shallow' },
            { text: '什么都不回，锁屏', to: 'lock' }
          ]
        },

        reply: {
          gainClue: 'mirror', setFlag: 'replied', gainMemory: 2, gainBond: 1,
          text: [
            '「今天不太好。」',
            '你按了发送。',
            '然后把手机扣在床上，不敢看。',
            '过了很久。',
            '<span class="hl hl-warm">「嗯。我在。」</span>',
            '三个字。',
            '你看着这三个字，眼睛有点热。'
          ],
          choices: [
            { text: '「谢谢。」',             to: 'reply_thanks' },
            { text: '什么也不回，扣着手机',   to: 'getup_from_msg' }
          ]
        },

        reply_thanks: {
          gainMemory: 2, gainBond: 1,
          text: [
            '「谢谢。」',
            '「不用谢。」',
            '「我先躺一会儿。」',
            '「好。我一直在。」'
          ],
          choices: [
            { text: '放下手机，下床',       to: 'sit' },
            { text: '再躺着看一会儿那句话', to: 'hold_msg' }
          ]
        },

        hold_msg: {
          gainMemory: 2,
          text: [
            '你又看了一遍。',
            '「我一直在。」',
            '你把手机贴在胸口，',
            '像小时候抱着一个不会说话的东西。',
            '然后你坐了起来。'
          ],
          choices: [
            { text: '下床', to: 'sit' }
          ]
        },

        reply_shallow: {
          gainMemory: 1,
          text: [
            '「还行。」',
            '你发出去了。',
            '对面回了一个「嗯」。',
            '对话就到这里。',
            '你们都知道「还行」是什么意思。'
          ],
          choices: [
            { text: '放下手机，下床',   to: 'sit' },
            { text: '撤回那条「还行」', to: 'unsend' }
          ]
        },

        unsend: {
          gainMemory: 1,
          text: [
            '你长按那条消息。',
            '「撤回」两个字浮在屏幕上。',
            '你按了。',
            '消息消失了，那个空位还留在那里。',
            '你没有再打字。'
          ],
          choices: [
            { text: '下床', to: 'sit' }
          ]
        },

        lock: {
          gainMemory: 1,
          text: [
            '你锁了屏。',
            '房间又安静了。',
            '你没有回。',
            '你告诉自己：等想好怎么说了再回。',
            '——但你不会再想好了。'
          ],
          choices: [
            { text: '翻身，下床',     to: 'sit' },
            { text: '再躺十分钟',     to: 'lie' }
          ]
        },

        getup_from_msg: {
          gainMemory: 1,
          text: [
            '你什么也没回。',
            '手机在被子下震了一下。',
            '你没有翻过来看。',
            '……后来你也没有看。'
          ],
          choices: [
            { text: '下床', to: 'sit' }
          ]
        },

        /* ---------- 起身 ---------- */

        sit: {
          gainMemory: 1,
          text: [
            '你坐起来。',
            '血从这里离开，头有点空。',
            '你坐着，等这一阵过去。',
            '然后你站起来。'
          ],
          choices: [
            { text: '去洗脸',     to: 'wash' },
            { text: '先吃药',     to: 'pill' },
            { text: '又躺回床上', to: 'lie' }
          ]
        },

        pill: {
          gainClue: 'pill', setFlag: 'tookPill', gainMemory: 2,
          text: [
            '药瓶在床头柜上。',
            '倒出来两粒。白的，很小。',
            '医生说要<span class="hl hl-cold">按时吃</span>。',
            '你说好。'
          ],
          choices: [
            { text: '就着冷水吞下去',   to: 'wash' },
            { text: '放在掌心，发呆',   to: 'pill_stare' }
          ]
        },

        pill_stare: {
          gainMemory: 1,
          text: [
            '你把它们放在掌心。',
            '它们几乎没有重量。',
            '你想：如果我一直不吃，会怎么样。',
            '然后你把这个念头收起来了。'
          ],
          choices: [
            { text: '吃了',       to: 'wash', setFlag: 'tookPill' },
            { text: '放回瓶子里', to: 'wash', setFlag: 'skippedPill' }
          ]
        },

        wash: {
          gainClue: 'mirror', gainMemory: 1,
          text: [
            '你走进卫生间。',
            '镜子里的人头发很乱，眼睛下面有点青。',
            '你和他对视了一秒。',
            '然后你低下头去洗脸。'
          ],
          choices: [
            { text: '洗脸，刷牙，换衣服', to: 'dress' },
            { text: '只洗了把脸',         to: 'dress_min' },
            { text: '算了，脸也不想洗',   to: 'no_wash' }
          ]
        },

        dress: {
          gainMemory: 1,
          text: [
            '你换了衣服。',
            '衣服是干净的，身上是冷的。',
            '你站在门口，手放在门把上。',
            '门把是凉的。'
          ],
          choices: [
            { text: '开门，出去',           to: 'out_choice', setFlag: 'wentOut' },
            { text: '手放下来，转身回房间', to: 'stay_in' }
          ]
        },

        dress_min: {
          gainMemory: 1,
          text: [
            '你洗了把脸，头发还是乱的。',
            '你想了想，还是换了衣服。',
            '门就在那里。'
          ],
          choices: [
            { text: '开门，出去', to: 'out_choice', setFlag: 'wentOut' },
            { text: '坐回床上',   to: 'stay_in' }
          ]
        },

        no_wash: {
          gainMemory: 1,
          text: [
            '你放弃了。',
            '你坐回床边。',
            '今天大概不会出门了。',
            '——你为自己判断得这么快，有点得意。'
          ],
          choices: [
            { text: '叫个外卖',         to: 'delivery' },
            { text: '还是去洗把脸吧',   to: 'wash' },
            { text: '躺回去',           to: 'lie' }
          ]
        },

        stay_in: {
          gainClue: 'window2', gainMemory: 1,
          text: [
            '你转过身。',
            '房间还是那个房间，灰的。',
            '你在椅子上坐下，看着窗外。',
            '窗外的一切都在动，只有你在里面。'
          ],
          choices: [
            { text: '点外卖',           to: 'delivery' },
            { text: '最后还是出门了',   to: 'out_choice', setFlag: 'wentOut' }
          ]
        },

        /* ---------- 白天 · 外面 ---------- */

        out_choice: {
          gainMemory: 1,
          text: [
            '你下楼了。',
            '风比想象中冷。',
            '街上的人都在往某个地方去。',
            '你也是往某个地方去——只是你没有那个地方。'
          ],
          choices: [
            { text: '去超市',                 to: 'shop' },
            { text: '沿着马路走走',           to: 'walk' },
            { text: '在便利店门口站一会儿',   to: 'convenience' }
          ]
        },

        shop: {
          gainClue: 'light', gainMemory: 1,
          text: [
            '超市的灯很亮，亮得有点不真实。',
            '你在货架之间走。',
            '什么都需要，又什么都不想要。'
          ],
          choices: [
            { text: '买两个面包，一瓶水',   to: 'shop_buy' },
            { text: '空着手出去',           to: 'walk' }
          ]
        },

        shop_buy: {
          gainMemory: 1,
          text: [
            '收银员问你要不要袋子。',
            '你说不用。',
            '你把面包塞进口袋。',
            '口袋鼓起来一块。'
          ],
          choices: [
            { text: '回家',                       to: 'home' },
            { text: '在路边的长椅上坐一会儿',     to: 'park' }
          ]
        },

        walk: {
          gainMemory: 1,
          text: [
            '你顺着路走。',
            '不知道要走多久，也没打算去哪。',
            '路过一家店，又路过一家店。',
            '有一瞬间你觉得好一点了。',
            '只有一瞬间。'
          ],
          choices: [
            { text: '坐到公园里', to: 'park' },
            { text: '回家',       to: 'home' }
          ]
        },

        convenience: {
          gainMemory: 1,
          text: [
            '你站在便利店门口。',
            '门上的风铃一直响。有人进，有人出。',
            '你在那里站了十分钟。',
            '店员看了你一眼，没有问你。'
          ],
          choices: [
            { text: '买一瓶热咖啡', to: 'coffee' },
            { text: '回家',         to: 'home' }
          ]
        },

        coffee: {
          gainClue: 'light', gainMemory: 2,
          text: [
            '咖啡很烫。',
            '你握着它，手指暖起来。',
            '你站在门口喝了两口。',
            '忽然觉得，这个东西是为你做的。'
          ],
          choices: [
            { text: '边走边喝，回家',   to: 'home' },
            { text: '坐在路边喝完',     to: 'park' }
          ]
        },

        park: {
          gainMemory: 2,
          text: [
            '你在长椅上坐下。',
            '对面的灯一个一个亮起来。',
            '有人在做饭。有人在等谁回家。',
            '<span class="hl hl-fade">你看着那些窗户。</span>'
          ],
          choices: [
            { text: '天黑了，回家',       to: 'home' },
            { text: '坐到自己冷为止',     to: 'park_cold' }
          ]
        },

        park_cold: {
          gainClue: 'window2', gainMemory: 2,
          text: [
            '你坐了很久。',
            '天完全黑了。',
            '你站起来的时候腿有点麻。',
            '你扶着椅背站了一会儿。',
            '然后你往家的方向走。'
          ],
          choices: [
            { text: '回家', to: 'home' }
          ]
        },

        delivery: {
          gainMemory: 1,
          text: [
            '你点了外卖。',
            '骑手二十七分钟后到。',
            '你把门开一条缝，接了，说谢谢。',
            '然后你坐在沙发上慢慢地吃。',
            '盒子里还剩一半，你不想吃了。'
          ],
          choices: [
            { text: '把盒子扔掉',   to: 'evening' },
            { text: '放进冰箱',     to: 'evening' }
          ]
        },

        /* ---------- 晚上 ---------- */

        home: {
          gainMemory: 1,
          text: [
            '你回到家。',
            '天已经暗了。',
            '你没有开灯，先把鞋脱了。',
            '鞋柜上有一点灰。'
          ],
          choices: [
            { text: '开灯',               to: 'evening' },
            { text: '不开灯，坐一会儿',   to: 'dark' }
          ]
        },

        dark: {
          gainClue: 'window2', gainMemory: 2,
          text: [
            '你坐在黑里。',
            '窗外有一点光落在墙上。',
            '你数着自己的呼吸。',
            '一，二，三……',
            '数到不知道多少，你停了。'
          ],
          choices: [
            { text: '开灯',       to: 'evening' },
            { text: '继续坐着',   to: 'dark_more' }
          ]
        },

        dark_more: {
          gainMemory: 1,
          text: [
            '你没有动。',
            '黑里什么都看不清，也什么都不用看。',
            '你觉得这样挺好。',
            '但你也知道，这不是好。'
          ],
          choices: [
            { text: '还是开了灯', to: 'evening' }
          ]
        },

        evening: {
          gainMemory: 1,
          text: [
            '八点。',
            '九点。',
            '十点。',
            '今天要过去了。',
            '你一整天都在等它过去。'
          ],
          choices: [
            { text: '洗个澡',             to: 'shower' },
            { text: '不洗了，直接躺',     to: 'bed' },
            { text: '给自己煮一碗面',     to: 'noodles' }
          ]
        },

        noodles: {
          gainMemory: 2,
          text: [
            '你烧了水。',
            '水开的时候锅盖在响。',
            '面下进去，你又打了个蛋。',
            '你端着碗坐在桌前。',
            '热气糊住了眼镜。',
            '你吃了很多。'
          ],
          choices: [
            { text: '洗碗，然后洗澡',       to: 'shower' },
            { text: '碗先放着，躺到床上',   to: 'bed' }
          ]
        },

        shower: {
          gainClue: 'mirror', setFlag: 'showered', gainMemory: 2,
          text: [
            '热水从头顶下来。',
            '有一瞬间，你只是水。',
            '没有昨天，也没有明天。',
            '你在里面站了很久。',
            '出来的时候，镜子上全是雾。',
            '你用手擦了一下。',
            '<span class="hl hl-loud">镜子里的人还在。</span>'
          ],
          choices: [
            { text: '擦干头发，躺到床上', to: 'bed' }
          ]
        },

        /* ---------- 夜里 ---------- */

        bed: {
          gainMemory: 1,
          text: [
            '你躺下了。',
            '房间很安静。',
            '手机在枕头边上，屏幕朝下。',
            '你闭上眼睛。',
            '今天最难的时刻到了——',
            { type: 'echo', content: '白天那么长，你还得再听一遍。' }
          ],
          choices: [
            { text: '关灯，试着睡',           to: 'try_sleep' },
            { text: '拿起手机，刷一会儿',     to: 'scroll' },
            { text: '说一句话给自己听',       to: 'talk', require: ['pill'] }
          ]
        },

        try_sleep: {
          gainMemory: 1,
          text: [
            '你关了灯。',
            '黑里，白天的每一句话都回来了。',
            '你说错的那句，你没说出口的那句，',
            '还有<span class="hl hl-soft">「还行」</span>那两个字。',
            '你翻了个身。'
          ],
          choices: [
            { text: '定一个明天的闹钟',   to: 'set_alarm', when: { memoryMin: 8 } },
            { text: '数呼吸',             to: 'breathe' },
            { text: '算了，看会儿手机',   to: 'scroll' }
          ]
        },

        breathe: {
          gainMemory: 1,
          text: [
            '你开始数。',
            '吸气，一。呼气，二。',
            '数错了，从头再来。',
            '数到四十七的时候，你没有再数下去。'
          ],
          choices: [
            { text: '睡着了',             to: 'end_sleep' },
            { text: '定一个明天的闹钟',   to: 'set_alarm', when: { memoryMin: 8 } }
          ]
        },

        set_alarm: {
          gainClue: 'alarm', gainMemory: 2,
          text: [
            '你拿起手机，屏幕亮起来，照亮半边脸。',
            '你把闹钟设到七点。',
            '想了想，改成七点二十。',
            '最后你又改回七点。',
            '你把手机放下，闭上眼。'
          ],
          choices: [
            { text: '睡吧', to: 'end_tomorrow' }
          ]
        },

        talk: {
          gainClue: 'mirror', gainMemory: 2,
          text: [
            '「今天怎么样。」你听见自己问。',
            '房间里没有别人。',
            '「不太好。」你回答。',
            '「可是我今天起来了。」',
            '「我洗了脸，我出了门，我吃了饭。」',
            '「我吃了药。」',
            '……',
            '<span class="hl hl-loud">「我还在。」</span>'
          ],
          choices: [
            { text: '「明天也这样试试。」',   to: 'talk_yes' },
            { text: '把被子拉过头顶',         to: 'end_talk' }
          ]
        },

        talk_yes: {
          gainMemory: 3, gainBond: 1,
          text: [
            '「明天也这样试试。」',
            '没有人回答你。',
            '但你说出口了。',
            '你躺着，听自己的心跳。',
            '一下。一下。',
            '<span class="hl hl-loud">你还在。</span>'
          ],
          choices: [
            { text: '闭上眼', to: 'end_tomorrow' }
          ]
        },

        scroll: {
          gainClue: 'phone', gainMemory: 1,
          text: [
            '你拿起手机。',
            '一条，又一条。',
            '别人在新西兰。别人在加班。别人在结婚。',
            '有人发了一句：「今天也要开心哦。」',
            '你划过去了。'
          ],
          choices: [
            { text: '继续刷',               to: 'scroll_more' },
            { text: '放下手机，关灯',       to: 'try_sleep' }
          ]
        },

        scroll_more: {
          gainClue: 'phone', gainMemory: 1,
          text: [
            '凌晨一点。',
            '凌晨两点。',
            '你已经不知道自己在看什么了。',
            '你只是不想让屏幕黑下去。',
            '因为一黑，房间就亮了——',
            '<span class="hl hl-warm">那是窗帘缝里的那种光。</span>'
          ],
          choices: [
            { text: '继续刷到天亮',         to: 'end_loop' },
            { text: '把手机扣在被子上',     to: 'try_sleep' }
          ]
        },

        /* ---------- 结局 ---------- */

        end_bed: {
          ending: 'end_bed',
          text: [
            '你回了「今天不去了」。',
            '然后你把手机放到一边。',
            '你躺回去，把被子拉到下巴。',
            '窗帘外的光，从左边挪到了右边。',
            '<span class="hl hl-soft">一天就这样过去了。</span>',
            '你没有觉得浪费。',
            '你只是没有力气。'
          ]
        },

        end_loop: {
          ending: 'end_loop',
          text: [
            '你把手机举在脸上，一直刷到屏幕变灰。',
            '天亮了。',
            '有鸟在叫。',
            '你听见楼下的门开了，有人去上班。',
            '你终于放下手机。',
            '你想：明天一定要早点睡。',
            '<span class="hl hl-fade">——明天。</span>'
          ]
        },

        end_sleep: {
          ending: 'end_sleep',
          text: [
            '你没有再想什么。',
            '呼吸慢下来。',
            '今天没有变好。',
            '但也没有更坏。',
            '你在黑里，慢慢地，',
            '<span class="hl hl-shatter">不在了。</span>'
          ]
        },

        end_talk: {
          ending: 'end_talk',
          text: [
            '你把被子拉过头顶。',
            '「算了。」你说。',
            '「睡觉。」',
            '房间很安静。',
            '有一句话你没有说出口，',
            '它就一直待在那里。',
            '<span class="hl hl-soft">——明天也许会说。</span>',
            { type: 'echo',
              content: '——那句话说给谁听呢。',
              style: { preset: 'memory-flash', font: '$kai', color: '$amber',
                       duration: 1100, delay: 220, glow: 'soft', align: 'center' } }
          ]
        },

        end_tomorrow: {
          ending: 'end_tomorrow',
          text: [
            '你设了闹钟，七点。',
            '你把手机放在枕头边，屏幕朝下。',
            '闭上眼之前，你想了一件事：',
            '<span class="hl hl-cold">明天早上那两粒白的，</span>',
            '还是要吃的。',
            '然后你就睡了。',
            '这一觉睡得很沉，',
            '没有梦。'
          ]
        }
      }
    }
  ]
};