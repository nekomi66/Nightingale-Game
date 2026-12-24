/* =========================================================
   《末班车》· 故事文件
   story3.js —— 深夜站台，末班车前的十一分钟
   ========================================================= */

(window.NIGHTINGALE_STORIES = window.NIGHTINGALE_STORIES || {})['./memory/story3.js'] = {

  /* =========================================================
     基础信息
     ========================================================= */
  meta: {
    title: '末班车',
    tagline: '第末班 · 青雾',
    subtitle: '还 有 十 一 分 钟',
    hint: '有 些 人 只 在 深 夜 出 现',
    titleChars: ['末', '班']
  },

  /* =========================================================
     默认主题
     ========================================================= */
  defaultTheme: 'platform',

  /* =========================================================
     主题库 · 视觉方案：站台的荧光青 + 钠灯的橙
     ========================================================= */
  themes: {

    /* 站台 · 荧光青（默认） */
    platform: {
      name: '站台',
      colors: {
        bg:          '#060a09',
        ink:         '#c2cec8',
        inkDim:      '#64726c',
        accent:      '#9fd8b8',
        accentDeep:  '#5e9a78',
        line:        'rgba(159,216,184,.14)'
      },
      titleGradient: ['#e0f4e8', '#9fd8b8', '#5e9a78'],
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
          count: 70,
          color: [190, 230, 205],
          speed: 0.4,
          shootingStars: false
        },
        fog: {
          enabled: true,
          animationDuration: 85,
          layers: [
            { x: '20%', y: '30%', color: 'rgba(90,160,130,.13)', size: '48%' },
            { x: '80%', y: '70%', color: 'rgba(60,120,110,.12)', size: '55%' },
            { x: '50%', y: '108%', color: 'rgba(40,90,90,.12)',  size: '60%' }
          ]
        },
        vignette: { enabled: true, strength: 0.87 }
      }
    },

    /* 钠灯 · 橙（备选） */
    sodium: {
      name: '钠灯',
      colors: {
        bg:          '#0a0806',
        ink:         '#d8cec0',
        inkDim:      '#786e60',
        accent:      '#e8b878',
        accentDeep:  '#a07840',
        line:        'rgba(232,184,120,.15)'
      },
      titleGradient: ['#f8e4c4', '#e8b878', '#a07840'],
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
          count: 45,
          color: [240, 210, 170],
          speed: 0.3,
          shootingStars: false
        },
        fog: {
          enabled: true,
          animationDuration: 110,
          layers: [
            { x: '50%', y: '16%', color: 'rgba(220,150,70,.13)',  size: '50%' },
            { x: '65%', y: '100%', color: 'rgba(150,90,40,.12)', size: '58%' }
          ]
        },
        vignette: { enabled: true, strength: 0.82 }
      }
    }
  },

  /* =========================================================
     全局设置（引擎必需）
     ========================================================= */
  settings: {
    typewriter: {
      baseDelay: 50,
      punctDelay: 400,
      commaDelay: 210,
      paraDelay: 300,
      endStartDelay: 1500
    },
    hotspotDuration: 3600,
    features: {
      clock: true,        // 本作主题是"末班车前的倒计时"，需要时钟
      clockTime: '23:47', // 与开场文本一致：23:47 到站
      statsBar: true,
      hotspots: true,
      achievements: true
    }
  },

  /* =========================================================
     线索
     ========================================================= */
  clues: {
    timetable: { name: '末班时刻', desc: '23:58。过了这一班，就要等到清晨五点半。' },
    box:       { name: '蛋糕盒',   desc: '拎带打了个结。他一路都提得很稳。' },
    cat:       { name: '站台的猫', desc: '它认识这个站台，比谁都熟。' },
    battery:   { name: '百分之七', desc: '手机只剩这么多。你不敢打开手电。' },
    announce:  { name: '广播',     desc: '「请您注意脚下安全。」它只关心这一件事。' }
  },

  /* =========================================================
     回忆 / 结局
     ========================================================= */
  memories: [
    { id: 'end_ride',     no: '01', name: '赶上',     symbol: '➤', color: '#9fd8b8',
      epilogue: '车门在你背后合上，像一句话终于说完了。' },

    { id: 'end_miss',     no: '02', name: '错过',     symbol: '×', color: '#a89ab8',
      epilogue: '尾灯红了，然后暗了。你忽然不着急了。' },

    { id: 'end_slice',    no: '03', name: '一角蛋糕', symbol: '◔', color: '#e8c8a0',
      epilogue: '今天没有人过生日。但蛋糕是甜的。' },

    { id: 'end_walk',     no: '04', name: '走回去',   symbol: '⇢', color: '#e8b878',
      epilogue: '八公里。你走了两个多小时。到家的时候，天有点亮了。' },

    { id: 'end_platform', no: '05', name: '站台',     symbol: '⌂', color: '#7fb8d8',
      epilogue: '你没有等它。你只是想在这里，多坐一会儿。' }
  ],

  /* =========================================================
     成就
     ========================================================= */
  achievements: [
    { id: 'ach_cat',   name: '摸了猫',   desc: '它蹭了你的手背一下。', symbol: '≈', color: '#b8d8b0',
      unlock: { type: 'flag', flag: 'metCat' } },

    { id: 'ach_slice', name: '一角蛋糕', desc: '你吃了别人的蛋糕。', symbol: '◔', color: '#e8c8a0',
      unlock: { type: 'flag', flag: 'sharedCake' } },

    { id: 'ach_seen',  name: '看得见',   desc: '深夜的站台上，你看见了四样东西。', symbol: '✦', color: '#9fd8b8',
      unlock: { type: 'cluesCount', count: 4 } },

    { id: 'ach_miss',  name: '错过',     desc: '你亲眼看着末班车开走。', symbol: '×', color: '#a89ab8',
      unlock: { type: 'ending', id: 'end_miss' } },

    { id: 'ach_all',   name: '末班',     desc: '这个站台上所有的夜，你都过完了。', symbol: '☾', color: '#f0e0c0',
      unlock: { type: 'memoryAll', ids: [
        'end_ride', 'end_miss', 'end_slice', 'end_walk', 'end_platform'
      ] } }
  ],

  /* =========================================================
     夜 / 章节
     ========================================================= */
  nights: [
    {
      id: 'last_train',
      order: 1,
      name: '末班 · 23:47',
      desc: '末班车之前的那十一分钟。',
      startNode: 'platform',
      unlock: { type: 'always' },

      sceneTint: {
        platform:   'radial-gradient(circle at 50% 30%,rgba(70,130,110,.20),transparent 62%)',
        look_board: 'radial-gradient(circle at 50% 38%,rgba(60,120,140,.18),transparent 62%)',
        phone:      'radial-gradient(circle at 50% 44%,rgba(50,80,120,.20),transparent 60%)',
        bench:      'radial-gradient(circle at 50% 46%,rgba(80,140,110,.18),transparent 62%)',
        cat_node:   'radial-gradient(circle at 50% 56%,rgba(90,150,120,.16),transparent 60%)',
        wait_announce: 'radial-gradient(circle at 50% 36%,rgba(200,150,80,.18),transparent 64%)',
        board:      'radial-gradient(circle at 50% 36%,rgba(220,160,90,.20),transparent 64%)',
        let_go:     'radial-gradient(circle at 50% 44%,rgba(120,90,140,.20),transparent 62%)',
        back_bench: 'radial-gradient(circle at 50% 48%,rgba(180,130,90,.16),transparent 62%)',
        walk_out:   'radial-gradient(circle at 50% 50%,rgba(90,80,110,.18),transparent 64%)'
      },

      decor: {
        platform: `<g fill="none" stroke="currentColor" stroke-width=".7" stroke-linecap="round">
          <line x1="10" y1="72" x2="90" y2="72"/>
          <line x1="10" y1="76" x2="90" y2="76" opacity=".4"/>
          <rect x="22" y="58" width="26" height="6" rx="1" opacity=".8"/>
          <line x1="28" y1="64" x2="28" y2="72" opacity=".6"/>
          <line x1="42" y1="64" x2="42" y2="72" opacity=".6"/>
          <line x1="62" y1="20" x2="62" y2="34"/>
          <path d="M56 34 h12 l-2 6 h-8 z" opacity=".7"/>
        </g>`,
        cat_node: `<g fill="none" stroke="currentColor" stroke-width=".7" stroke-linecap="round">
          <path d="M38 62 q2 -8 10 -8 q8 0 10 8" opacity=".8"/>
          <path d="M44 54 l-2 -7 M52 54 l3 -6" opacity=".8"/>
          <path d="M40 62 q8 -4 16 0" opacity=".4"/>
          <path d="M56 61 q4 -1 5 2" opacity=".6"/>
        </g>`,
        walk_out: `<g fill="none" stroke="currentColor" stroke-width=".7" stroke-linecap="round">
          <path d="M20 70 q10 -6 20 0 q10 -6 20 0 q10 -6 20 0" opacity=".5"/>
          <circle cx="66" cy="30" r="7" opacity=".7"/>
          <path d="M66 37 q-3 6 0 12" opacity=".6"/>
        </g>`
      },

      hotspots: {
        platform: [
          { x: '24%', y: '68%', text: '自动售货机亮着，像一排舍不得睡的眼睛。' },
          { x: '76%', y: '58%', text: '时刻表上有一行小字：末班 23:58。' }
        ],
        bench: [
          { x: '34%', y: '62%', text: '长椅的漆掉了一块，露出银色的铁。' }
        ],
        cat_node: [
          { x: '48%', y: '70%', text: '长椅底下有一团影子。它在看你。' }
        ]
      },

      nodes: {

        /* ---------- 到站 ---------- */

        platform: {
          clockTime: '23:47',
          text: [
            '<span class="hl hl-cold">23:47。</span>',
            '你从台阶上来，站台的风比地面冷。',
            '灯管有一根在闪。',
            '整个站台只有你，和一个坐在长椅上的人。',
            { type: 'whisper', content: '——末班车是 23:58。你有十一分钟。' }
          ],
          choices: [
            { text: '去看时刻表',       to: 'look_board' },
            { text: '摸出手机',         to: 'phone' },
            { text: '在长椅那头坐下',   to: 'bench' }
          ]
        },

        look_board: {
          clockTime: '23:50',
          gainClue: 'timetable', gainMemory: 1,
          text: [
            '灯箱里那张纸已经旧了。',
            '末班，23:58。',
            '再往下一行，是清晨 05:36。',
            { type: 'echo', content: '中间隔着的，是一整个夜。' }
          ],
          choices: [
            { text: '摸出手机',             to: 'phone' },
            { text: '去长椅那头坐下',       to: 'bench' }
          ]
        },

        phone: {
          clockTime: '23:52',
          gainClue: 'battery', gainMemory: 1,
          text: [
            '屏幕亮起来，刺得你眯了下眼。',
            '右上角，百分之七。',
            '没有新消息。朋友圈停在三天前。',
            '你按灭了屏幕，又按亮，又按灭。'
          ],
          choices: [
            { text: '打给一个人',     to: 'call' },
            { text: '收起来，去坐会', to: 'bench' }
          ]
        },

        call: {
          gainMemory: 1,
          text: [
            '你翻通讯录，从上往下。',
            '拇指停在一个名字上。',
            '停了很久。',
            '站台的灯闪了两下。'
          ],
          choices: [
            { text: '还是打了',       to: 'call_done' },
            { text: '锁屏，走开',     to: 'bench' }
          ]
        },

        call_done: {
          gainMemory: 2, gainBond: 1,
          text: [
            '响了三声，接了。',
            '「这么晚？」',
            '「没什么。」你说。',
            '<span class="hl hl-warm">「就是看看你睡了没。」</span>',
            '那头安静了一下。',
            '「还没。」'
          ],
          choices: [
            { text: '「那睡吧。」挂掉',   to: 'bench' },
            { text: '再聊两句',           to: 'call_more' }
          ]
        },

        call_more: {
          gainMemory: 1, gainBond: 1,
          text: [
            '你们聊了几句无关紧要的。',
            '天气。晚饭。明天大概会降温。',
            '谁也没有先说"挂了吧"。',
            '最后是列车进站的声音替你们说的。'
          ],
          choices: [
            { text: '挂掉，去等车', to: 'bench' }
          ]
        },

        /* ---------- 长椅 ---------- */

        bench: {
          clockTime: '23:53',
          setFlag: 'metCake', gainMemory: 1,
          text: [
            '你在长椅那头坐下。',
            '中间隔着两个人的距离。',
            '他脚边放着一个白色的盒子。',
            '蛋糕盒。',
            { type: 'whisper', content: '——谁会在末班车站台上，拎一个蛋糕。' }
          ],
          choices: [
            { text: '问他蛋糕的事',           to: 'cake_who' },
            { text: '什么也不说，坐着',       to: 'sit_silent', silent: true },
            { text: '看向长椅底下',           to: 'cat_node' }
          ]
        },

        cake_who: {
          gainClue: 'box', gainMemory: 2, gainBond: 1,
          text: [
            '「给谁买的？」你问。',
            '他看了眼盒子。',
            '「没给谁。」',
            '<span class="hl hl-warm">「今天我生日。」</span>',
            '「没有别人，就自己买了一个。」'
          ],
          choices: [
            { text: '「……生日快乐。」',   to: 'cake_word' },
            { text: '点点头，不再说话',     to: 'sit_silent' }
          ]
        },

        cake_word: {
          gainMemory: 2, gainBond: 2,
          text: [
            '「生日快乐。」',
            '他愣住了。',
            '愣了很久。',
            '「谢谢。」他说。',
            '「今天你是第一个说的。」',
            '他把蛋糕盒往膝盖挪了挪，像把它放得更近了一点。'
          ],
          choices: [
            { text: '坐着，等车',   to: 'wait_announce' },
            { text: '看长椅底下',   to: 'cat_node' }
          ]
        },

        sit_silent: {
          gainMemory: 1,
          text: [
            '你们谁也没说话。',
            '风把一张票根吹过地面。',
            '灯管又闪了一下。',
            '有些时候，两个人一起沉默，比说话更像陪伴。'
          ],
          choices: [
            { text: '站起来走走',       to: 'walk_around' },
            { text: '继续坐着',         to: 'wait_announce' },
            { text: '看向长椅底下',     to: 'cat_node' }
          ]
        },

        cat_node: {
          clockTime: '23:56',
          gainClue: 'cat', setFlag: 'metCat', gainMemory: 2,
          text: [
            '长椅底下有一团影子。',
            '一团会动的影子。',
            '它从阴影里抬起头，看了你一眼。',
            '是只猫。站台的颜色，站台的表情。',
            { type: 'echo', content: '它大概是这个站台住得最久的人。' }
          ],
          choices: [
            { text: '蹲下来，伸手',       to: 'cat_crouch' },
            { text: '不打扰它',           to: 'cat_leave' }
          ]
        },

        cat_crouch: {
          gainMemory: 1, gainBond: 1,
          text: [
            '你蹲下去，把手伸过去。',
            '它闻了闻。',
            '然后，它蹭了你的手背一下。',
            '<span class="hl hl-soft">很轻的一下。</span>'
          ],
          choices: [
            { text: '回长椅等车',   to: 'wait_announce' },
            { text: '再陪它待会',   to: 'cat_stay' }
          ]
        },

        cat_stay: {
          gainMemory: 1,
          text: [
            '你陪它待了一会儿。',
            '它卧下来，尾巴收住，看着铁轨的方向。',
            '你也顺着它的方向看。',
            '铁轨在夜里是亮的，一直亮到看不见的地方。'
          ],
          choices: [
            { text: '广播响了，起身',   to: 'wait_announce' }
          ]
        },

        cat_leave: {
          gainMemory: 1,
          text: [
            '你没有过去。',
            '它也没有过来。',
            '你们隔着半米，各自看着铁轨。',
            '这样刚刚好。'
          ],
          choices: [
            { text: '回长椅',   to: 'wait_announce' }
          ]
        },

        walk_around: {
          gainMemory: 1,
          text: [
            '你从站台这头走到那头。',
            '一共五十六步。',
            '尽头的栏杆外面是夜里的城市，',
            '远处的楼上还亮着零星几扇窗。',
            '<span class="hl hl-warm">每扇窗后面都有一个没睡的人。</span>'
          ],
          choices: [
            { text: '走回来等车',       to: 'wait_announce' },
            { text: '在尽头多站一会',   to: 'walk_stay' }
          ]
        },

        walk_stay: {
          gainMemory: 1,
          text: [
            '你靠在栏杆上。',
            '风从很远的地方过来。',
            '你忽然不太确定，自己是想上车，还是想再晚一点。'
          ],
          choices: [
            { text: '广播响了，回去',   to: 'wait_announce' }
          ]
        },

        /* ---------- 末班车 ---------- */

        wait_announce: {
          clockTime: '23:55',
          gainClue: 'announce', gainMemory: 1,
          text: [
            '广播响了。',
            '「开往 XX 方向的末班列车，即将进站。」',
            '「请您注意脚下安全。」',
            '隧道深处，亮起两个小小的光点。',
            { type: 'whisper', content: '——就是它了。末班。' }
          ],
          choices: [
            { text: '上车',           to: 'board' },
            { text: '让它先走',       to: 'let_go' }
          ]
        },

        board: {
          clockTime: '23:57',
          /* v11.3 · 上车时把票根收进外袋 —— 它会跟着你走进别的篇目 */
          carry: { id: 'ticket', name: '半张车票', from: '末班车' },
          gainMemory: 1,
          text: [
            '你跨过缝隙，上了车。',
            '车厢里是暖的，几乎没有人。',
            '你找了个靠门的位置坐下。',
            '门上的灯闪了三下。',
            '车门合上。'
          ],
          choices: [
            { text: '看窗外',   to: 'end_ride' }
          ]
        },

        let_go: {
          clockTime: '23:58',
          gainMemory: 2,
          text: [
            '你没有动。',
            '列车进站，减速，停稳，开门。',
            '没有人下，也没有人上。',
            '它等了十秒。',
            '然后门关了，它开走了。',
            '<span class="hl hl-fade">尾灯红了，然后暗了。</span>',
            { type: 'echo', content: '你忽然不着急了。' }
          ],
          choices: [
            { text: '坐回长椅',                 to: 'back_bench' },
            { text: '从台阶走上去',             to: 'walk_out' },
            { text: '「等下一班吧。」',         to: 'end_miss' },
            { text: '就留在站台上，再坐一会儿', to: 'end_platform', require: ['cat', 'box'] }
          ]
        },

        back_bench: {
          clockTime: '23:55',
          gainMemory: 1,
          text: [
            '你走回长椅。',
            { when: { flags: ['metCake'] }, content: '蛋糕人还在。他看了看空荡荡的铁轨，又看了看你。' },
            { when: { flags: ['metCake'] }, content: '「没上车？」' },
            { when: { flags: ['metCake'] }, content: '「嗯。」你说。「想再坐一会。」' },
            { when: { noFlags: ['metCake'] }, content: '长椅那头的人已经不在了。蛋糕盒也不在了。' },
            { when: { noFlags: ['metCake'] }, content: '只有猫从椅子底下出来，跳上去，卧在他坐过的地方。' }
          ],
          choices: [
            { text: '「吃一角吧。」',       to: 'share_cake', when: { flags: ['metCake'] } },
            { text: '陪猫坐到天亮',         to: 'end_platform', when: { noFlags: ['metCake'] } },
            { text: '起身，从台阶走上去',   to: 'walk_out' }
          ]
        },

        share_cake: {
          gainClue: 'box', setFlag: 'sharedCake', gainMemory: 3, gainBond: 2,
          text: [
            '他把盒子放在两人中间的椅面上，打开。',
            '一个小小的奶油蛋糕，插着一根蜡烛。',
            '「本来想回家自己吹的。」他说。',
            '「现在也行。」',
            '他掰了一角递给你。',
            '<span class="hl hl-warm">奶油是凉的，但是甜的。</span>'
          ],
          choices: [
            { text: '坐到最后一班清晨车',   to: 'end_slice' },
            { text: '吃完这角，走回去',     to: 'walk_out' }
          ]
        },

        walk_out: {
          clockTime: '00:05',
          gainMemory: 1,
          text: [
            '你从台阶走上去。',
            '闸机外面，夜里的城市很安静。',
            '路灯把你的影子拉得很长。',
            '你在地图上看了一眼：八公里。'
          ],
          choices: [
            { text: '就这么走回去',   to: 'walk_long' }
          ]
        },

        walk_long: {
          gainMemory: 2,
          text: [
            '你沿着来时的路走。',
            '走过关了门的店铺。',
            '走过红绿灯——没有车，你等它变绿才过。',
            '走到一半的时候，你想明白了一件小事。',
            '不是什么大事。',
            { type: 'echo', content: '但走夜路的时候，人总是能想明白一些小事。' }
          ],
          choices: [
            { text: '继续走',   to: 'end_walk' }
          ]
        },

        /* ---------- 结局 ---------- */

        end_ride: {
          clockTime: '23:58',
          ending: 'end_ride',
          text: [
            '车开了。',
            '窗外的站台往后退，灯管、长椅、时刻表，',
            '还有那个白色的蛋糕盒，一点一点变小。',
            '车厢轻轻晃着。',
            '<span class="hl hl-warm">车门在你背后合上，像一句话终于说完了。</span>',
            '你靠着玻璃，闭上了眼睛。',
            '还有十一站。'
          ]
        },

        end_miss: {
          clockTime: '00:02',
          ending: 'end_miss',
          text: [
            '末班车走了。',
            '站台上只剩你，和灯管的嗡嗡声。',
            '下一班，清晨五点三十六。',
            '你看了眼手机：百分之六。',
            '你把它关了机。',
            '<span class="hl hl-soft">反正也没有谁在找你。</span>',
            '你决定等它。'
          ]
        },

        end_slice: {
          clockTime: '00:15',
          ending: 'end_slice',
          text: [
            '你们坐在空站台上，把那个蛋糕吃完了。',
            '蜡烛没有点——风太大，他试了两次就笑了。',
            '「许愿这种事，」他说，「心到就行。」',
            '清晨第一班车进站的时候，',
            '<span class="hl hl-soft">奶油还剩最后一角。</span>',
            '你们谁也没说话，各自上了不同的方向。'
          ]
        },

        end_walk: {
          clockTime: '05:20',
          ending: 'end_walk',
          text: [
            '八公里。',
            '你走了两个多小时。',
            '小区门口的早点摊已经支起来了，',
            '蒸笼冒着白汽。',
            '老板娘问你：要点什么。',
            '<span class="hl hl-warm">你说：老样子。</span>',
            '——原来你是有"老样子"的。',
            '你忽然觉得，今天也没那么长。'
          ]
        },

        end_platform: {
          clockTime: '23:59',
          ending: 'end_platform',
          text: [
            '你在站台上坐下来。',
            '灯管还在闪，猫卧在你旁边。',
            '你不知道末班车几点来，',
            '也忽然不想知道了。',
            '<span class="hl hl-warm">你就想在这里，多坐一会儿。</span>',
            '夜从你们身上慢慢过去。',
            '谁也没有催谁。'
          ]
        }
      }
    }
  ]
};